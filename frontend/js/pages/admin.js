// Admin panel: full CRUD for all five entities through the REST API.
// Every entity is described once in adminEntities (table columns and form fields);
// the same code then draws the tables, the add / edit dialog and the delete buttons.

// Data loaded from the API; used for the tables and for the dropdowns in the forms.
const adminData = { brands: [], vehicles: [], 'test-drives': [], reviews: [], users: [] };

const adminEntities = {
  brands: {
    label: 'brand',
    columns: [['ID', b => b.id], ['Name', b => b.name], ['Country', b => b.country]],
    fields: () => [
      { name: 'name', label: 'Name' },
      { name: 'country', label: 'Country' }
    ]
  },
  vehicles: {
    label: 'vehicle',
    columns: [
      ['ID', v => v.id], ['Vehicle', v => vehicleName(v, adminData.brands)], ['Price', v => money(v.price)],
      ['Mileage', v => miles(v.mileage)], ['VIN', v => v.vin], ['Status', v => capitalize(v.status)]
    ],
    fields: () => [
      { name: 'brand_id', label: 'Brand', type: 'select', options: () => options(adminData.brands, 'id', b => b.name) },
      { name: 'model', label: 'Model' },
      { name: 'year', label: 'Year', type: 'number' },
      { name: 'price', label: 'Price (USD)', type: 'number', step: '0.01' },
      { name: 'mileage', label: 'Mileage (mi)', type: 'number' },
      { name: 'vin', label: 'VIN (17 characters)' },
      { name: 'status', label: 'Status', type: 'select', choices: ['available', 'sold'] }
    ]
  },
  'test-drives': {
    label: 'test drive',
    columns: [
      ['ID', d => d.id], ['User', d => userName(d.user_id)],
      ['Vehicle', d => vehicleName(adminData.vehicles.find(v => v.id === d.vehicle_id), adminData.brands)],
      ['Date', d => shortDate(d.scheduled_at)], ['Status', d => capitalize(d.status)]
    ],
    // The user and the vehicle of a test drive cannot be changed later (see TestDriveService).
    fields: isEdit => [
      ...(isEdit ? [] : [
        { name: 'user_id', label: 'User', type: 'select', options: () => options(adminData.users, 'id', u => `${u.name} (${u.email})`) },
        { name: 'vehicle_id', label: 'Vehicle', type: 'select', options: vehicleOptions }
      ]),
      { name: 'scheduled_at', label: 'Date and time', type: 'datetime-local' },
      { name: 'status', label: 'Status', type: 'select', choices: ['pending', 'approved', 'cancelled'] }
    ],
    // Extra button: approve a pending test drive in one click.
    extraButton: d => d.status === 'pending'
      ? `<button class="btn btn-sm btn-primary" data-approve="${d.id}">Approve</button>` : ''
  },
  reviews: {
    label: 'review',
    columns: [
      ['ID', r => r.id], ['User', r => r.user_name],
      ['Vehicle', r => vehicleName(adminData.vehicles.find(v => v.id === r.vehicle_id), adminData.brands)],
      ['Rating', r => r.rating], ['Comment', r => r.comment ?? '']
    ],
    // The author and the vehicle of a review cannot be changed later (see ReviewService).
    fields: isEdit => [
      ...(isEdit ? [] : [
        { name: 'user_id', label: 'User', type: 'select', options: () => options(adminData.users, 'id', u => `${u.name} (${u.email})`) },
        { name: 'vehicle_id', label: 'Vehicle', type: 'select', options: vehicleOptions }
      ]),
      { name: 'rating', label: 'Rating (1-5)', type: 'number' },
      { name: 'comment', label: 'Comment', type: 'textarea', optional: true }
    ]
  },
  users: {
    label: 'user',
    columns: [['ID', u => u.id], ['Name', u => u.name], ['Email', u => u.email], ['Role', u => u.role], ['Created', u => shortDate(u.created_at)]],
    fields: isEdit => [
      { name: 'name', label: 'Full name' },
      { name: 'email', label: 'Email', type: 'email' },
      // On edit an empty password means "keep the current password".
      { name: 'password', label: isEdit ? 'New password (leave empty to keep)' : 'Password', type: 'password', optional: isEdit },
      { name: 'role', label: 'Role', type: 'select', choices: ['customer', 'admin'] }
    ]
  }
};

function userName(id) {
  return adminData.users.find(u => u.id === id)?.name ?? `User ${id}`;
}

function vehicleOptions() {
  return options(adminData.vehicles, 'id', v => vehicleName(v, adminData.brands));
}

