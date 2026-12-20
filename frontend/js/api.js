// AJAX helper: every call to the REST API goes through api.request().
//  - sends the JWT token in the Authorization header (if the user is logged in),
//  - returns the JSON of a successful response,
//  - throws an ApiError for an error response, after handling 401 and 403:
//      401 -> the session is cleared and the user is sent to the login page,
//      403 -> a "no permission" message is shown.

class ApiError extends Error {
  constructor(message, status, details) {
    super(message);
    this.status = status;
    this.details = details;
    this.handled = false; // true when api.js already showed the message
  }
}

const api = {
  async request(method, path, body) {
    const headers = { Accept: 'application/json' };
    const token = auth.getToken();
    if (token) headers.Authorization = 'Bearer ' + token;
    if (body !== undefined) headers['Content-Type'] = 'application/json';

    let response;
    try {
      response = await fetch(API_BASE + path, {
        method,
        headers,
        body: body === undefined ? undefined : JSON.stringify(body)
      });
    } catch (e) {
      throw new ApiError('Cannot reach the server. Please try again later.', 0);
    }

    const data = await response.json().catch(() => null);
    if (response.ok) return data;

    const error = new ApiError(data?.error || `Request failed (${response.status}).`, response.status, data?.details);

    // A failed login is a normal form error, not an expired session.
    if (response.status === 401 && path !== '/auth/login') {
      auth.clear();
      updateNav();
      showMessage(error.message, 'warning');
      error.handled = true;
      location.hash = '#/login';
    } else if (response.status === 403) {
      showMessage(error.message, 'danger');
      error.handled = true;
    }
    throw error;
  },

  get(path) { return this.request('GET', path); },
  post(path, body) { return this.request('POST', path, body); },
  put(path, body) { return this.request('PUT', path, body); },
  del(path) { return this.request('DELETE', path); }
};
