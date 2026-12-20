// Register page: POST /auth/register creates a customer account and returns a token (logged in at once).
pages.register = () => {
  document.getElementById('registerForm').addEventListener('submit', async e => {
    e.preventDefault();
    try {
      const result = await api.post('/auth/register', {
        name: document.getElementById('regName').value,
        email: document.getElementById('regEmail').value,
        password: document.getElementById('regPassword').value
      });
      auth.save(result);
      showMessage(`Welcome, ${result.user.name}! Your account is ready.`, 'success');
      location.hash = '#/dashboard';
    } catch (error) {
      handleError(error);
    }
  });
};