pages.admin = async () => {
  const modal = new bootstrap.Modal(document.getElementById('adminModal'));
  let editing = null; // { entity, id } of the record in the dialog (id null = new record)

  async function load() {
    const keys = Object.keys(adminData);
    const results = await Promise.all(keys.map(key => api.get('/' + key)));
    keys.forEach((key, i) => { adminData[key] = results[i]; });
    keys.forEach(renderTable);
    renderStats();
  }

  function renderStats() {
    const ratings = adminData.reviews.map(r => r.rating);
    document.getElementById('statAvailable').textContent = adminData.vehicles.filter(v => v.status === 'available').length;
    document.getElementById('statPending').textContent = adminData['test-drives'].filter(d => d.status === 'pending').length;
    document.getElementById('statUsers').textContent = adminData.users.length;
    document.getElementById('statRating').textContent = ratings.length
      ? (ratings.reduce((a, b) => a + b, 0) / ratings.length).toFixed(1) : '-';
  }

  function renderTable(key) {
    const entity = adminEntities[key];
    const rows = adminData[key].map(item => `<tr>
        ${entity.columns.map(([, value]) => `<td>${esc(value(item))}</td>`).join('')}
        <td class="text-nowrap">${entity.extraButton ? entity.extraButton(item) : ''}
          <button class="btn btn-sm btn-outline-primary" data-edit="${key}" data-id="${item.id}">Edit</button>
          <button class="btn btn-sm btn-outline-primary" data-delete="${key}" data-id="${item.id}">Delete</button></td>
      </tr>`).join('');

    document.getElementById('t-' + key).innerHTML = `
      <button class="btn btn-primary btn-sm mb-2" data-add="${key}">Add ${entity.label}</button>
      <div class="table-responsive"><table class="table table-striped bg-white align-middle">
        <thead><tr>${entity.columns.map(([title]) => `<th>${title}</th>`).join('')}<th></th></tr></thead>
        <tbody>${rows || `<tr><td colspan="${entity.columns.length + 1}" class="text-muted">No records.</td></tr>`}</tbody>
      </table></div>`;
  }

  // Builds the form fields of the dialog. item = record to edit, or null for a new one.
  function openForm(key, item) {
    const entity = adminEntities[key];
    editing = { key, id: item ? item.id : null, item };
    document.getElementById('adminModalTitle').textContent = `${item ? 'Edit' : 'Add'} ${entity.label}`;

    document.getElementById('adminFields').innerHTML = entity.fields(item !== null).map(f => {
      let value = item ? (item[f.name] ?? '') : '';
      if (f.type === 'datetime-local') value = toInputDate(value);
      if (f.type === 'password') value = '';
      const id = 'f_' + f.name;
      const required = f.optional ? '' : 'required';
      let input;
      if (f.type === 'select') {
        const opts = f.choices
          ? f.choices.map(c => `<option value="${c}" ${c === value ? 'selected' : ''}>${capitalize(c)}</option>`).join('')
          : f.options();
        input = `<select class="form-select" id="${id}" name="${f.name}" ${required}>${opts}</select>`;
      } else if (f.type === 'textarea') {
        input = `<textarea class="form-control" id="${id}" name="${f.name}" rows="3">${esc(value)}</textarea>`;
      } else {
        input = `<input class="form-control" id="${id}" name="${f.name}" type="${f.type || 'text'}" ${f.step ? `step="${f.step}"` : ''} value="${esc(value)}" ${required}>`;
      }
      return `<div class="mb-3"><label class="form-label" for="${id}">${f.label}</label>${input}</div>`;
    }).join('');

    // A select with options() has no "selected" yet: set the current value.
    if (item) {
      entity.fields(true).filter(f => f.options).forEach(f => {
        document.getElementById('f_' + f.name).value = item[f.name];
      });
    }
    modal.show();
  }

  // Reads the dialog into a JSON object for the API.
  // On edit only the changed fields are sent (PUT accepts partial updates), so for example
  // approving a past test drive does not fail on "scheduled_at must be in the future".
  function readForm() {
    const data = {};
    adminEntities[editing.key].fields(editing.id !== null).forEach(f => {
      const value = document.getElementById('f_' + f.name).value;
      if (f.type === 'password' && value === '') return; // keep the current password
      if (editing.item) {
        const original = f.type === 'datetime-local'
          ? toInputDate(editing.item[f.name])
          : String(editing.item[f.name] ?? '');
        if (value === original) return;
      }
      const isNumber = f.type === 'number' || f.name.endsWith('_id');
      data[f.name] = isNumber && value !== '' ? Number(value) : value;
    });
    return data;
  }

  document.getElementById('adminForm').addEventListener('submit', async e => {
    e.preventDefault();
    const path = '/' + editing.key;
    try {
      const data = readForm();
      if (editing.id === null) {
        await api.post(path, data);
      } else if (Object.keys(data).length === 0) {
        modal.hide(); // nothing was changed
        return;
      } else {
        await api.put(`${path}/${editing.id}`, data);
      }
      modal.hide();
      showMessage(`${capitalize(adminEntities[editing.key].label)} saved.`, 'success');
      await load();
    } catch (error) {
      handleError(error);
    }
  });

  // One click handler for all Add / Edit / Delete / Approve buttons.
  document.getElementById('adminPage').addEventListener('click', async e => {
    const btn = e.target.closest('button');
    if (!btn) return;
    const id = Number(btn.dataset.id);
    try {
      if (btn.dataset.add) {
        openForm(btn.dataset.add, null);
      } else if (btn.dataset.edit) {
        openForm(btn.dataset.edit, adminData[btn.dataset.edit].find(item => item.id === id));
      } else if (btn.dataset.delete) {
        const key = btn.dataset.delete;
        if (!confirm(`Delete this ${adminEntities[key].label}?`)) return;
        await api.del(`/${key}/${id}`);
        showMessage(`${capitalize(adminEntities[key].label)} deleted.`, 'success');
        await load();
      } else if (btn.dataset.approve) {
        await api.put(`/test-drives/${btn.dataset.approve}`, { status: 'approved' });
        showMessage('Test drive approved.', 'success');
        await load();
      }
    } catch (error) {
      handleError(error);
    }
  });

  await load();
};
