const CATEGORY_OPTIONS = ['노트북', '모니터', '키보드', '마우스', '프린터', '태블릿', '모바일', '기타'];
const USAGE_OPTIONS = ['프로젝트용', '개발팀', '업무용', '고장', '기타'];

const ASSET_FIELD_DEFS = [
  { key: 'name', label: '이름', type: 'text', required: true },
  { key: 'category', label: '구분(종류)', type: 'list', options: CATEGORY_OPTIONS },
  { key: 'manufacturer', label: '제조사', type: 'text' },
  { key: 'model', label: '모델', type: 'text' },
  { key: 'purchase_date', label: '구입일자', type: 'date' },
  { key: 'serial_number', label: '일련번호(S/N)', type: 'text' },
  { key: 'spec', label: '스펙', type: 'textarea' },
  { key: 'note', label: '비고', type: 'textarea' },
];

const INVENTORY_FIELD_DEFS = [
  { key: 'category', label: '구분(종류)', type: 'list', options: CATEGORY_OPTIONS },
  { key: 'manufacturer', label: '제조사', type: 'text' },
  { key: 'model', label: '모델', type: 'text' },
  { key: 'purchase_date', label: '구입일자', type: 'date' },
  { key: 'serial_number', label: '일련번호(S/N)', type: 'text' },
  { key: 'spec', label: '스펙', type: 'textarea' },
  { key: 'usage_type', label: '구분(용도/상태)', type: 'list', options: USAGE_OPTIONS },
];

let assets = [];
let inventory = [];
let charts = {};
let modalContext = null; // { entity, id }

// ---------- Tabs ----------
document.querySelectorAll('.tab-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tab-btn').forEach((b) => b.classList.remove('active'));
    document.querySelectorAll('.tab-panel').forEach((p) => p.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById(`tab-${btn.dataset.tab}`).classList.add('active');
  });
});

// ---------- API helpers ----------
// 공개용 데모: 서버 대신 브라우저 메모리의 가상 데이터를 사용한다(새로고침하면 초기화).
const demoDb = (() => {
  const makers = ['가상전자', '샘플테크', '데모컴'];
  const cats = ['노트북', '모니터', '키보드', '마우스', '태블릿', '노트북', '모니터', '노트북'];
  const uses = ['프로젝트용', '개발팀', '업무용', '업무용', '고장', '기타'];
  const row = (i, pre) => ({
    id: i, category: cats[i % cats.length], manufacturer: makers[i % 3], model: `DEMO-${100 + i}`,
    purchase_date: `202${3 + (i % 3)}-${String((i % 12) + 1).padStart(2, '0')}-10`, serial_number: `${pre}-${String(i).padStart(4, '0')}`,
    spec: '예시 사양', created_time: String(1000 + i),
  });
  return {
    assets: Array.from({ length: 18 }, (_, k) => ({ ...row(k + 1, 'SAMPLE-A'), name: `가상직원 ${String((k % 12) + 1).padStart(2, '0')}`, note: '' })),
    inventory: Array.from({ length: 12 }, (_, k) => ({ ...row(k + 101, 'SAMPLE-B'), usage_type: uses[k % uses.length] })),
    next: 1000,
  };
})();
function demoStats() {
  const count = (rows, key) => {
    const m = new Map();
    rows.forEach((r) => m.set(r[key] || '미분류', (m.get(r[key] || '미분류') || 0) + 1));
    return [...m].map(([k, n]) => ({ [key]: k, count: n })).sort((x, y) => y.count - x.count);
  };
  const recent = (rows) => [...rows].sort((x, y) => Number(y.created_time) - Number(x.created_time)).slice(0, 5);
  const { assets: A, inventory: I } = demoDb;
  return {
    assetTotal: A.length, inventoryTotal: I.length, brokenCount: I.filter((i) => (i.usage_type || '').includes('고장')).length,
    assetByCategory: count(A, 'category'), inventoryByCategory: count(I, 'category'), inventoryByUsage: count(I, 'usage_type'),
    recentAssets: recent(A), recentInventory: recent(I),
  };
}
async function apiGet(url) {
  const key = url.split('/')[2];
  return key === 'stats' ? demoStats() : demoDb[key].map((r) => ({ ...r }));
}
async function apiSend(url, method, body) {
  const [, , key, id] = url.split('/');
  if (method === 'POST') { const n = ++demoDb.next; demoDb[key].push({ ...body, id: n, created_time: String(n + 1000) }); }
  if (method === 'PUT') Object.assign(demoDb[key].find((r) => r.id === Number(id)), body);
  if (method === 'DELETE') demoDb[key] = demoDb[key].filter((r) => r.id !== Number(id));
  return null;
}

