/* ── MÓDULO 9: CONFIGURACIÓN + PERFIL ────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('sidebar-container').innerHTML = Layout.sidebar('modulo9.html');
  loadSettings();
  loadProfile();
});

function loadSettings() {
  const s = GymAPI.Settings.get().data;
  document.getElementById('cfg-gymName').value       = s.gymName || '';
  document.getElementById('cfg-address').value       = s.gymAddress || '';
  document.getElementById('cfg-phone').value         = s.gymPhone || '';
  document.getElementById('cfg-email').value         = s.gymEmail || '';
  document.getElementById('cfg-nit').value           = s.gymNit || '';
  document.getElementById('cfg-alertDays').value     = s.alertDaysBefore || 5;
  document.getElementById('cfg-currency').value      = s.currency || 'COP';
  // Preview logo
  if (s.logo) {
    document.getElementById('logo-preview').src   = s.logo;
    document.getElementById('logo-preview').style.display = 'block';
  }
}

function saveSettings() {
  const data = {
    gymName:       document.getElementById('cfg-gymName').value.trim(),
    gymAddress:    document.getElementById('cfg-address').value.trim(),
    gymPhone:      document.getElementById('cfg-phone').value.trim(),
    gymEmail:      document.getElementById('cfg-email').value.trim(),
    gymNit:        document.getElementById('cfg-nit').value.trim(),
    alertDaysBefore: Number(document.getElementById('cfg-alertDays').value),
    currency:      document.getElementById('cfg-currency').value,
  };
  const res = GymAPI.Settings.update(data);
  res.success ? Toast.success('Configuración guardada correctamente') : Toast.error(res.message);
}

function handleLogoUpload(input) {
  const file = input.files[0];
  if (!file) return;
  if (file.size > 2 * 1024 * 1024) { Toast.error('La imagen no puede superar 2MB'); return; }
  const reader = new FileReader();
  reader.onload = e => {
    const preview = document.getElementById('logo-preview');
    preview.src   = e.target.result;
    preview.style.display = 'block';
    GymAPI.Settings.update({ logo: e.target.result });
    Toast.success('Logo actualizado');
  };
  reader.readAsDataURL(file);
}

// ── Perfil de usuario ─────────────────────────────────────
function loadProfile() {
  const session = GymAPI.Auth.getSession();
  if (!session) return;
  const users = GymAPI.SystemUsers.getAll().data;
  const me    = users.find(u => u.id === session.userId);
  if (!me) return;
  document.getElementById('p-name').value  = me.name;
  document.getElementById('p-email').value = me.email || '';
  document.getElementById('p-role-display').textContent = me.role === 'admin' ? '🛡️ Administrador' : '🗂️ Recepcionista';
  document.getElementById('p-username-display').textContent = me.username;
  document.getElementById('p-initials').textContent = me.name.split(' ').slice(0,2).map(n=>n[0]).join('').toUpperCase();
}

function saveProfile() {
  const session = GymAPI.Auth.getSession();
  const data = {
    name:  document.getElementById('p-name').value.trim(),
    email: document.getElementById('p-email').value.trim(),
  };
  if (!data.name) { Toast.error('El nombre no puede estar vacío'); return; }
  const res = GymAPI.Auth.updateProfile(session.userId, data);
  if (res.success) {
    Toast.success('Perfil actualizado');
    document.getElementById('p-initials').textContent = data.name.split(' ').slice(0,2).map(n=>n[0]).join('').toUpperCase();
    // Update topbar name
    document.getElementById('user-name').textContent   = data.name;
    document.getElementById('user-avatar').textContent = data.name.split(' ').slice(0,2).map(n=>n[0]).join('').toUpperCase();
  } else Toast.error(res.message);
}

function changePassword() {
  const session = GymAPI.Auth.getSession();
  const oldPwd  = document.getElementById('p-old-pwd').value;
  const newPwd  = document.getElementById('p-new-pwd').value;
  const confPwd = document.getElementById('p-conf-pwd').value;
  const errEl   = document.getElementById('pwd-error');

  errEl.classList.add('hidden');
  if (!oldPwd || !newPwd) { errEl.textContent = 'Completa todos los campos.'; errEl.classList.remove('hidden'); return; }
  if (newPwd.length < 6)  { errEl.textContent = 'La contraseña debe tener al menos 6 caracteres.'; errEl.classList.remove('hidden'); return; }
  if (newPwd !== confPwd) { errEl.textContent = 'Las contraseñas no coinciden.'; errEl.classList.remove('hidden'); return; }

  const res = GymAPI.Auth.changePassword(session.userId, oldPwd, newPwd);
  if (res.success) {
    Toast.success('Contraseña actualizada correctamente');
    ['p-old-pwd','p-new-pwd','p-conf-pwd'].forEach(id => document.getElementById(id).value = '');
  } else { errEl.textContent = res.message; errEl.classList.remove('hidden'); }
}

function clearData() {
  confirmDialog('⚠️ ¿Borrar <strong>todos los datos</strong> del sistema? Esto eliminará miembros, pagos, asistencia y no se puede deshacer.').then(ok => {
    if (!ok) return;
    const keys = ['members','payments','attendance','notifications','classEnrollments'];
    keys.forEach(k => localStorage.removeItem(`gym_${k}`));
    localStorage.removeItem('gym_initialized_v3');
    Toast.warning('Datos borrados. Recargando...');
    setTimeout(() => location.reload(), 1500);
  });
}
