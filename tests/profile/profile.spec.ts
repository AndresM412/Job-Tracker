import { test, expect, type APIRequestContext, type Page } from '@playwright/test';
import { AuthPage } from '../pages/AuthPage';
import { ProfilePage } from '../pages/ProfilePage';
import { deleteUserByCredentials } from '../helpers';

const API_URL = 'http://127.0.0.1:8000';
const TINY_PNG_BUFFER = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=',
  'base64',
);

async function createIsolatedSession(
  page: Page,
  request: APIRequestContext,
  prefix: string,
  password: string = 'Password123!',
): Promise<{ email: string; password: string }> {
  const email = `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}@example.com`;
  const regRes = await request.post(`${API_URL}/register`, {
    data: { email, password },
  });
  expect(regRes.ok()).toBeTruthy();

  const loginRes = await request.post(`${API_URL}/login`, {
    form: { username: email, password },
  });
  expect(loginRes.ok()).toBeTruthy();
  const { access_token: token } = await loginRes.json();

  const patchRes = await request.patch(`${API_URL}/users/me`, {
    headers: { Authorization: `Bearer ${token}` },
    data: { onboarding_completed: true },
  });
  expect(patchRes.ok()).toBeTruthy();

  await page.addInitScript(
    ({ token, email }) => {
      window.localStorage.setItem('job_tracker_token', token);
      window.localStorage.setItem('job_tracker_user_email', email);
    },
    { token, email },
  );

  await page.goto('/');
  return { email, password };
}

