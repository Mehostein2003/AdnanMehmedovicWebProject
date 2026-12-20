<?php
// Reviews: CRUD routes.
// Access: everyone can read. Logged-in users write reviews and change or delete their own
// (checked in ReviewService). Admins can change and delete every review.

Flight::route('GET /reviews', function () {
    Flight::json(Flight::reviewService()->getAll());
});

Flight::route('GET /reviews/@id:[0-9]+', function ($id) {
    Flight::json(Flight::reviewService()->getById((int) $id));
});

Flight::route('POST /reviews', function () {
    Flight::json(Flight::reviewService()->create(jsonBody(), currentUser()), 201);
})->addMiddleware(new AuthMiddleware());

Flight::route('PUT /reviews/@id:[0-9]+', function ($id) {
    Flight::json(Flight::reviewService()->update((int) $id, jsonBody(), currentUser()));
})->addMiddleware(new AuthMiddleware());

Flight::route('DELETE /reviews/@id:[0-9]+', function ($id) {
    Flight::reviewService()->delete((int) $id, currentUser());
    Flight::json(['message' => 'Review deleted.']);
})->addMiddleware(new AuthMiddleware());
