// Profile page: GET /auth/me fills the form, PUT /auth/me saves name, email and (optionally) a new password.
pages.profile = async () => {
  const me = await api.get('/auth/me');
  document.getElementById('pName').value = me.name;
  document.getElementById('pEmail').value = me.email;
  document.getElementById('pMeta').textContent = `Role: ${me.role} · member since ${shortDate(me.created_at).slice(0, 10)}`;

  document.getElementById('profileForm').addEventListener('submit', async e => {
    e.preventDefault();
    const data = {
      name: document.getElementById('pName').value,
      email: document.getElementById('pEmail').value
    };
    const password = document.getElementById('pPass').value;
    if (password !== '') data.password = password;

    try {
      const updated = await api.put('/auth/me', data);
      auth.setUser(updated);
      updateNav();
      document.getElementById('pPass').value = '';
      showMessage('Profile saved.', 'success');
    } catch (error) {
      handleError(error);
    }
  });
};
