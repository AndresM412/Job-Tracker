import { type APIRequestContext, type Page } from '@playwright/test';

const API_URL = 'http://127.0.0.1:8000';

export async function getAuthToken(request: APIRequestContext): Promise<string> {
  const email = process.env.TEST_USER_EMAIL || 'testuser@example.com';
  const password = process.env.TEST_USER_PASSWORD || 'password123';

  // 1. Intentar registrar al usuario de pruebas por si no existe aún
  await request.post(`${API_URL}/register`, {
    data: { email, password },
  });

  // 2. Iniciar sesión para obtener el token JWT (usando OAuth2 Form Data)
  const response = await request.post(`${API_URL}/login`, {
    form: {
      username: email,
      password: password,
    },
  });

  const data = await response.json();
  const token = data.access_token;

  if (token) {
    await request.patch(`${API_URL}/users/me`, {
      headers: { Authorization: `Bearer ${token}` },
      data: { onboarding_completed: true },
    });
  }

  return token;
}

export async function clearAllJobs(request: APIRequestContext) {
  const token = await getAuthToken(request);

  const response = await request.get(`${API_URL}/jobs`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const jobs = await response.json();

  if (Array.isArray(jobs)) {
    for (const job of jobs) {
      await request.delete(`${API_URL}/jobs/${job.id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
    }
  }
}

export async function setupAuthenticatedSession(page: Page, request: APIRequestContext) {
  const token = await getAuthToken(request);
  const email = process.env.TEST_USER_EMAIL || 'testuser@example.com';

  // Inyectar el token en el localStorage del navegador antes de navegar a la página
  await page.addInitScript(
    ({ token, email }) => {
      window.localStorage.setItem('job_tracker_token', token);
      window.localStorage.setItem('job_tracker_user_email', email);
    },
    { token, email }
  );

  // Limpiar todos los trabajos previos del usuario
  await clearAllJobs(request);
}

export async function createOnboardedUser(
  request: APIRequestContext,
  email: string,
  password: string = 'Password123!',
) {
  await request.post(`${API_URL}/register`, {
    data: { email, password },
  });

  const loginResponse = await request.post(`${API_URL}/login`, {
    form: { username: email, password },
  });
  if (!loginResponse.ok()) return;

  const { access_token: token } = await loginResponse.json();
  if (!token) return;

  await request.patch(`${API_URL}/users/me`, {
    headers: { Authorization: `Bearer ${token}` },
    data: { onboarding_completed: true },
  });
}

export async function deleteUserByCredentials(
  request: APIRequestContext,
  email: string,
  password: string = 'Password123!'
) {
  try {
    const loginResponse = await request.post(`${API_URL}/login`, {
      form: {
        username: email,
        password: password,
      },
    });

    if (!loginResponse.ok()) return;

    const data = await loginResponse.json();
    const token = data.access_token;
    if (!token) return;

    await request.delete(`${API_URL}/users/me`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  } catch (error) {
    console.error(`Error eliminando usuario de prueba ${email}:`, error);
  }
}