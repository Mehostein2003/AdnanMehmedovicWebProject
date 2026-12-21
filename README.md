# Redline Autos

> Updated in Milestone 4. Sections marked TBD are filled in by the milestone shown.

## Project description
Redline Autos is a single-page web application for a used-car dealership in Sarajevo, Bosnia and Herzegovina. Customers browse vehicles, book test drives and leave reviews. Admins manage brands, vehicles, test drives, reviews and users.

Stack: PHP + FlightPHP REST API, MySQL (PDO), JWT auth, HTML/CSS/JS frontend with Bootstrap.

## Entities and relationships
Users, Brands, Vehicles, Test drives, Reviews. See the ERD and schema notes in [docs/ERD.md](docs/ERD.md).
- A brand has many vehicles.
- A user books many test drives and writes many reviews.
- A vehicle has many test drives and many reviews.

## Roles and test accounts
Roles:
- `admin`: full CRUD on all five entities in the admin panel (`#/admin`), approves test drives, manages users.
- `customer`: browses vehicles, sees factory specs, books and cancels own test drives, writes / edits / deletes own reviews, edits own profile. Cannot open the admin panel (403).
- Guests (not logged in) can browse vehicles, brands and reviews, and register or log in.

Test accounts (sample data from `database/redline_autos.sql`, local development only):

| Role | Email | Password |
|------|-------|----------|
| admin | admin@example.com | rasmuslerdorf |
| customer | sam@example.com | rasmuslerdorf |

All sample users share the same sample password. New accounts made with the Register page are customers.

## External API
NHTSA vPIC VIN decoder (free, no API key). The backend endpoint `GET /vehicles/{id}/specs` takes the VIN of a vehicle, calls the NHTSA API and returns factory specs (make, model, year, body class, engine, fuel, drive type, plant). The vehicle details page shows them in the "Factory specs from VIN" card for logged-in users (`frontend/js/pages/vehicle.js`).

The request has a timeout (settings in `backend/config/config.php`, see `config.example.php`). If the API fails, the failure is written to `backend/logs/error.log` and the endpoint returns a 503 with a friendly message; the rest of the API keeps working. Note: the VINs in the sample data are made up, so NHTSA may return partial or no data for them. Use a real VIN (via `PUT /vehicles/{id}`) to see full specs.

## Run locally
- Database (Milestone 2, needs MySQL 8.0.16 or newer):
  1. From PowerShell, import the schema and sample data with `Get-Content .\database\redline_autos.sql | & 'C:\xampp\mysql\bin\mysql.exe' -u YOUR_DB_USER -p` (replace `YOUR_DB_USER` with your MySQL username; this creates the `redline_autos` database).
  2. Copy `backend/config/config.example.php` to `backend/config/config.php` and enter your database credentials. `config.php` is git-ignored.
  3. The DAO classes are in `backend/dao/`. They are used by the services in `backend/services/`.
- Full application with XAMPP (Milestone 4, recommended):
  1. Put the project in `C:\xampp\htdocs\` and start Apache and MySQL in the XAMPP control panel (mod_rewrite must be enabled, which is the XAMPP default).
  2. Import the database and create `backend/config/config.php` as described above. Copy the `jwt` block from `config.example.php` and set your own secret (at least 32 characters, e.g. from `php -r "echo bin2hex(random_bytes(32));"`).
  3. `cd backend` and run `composer install` (installs FlightPHP and firebase/php-jwt).
  4. Open `http://localhost/<path-in-htdocs>/frontend/`. The frontend calls the API at `../backend` (see `frontend/js/config.js`), so both folders must be served by the same Apache.
- Backend API only (Milestone 3, needs PHP 8.0 or newer with the curl and pdo_mysql extensions, and Composer):
  1. `cd backend` and run `composer install` (installs FlightPHP into `backend/vendor/`, which is git-ignored).
  2. If your existing `backend/config/config.php` has no `external_api` or `jwt` block, copy them from `config.example.php` (`external_api` has defaults; `jwt` is required for login).
  3. Start the API with `php -S localhost:8080 index.php` and open http://localhost:8080/vehicles.
  4. Swagger documentation: http://localhost:8080/swagger/index.html.
  5. With XAMPP/Apache, put the project in `htdocs`; `backend/.htaccess` sends all requests to `index.php` (mod_rewrite must be enabled).

## Authentication, middleware and logs (Milestone 4)
- Log in with `POST /auth/login` (or the Log in page). The API returns a JWT token signed with the secret from `config.php` (`jwt` block). The frontend stores it in localStorage and sends it as `Authorization: Bearer <token>` with every request.
- Middleware (`backend/middleware/`):
  - `AuthMiddleware`: verifies the token on protected routes, 401 if it is missing, invalid or expired.
  - `RoleMiddleware`: reusable role check, e.g. `new RoleMiddleware('admin')`, 403 for other roles.
  - `RequestLogMiddleware`: writes every request to the info log.
  - `ErrorMiddleware`: catches unhandled exceptions, writes them to the error log and returns a JSON error without stack traces, SQL or file paths.
- Owner rules (a customer only manages their own test drives and reviews) are checked in the services (403).
- Logs (git-ignored, created automatically):
  - `backend/logs/info.log`: every request (time, method, route, status, user, role, duration), logins, registrations, external API calls. Example: `[2026-12-20 22:32:34] INFO GET /users 200 user=1 role=admin 18ms`
  - `backend/logs/error.log`: unhandled exceptions and database errors, failed logins, rejected requests (401/403), external API failures. Example: `[2026-12-20 22:33:09] ERROR GET /brands 500 user=guest PDOException: SQLSTATE[HY000] [2002] ... (Database.php:27)`
- Frontend: `frontend/js/api.js` sends every AJAX request; on 401 it clears the session and opens the login page, on 403 it shows a "no permission" message. The navigation and pages follow the role (admin panel only for admins, dashboard and profile only for logged-in users).

## Links
- GitHub repository: https://github.com/Mehostein2003/AdnanMehmedovicWebProject.git
- Swagger documentation (local): `http://localhost/<path-in-htdocs>/backend/swagger/index.html` with XAMPP, or http://localhost:8080/swagger/index.html with `php -S` (the OpenAPI file is `backend/swagger/openapi.json`)
- Deployed application: TBD (Milestone 5)

## API overview
CRUD endpoints for all five entities (`/users`, `/brands`, `/vehicles`, `/test-drives`, `/reviews`): `GET` list, `GET /{id}`, `POST`, `PUT /{id}`, `DELETE /{id}`, plus `GET /vehicles/{id}/specs` (external API). Responses are JSON with status codes 200, 201, 400, 401, 403, 404, 500 (and 503 if the external API is down). Plus `POST /auth/register`, `POST /auth/login`, `GET /auth/me` and `PUT /auth/me`. Protected endpoints return 401 without a valid token and 403 when the role or owner check fails; the access rule of every endpoint is in the Swagger documentation.

## Folder structure
See [AGENTS.md](AGENTS.md).
