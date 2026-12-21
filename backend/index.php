<?php
// Entry point of the REST API (FlightPHP).
// Local run:  cd backend && composer install && php -S localhost:8080 index.php
// Errors are never printed to the client. The ErrorMiddleware logs them to logs/error.log.
ini_set('display_errors', '0');
error_reporting(E_ALL);

date_default_timezone_set('Europe/Sarajevo');

// PHP's built-in server only: serve the Swagger page and openapi.json as plain files.
if (PHP_SAPI === 'cli-server') {
    $path = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
    if (str_starts_with($path, '/swagger/') && is_file(__DIR__ . $path)) {
        return false;
    }
}

require_once __DIR__ . '/vendor/autoload.php';
require_once __DIR__ . '/utils/Logger.php';
require_once __DIR__ . '/services/ServiceException.php';
require_once __DIR__ . '/services/AuthService.php';
require_once __DIR__ . '/services/UserService.php';
require_once __DIR__ . '/services/BrandService.php';
require_once __DIR__ . '/services/VehicleService.php';
require_once __DIR__ . '/services/TestDriveService.php';
require_once __DIR__ . '/services/ReviewService.php';
require_once __DIR__ . '/middleware/AuthMiddleware.php';
require_once __DIR__ . '/middleware/RoleMiddleware.php';
require_once __DIR__ . '/middleware/RequestLogMiddleware.php';
require_once __DIR__ . '/middleware/ErrorMiddleware.php';

// Services are created the first time a route asks for them (Flight::userService() ...).
Flight::register('authService', 'AuthService');
Flight::register('userService', 'UserService');
Flight::register('brandService', 'BrandService');
Flight::register('vehicleService', 'VehicleService');
Flight::register('testDriveService', 'TestDriveService');
Flight::register('reviewService', 'ReviewService');

// Reads the JSON body of a request as an array. Invalid JSON gives a 400 response.
function jsonBody(): array
{
    $body = Flight::request()->getBody();
    $data = json_decode($body, true);
    if (!is_array($data)) {
        throw new ServiceException('Request body must be a valid JSON object.', 400);
    }
    return $data;
}

// The logged-in user that AuthMiddleware stored: ['id', 'name', 'email', 'role'].
function currentUser(): array
{
    return Flight::get('user');
}

// Global middleware, registered once for all routes:
// error handling (every uncaught exception) and request logging (every response).
Flight::map('error', [ErrorMiddleware::class, 'handle']);
Flight::onEvent('flight.response.sent', [RequestLogMiddleware::class, 'log']);

Flight::map('notFound', function () {
    Flight::json(['error' => 'Route not found.'], 404);
});

// Route middleware (added per route in the route files):
//   new AuthMiddleware()           -> must be logged in (401 otherwise)
//   new RoleMiddleware('admin')    -> must have this role (403 otherwise)
require_once __DIR__ . '/routes/AuthRoutes.php';
require_once __DIR__ . '/routes/UserRoutes.php';
require_once __DIR__ . '/routes/BrandRoutes.php';
require_once __DIR__ . '/routes/VehicleRoutes.php';
require_once __DIR__ . '/routes/TestDriveRoutes.php';
require_once __DIR__ . '/routes/ReviewRoutes.php';

Flight::start();
