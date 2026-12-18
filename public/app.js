// Cấu hình cho từng bảng: tên hiển thị, cột trong bảng, trường trong form
const RESOURCES = {
  books: {
    label: 'Sách',
    columns: [
      ['id', 'ID'], ['title', 'Tên sách'], ['author_name', 'Tác giả'],
      ['category_name', 'Thể loại'], ['quantity', 'Số lượng'],
    ],
    fields: [
      { name: 'title', label: 'Tên sách', required: true },
      { name: 'author_id', label: 'Tác giả', type: 'select', source: 'authors' },
      { name: 'category_id', label: 'Thể loại', type: 'select', source: 'categories' },
      { name: 'quantity', label: 'Số lượng', type: 'number', min: 0 },
    ],
  },
  authors: {
    label: 'Tác giả',
    columns: [['id', 'ID'], ['name', 'Tên tác giả'], ['email', 'Email']],
    fields: [
      { name: 'name', label: 'Tên tác giả', required: true },
      { name: 'email', label: 'Email', type: 'email' },
    ],
  },
  categories: {
    label: 'Thể loại',
    columns: [['id', 'ID'], ['name', 'Tên thể loại'], ['description', 'Mô tả']],
    fields: [
      { name: 'name', label: 'Tên thể loại', required: true },
      { name: 'description', label: 'Mô tả', type: 'textarea' },
    ],
  },
  publishers: {
    label: 'Nhà xuất bản',
    columns: [['id', 'ID'], ['name', 'Tên NXB'], ['email', 'Email']],
    fields: [
      { name: 'name', label: 'Tên NXB', required: true },
      { name: 'email', label: 'Email', type: 'email' },
    ],
  },
};

let current = 'books';
let rows = [];
let editingId = null;

const $ = (id) => document.getElementById(id);

// ---------- Gọi API ----------
async function api(method, path, body) {
  const res = await fetch('/api/' + path, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || 'Lỗi ' + res.status);
  return data;
}

function toast(msg, ok = true) {
  const el = $('toast');
  el.textContent = msg;
  el.className = 'show ' + (ok ? 'ok' : 'err');
  clearTimeout(el._t);
  el._t = setTimeout(() => (el.className = ''), 2500);
}

function escapeHtml(v) {
  return String(v ?? '').replace(/[&<>"']/g, (c) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

// ---------- Tabs ----------
function renderTabs() {
  $('tabs').innerHTML = Object.entries(RESOURCES)
    .map(([key, r]) => `<button data-key="${key}" class="${key === current ? 'active' : ''}">${r.label}</button>`)
    .join('');
}

$('tabs').addEventListener('click', (e) => {
  const key = e.target.dataset.key;
  if (!key || key === current) return;
  current = key;
  $('search').value = '';
  renderTabs();
  loadAll();
});

// ---------- Form ----------
async function renderForm(item = null) {
  const res = RESOURCES[current];
  editingId = item ? item.id : null;
  $('form-title').textContent = (item ? 'Sửa ' : 'Thêm ') + res.label.toLowerCase() + (item ? ` #${item.id}` : '');

  // Lấy dữ liệu cho các ô chọn (tác giả, thể loại)
  const options = {};
  for (const f of res.fields.filter((f) => f.type === 'select')) {
    options[f.name] = await api('GET', f.source);
  }

  const html = res.fields.map((f) => {
    const val = item ? item[f.name] ?? '' : '';
    let input;
    if (f.type === 'select') {
      input = `<select name="${f.name}" required>
        <option value="">-- Chọn --</option>
        ${options[f.name].map((o) =>
          `<option value="${o.id}" ${o.id === val ? 'selected' : ''}>${escapeHtml(o.name)}</option>`).join('')}
      </select>`;
    } else if (f.type === 'textarea') {
      input = `<textarea name="${f.name}" rows="3">${escapeHtml(val)}</textarea>`;
    } else {
      input = `<input name="${f.name}" type="${f.type || 'text'}" value="${escapeHtml(val)}"
        ${f.required ? 'required' : ''} ${f.min != null ? `min="${f.min}"` : ''}>`;
    }
    return `<label>${f.label}${f.required || f.type === 'select' ? ' *' : ''}</label>${input}`;
  }).join('');

  $('form').innerHTML = html + `
    <div class="form-actions">
      <button type="submit" class="btn btn-primary">${item ? 'Cập nhật' : 'Thêm mới'}</button>
      <button type="button" class="btn btn-light" id="btn-cancel">${item ? 'Hủy' : 'Xóa trắng'}</button>
    </div>`;
  $('btn-cancel').onclick = () => renderForm();
}

$('form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const body = {};
  for (const f of RESOURCES[current].fields) {
    let v = e.target.elements[f.name].value.trim();
    if (f.type === 'select' || f.type === 'number') v = v === '' ? null : Number(v);
    body[f.name] = v === '' ? null : v;
  }
  try {
    if (editingId) {
      await api('PUT', `${current}/${editingId}`, body);
      toast('Cập nhật thành công');
    } else {
      await api('POST', current, body);
      toast('Thêm mới thành công');
    }
    await loadAll();
  } catch (err) {
    toast(err.message, false);
  }
});

// ---------- Danh sách ----------
function renderTable() {
  const res = RESOURCES[current];
  const q = $('search').value.trim().toLowerCase();
  const list = q
    ? rows.filter((r) => res.columns.some(([k]) => String(r[k] ?? '').toLowerCase().includes(q)))
    : rows;

  $('list-title').textContent = `Danh sách ${res.label.toLowerCase()} (${list.length})`;
  $('thead').innerHTML = `<tr>${res.columns.map(([, l]) => `<th>${l}</th>`).join('')}<th></th></tr>`;
  $('tbody').innerHTML = list.length
    ? list.map((r) => `<tr>
        ${res.columns.map(([k]) => `<td>${escapeHtml(r[k])}</td>`).join('')}
        <td class="actions">
          <button class="btn btn-edit" data-edit="${r.id}">Sửa</button>
          <button class="btn btn-delete" data-del="${r.id}">Xóa</button>
        </td></tr>`).join('')
    : `<tr><td class="empty" colspan="${res.columns.length + 1}">Không có dữ liệu</td></tr>`;
}

$('tbody').addEventListener('click', async (e) => {
  const editId = e.target.dataset.edit;
  const delId = e.target.dataset.del;
  if (editId) {
    const item = rows.find((r) => r.id === Number(editId));
    renderForm(item);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  if (delId) {
    if (!confirm(`Xóa bản ghi #${delId}?`)) return;
    try {
      await api('DELETE', `${current}/${delId}`);
      toast('Xóa thành công');
      await loadAll();
    } catch (err) {
      toast(err.message, false);
    }
  }
});

$('search').addEventListener('input', renderTable);

async function loadAll() {
  try {
    rows = await api('GET', current);
    renderTable();
    await renderForm();
  } catch (err) {
    toast(err.message, false);
  }
}

renderTabs();
loadAll();
