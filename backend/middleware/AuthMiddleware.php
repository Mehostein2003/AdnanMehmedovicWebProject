<?php
// Authentication middleware: added to every protected route with ->addMiddleware(new AuthMiddleware()).
// Reads "Authorization: Bearer <token>", verifies the JWT and stores the user with Flight::set('user', ...).
// Missing, invalid or expired token -> 401 (the ErrorHandler sends the JSON and logs it).

class AuthMiddleware
{
    public function before(array $params): void
    {
        $header = Flight::request()->getHeader('Authorization');
        if ($header === '') {
            // Apache can pass the header under this name after the rewrite in .htaccess.
            $header = $_SERVER['REDIRECT_HTTP_AUTHORIZATION'] ?? '';
        }

        if (!preg_match('/^Bearer\s+(\S+)$/i', $header, $matches)) {
            throw new ServiceException('You need to log in to do this.', 401);
        }

        $user = Flight::authService()->verifyToken($matches[1]);
        Flight::set('user', $user);
    }
}
