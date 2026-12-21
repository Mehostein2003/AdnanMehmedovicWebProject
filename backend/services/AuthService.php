<?php
require_once __DIR__ . '/BaseService.php';
require_once __DIR__ . '/UserService.php';
require_once __DIR__ . '/../dao/UserDao.php';
require_once __DIR__ . '/../utils/Logger.php';

use Firebase\JWT\JWT;
use Firebase\JWT\Key;

// Register, log in, and create / check JWT tokens.
// The JWT secret and the token lifetime come from backend/config/config.php ('jwt').
class AuthService extends BaseService
{
    private UserDao $users;
    private UserService $userService;
    private string $secret;
    private int $expiresIn;

    public function __construct()
    {
        $this->users = new UserDao();
        $this->userService = new UserService();

        $configFile = __DIR__ . '/../config/config.php';
        $config = file_exists($configFile) ? (require $configFile) : [];
        $jwt = $config['jwt'] ?? [];

        // HS256 needs a secret of at least 32 characters. Without one the API cannot issue tokens.
        if (!isset($jwt['secret']) || strlen($jwt['secret']) < 32) {
            throw new RuntimeException('JWT secret is missing or shorter than 32 characters in config.php.');
        }
        $this->secret = $jwt['secret'];
        $this->expiresIn = (int) ($jwt['expires_in'] ?? 86400);
    }

    // New accounts are always customers; only an admin can create another admin (POST /users).
    public function register(array $data): array
    {
        unset($data['role']);
        $user = $this->userService->create($data);

        Logger::info("registration user={$user['id']} role={$user['role']} email={$user['email']}");
        return $this->issueToken($user);
    }

    public function login(array $data): array
    {
        $email = is_string($data['email'] ?? null) ? strtolower(trim($data['email'])) : '';
        $password = is_string($data['password'] ?? null) ? $data['password'] : '';

        if ($email === '' || $password === '') {
            throw $this->invalid(['email' => 'email and password are required.']);
        }

        $user = $this->users->getByEmail($email);
        // Same message for "no such user" and "wrong password", so emails cannot be guessed.
        if ($user === null || !password_verify($password, $user['password_hash'])) {
            Logger::error("failed login email=$email ip=" . Flight::request()->ip);
            throw new ServiceException('Wrong email or password.', 401);
        }

        $user = $this->userService->getById((int) $user['id']); // without password_hash
        Logger::info("login user={$user['id']} role={$user['role']}");
        return $this->issueToken($user);
    }

    // Checks the signature and the expiry time. Returns the user stored in the token.
    public function verifyToken(string $token): array
    {
        try {
            $payload = JWT::decode($token, new Key($this->secret, 'HS256'));
        } catch (Firebase\JWT\ExpiredException $e) {
            throw new ServiceException('Your session has expired. Please log in again.', 401);
        } catch (Throwable $e) {
            throw new ServiceException('Invalid token. Please log in again.', 401);
        }

        return [
            'id'    => (int) $payload->user->id,
            'name'  => $payload->user->name,
            'email' => $payload->user->email,
            'role'  => $payload->user->role,
        ];
    }

    private function issueToken(array $user): array
    {
        $now = time();
        $payload = [
            'iat'  => $now,
            'exp'  => $now + $this->expiresIn,
            'user' => [
                'id'    => $user['id'],
                'name'  => $user['name'],
                'email' => $user['email'],
                'role'  => $user['role'],
            ],
        ];

        return [
            'token'      => JWT::encode($payload, $this->secret, 'HS256'),
            'expires_at' => date('Y-m-d H:i:s', $payload['exp']),
            'user'       => $user,
        ];
    }
}