// ---------- Load & render ----------
async function loadAll() {
  [assets, inventory] = await Promise.all([apiGet('/api/assets'), apiGet('/api/inventory')]);
  renderAssetTable();
  renderInventoryTable();
  populateFilters();
  await loadDashboard();
}

function populateFilters() {
  const assetCatSel = document.getElementById('asset-category-filter');
  const invCatSel = document.getElementById('inv-category-filter');
  const invUsageSel = document.getElementById('inv-usage-filter');

  const assetCats = [...new Set(assets.map((a) => a.category).filter(Boolean))];
  const invCats = [...new Set(inventory.map((i) => i.category).filter(Boolean))];
  const invUsages = [...new Set(inventory.map((i) => i.usage_type).filter(Boolean))];

  fillSelect(assetCatSel, assetCats, '전체 종류');
  fillSelect(invCatSel, invCats, '전체 종류');
  fillSelect(invUsageSel, invUsages, '전체 용도/상태');
}

function fillSelect(sel, values, allLabel) {
  const current = sel.value;
  sel.innerHTML = `<option value="">${allLabel}</option>` + values.map((v) => `<option value="${escapeHtml(v)}">${escapeHtml(v)}</option>`).join('');
  sel.value = current;
}

function escapeHtml(str) {
  if (str === null || str === undefined) return '';
  return String(str).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

// ---------- Asset table ----------
function renderAssetTable() {
  const search = document.getElementById('asset-search').value.trim().toLowerCase();
  const catFilter = document.getElementById('asset-category-filter').value;
  const tbody = document.querySelector('#asset-table tbody');

  const filtered = assets.filter((a) => {
    if (catFilter && a.category !== catFilter) return false;
    if (!search) return true;
    return [a.name, a.model, a.serial_number].some((v) => (v || '').toLowerCase().includes(search));
  });

  if (filtered.length === 0) {
    tbody.innerHTML = `<tr class="empty-row"><td colspan="9">표시할 자산이 없습니다.</td></tr>`;
    return;
  }

  tbody.innerHTML = filtered.map((a) => `
    <tr>
      <td>${escapeHtml(a.name)}</td>
      <td>${escapeHtml(a.category)}</td>
      <td>${escapeHtml(a.manufacturer)}</td>
      <td>${escapeHtml(a.model)}</td>
      <td>${escapeHtml(a.purchase_date)}</td>
      <td>${escapeHtml(a.serial_number)}</td>
      <td>${escapeHtml(a.spec)}</td>
      <td>${escapeHtml(a.note)}</td>
      <td>
        <button class="btn-icon" data-edit="assets" data-id="${a.id}">수정</button>
        <button class="btn-icon danger" data-del="assets" data-id="${a.id}">삭제</button>
      </td>
    </tr>
  `).join('');
}

// ---------- Inventory table ----------
function renderInventoryTable() {
  const search = document.getElementById('inv-search').value.trim().toLowerCase();
  const catFilter = document.getElementById('inv-category-filter').value;
  const usageFilter = document.getElementById('inv-usage-filter').value;
  const tbody = document.querySelector('#inv-table tbody');

  const filtered = inventory.filter((i) => {
    if (catFilter && i.category !== catFilter) return false;
    if (usageFilter && i.usage_type !== usageFilter) return false;
    if (!search) return true;
    return [i.model, i.serial_number].some((v) => (v || '').toLowerCase().includes(search));
  });

  if (filtered.length === 0) {
    tbody.innerHTML = `<tr class="empty-row"><td colspan="8">표시할 재고 장비가 없습니다.</td></tr>`;
    return;
  }

  tbody.innerHTML = filtered.map((i) => `
    <tr>
      <td>${escapeHtml(i.category)}</td>
      <td>${escapeHtml(i.manufacturer)}</td>
      <td>${escapeHtml(i.model)}</td>
      <td>${escapeHtml(i.purchase_date)}</td>
      <td>${escapeHtml(i.serial_number)}</td>
      <td>${escapeHtml(i.spec)}</td>
      <td>${escapeHtml(i.usage_type)}</td>
      <td>
        <button class="btn-icon" data-edit="inventory" data-id="${i.id}">수정</button>
        <button class="btn-icon danger" data-del="inventory" data-id="${i.id}">삭제</button>
      </td>
    </tr>
  `).join('');
}

// ---------- Filters/search events ----------
document.getElementById('asset-search').addEventListener('input', renderAssetTable);
document.getElementById('asset-category-filter').addEventListener('change', renderAssetTable);
document.getElementById('inv-search').addEventListener('input', renderInventoryTable);
document.getElementById('inv-category-filter').addEventListener('change', renderInventoryTable);
document.getElementById('inv-usage-filter').addEventListener('change', renderInventoryTable);

// ---------- Row action delegation ----------
document.querySelector('#asset-table tbody').addEventListener('click', handleRowClick);
document.querySelector('#inv-table tbody').addEventListener('click', handleRowClick);

async function handleRowClick(e) {
  const editBtn = e.target.closest('[data-edit]');
  const delBtn = e.target.closest('[data-del]');
  if (editBtn) {
    const entity = editBtn.dataset.edit;
    const id = Number(editBtn.dataset.id);
    const record = (entity === 'assets' ? assets : inventory).find((r) => r.id === id);
    openModal(entity, record);
  } else if (delBtn) {
    const entity = delBtn.dataset.del;
    const id = Number(delBtn.dataset.id);
    if (!confirm('이 항목을 삭제하시겠습니까?')) return;
    await apiSend(`/api/${entity}/${id}`, 'DELETE');
    await loadAll();
  }
}

// ---------- Modal ----------
const overlay = document.getElementById('modal-overlay');
const modalTitle = document.getElementById('modal-title');
const modalForm = document.getElementById('modal-form');

document.getElementById('asset-add-btn').addEventListener('click', () => openModal('assets', null));
document.getElementById('inv-add-btn').addEventListener('click', () => openModal('inventory', null));
document.getElementById('modal-cancel').addEventListener('click', closeModal);
overlay.addEventListener('click', (e) => { if (e.target === overlay) closeModal(); });

function openModal(entity, record) {
  modalContext = { entity, id: record ? record.id : null };
  const defs = entity === 'assets' ? ASSET_FIELD_DEFS : INVENTORY_FIELD_DEFS;
  modalTitle.textContent = record
    ? (entity === 'assets' ? '자산 수정' : '재고 장비 수정')
    : (entity === 'assets' ? '자산 추가' : '재고 장비 추가');

  modalForm.innerHTML = defs.map((f) => renderField(f, record ? record[f.key] : '')).join('');
  overlay.classList.add('active');
}

function renderField(f, value) {
  const v = escapeHtml(value);
  if (f.type === 'textarea') {
    return `<div class="form-field"><label>${f.label}</label><textarea name="${f.key}" rows="2">${v}</textarea></div>`;
  }
  if (f.type === 'list') {
    const listId = `dl-${f.key}`;
    return `
      <div class="form-field">
        <label>${f.label}</label>
        <input name="${f.key}" list="${listId}" value="${v}" ${f.required ? 'required' : ''}>
        <datalist id="${listId}">${f.options.map((o) => `<option value="${o}">`).join('')}</datalist>
      </div>`;
  }
  return `<div class="form-field"><label>${f.label}</label><input type="${f.type}" name="${f.key}" value="${v}" ${f.required ? 'required' : ''}></div>`;
}

function closeModal() {
  overlay.classList.remove('active');
  modalContext = null;
  modalForm.innerHTML = '';
}

modalForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const formData = new FormData(modalForm);
  const body = Object.fromEntries(formData.entries());
  const { entity, id } = modalContext;

  if (id) {
    await apiSend(`/api/${entity}/${id}`, 'PUT', body);
  } else {
    await apiSend(`/api/${entity}`, 'POST', body);
  }
  closeModal();
  await loadAll();
});

