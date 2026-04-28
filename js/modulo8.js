/* ── MÓDULO 8: USUARIOS DEL SISTEMA ─────────────────────── */
let currentUserId = null;

document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('sidebar-container').innerHTML = Layout.sidebar('modulo8.html');
  // Solo admin puede acceder
  if (!Permissions.isAdmin()) {
    document.querySelector('.main-content').innerHTML = `
      <div class="empty-state" style="padding:5rem">
        <div class="empty-icon">🔒</div>
        <h4>Acceso restringido</h4>
        <p>Solo los administradores pueden gestionar usuarios del sistema.</p>
        <a href="panel.html" class="btn btn-primary">Volver al Dashboard</a>
      </div>`;
    return;
  }
  loadUsers();
});

function loadUsers() {
  const users = GymAPI.SystemUsers.getAll().data;
  document.getElementById('s-total').textContent  = users.length;
  document.getElementById('s-active').textContent = users.filter(u=>u.active).length;
  document.getElementById('s-admin').textContent  = users.filter(u=>u.role==='admin').length;

  const tbody = document.getElementById('users-tbody');
  if (!users.length) {
    tbody.innerHTML = `<tr><td colspan="6"><div class="empty-state" style="padding:2rem"><div class="empty-icon">👤</div><h4>Sin usuarios</h4></div></td></tr>`;
    return;
  }

  const sessionId = GymAPI.Auth.getSession()?.userId;
  tbody.innerHTML = users.map(u => {
    const isMe = u.id === sessionId;
    const roleLabel = u.role === 'admin' ? '<span class="badge badge-info">🛡️ Admin</span>' : '<span class="badge badge-pending">🗂️ Recepción</span>';
    return `<tr>
      <td><div style="display:flex;align-items:center;gap:0.75rem">
        <div class="member-avatar" style="background:linear-gradient(135deg,${u.role==='admin'?'var(--accent)':'var(--yellow)'},${u.role==='admin'?'var(--purple)':'var(--red)'})">${Format.initials(u.name)}</div>
        <div><div class="member-name">${u.name} ${isMe ? '<span class="badge badge-active" style="font-size:0.62rem">Tú</span>' : ''}</div>
          <div class="member-email">${u.email||'—'}</div></div>
      </div></td>
      <td class="font-mono">${u.username}</td>
      <td>${roleLabel}</td>
      <td><span class="badge ${u.active?'badge-active':'badge-expired'}">${u.active?'● Activo':'✕ Inactivo'}</span></td>
      <td class="text-muted">${u.createdAt ? Format.date(u.createdAt.split('T')[0]) : '—'}</td>
      <td><div class="flex gap-1">
        <button class="btn btn-sm btn-secondary" onclick="editUser('${u.id}')">✏️</button>
        ${!isMe ? `<button class="btn btn-sm ${u.active?'btn-danger':'btn-success'}" onclick="toggleUser('${u.id}')">${u.active?'🔴':'🟢'}</button>` : ''}
        ${!isMe ? `<button class="btn btn-sm btn-danger" onclick="deleteUser('${u.id}')">🗑</button>` : ''}
      </div></td>
    </tr>`;
  }).join('');
}

function openCreate() {
  currentUserId = null;
  document.getElementById('modal-user-title').textContent = 'Nuevo Usuario';
  ['u-name','u-username','u-email','u-password'].forEach(id => document.getElementById(id).value = '');
  document.getElementById('u-role').value = 'receptionist';
  document.getElementById('pwd-hint').style.display = 'none';
  document.getElementById('u-error').classList.add('hidden');
  Modal.open('modal-user');
}

function editUser(id) {
  const users = GymAPI.SystemUsers.getAll().data;
  const u = users.find(x=>x.id===id);
  if (!u) return;
  currentUserId = id;
  document.getElementById('modal-user-title').textContent = 'Editar Usuario';
  document.getElementById('u-name').value     = u.name;
  document.getElementById('u-username').value = u.username;
  document.getElementById('u-email').value    = u.email || '';
  document.getElementById('u-role').value     = u.role;
  document.getElementById('u-password').value = '';
  document.getElementById('pwd-hint').style.display = 'block';
  document.getElementById('u-error').classList.add('hidden');
  Modal.open('modal-user');
}

function saveUser() {
  const data = {
    name:     document.getElementById('u-name').value.trim(),
    username: document.getElementById('u-username').value.trim(),
    email:    document.getElementById('u-email').value.trim(),
    role:     document.getElementById('u-role').value,
  };
  const pwd = document.getElementById('u-password').value;
  if (!currentUserId && !pwd) { showErr('La contraseña es obligatoria para nuevos usuarios.'); return; }
  if (pwd) data.password = pwd;

  const errEl = document.getElementById('u-error');
  const res   = currentUserId ? GymAPI.SystemUsers.update(currentUserId, data) : GymAPI.SystemUsers.create(data);
  if (res.success) { Modal.close('modal-user'); Toast.success(res.message); loadUsers(); }
  else { errEl.textContent = res.message; errEl.classList.remove('hidden'); }
}

function showErr(msg) {
  const e = document.getElementById('u-error');
  e.textContent = msg; e.classList.remove('hidden');
}

async function toggleUser(id) {
  const res = GymAPI.SystemUsers.toggle(id);
  res.success ? (Toast.info(res.message), loadUsers()) : Toast.error(res.message);
}

async function deleteUser(id) {
  const users = GymAPI.SystemUsers.getAll().data;
  const u = users.find(x=>x.id===id);
  if (!await confirmDialog(`¿Eliminar al usuario <strong>${u?.name}</strong>? Esta acción no se puede deshacer.`)) return;
  const res = GymAPI.SystemUsers.delete(id);
  res.success ? (Toast.success(res.message), loadUsers()) : Toast.error(res.message);
}
