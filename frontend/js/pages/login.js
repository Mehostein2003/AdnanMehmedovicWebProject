// Log in page: POST /auth/login, then save the token and open the right start page.
pages.login = () => {
  document.getElementById('loginForm').addEventListener('submit', async e => {
    e.preventDefault();
    try {
      const result = await api.post('/auth/login', {
        email: document.getElementById('loginEmail').value,
        password: document.getElementById('loginPassword').value
      });
      auth.save(result);
      showMessage(`Welcome back, ${result.user.name}!`, 'success');
      location.hash = result.user.role === 'admin' ? '#/admin' : '#/dashboard';
    } catch (error) {
      handleError(error);
    }
  });
};