// ---------- Dashboard ----------
async function loadDashboard() {
  const stats = await apiGet('/api/stats');
  renderSummaryCards(stats);
  renderCharts(stats);
  renderRecent('recent-assets', stats.recentAssets, ['name', 'category', 'model']);
  renderRecent('recent-inventory', stats.recentInventory, ['category', 'model', 'usage_type']);
}

function renderSummaryCards(stats) {
  const cards = [
    { label: '총 지급 자산', value: stats.assetTotal },
    { label: '총 재고 장비', value: stats.inventoryTotal },
    { label: '고장 장비', value: stats.brokenCount, warn: true },
    { label: '전체 보유 장비', value: stats.assetTotal + stats.inventoryTotal },
  ];
  document.getElementById('summary-cards').innerHTML = cards.map((c) => `
    <div class="card ${c.warn ? 'warn' : ''}">
      <div class="label">${c.label}</div>
      <div class="value">${c.value}</div>
    </div>
  `).join('');
}

function renderRecent(elId, rows, fields) {
  const el = document.getElementById(elId);
  if (!rows.length) {
    el.innerHTML = `<tr><td>등록된 항목이 없습니다.</td></tr>`;
    return;
  }
  el.innerHTML = rows.map((r) => `<tr>${fields.map((f) => `<td>${escapeHtml(r[f])}</td>`).join('')}</tr>`).join('');
}

