<?php
// Request logging middleware: writes every request to backend/logs/info.log.
// Registered once in index.php on Flight's "flight.response.sent" event, so it runs after
// every response: normal routes, 404s and error responses (401, 403, 500) alike.
// Example: [2026-12-01 14:05:12] INFO GET /vehicles 200 user=12 role=admin 35ms

class RequestLogMiddleware
{
    public static function log(): void
    {
        $status = Flight::response()->status();
        $ms = round((microtime(true) - $_SERVER['REQUEST_TIME_FLOAT']) * 1000);

        Logger::info(Logger::requestLine($status) . " {$ms}ms");
    }
}
