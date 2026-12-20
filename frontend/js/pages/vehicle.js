// Vehicle details page (#/vehicle?id=3):
// vehicle and brand, reviews, factory specs from the external API, test drive booking and new review.
pages.vehicle = async (params) => {
  const id = Number(params.id);
  if (!id) {
    location.hash = '#/vehicles';
    return;
  }

  const vehicle = await api.get(`/vehicles/${id}`);
  const brand = await api.get(`/brands/${vehicle.brand_id}`);
  document.getElementById('vTitle').textContent = `${vehicle.year} ${brand.name} ${vehicle.model}`;
  document.getElementById('vInfo').innerHTML =
    `${miles(vehicle.mileage)} &middot; ${money(vehicle.price)} &middot; ${esc(capitalize(vehicle.status))} &middot; VIN ${esc(vehicle.vin)}`;

  loadReviews(id);
  loadSpecs(id);

  if (vehicle.status === 'sold') {
    document.getElementById('tdDate').disabled = true;
    document.getElementById('bookBtn').disabled = true;
    document.getElementById('bookBtn').textContent = 'This vehicle is sold';
  }

  document.getElementById('bookForm').addEventListener('submit', async e => {
    e.preventDefault();
    try {
      await api.post('/test-drives', { vehicle_id: id, scheduled_at: document.getElementById('tdDate').value });
      showMessage('Test drive booked. You can see it on your dashboard.', 'success');
      e.target.reset();
    } catch (error) {
      handleError(error);
    }
  });

  document.getElementById('reviewForm').addEventListener('submit', async e => {
    e.preventDefault();
    try {
      await api.post('/reviews', {
        vehicle_id: id,
        rating: Number(document.getElementById('reviewRating').value),
        comment: document.getElementById('reviewComment').value
      });
      showMessage('Thank you for your review!', 'success');
      e.target.reset();
      loadReviews(id);
    } catch (error) {
      handleError(error);
    }
  });
};

async function loadReviews(vehicleId) {
  const box = document.getElementById('vReviews');
  try {
    const reviews = (await api.get('/reviews')).filter(r => r.vehicle_id === vehicleId);
    box.innerHTML = reviews.length === 0
      ? '<p class="text-muted">No reviews yet.</p>'
      : reviews.map(r => `
        <div class="card mb-2"><div class="card-body py-2">
          <strong>${esc(r.user_name)}</strong> &middot; ${r.rating}/5
          <span class="small text-muted">&middot; ${esc(shortDate(r.created_at))}</span><br>${esc(r.comment ?? '')}
        </div></div>`).join('');
  } catch (error) {
    box.innerHTML = '<p class="text-danger">Reviews could not be loaded.</p>';
  }
}

// External API feature. Guests are asked to log in; if the API is down the backend
// returns a friendly 503 message, which is shown inside the card.
async function loadSpecs(vehicleId) {
  const box = document.getElementById('vSpecs');
  if (!auth.isLoggedIn()) {
    box.innerHTML = '<p class="small mb-0"><a href="#/login">Log in</a> to see the factory specs.</p>';
    return;
  }
  try {
    const s = await api.get(`/vehicles/${vehicleId}/specs`);
    const rows = [
      ['Make / model', `${s.make ?? ''} ${s.model ?? ''}`], ['Model year', s.model_year], ['Body class', s.body_class],
      ['Engine', s.engine], ['Fuel', s.fuel_type], ['Drive type', s.drive_type],
      ['Plant', [s.plant_city, s.plant_country].filter(Boolean).join(', ')]
    ];
    box.innerHTML = `<table class="table table-sm mb-0">${rows.map(([label, value]) =>
      `<tr><th>${label}</th><td>${esc(value || '—')}</td></tr>`).join('')}</table>
      ${s.note ? `<p class="small text-muted mt-2 mb-0">Note from NHTSA: ${esc(s.note)}</p>` : ''}`;
  } catch (error) {
    box.innerHTML = `<p class="small text-muted mb-0">${esc(error.message)}</p>`;
  }
}
