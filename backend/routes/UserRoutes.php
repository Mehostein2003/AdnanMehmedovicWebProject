<?php
// Users: CRUD routes. A route reads the request, calls the service and returns JSON.
// No SQL and no business logic here.
// Access: admin only. Users manage their own account with /auth/me.

Flight::route('GET /users', function () {
    Flight::json(Flight::userService()->getAll());
})->addMiddleware([new AuthMiddleware(), new RoleMiddleware('admin')]);

Flight::route('GET /users/@id:[0-9]+', function ($id) {
    Flight::json(Flight::userService()->getById((int) $id));
})->addMiddleware([new AuthMiddleware(), new RoleMiddleware('admin')]);

Flight::route('POST /users', function () {
    Flight::json(Flight::userService()->create(jsonBody()), 201);
})->addMiddleware([new AuthMiddleware(), new RoleMiddleware('admin')]);

Flight::route('PUT /users/@id:[0-9]+', function ($id) {
    Flight::json(Flight::userService()->update((int) $id, jsonBody()));
})->addMiddleware([new AuthMiddleware(), new RoleMiddleware('admin')]);

Flight::route('DELETE /users/@id:[0-9]+', function ($id) {
    Flight::userService()->delete((int) $id, currentUser());
    Flight::json(['message' => 'User deleted.']);
})->addMiddleware([new AuthMiddleware(), new RoleMiddleware('admin')]);
