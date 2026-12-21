<?php
// Authentication: register, log in, and the logged-in user's own profile.

// Public. Creates a customer account and logs it in (returns a token).
Flight::route('POST /auth/register', function () {
    Flight::json(Flight::authService()->register(jsonBody()), 201);
});

// Public. Returns a JWT token and the user.
Flight::route('POST /auth/login', function () {
    Flight::json(Flight::authService()->login(jsonBody()));
});

// Logged in. The current user's profile.
Flight::route('GET /auth/me', function () {
    Flight::json(Flight::userService()->getById(currentUser()['id']));
})->addMiddleware(new AuthMiddleware());

// Logged in. Change your own name, email or password (not your role).
Flight::route('PUT /auth/me', function () {
    Flight::json(Flight::userService()->updateProfile(currentUser()['id'], jsonBody()));
})->addMiddleware(new AuthMiddleware());
