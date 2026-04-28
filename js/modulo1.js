/**
 * Módulo 1: Miembros — con control de permisos por rol
 */

let currentMemberId = null;
let renewMemberId   = null;
let allMembers      = [];
let allPlans        = [];

document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('sidebar-container').innerHTML = Layout.sidebar('modulo1.html');

  if (!Permissions.isAdmin()) {
    const notice = document.getElementById('role-notice');
    if (notice) { notice.classList.remove('hidden'); notice.style.display = 'flex'; }
  }

  loadPlans();
  loadMembers();

  document.getElementById('search-input').addEventListener('input', filterMembers);
  document.getElementById('filter-status').addEventListener('change', filterMembers);
  document.getElementById('filter-plan').addEventListener('change', filterMembers);

  const params = new URLSearchParams(window.location.search);
  if (params.get('filter')) document.getElementById('filter-status').value = params.get('filter');
});

// ── Cargar datos ───────────────────────────────────────────

function loadPlans() {
  allPlans = GymAPI.Plans.getAll(true).data;
  ['filter-plan', 'f-plan', 'renew-plan'].forEach(id => {
    const sel = document.getElementById(id);
    if (!sel) return;
    allPlans.forEach(p => {
      const opt = document.createElement('option');
      opt.value       = p.id;
      opt.textContent = p.name + ' — ' + Format.currency(p.price) + '/' + p.duration + 'd';
      sel.appendChild(opt);
    });
  });
}

function loadMembers() {
  allMembers = GymAPI.Members.getAll().data;
  const stats = GymAPI.Members.getStats().data;
  document.getElementById('s-total').textContent   = stats.total;
  document.getElementById('s-active').textContent  = stats.active;
  document.getElementById('s-pending').textContent = stats.pending;
  document.getElementById('s-expired').textContent = stats.expired;
  filterMembers();
}

function filterMembers() {
  const res = GymAPI.Members.getAll({
    search: document.getElementById('search-input').value,
    status: document.getElementById('filter-status').value,
    planId: document.getElementById('filter-plan').value,
  });
  renderTable(res.data);
}

// ── Tabla ──────────────────────────────────────────────────

function renderTable(members) {
  const tbody   = document.getElementById('members-tbody');
  const isAdmin = Permissions.isAdmin();

  if (!members.length) {
    tbody.innerHTML =
      '<tr><td colspan="7"><div class="empty-state" style="padding:2.5rem">' +
      '<div class="empty-icon">👥</div><h4>No se encontraron miembros</h4>' +
      '<p>Intenta ajustar los filtros o registra un nuevo miembro</p>' +
      '<button class="btn btn-primary" onclick="openCreateModal()">+ Nuevo miembro</button>' +
      '</div></td></tr>';
    return;
  }

  tbody.innerHTML = members.map(function(m) {
    const plan      = allPlans.find(function(p) { return p.id === m.planId; });
    const planName  = plan ? plan.name : '—';

    const deleteBtn = isAdmin
      ? '<button class="btn btn-sm btn-danger" onclick="deleteMember(\'' + m.id + '\')" title="Eliminar">🗑</button>'
      : '<button class="btn btn-sm btn-secondary" disabled title="Sin permiso" style="opacity:0.4;cursor:not-allowed">🗑</button>';

    const waBtn = '<button class="btn btn-sm" onclick="sendWhatsApp(\'' + m.id + '\')" title="WhatsApp"' +
      ' style="background:none;border:1px solid rgba(37,211,102,0.4);color:#25D366">💬</button>';

    return '<tr>' +
      '<td><div class="member-info">' +
        '<div class="member-avatar">' + Format.initials(m.name) + '</div>' +
        '<div><div class="member-name">' + m.name + '</div>' +
        '<div class="member-email">' + m.email + '</div></div>' +
      '</div></td>' +
      '<td class="font-mono">' + m.document + '</td>' +
      '<td><span class="badge badge-info">' + planName + '</span></td>' +
      '<td>' + Format.date(m.endDate) + '</td>' +
      '<td>' + Format.statusBadge(m.status) + '</td>' +
      '<td>' + (m.phone || '—') + '</td>' +
      '<td><div class="flex gap-1">' +
        '<button class="btn btn-sm btn-secondary" onclick="viewMember(\'' + m.id + '\')" title="Ver">👁</button>' +
        '<button class="btn btn-sm btn-secondary" onclick="editMember(\'' + m.id + '\')" title="Editar">✏️</button>' +
        '<button class="btn btn-sm btn-success" onclick="openRenew(\'' + m.id + '\')" title="Renovar">🔄</button>' +
        deleteBtn +
        waBtn +
      '</div></td>' +
      '</tr>';
  }).join('');
}

// ── Crear miembro ──────────────────────────────────────────

