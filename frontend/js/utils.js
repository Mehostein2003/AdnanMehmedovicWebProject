// Small helpers shared by all pages.

// Page controllers register themselves here (pages.vehicles = ...); router.js calls them.
const pages = {};

// Escapes text before it is put into HTML, so data from the API (for example a review
// comment) can never inject HTML or scripts.
function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, c =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}

function money(value) {
  return Number(value).toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
}

function miles(value) {
  return Number(value).toLocaleString('en-US') + ' mi';
}

// "2026-11-05 10:00:00" -> "2026-11-05 10:00"
function shortDate(value) {
  return String(value ?? '').slice(0, 16);
}

// "2026-11-05 10:00:00" -> "2026-11-05T10:00" (value for <input type="datetime-local">)
function toInputDate(value) {
  return String(value ?? '').slice(0, 16).replace(' ', 'T');
}

function capitalize(text) {
  return text ? text.charAt(0).toUpperCase() + text.slice(1) : '';
}

// Shows a Bootstrap alert in the top right corner for a few seconds.
function showMessage(text, type = 'info') {
  const box = document.createElement('div');
  box.className = `alert alert-${type} alert-dismissible fade show shadow-sm`;
  box.innerHTML = `${esc(text)}<button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>`;
  document.getElementById('messages').appendChild(box);
  setTimeout(() => box.remove(), 6000);
}

// Shows an API error. 401 and 403 were already shown by api.js (handled = true).
// Validation errors (400) list the message of every invalid field.
function handleError(error) {
  if (error.handled) return;
  let text = error.message;
  if (error.details) {
    text += ' ' + Object.values(error.details).join(' ');
  }
  showMessage(text, 'danger');
}

// Builds <option> tags. items: array of objects, valueKey: the id field, label: function(item).
function options(items, valueKey, label, selected) {
  return items.map(item =>
    `<option value="${esc(item[valueKey])}" ${String(item[valueKey]) === String(selected) ? 'selected' : ''}>${esc(label(item))}</option>`
  ).join('');
}

// "2019 Toyota Camry" from a vehicle and the list of brands.
function vehicleName(vehicle, brands) {
  if (!vehicle) return 'Unknown vehicle';
  const brand = brands.find(b => b.id === vehicle.brand_id);
  return `${vehicle.year} ${brand ? brand.name : ''} ${vehicle.model}`;
}
