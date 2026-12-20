<?php
// Test drives: CRUD routes. The URL uses a hyphen: /test-drives.
// Access: logged in. Customers see, book and cancel only their own test drives
// (checked in TestDriveService). Admins see and change all of them. Only admins delete.

Flight::route('GET /test-drives', function () {
    Flight::json(Flight::testDriveService()->getAllFor(currentUser()));
})->addMiddleware(new AuthMiddleware());

Flight::route('GET /test-drives/@id:[0-9]+', function ($id) {
    Flight::json(Flight::testDriveService()->getByIdFor((int) $id, currentUser()));
})->addMiddleware(new AuthMiddleware());

Flight::route('POST /test-drives', function () {
    Flight::json(Flight::testDriveService()->create(jsonBody(), currentUser()), 201);
})->addMiddleware(new AuthMiddleware());

Flight::route('PUT /test-drives/@id:[0-9]+', function ($id) {
    Flight::json(Flight::testDriveService()->update((int) $id, jsonBody(), currentUser()));
})->addMiddleware(new AuthMiddleware());

Flight::route('DELETE /test-drives/@id:[0-9]+', function ($id) {
    Flight::testDriveService()->delete((int) $id);
    Flight::json(['message' => 'Test drive deleted.']);
})->addMiddleware([new AuthMiddleware(), new RoleMiddleware('admin')]);