const PALETTE = ['#3b5bfd', '#22c55e', '#f59e0b', '#e0483f', '#8b5cf6', '#06b6d4', '#ec4899', '#84cc16'];

function renderCharts(stats) {
  drawBarChart('chart-asset-category', stats.assetByCategory, 'category', 'count');
  drawBarChart('chart-inv-category', stats.inventoryByCategory, 'category', 'count');
  drawDoughnutChart('chart-inv-usage', stats.inventoryByUsage, 'usage_type', 'count');
}

function drawBarChart(canvasId, rows, labelKey, valueKey) {
  const ctx = document.getElementById(canvasId).getContext('2d');
  if (charts[canvasId]) charts[canvasId].destroy();
  charts[canvasId] = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: rows.map((r) => r[labelKey]),
      datasets: [{ data: rows.map((r) => r[valueKey]), backgroundColor: PALETTE }],
    },
    options: {
      plugins: { legend: { display: false } },
      scales: { y: { beginAtZero: true, ticks: { precision: 0 } } },
    },
  });
}

function drawDoughnutChart(canvasId, rows, labelKey, valueKey) {
  const ctx = document.getElementById(canvasId).getContext('2d');
  if (charts[canvasId]) charts[canvasId].destroy();
  charts[canvasId] = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: rows.map((r) => r[labelKey]),
      datasets: [{ data: rows.map((r) => r[valueKey]), backgroundColor: PALETTE }],
    },
    options: { plugins: { legend: { position: 'bottom' } } },
  });
}

loadAll();
