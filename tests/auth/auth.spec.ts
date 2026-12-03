import { test, expect } from '@playwright/test';
import { AuthPage } from '../pages/AuthPage';
import { DashboardPage } from '../pages/DashboardPage';
import { createOnboardedUser, deleteUserByCredentials } from '../helpers';

test.describe('Flujos de Autenticación E2E', () => {
  let createdUser: { email: string; password: string } | null = null;

  test.afterEach(async ({ request }) => {
    if (createdUser) {
      await deleteUserByCredentials(request, createdUser.email, createdUser.password);
      createdUser = null;
    }
  });

  test('el usuario puede registrarse desde la UI, completar bienvenida y acceder al dashboard', async ({
    page,
    browserName,
  }) => {
    const auth = new AuthPage(page);
    const dashboard = new DashboardPage(page);

    await auth.goto();

    const uniqueEmail = `qa_user_${Date.now()}@example.com`;
    const password = 'Password123!';
    createdUser = { email: uniqueEmail, password };

    // ACT: registramos a través del Page Object
    await auth.register(uniqueEmail, password);

    // ASSERT: aparece la vista de bienvenida de 3 slides para usuarios recién registrados
    const welcomeView = page.getByTestId('welcome-view');
    await expect(welcomeView).toBeVisible();
    await expect(page.getByTestId('welcome-slide-1')).toBeVisible();

    await page.getByTestId('welcome-next-btn').click({ force: browserName === 'webkit' });
    await expect(page.getByTestId('welcome-slide-2')).toBeVisible();

    await page.getByTestId('welcome-next-btn').click({ force: browserName === 'webkit' });
    await expect(page.getByTestId('welcome-slide-3')).toBeVisible();
    await expect(page.getByTestId('welcome-timezone-input')).not.toHaveValue('');

    await page.getByTestId('welcome-full-name-input').fill('Camila QA');
    await page.getByTestId('welcome-target-role-input').fill('SDET');
    await page.getByTestId('welcome-location-input').fill('Bogotá');
    await page.getByTestId('welcome-submit-btn').click({ force: browserName === 'webkit' });

    // ASSERT: cierra bienvenida, accede al dashboard y refleja datos en Sidebar
    await expect(welcomeView).not.toBeVisible();
    await expect(dashboard.logoutButton).toBeVisible();
    await expect(page.getByTestId('sidebar-user-name')).toHaveText('Camila QA');
    await expect(page.getByTestId('sidebar-user-role')).toHaveText('SDET');

    // Al recargar, la bienvenida no vuelve a mostrarse
    await page.reload();
    await expect(dashboard.logoutButton).toBeVisible();
    await expect(welcomeView).not.toBeVisible();
  });

  test('el usuario recién registrado puede omitir la bienvenida con Skip setup', async ({
    page,
    browserName,
  }) => {
    const auth = new AuthPage(page);
    const dashboard = new DashboardPage(page);

    await auth.goto();

    const uniqueEmail = `qa_skip_${Date.now()}@example.com`;
    const password = 'Password123!';
    createdUser = { email: uniqueEmail, password };

    await auth.register(uniqueEmail, password);

    const welcomeView = page.getByTestId('welcome-view');
    await expect(welcomeView).toBeVisible();
    await expect(page.getByTestId('welcome-slide-1')).toBeVisible();
    await page.getByTestId('welcome-skip-btn').click({ force: browserName === 'webkit' });

    await expect(welcomeView).not.toBeVisible();
    await expect(dashboard.logoutButton).toBeVisible();
    await expect(page.getByText(uniqueEmail)).toBeVisible();

    await page.reload();
    await expect(dashboard.logoutButton).toBeVisible();
    await expect(welcomeView).not.toBeVisible();
  });

  test('el usuario puede iniciar sesión con credenciales válidas', async ({ page, request }) => {
    const auth = new AuthPage(page);
    const dashboard = new DashboardPage(page);

    const email = `login_user_${Date.now()}@example.com`;
    const password = 'Password123!';
    createdUser = { email, password };

    // Asegurar que el usuario de pruebas exista y ya haya pasado onboarding
    await createOnboardedUser(request, email, password);

    await auth.goto();

    // ACT: iniciamos sesión a través del Page Object
    await auth.login(email, password);

    // ASSERT: accede al dashboard
    await expect(dashboard.logoutButton).toBeVisible();
    await expect(page.getByText(email)).toBeVisible();
  });

  test('muestra mensaje de error cuando las credenciales son incorrectas', async ({ page }) => {
    const auth = new AuthPage(page);
    const dashboard = new DashboardPage(page);

    await auth.goto();

    // ACT: intento de login con credenciales erróneas
    await auth.login('fake_user@example.com', 'wrong_password_123');

    // ASSERT: alerta de error visible y seguimos en la pantalla de login
    await expect(auth.errorMessage).toContainText(/Incorrect email or password/i);
    await expect(auth.loginButton).toBeVisible();
    await expect(dashboard.logoutButton).not.toBeVisible();
  });

  test('el usuario puede cerrar sesión y volver a la pantalla de login', async ({ page, request }) => {
    const auth = new AuthPage(page);
    const dashboard = new DashboardPage(page);

    const email = `logout_user_${Date.now()}@example.com`;
    const password = 'Password123!';
    createdUser = { email, password };

    await createOnboardedUser(request, email, password);

    await auth.goto();
    await auth.login(email, password);
    await expect(dashboard.logoutButton).toBeVisible();

    // ACT: cerrar sesión a través de DashboardPage
    await dashboard.logout();

    // ASSERT: vuelve a la landing page pública
    await expect(page.getByTestId('landing-login-btn')).toBeVisible();
    await expect(dashboard.logoutButton).not.toBeVisible();

    // ASSERT: el token de localStorage fue eliminado
    const token = await page.evaluate(() => localStorage.getItem('job_tracker_token'));
    expect(token).toBeNull();
  });

  test('redirige a login y muestra aviso cuando el token expira o es inválido (401)', async ({ page }) => {
    const auth = new AuthPage(page);
    const dashboard = new DashboardPage(page);

    // 1. Inyectar un token corrupto o expirado antes de navegar
    await page.addInitScript(() => {
      window.localStorage.setItem('job_tracker_token', 'token_invalido_expirado_123');
      window.localStorage.setItem('job_tracker_user_email', 'expirado@example.com');
    });

    // 2. Navegar a la raíz
    await auth.goto();

    // 3. ASSERT: aviso de sesión expirada y botones
    await expect(auth.errorMessage).toContainText(
      'Your session has expired due to inactivity. Please log in again.'
    );
    await expect(auth.loginButton).toBeVisible();
    await expect(dashboard.logoutButton).not.toBeVisible();

    // 4. ASSERT: el token inválido fue purgado de localStorage
    const token = await page.evaluate(() => localStorage.getItem('job_tracker_token'));
    expect(token).toBeNull();
  });
});
