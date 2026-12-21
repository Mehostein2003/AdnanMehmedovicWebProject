<?php
// Writes one line per event to backend/logs/info.log or backend/logs/error.log.
// Example lines:
//   [2026-12-01 14:05:12] INFO GET /vehicles 200 user=12 role=admin 35ms
//   [2026-12-01 14:05:13] ERROR POST /vehicles 500 user=12 role=admin PDOException: ... (VehicleDao.php:42)
// The logs folder is git-ignored.

class Logger
{
    public static function info(string $message): void
    {
        self::write('info.log', 'INFO', $message);
    }

    public static function error(string $message): void
    {
        self::write('error.log', 'ERROR', $message);
    }

    // "GET /vehicles 401 user=12 role=admin": the start of a request log line.
    // Uses the user that the AuthMiddleware stored, or "guest" if there is none.
    public static function requestLine(int $status): string
    {
        $request = Flight::request();
        $user = Flight::get('user');
        $who = $user === null
            ? 'user=guest'
            : 'user=' . $user['id'] . ' role=' . $user['role'];

        return $request->method . ' ' . $request->url . ' ' . $status . ' ' . $who;
    }

    private static function write(string $file, string $level, string $message): void
    {
        $dir = __DIR__ . '/../logs';
        if (!is_dir($dir)) {
            @mkdir($dir, 0775, true);
        }
        // New lines in a message (for example from an exception) would break the one-line format.
        $message = str_replace(["\r", "\n"], ' ', $message);
        $line = sprintf("[%s] %s %s\n", date('Y-m-d H:i:s'), $level, $message);
        // @: a logging failure must never break the API response.
        @file_put_contents($dir . '/' . $file, $line, FILE_APPEND | LOCK_EX);
    }
}
