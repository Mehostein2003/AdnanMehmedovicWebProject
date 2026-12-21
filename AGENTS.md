# AGENTS.md

Context file for AI coding assistants. Read before making changes.

## Project
Redline Autos: SPA for a used-car dealership. Customers browse vehicles, book test drives, write reviews. Admins manage all entities. Individual university project, delivered in 5 milestones. Only do the work of the current milestone.

## Stack
- Backend: pure PHP, FlightPHP (REST), PDO, MySQL, JWT (firebase/php-jwt, HS256). OpenAPI docs.
- Frontend: HTML, CSS, vanilla JS, Bootstrap 5. No PHP in the frontend.

## Architecture rules
- Backend layers: routes -> services -> dao. Routes hold no SQL or business logic. DAOs are the only code that uses PDO.
- Middleware lives in `backend/middleware/` and is reusable, never copied into routes:
  - `AuthMiddleware` (JWT, 401) and `RoleMiddleware(...roles)` (403) are added per route: `->addMiddleware(new AuthMiddleware())` or `->addMiddleware([new AuthMiddleware(), new RoleMiddleware('admin')])`. Public routes have no middleware.
  - `ErrorMiddleware` (`Flight::map('error', ...)`) and `RequestLogMiddleware` (`Flight::onEvent('flight.response.sent', ...)`) are registered once in `index.php`.
- The logged-in user is `currentUser()` in routes (set by AuthMiddleware with `Flight::set('user', ...)`). Owner rules (customers manage only their own test drives and reviews) belong in the services: pass `currentUser()` to the service and use `assertOwnerOrAdmin()` from `BaseService`.
- Logging only through `Logger::info()` / `Logger::error()` (`backend/utils/Logger.php`) to `backend/logs/info.log` and `error.log`. Never log passwords or tokens.
- Frontend is a SPA: hash router in `frontend/js/router.js` loads templates from `frontend/views/`, then runs the page controller `pages.<name>` from `frontend/js/pages/<name>.js`. No full page reloads.
- Every AJAX call goes through `api` in `frontend/js/api.js` (adds the JWT, handles 401 -> login page and 403 -> message). Pages never call `fetch` for API data directly.
- Always put API data into HTML through `esc()` (`frontend/js/utils.js`).
- Role-based UI: `data-show="guest|user|admin|customer"` on elements (handled by `updateNav()` in `frontend/js/auth.js`); the route access level is in `routes` in `router.js`. The backend still checks every request.
- No backend code in the frontend and no frontend code in the backend.
- Secrets (DB credentials, JWT secret, API keys) live only in `backend/config/config.php`, which is git-ignored. Commit `config.example.php`.
- Never expose stack traces, SQL or file paths in API responses.
- Services (`backend/services/`) hold validation and business rules and are the only layer that calls DAOs. A service throws `ServiceException` (its code is the HTTP status). Routes only read the request, call a service and return JSON with `Flight::json()`.
- Services are registered in `backend/index.php` (`Flight::register`) and used in routes as `Flight::vehicleService()`.
- Error responses are JSON: `{"error": "...", "details": {...}}`. Status codes: 200, 201, 400, 401, 403, 404, 500 (503 when the external API is down).
- External API calls live in a service (`VinDecoderService`): timeout set, every call written to `info.log`, failures to `error.log`, friendly message returned.
- Every endpoint is documented in `backend/swagger/openapi.json`, including its access rule (`security: bearerAuth`, 401/403 responses). Update it when a route changes.

## Folder structure
```
backend/  index.php  composer.json  .htaccess  routes/ services/ dao/ middleware/ utils/ config/ swagger/ logs/(git-ignored)
frontend/ index.html  css/  js/ (config, utils, auth, api, router, pages/)  views/  assets/
database/ redline_autos.sql (schema + sample data)
docs/     ERD.md  AI_LOG.md
```

## Naming conventions
- DB tables: plural snake_case (`test_drives`). Columns: snake_case.
- PHP classes: PascalCase, one per file (`VehicleDao.php`, `VehicleService.php`).
- JS and HTML ids: camelCase. View files: lowercase (`vehicles.html`).
- REST routes: plural nouns (`/vehicles`, `/test-drives`).

## Rules for the AI
- Stay inside the current milestone. Do not add features from later milestones.
- Do not invent credentials, links or test data presented as real.
- Update `docs/AI_LOG.md` every milestone, including cases where the AI was wrong.
- Keep code simple enough for the student to explain line by line.
