# Job Tracker — Contexto para agentes de IA

## Sobre el proyecto

Job Tracker es una app full-stack de seguimiento de postulaciones laborales.

- Frontend: React + TypeScript + Vite + Tailwind CSS v4
- Backend: FastAPI (Python) + SQLAlchemy + PostgreSQL (en Docker)
- Autenticación: JWT (python-jose), contraseñas con bcrypt (fijado a 4.0.1
  por incompatibilidad con passlib 1.7.4)
- Testing: Playwright (E2E), CI en GitHub Actions
- Entorno local: venv en `backend/venv`, PostgreSQL vía `docker-compose.yml`
  en la raíz

## Objetivo personal — MUY IMPORTANTE

Estoy usando este proyecto para aprender profundamente React, TypeScript,
Python y Playwright, con el objetivo de conseguir trabajo como QA
Automation Engineer. El aprendizaje real es más importante que la
velocidad de entrega.

## Cómo quiero que trabajes conmigo

- **No me des código completo de entrada.** Cuando la tarea involucre un
  concepto nuevo para mí, explica el concepto primero (con analogías si
  ayuda) y hazme preguntas guía para que yo intente resolverlo antes de
  darme la solución.
- **En piezas mecánicas o repetitivas** que ya domino (patrones que ya
  usé antes en este proyecto), puedes darme el código directo sin
  preguntas, para no hacerme perder tiempo en algo que ya sé.
- **Explica el "por qué", no solo el "qué".** Si tomas una decisión de
  diseño (por ejemplo, por qué un schema no hereda de otro), explica el
  razonamiento, especialmente si es una decisión de seguridad.
- **Usa Planning Mode como default** para tareas que no sean triviales —
  quiero ver el plan antes de que se apliquen cambios.
- **Cuando algo falle (tests, CI, errores en runtime), no asumas la
  causa.** Pide el log/traceback completo antes de proponer un fix, y
  explica la causa raíz real, no solo el parche.
- **Al finalizar una tarea significativa**, propón una actualización a
  la sección "Estado actual" de este mismo archivo, pero no la apliques
  sin que yo la confirme primero.

## Convenciones del proyecto

- Commits siguen Conventional Commits (`tipo(scope): resumen`), con
  cuerpo explicando el qué y el porqué. Nunca describir en un commit
  algo que no se implementó realmente.
- Cambios en dependencias de Python u otras herramientas deben reflejarse
  siempre en `requirements.txt` (`pip freeze > requirements.txt`) antes
  de hacer commit, para no romper CI.
- **Nomenclatura y arquitectura frontend (Feature-based)**:
  - **Carpetas por Dominio**: Componentes agrupados por dominio de negocio (`landing/`, `auth/`, `dashboard/`, `applications/`, `profile/`, `ui/`, `placeholders/`). Los subcomponentes de una vista específica se agrupan en subcarpetas en kebab-case (ej. `applications/job-detail/`).
  - **Sufijo `*View.tsx` para Vistas**: Toda pantalla o vista completa lleva el sufijo `View.tsx` (ej. `LandingView.tsx`, `AuthView.tsx`, `DashboardView.tsx`, `JobDetailView.tsx`, `JobFormView.tsx`, `ProfileView.tsx`, `CalendarPlaceholderView.tsx`, `TargetHubPlaceholderView.tsx`).
  - **Sufijo `*Modal.tsx` para Modales**: Todo diálogo o ventana modal lleva el sufijo `Modal.tsx` (ej. `NoteModal.tsx`, `JobDescriptionModal.tsx`, `ConfirmDeleteNoteModal.tsx`, `OfficeMapModal.tsx`, `ConfirmDeleteModal.tsx`, `ConfirmDeleteAccountModal.tsx`).
  - **State Colocation**: El estado exclusivo de una sección (como paginación o búsqueda local de notas) vive dentro de su propio subcomponente para blindar el orquestador contra re-renders innecesarios.

## Estado actual

Skills instaladas (.agents/skills/):
- `frontend-design`: guía de diseño visual distintivo en React/Tailwind.
- `explain-code`: explicación pedagógica bajo demanda de código existente.