function openCreateModal() {
  currentMemberId = null;
  document.getElementById('modal-member-title').textContent = 'Nuevo Miembro';
  ['f-name', 'f-document', 'f-email', 'f-phone', 'f-notes', 'f-goal'].forEach(function(id) {
    var el = document.getElementById(id);
    if (el) el.value = '';
  });
  var bday  = document.getElementById('f-birthday');
  var plan  = document.getElementById('f-plan');
  var start = document.getElementById('f-start');
  var err   = document.getElementById('modal-error');
  if (bday)  bday.value  = '';
  if (plan)  plan.value  = '';
  if (start) start.value = new Date().toISOString().split('T')[0];
  if (err)   err.classList.add('hidden');
  Modal.open('modal-member');
}

// ── Editar miembro ─────────────────────────────────────────

function editMember(id) {
  const member = GymAPI.Members.getById(id).data;
  if (!member) return;
  currentMemberId = id;
  document.getElementById('modal-member-title').textContent = 'Editar Miembro';
  document.getElementById('f-name').value     = member.name;
  document.getElementById('f-document').value = member.document;
  document.getElementById('f-email').value    = member.email;
  document.getElementById('f-phone').value    = member.phone     || '';
  document.getElementById('f-plan').value     = member.planId;
  document.getElementById('f-start').value    = member.startDate;
  document.getElementById('f-notes').value    = member.notes     || '';

  var bday = document.getElementById('f-birthday');
  var goal = document.getElementById('f-goal');
  if (bday) bday.value = member.birthday || '';
  if (goal) goal.value = member.goal     || '';

  document.getElementById('modal-error').classList.add('hidden');
  Modal.open('modal-member');
}

// ── Guardar miembro ────────────────────────────────────────

function saveMember() {
  var bdayEl = document.getElementById('f-birthday');
  var goalEl = document.getElementById('f-goal');

  const data = {
    name:      document.getElementById('f-name').value.trim(),
    document:  document.getElementById('f-document').value.trim(),
    email:     document.getElementById('f-email').value.trim(),
    phone:     document.getElementById('f-phone').value.trim(),
    planId:    document.getElementById('f-plan').value,
    startDate: document.getElementById('f-start').value,
    notes:     document.getElementById('f-notes').value.trim(),
    birthday:  bdayEl ? bdayEl.value || null : null,
    goal:      goalEl ? goalEl.value.trim() : '',
  };

  const errEl = document.getElementById('modal-error');
  const res   = currentMemberId
    ? GymAPI.Members.update(currentMemberId, data)
    : GymAPI.Members.create(data);

  if (res.success) {
    Modal.close('modal-member');
    Toast.success(res.message);
    loadMembers();
  } else {
    errEl.textContent = res.message;
    errEl.classList.remove('hidden');
  }
}

// ── Ver detalle ────────────────────────────────────────────

function viewMember(id) {
  const member   = GymAPI.Members.getById(id).data;
  if (!member) return;
  const plan     = allPlans.find(function(p) { return p.id === member.planId; });
  const payments = GymAPI.Payments.getAll({ memberId: id }).data;
  const attend   = GymAPI.Members.getAttendance(id, 5).data;

  var payRows = '';
  if (payments.length) {
    payRows = payments.slice(0, 3).map(function(p) {
      return '<div style="display:flex;justify-content:space-between;padding:0.4rem 0;border-bottom:1px solid var(--border);font-size:0.85rem">' +
        '<span class="text-muted">' + Format.date(p.date) + '</span>' +
        '<span class="text-green font-mono">' + Format.currency(p.amount) + '</span>' +
        '<span class="badge badge-info">' + p.method + '</span>' +
        '</div>';
    }).join('');
  } else {
    payRows = '<p class="text-muted text-sm">Sin pagos registrados</p>';
  }

  var attRows = '';
  if (attend.length) {
    attRows = attend.map(function(a) {
      return '<div style="font-size:0.82rem;color:var(--text-3);padding:0.25rem 0">' + Format.dateTime(a.date) + '</div>';
    }).join('');
  } else {
    attRows = '<p class="text-muted text-sm">Sin asistencias registradas</p>';
  }

  var notesHtml = member.notes
    ? '<div class="alert alert-info" style="margin-bottom:1rem">📝 ' + member.notes + '</div>'
    : '';
  var goalHtml = member.goal
    ? '<div style="margin-bottom:1rem"><span class="text-muted text-sm">Objetivo: </span>' + member.goal + '</div>'
    : '';

  document.getElementById('modal-view-body').innerHTML =
    '<div style="display:flex;align-items:center;gap:1rem;margin-bottom:1.5rem">' +
      '<div class="member-avatar" style="width:56px;height:56px;font-size:1.3rem">' + Format.initials(member.name) + '</div>' +
      '<div>' +
        '<h3 style="font-family:\'DM Sans\',sans-serif;font-size:1.1rem">' + member.name + '</h3>' +
        '<p class="text-muted">' + member.email + '</p>' +
        Format.statusBadge(member.status) +
      '</div>' +
    '</div>' +
    '<div style="display:grid;grid-template-columns:1fr 1fr;gap:0.75rem;margin-bottom:1.25rem">' +
      '<div><span class="text-muted text-sm">Documento</span><p class="font-mono">' + member.document + '</p></div>' +
      '<div><span class="text-muted text-sm">Teléfono</span><p>' + (member.phone || '—') + '</p></div>' +
      '<div><span class="text-muted text-sm">Plan</span><p>' + (plan ? plan.name : '—') + '</p></div>' +
      '<div><span class="text-muted text-sm">Precio</span><p class="text-green">' + (plan ? Format.currency(plan.price) : '—') + '</p></div>' +
      '<div><span class="text-muted text-sm">Inicio</span><p>' + Format.date(member.startDate) + '</p></div>' +
      '<div><span class="text-muted text-sm">Vencimiento</span><p>' + Format.date(member.endDate) + '</p></div>' +
    '</div>' +
    goalHtml + notesHtml +
    '<p style="font-size:0.78rem;font-weight:600;text-transform:uppercase;letter-spacing:0.05em;color:var(--text-3);margin-bottom:0.5rem">Últimos pagos (' + payments.length + ')</p>' +
    payRows +
    '<div style="margin-top:1rem">' +
      '<p style="font-size:0.78rem;font-weight:600;text-transform:uppercase;letter-spacing:0.05em;color:var(--text-3);margin-bottom:0.5rem">Últimas asistencias</p>' +
      attRows +
    '</div>';

  Modal.open('modal-view');
}

