<?php
// Authorization middleware: a reusable role check.
// Always add it after AuthMiddleware, for example:
//   ->addMiddleware([new AuthMiddleware(), new RoleMiddleware('admin')])
// A user whose role is not in the list gets 403.

class RoleMiddleware
{
    private array $roles;

    public function __construct(string ...$roles)
    {
        $this->roles = $roles;
    }

    public function before(array $params): void
    {
        $user = Flight::get('user');
        if ($user === null || !in_array($user['role'], $this->roles, true)) {
            throw new ServiceException('You do not have permission to do this.', 403);
        }
    }
}
