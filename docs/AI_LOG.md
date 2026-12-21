# AI Log

## Milestone 1: Setup, static frontend, ERD

**AI tool:** Claude (Sonnet 5.5) in the claude.ai chat interface.

**Used for:** project folder structure and `.gitignore`; static SPA (hash router, Bootstrap views, theme CSS); draft ERD (Mermaid); README draft; first draft of `AGENTS.md`. The student reviews and adjusts all of it and must be able to explain it.

**Most important prompts (student):**
1. "rebrand this bootstrap to be fully converted into redline autos a web app that I will add functionality to afterwards" (with the Grayscale theme HTML attached).

**Cases where the AI was wrong or produced poor code:**
1. *Fake success message.* In the first rebrand, `app.js` showed "You're on the list" after the newsletter form submit while the real request was commented out, so the page claimed something that never happened. Noticed when re-reading the code against the M1 scope ("no need to connect to the backend"). Fix: removed that form and its script. The M1 forms are static and `router.js` blocks their submit.

## Milestone 2: Database and DAO layer

**AI tool:** Claude (Sonnet 5.5) in the claude.ai chat interface.

**Used for:** MySQL schema and sample data (`database/redline_autos.sql`); `Database.php` (PDO connection); `BaseDao.php` and the five DAO classes (`UserDao`, `BrandDao`, `VehicleDao`, `TestDriveDao`, `ReviewDao`); `config.example.php`; the Milestone 2 updates to `docs/ERD.md`, `README.md` and `AGENTS.md`. The student reviews and adjusts all of it and must be able to explain it.

**Most important prompts (student):**
1. The Milestone 2 requirements text, with the project archive attached, and the instruction to do this milestone and nothing else.

**Cases where the AI was wrong or produced poor code:**
1. *Not tested by the AI.* The AI had no PHP or MySQL in its environment, so the SQL file and the DAO classes were written but never run. The student must import the SQL file and try each DAO method once before submitting.
2. *Sample password hash.* The AI could not generate a bcrypt hash, so all sample users use a hash copied from the PHP manual example (password `rasmuslerdorf`). It is only sample data, and the student should check it with `password_verify` or replace it.

## Milestone 3: Services, routes, OpenAPI, external API

**AI tool:** Claude (Sonnet 5.5) in the claude.ai chat interface.

**Used for:** `backend/services/` (`BaseService`, `ServiceException`, one service per entity, `VinDecoderService`); FlightPHP entry point `backend/index.php` and the route files in `backend/routes/`; `composer.json` and `.htaccess`; `backend/swagger/openapi.json` and the Swagger page; the Milestone 3 updates to `config.example.php`, `README.md` and `AGENTS.md`. The student reviews and adjusts all of it and must be able to explain it.

**Most important prompts (student):**
1. The project requirements PDF and the project archive attached, with the instruction to do everything needed for Milestone 3 and nothing more than Milestone 3.

**Cases where the AI was wrong or produced poor code:**
1. *Not tested by the AI.* The AI had no PHP, Composer, MySQL or internet access in its environment, so none of the PHP code was run and the NHTSA API was never called. Only `openapi.json` was checked (valid JSON, all `$ref` targets exist). The student must run `composer install`, start the server and try every endpoint once (see README) before submitting.
2. *Sample VINs are not real.* The Milestone 2 sample data (written by the AI) uses made-up VINs, so the VIN decoder endpoint can return partial data or "no specs found" for them. Noticed while designing the `/vehicles/{id}/specs` endpoint. Not changed in this milestone; the student can test the feature by updating a vehicle with a real VIN.

## Milestone 4: Authentication, authorization, middleware, logging, connected frontend

**AI tool:** Claude Code (Opus 5.5) in the Claude desktop app, working directly in the project folder on the student's PC (XAMPP: Apache, MySQL, PHP 8.2, Composer).

**Used for:** JWT login and registration (`AuthService`, `routes/AuthRoutes.php`, firebase/php-jwt via Composer, `jwt` block in `config.example.php`); middleware in `backend/middleware/` (`AuthMiddleware`, `RoleMiddleware`, `RequestLogMiddleware`, `ErrorMiddleware`); `backend/utils/Logger.php` (info and error log); role and owner rules in the routes and services; author name on reviews (`ReviewDao`); the connected frontend (`js/config.js`, `utils.js`, `auth.js`, `api.js`, `router.js`, `js/pages/*.js` and the views); the Milestone 4 updates to `openapi.json`, `README.md` and `AGENTS.md`. The student reviews and adjusts all of it and must be able to explain it.

**Most important prompts (student):**
1. "in this chat we will work on milestone 4 [...] don't add anything other than milestone 4 and what it requires. do it all in my vs code on my pc" (with the requirements PDF attached).

**Testing done with the AI:** every endpoint was called with curl as guest, customer and admin (401, 403, owner checks, expired and invalid tokens, a stopped MySQL server for the 500 path), and the frontend was clicked through in a browser (login, register, dashboard, booking, reviews, profile, admin CRUD, 401 redirect, 403 message). Test records created during testing were deleted again.

**Cases where the AI was wrong or produced poor code:**
1. *Error responses were never sent (Milestone 3 code).* The Milestone 3 error handler called `Flight::json()` but never `send()`. After an exception FlightPHP does not send the response by itself, so `GET /brands/999` returned status 200 with an empty body instead of 404. Noticed by calling the API with curl before starting Milestone 4. Fixed in `ErrorMiddleware::handle()` (clear body, `Flight::json()`, then `Flight::response()->send()`).
2. *Wrong Composer command.* The AI ran `composer require firebase/php-jwt:^6.10` in PowerShell, where `^` is an escape character. Composer received the exact version `6.10`, which is blocked by a security advisory, so the install failed. Noticed in the Composer output. Fixed by running the command without a version constraint, which installed the current safe version (^7.3).
3. *Click handler on the wrong element.* The first version of the dashboard put its click listener on `#app`, which is never replaced, so every visit to the dashboard would add one more listener (double cancels and deletes, and the handler still running on other pages). Noticed while re-reading the code. Fixed by putting the listener on the page's own element (`#dashboardPage`), which is replaced on navigation. The admin panel uses the same pattern (`#adminPage`).
4. *Admin edit sent every field.* The first version of the admin dialog sent all fields on edit. Approving or editing a test drive in the past then failed, because the unchanged `scheduled_at` was validated again ("must be a future date"). Noticed while designing the test drive form. Fixed: on edit only the changed fields are sent (`readForm()` in `admin.js`).
5. *Secret file in a web folder.* While adding the JWT secret to `config.php`, the AI made a backup copy of the file in `htdocs/NameSurname/`, which Apache serves, so the database password was briefly reachable over HTTP on localhost. Noticed right after the command ran; the copy was deleted at once. Lesson: never copy `config.php` into a served folder.