test.describe('Perfil de Usuario, Avatar, Notificaciones y Eliminación de Cuenta', () => {
  let activeUsers: Array<{ email: string; password: string }> = [];

  test.afterEach(async ({ request }) => {
    for (const user of activeUsers) {
      await deleteUserByCredentials(request, user.email, user.password);
    }
    activeUsers = [];
  });

  test('inicia en modo lectura, permite cancelar y guarda perfil + avatar con persistencia al recargar', async ({
    page,
    request,
  }) => {
    const user = await createIsolatedSession(page, request, 'profile_edit');
    activeUsers.push(user);

    const profile = new ProfilePage(page);
    await profile.openFromSidebar();

    // Debe abrir en modo lectura por defecto
    await expect(profile.readonlyDetails).toBeVisible();
    await expect(profile.accountForm).not.toBeVisible();
    await expect(profile.uploadAvatarButton).not.toBeVisible();
    await expect(profile.readonlyFullName).toHaveText('Not set');

    // Entrar a edición, modificar y cancelar descarta cambios locales
    await profile.enterEditMode();
    await profile.fullNameInput.fill('Temporal Name');
    await profile.cancelEditProfileButton.click();
    await expect(profile.readonlyDetails).toBeVisible();
    await expect(profile.readonlyFullName).toHaveText('Not set');

    // Editar de verdad, subir avatar y guardar
    await profile.enterEditMode();
    await profile.fullNameInput.fill('Andrés Mendoza');
    await profile.targetRoleInput.fill('QA Automation Engineer');
    await profile.locationInput.fill('Bogotá, Colombia');
    await profile.detectTimezoneButton.click();
    await expect(profile.timezoneInput).not.toHaveValue('');

    await profile.uploadAvatarPng(TINY_PNG_BUFFER);
    await expect(profile.avatarImg).toBeVisible();
    await expect(profile.sidebarAvatarImg).toBeVisible();

    await profile.saveProfileButton.click();
    await expect(profile.accountSavedNotice).toBeVisible();
    await expect(profile.readonlyDetails).toBeVisible();
    await expect(profile.readonlyFullName).toHaveText('Andrés Mendoza');
    await expect(profile.readonlyTargetRole).toHaveText('QA Automation Engineer');
    await expect(profile.readonlyLocation).toHaveText('Bogotá, Colombia');
    await expect(profile.sidebarUserName).toHaveText('Andrés Mendoza');

    // Recargar y verificar persistencia en modo lectura
    await page.reload();
    await profile.openFromSidebar();
    await expect(profile.readonlyDetails).toBeVisible();
    await expect(profile.readonlyFullName).toHaveText('Andrés Mendoza');
    await expect(profile.readonlyTargetRole).toHaveText('QA Automation Engineer');
    await expect(profile.readonlyLocation).toHaveText('Bogotá, Colombia');
    await expect(profile.avatarImg).toBeVisible();

    // Remover avatar en modo edición
    await profile.enterEditMode();
    await profile.removeAvatarButton.click();
    await expect(profile.avatarInitial).toBeVisible();
    await expect(profile.sidebarAvatarInitial).toBeVisible();
  });

  test('persiste las preferencias de notificación entre recargas desde modo lectura', async ({
    page,
    request,
  }) => {
    const user = await createIsolatedSession(page, request, 'profile_toggles');
    activeUsers.push(user);

    const profile = new ProfilePage(page);
    await profile.openFromSidebar();
    await expect(profile.readonlyDetails).toBeVisible();

    await expect(profile.emailNotificationsToggle).toHaveAttribute('aria-checked', 'true');
    await expect(profile.streakRemindersToggle).toHaveAttribute('aria-checked', 'true');
    await expect(profile.calendarRemindersToggle).toHaveAttribute('aria-checked', 'true');

    await profile.streakRemindersToggle.click();
    await expect(profile.streakRemindersToggle).toHaveAttribute('aria-checked', 'false');

    await profile.calendarRemindersToggle.click();
    await expect(profile.calendarRemindersToggle).toHaveAttribute('aria-checked', 'false');

    await page.reload();
    await profile.openFromSidebar();
    await expect(profile.emailNotificationsToggle).toHaveAttribute('aria-checked', 'true');
    await expect(profile.streakRemindersToggle).toHaveAttribute('aria-checked', 'false');
    await expect(profile.calendarRemindersToggle).toHaveAttribute('aria-checked', 'false');
  });

  test('exige contraseña actual al cambiar correo y permite iniciar sesión con el nuevo correo', async ({
    page,
    request,
  }) => {
    const password = 'Password123!';
    const user = await createIsolatedSession(page, request, 'profile_email', password);
    activeUsers.push(user);

    const profile = new ProfilePage(page);
    const auth = new AuthPage(page);
    await profile.openFromSidebar();
    await profile.enterEditMode();

    const updatedEmail = `updated_${Date.now()}_${Math.random().toString(36).slice(2, 7)}@example.com`;
    await profile.emailInput.fill(updatedEmail);

    // Al cambiar el email debe aparecer el guard de contraseña actual
    await expect(profile.passwordGuardBox).toBeVisible();

    // Contraseña errónea -> error y permanece en edición
    await profile.currentPasswordInput.fill('WrongPassword999!');
    await profile.saveProfileButton.click();
    await expect(profile.accountError).toBeVisible();
    await expect(profile.accountForm).toBeVisible();

    // Contraseña correcta -> guarda el nuevo correo y vuelve a modo lectura
    await profile.currentPasswordInput.fill(password);
    await profile.saveProfileButton.click();
    await expect(profile.accountSavedNotice).toBeVisible();
    await expect(profile.readonlyDetails).toBeVisible();
    await expect(profile.readonlyEmail).toHaveText(updatedEmail);
    activeUsers.push({ email: updatedEmail, password });

    // Cerrar sesión y entrar con el nuevo correo
    await page.getByRole('button', { name: 'Log Out' }).click();
    await expect(page.getByTestId('landing-login-btn')).toBeVisible();
    await page.getByTestId('landing-login-btn').click();
    await auth.login(updatedEmail, password);
    await expect(page.getByTestId('tab-profile')).toBeVisible();
  });

  test('elimina permanentemente la cuenta desde Danger Zone y revoca acceso', async ({
    page,
    request,
    browserName,
  }) => {
    const password = 'Password123!';
    const user = await createIsolatedSession(page, request, 'profile_delete', password);
    activeUsers.push(user);

    const profile = new ProfilePage(page);
    await profile.openFromSidebar();

    await profile.confirmDeleteAccount(browserName);

    // Vuelve a la landing pública sin token
    await expect(page.getByTestId('landing-login-btn')).toBeVisible();
    const storedToken = await page.evaluate(() => localStorage.getItem('job_tracker_token'));
    expect(storedToken).toBeNull();

    // Confirmar en backend que las credenciales ya no son válidas
    const loginCheck = await request.post(`${API_URL}/login`, {
      form: { username: user.email, password },
    });
    expect(loginCheck.status()).toBe(401);
  });
});
