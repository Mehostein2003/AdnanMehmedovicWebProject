// Vehicles page: GET /brands and GET /vehicles, shown as cards with a brand and model filter.
pages.vehicles = async () => {
  const [brands, vehicles] = await Promise.all([api.get('/brands'), api.get('/vehicles')]);

  document.getElementById('filterBrand').innerHTML +=
    options(brands, 'id', b => b.name);

  const render = () => {
    const brandId = document.getElementById('filterBrand').value;
    const search = document.getElementById('filterModel').value.trim().toLowerCase();
    const shown = vehicles.filter(v =>
      (brandId === '' || v.brand_id === Number(brandId)) &&
      v.model.toLowerCase().includes(search));

    document.getElementById('vehicleList').innerHTML = shown.length === 0
      ? '<p class="text-muted">No vehicles match your filter.</p>'
      : shown.map(v => `
        <div class="col-md-6 col-lg-4"><div class="card h-100">
          <div class="ph"><i class="fas fa-car"></i></div>
          <div class="card-body">
            <h5>${esc(vehicleName(v, brands))}</h5>
            <p class="text-muted mb-2">${miles(v.mileage)} &middot; ${money(v.price)}
              <span class="badge ${v.status === 'sold' ? 'text-bg-secondary' : 'text-bg-success'} ms-1">${esc(capitalize(v.status))}</span></p>
            <a class="btn btn-outline-primary btn-sm" href="#/vehicle?id=${v.id}">View details</a>
          </div>
        </div></div>`).join('');
  };

  document.getElementById('vehicleFilter').addEventListener('submit', e => { e.preventDefault(); render(); });
  document.getElementById('filterBrand').addEventListener('change', render);
  document.getElementById('filterModel').addEventListener('input', render);
  render();
};