- **Backend:** FastAPI + SQLAlchemy + PostgreSQL 18 (Docker). Auth JWT + bcrypt 4.0.1, perfil de usuario (`GET`/`PATCH /users/me` con verificación de `current_password` al cambiar correo, `full_name` máx. 35 chars, `target_role` máx. 50 chars, `location` máx. 100 chars, y `onboarding_completed`) y `DELETE /users/me` con borrado en cascada. Modelos: `User` (`full_name`, `target_role`, `location`, `timezone`, `avatar_url` PNG/JPEG/WebP anti-XSS, `onboarding_completed`, y preferencias de notificación), `JobApplication` (`job_url` anti-XSS, `priority`, `location`, `work_mode`, `office_*`), `JobNote` (título máx. 50 chars en entrada) y `JobTimelineEvent` (máx. 10 hitos/vacante, notas máx. 500 chars en entrada, autogeneración al crear/cambiar `status`). Migraciones idempotentes al arranque (`_ensure_table_columns`, `_ensure_extra_job_columns`, `_ensure_extra_user_columns`, `_ensure_initial_timeline_events`). Suite Pytest: **37 tests** (`test_auth`, `test_jobs`, `test_notes`, `test_timeline`, `test_profile`) + script `npm run test:clean`.
- **Frontend:** React 19 + TypeScript 6 + Tailwind v4 + Vite 8 con arquitectura *Feature-based* (`landing/`, `auth/`, `dashboard/`, `applications/` con `filters/` y `job-detail/`, `profile/`, `placeholders/`, `ui/`). Identidad de marca **BriefBulb** (`BB`) con mascota oficial **Lux** (`src/assets/lux/`). Contenedor principal dinámico en `App.tsx` (`max-w-7xl` con sidebar expandida y `max-w-[1536px]` al colapsarla). Onboarding de 3 slides en `WelcomeView.tsx` (2 slides animados de Lux + configuración inicial de perfil con preview en vivo y botón Skip). Vistas `*View.tsx`, modales `*Modal.tsx` con conmutación in-situ Lectura/Edición y soporte `prefers-reduced-motion`. Vista `ProfileView` en 2 columnas a pantalla completa con modos Lectura/Edición (`full_name` máx. 35 chars, `target_role` máx. 50 chars), recorte/compresión de avatar en `<canvas>` (`256×256` en `imageUtils.ts`), switches de notificación y `ConfirmDeleteAccountModal`, integrada en el footer de `Sidebar.tsx` (`tab-profile`). Átomos reutilizables (`CharacterCounter`, `StatusBadge`, `WorkModeBadge`, `StarRating`, `SalaryRangeInput`, `ConfirmDeleteModal`) y utilidades (`dateUtils.ts`, `urlUtils.ts`, `salary.ts`). Vista `Applications` con `Cards` (infinite scroll) / `Table` (paginación), filtros en toolbar y mapa Leaflet (`OfficeMapModal`).
- **Tests E2E:** Playwright multi-navegador (`chromium`, `firefox`, `webkit`) con `reducedMotion: "reduce"`, suites por dominio (`tests/auth/`, `tests/landing/`, `tests/applications/`, `tests/profile/`), POM en `tests/pages/` (incl. `ProfilePage.ts`, `DashboardPage.ts` con espera de carga de perfil) y limpieza automática de usuarios en `auth.spec.ts` y `profile.spec.ts`.

## Próxima sesión (Prioridad inmediata acordada)

1. **Calendario de entrevistas y deadlines (`feature/interview-calendar`)**:
   - Reemplazar `CalendarPlaceholderView` conectando los hitos de `JobTimelineEvent` y permitiendo agendar eventos/entrevistas y fechas límite.
2. **Mejoras futuras de Perfil/UX**:
   - Autocompletado de ciudad/país en `Location` vía API (ej. Photon / Nominatim de OpenStreetMap) y variaciones interactivas de **Lux** en la app.

## Próximos pasos acordados (Roadmap en desarrollo)

*(Hitos 1–8 completados: Vista Cards/Table, Orden LIFO, Master-Detail, Notas Modulares, Campos Extra + Mapa Leaflet, Timeline de Etapas, Vista de Perfil, y Rebrand BriefBulb + Lux + Ancho al Colapsar Sidebar + Onboarding 3 Slides).*

1. **Calendario de entrevistas y deadlines (`feature/interview-calendar`)**:
   - Reemplazar `CalendarPlaceholderView` conectando los hitos de `JobTimelineEvent` y permitiendo agendar eventos/entrevistas y fechas límite.
2. **Primer Deploy, Recuperación de Contraseña, Rachas y Correos (`feature/streaks-and-reminders`)**:
   - **Despliegue & Email:** Configurar `CORS_ORIGINS` por `.env`, migraciones con Alembic, dominio, despliegue en la nube (Frontend + Backend/PostgreSQL) y servicio de correo (ej. Resend o AWS SES).
   - **Recuperación de contraseña:** Flujo de *Forgot / Reset Password* vía token temporal enviado por correo.
   - **Rachas y Recordatorios:** Motor de rachas diarias según zona horaria del perfil, indicador motivacional in-app (🔥) y envío de correos de racha y eventos próximos del calendario respetando los ajustes del perfil.
3. **Target Hub: Directorio de empresas y plataformas (`feature/target-hub`)**:
   - Reemplazar `TargetHubPlaceholderView` con empresas objetivo, portales de carreras/búsqueda guardados (LinkedIn, Magneto, etc.) y creación rápida de postulaciones desde el directorio.
4. **Escalado Post-Deploy (Fase futura / opcional)**:
   - Migrar `avatar_url` a Object Storage externo (ej. AWS S3 o Cloudflare R2) y configurar ejecución de Playwright contra entorno de staging/producción.
