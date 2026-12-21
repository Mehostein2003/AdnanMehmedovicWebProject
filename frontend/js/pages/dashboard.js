// Personal dashboard: the logged-in user's own test drives and reviews.
// GET /test-drives returns only the user's own test drives for customers (all for admins,
// so the list is filtered by user_id here). Reviews are public and filtered by user_id too.
pages.dashboard = async () => {
  const me = auth.getUser();
  document.getElementById('dashWelcome').textContent = `Welcome, ${me.name}. Signed in as ${me.role}.`;

  const modal = new bootstrap.Modal(document.getElementById('reviewModal'));
  let editingId = null;

  async function load() {
    const [drives, reviews, vehicles, brands] = await Promise.all([
      api.get('/test-drives'), api.get('/reviews'), api.get('/vehicles'), api.get('/brands')
    ]);
    const nameOf = vehicleId => vehicleName(vehicles.find(v => v.id === vehicleId), brands);
    const myDrives = drives.filter(d => d.user_id === me.id);
    const myReviews = reviews.filter(r => r.user_id === me.id);

    document.getElementById('statUpcoming').textContent =
      myDrives.filter(d => d.status !== 'cancelled' && new Date(d.scheduled_at.replace(' ', 'T')) > new Date()).length;
    document.getElementById('statReviews').textContent = myReviews.length;

    document.getElementById('myDrives').innerHTML = myDrives.length === 0
      ? '<tr><td colspan="4" class="text-muted">No test drives yet. <a href="#/vehicles">Find a vehicle</a>.</td></tr>'
      : myDrives.map(d => `<tr>
          <td><a href="#/vehicle?id=${d.vehicle_id}">${esc(nameOf(d.vehicle_id))}</a></td>
          <td>${esc(shortDate(d.scheduled_at))}</td>
          <td>${esc(capitalize(d.status))}</td>
          <td>${d.status !== 'cancelled' ? `<button class="btn btn-sm btn-outline-primary" data-cancel="${d.id}">Cancel</button>` : ''}</td>
        </tr>`).join('');

    document.getElementById('myReviews').innerHTML = myReviews.length === 0
      ? '<tr><td colspan="4" class="text-muted">No reviews yet.</td></tr>'
      : myReviews.map(r => `<tr>
          <td><a href="#/vehicle?id=${r.vehicle_id}">${esc(nameOf(r.vehicle_id))}</a></td>
          <td>${r.rating}</td>
          <td>${esc(r.comment ?? '')}</td>
          <td class="text-nowrap"><button class="btn btn-sm btn-outline-primary" data-edit="${r.id}" data-rating="${r.rating}" data-comment="${esc(r.comment ?? '')}">Edit</button>
            <button class="btn btn-sm btn-outline-primary" data-delete="${r.id}">Delete</button></td>
        </tr>`).join('');
  }

  // One click handler for all buttons in the tables (they are re-created on every load).
  // It is on the page element, which is replaced when the user leaves the page.
  document.getElementById('dashboardPage').addEventListener('click', async e => {
    const btn = e.target.closest('button');
    if (!btn) return;
    try {
      if (btn.dataset.cancel && confirm('Cancel this test drive?')) {
        await api.put(`/test-drives/${btn.dataset.cancel}`, { status: 'cancelled' });
        showMessage('Test drive cancelled.', 'success');
        await load();
      } else if (btn.dataset.edit) {
        editingId = btn.dataset.edit;
        document.getElementById('editRating').value = btn.dataset.rating;
        document.getElementById('editComment').value = btn.dataset.comment;
        modal.show();
      } else if (btn.dataset.delete && confirm('Delete this review?')) {
        await api.del(`/reviews/${btn.dataset.delete}`);
        showMessage('Review deleted.', 'success');
        await load();
      }
    } catch (error) {
      handleError(error);
    }
  });

  document.getElementById('reviewEditForm').addEventListener('submit', async e => {
    e.preventDefault();
    try {
      await api.put(`/reviews/${editingId}`, {
        rating: Number(document.getElementById('editRating').value),
        comment: document.getElementById('editComment').value
      });
      modal.hide();
      showMessage('Review updated.', 'success');
      await load();
    } catch (error) {
      handleError(error);
    }
  });

  await load();
};
