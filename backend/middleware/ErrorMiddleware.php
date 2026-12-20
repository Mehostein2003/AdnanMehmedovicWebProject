<?php
// Error handling middleware: registered in index.php with Flight::map('error', ...).
// Flight calls it for every exception that a route or a middleware does not catch.
//  - ServiceException: its own status and message (400, 401, 403, 404, 503).
//    Rejected requests (401, 403) are written to the error log.
//  - Anything else (PDOException, PHP errors, ...): written to the error log with class, message,
//    file name and line; the client only gets "Internal server error." (no stack trace, SQL or paths).

class ErrorMiddleware
{
    public static function handle(Throwable $error): void
    {
        if ($error instanceof ServiceException) {
            $status = $error->getCode();
            $response = ['error' => $error->getMessage()];
            if (!empty($error->getDetails())) {
                $response['details'] = $error->getDetails();
            }
            if ($status === 401 || $status === 403) {
                Logger::error(Logger::requestLine($status) . ' rejected: ' . $error->getMessage());
            }
        } else {
            $status = 500;
            $response = ['error' => 'Internal server error.'];
            Logger::error(sprintf(
                '%s %s: %s (%s:%d)',
                Logger::requestLine($status),
                get_class($error),
                $error->getMessage(),
                basename($error->getFile()),
                $error->getLine()
            ));
        }

        // Remove anything the route already wrote, then send the JSON error.
        // send() is needed here: after an exception Flight does not send the response by itself.
        Flight::response()->clearBody();
        Flight::json($response, $status);
        Flight::response()->send();
    }
}