// ── Eliminar ───────────────────────────────────────────────

async function deleteMember(id) {
  if (!Permissions.isAdmin()) { Toast.error('No tienes permiso para eliminar miembros.'); return; }
  const member = GymAPI.Members.getById(id).data;
  if (!member) return;
  const ok = await confirmDialog('¿Eliminar al miembro <strong>' + member.name + '</strong>? Esta acción no se puede deshacer.');
  if (!ok) return;
  const res = GymAPI.Members.delete(id);
  if (res.success) { Toast.success(res.message); loadMembers(); }
  else Toast.error(res.message);
}

// ── Renovar plan ───────────────────────────────────────────

function openRenew(id) {
  const member = GymAPI.Members.getById(id).data;
  if (!member) return;
  renewMemberId = id;
  document.getElementById('renew-name').textContent = 'Miembro: ' + member.name;
  document.getElementById('renew-plan').value       = member.planId;
  document.getElementById('renew-date').value       = new Date().toISOString().split('T')[0];
  Modal.open('modal-renew');
}

function doRenew() {
  const planId = document.getElementById('renew-plan').value;
  const date   = document.getElementById('renew-date').value;
  if (!planId) { Toast.error('Selecciona un plan'); return; }
  const res = GymAPI.Members.renewPlan(renewMemberId, planId, date);
  if (res.success) { Modal.close('modal-renew'); Toast.success(res.message); loadMembers(); }
  else Toast.error(res.message);
}

// ── WhatsApp ───────────────────────────────────────────────

function sendWhatsApp(memberId) {
  const res = GymAPI.Notifications.generateWhatsApp(memberId);
  if (!res.success) { Toast.error(res.message); return; }

  const waUrl     = res.data.url;
  const waMessage = res.data.message;
  const waPhone   = res.data.phone;

  if (!waPhone) { Toast.error('El miembro no tiene teléfono registrado'); return; }

  const overlay = document.createElement('div');
  overlay.className    = 'modal-overlay';
  overlay.style.display = 'flex';

  // Guardar el mensaje en una variable global temporal para el botón copiar
  window._waTempMsg = waMessage;

  overlay.innerHTML =
    '<div class="modal" style="max-width:460px">' +
      '<div class="modal-header">' +
        '<h3>💬 Mensaje WhatsApp</h3>' +
        '<button class="btn-close" onclick="this.closest(\'.modal-overlay\').remove()">✕</button>' +
      '</div>' +
      '<div class="modal-body">' +
        '<p class="text-muted text-sm" style="margin-bottom:0.75rem">Mensaje listo para enviar al miembro:</p>' +
        '<div style="background:var(--bg-3);border-radius:var(--radius);padding:1rem;font-size:0.85rem;color:var(--text-1);line-height:1.6;border:1px solid var(--border)">' +
          waMessage +
        '</div>' +
        '<p class="text-muted text-xs" style="margin-top:0.5rem">📞 ' + waPhone + '</p>' +
      '</div>' +
      '<div class="modal-footer">' +
        '<button class="btn btn-secondary" onclick="navigator.clipboard.writeText(window._waTempMsg);Toast.success(\'Mensaje copiado\')">📋 Copiar mensaje</button>' +
        '<a href="' + waUrl + '" target="_blank" class="btn btn-primary" style="background:#25D366;border-color:#25D366;color:#fff">💬 Abrir WhatsApp</a>' +
      '</div>' +
    '</div>';

  document.body.appendChild(overlay);
  overlay.addEventListener('click', function(e) {
    if (e.target === overlay) overlay.remove();
  });
}
