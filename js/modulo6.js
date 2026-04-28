/* ── MÓDULO 6: ENTRENADORES ─────────────────────────────── */
let currentTrainerId = null;

document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('sidebar-container').innerHTML = Layout.sidebar('modulo6.html');
  loadTrainers();
});

function loadTrainers() {
  const trainers  = GymAPI.Trainers.getAll().data;
  const classes   = GymAPI.Classes.getAll().data;
  const members   = GymAPI.Members.getAll().data;

  document.getElementById('s-total').textContent  = trainers.length;
  document.getElementById('s-active').textContent = trainers.filter(t => t.active).length;
  document.getElementById('s-classes').textContent = classes.filter(c => c.active).length;

  const grid = document.getElementById('trainers-grid');
  if (!trainers.length) {
    grid.innerHTML = `<div class="empty-state"><div class="empty-icon">🏋️</div><h4>Sin entrenadores</h4><button class="btn btn-primary" onclick="openCreate()">+ Nuevo entrenador</button></div>`;
    return;
  }

  grid.innerHTML = trainers.map(t => {
    const trClasses  = classes.filter(c => c.trainerId === t.id);
    const trMembers  = members.filter(m => m.trainerId === t.id);
    const initials   = t.name.split(' ').slice(0,2).map(n=>n[0]).join('').toUpperCase();
    const colors     = ['#00d4ff','#00c980','#ffc94d','#b04dff','#f43f5e','#0ea5e9'];
    const color      = colors[trainers.indexOf(t) % colors.length];
    return `
    <div class="plan-card" style="display:flex;flex-direction:column;gap:0;padding:0;overflow:hidden">
      <!-- Header de color -->
      <div style="background:linear-gradient(135deg,${color}22,${color}08);border-bottom:1px solid var(--border);padding:1.5rem;display:flex;align-items:center;gap:1rem">
        <div style="width:56px;height:56px;border-radius:50%;background:linear-gradient(135deg,${color},${color}88);display:flex;align-items:center;justify-content:center;font-size:1.3rem;font-weight:700;color:#000;flex-shrink:0">${initials}</div>
        <div>
          <div style="font-weight:700;font-size:1rem;color:var(--text-1)">${t.name}</div>
          <div style="font-size:0.8rem;color:${color};font-weight:600">${t.specialty}</div>
          <div style="font-size:0.75rem;color:var(--text-3);margin-top:0.15rem">${t.schedule || '—'}</div>
        </div>
        <div style="margin-left:auto">
          <span class="badge ${t.active ? 'badge-active' : 'badge-expired'}">${t.active ? '● Activo' : 'Inactivo'}</span>
        </div>
      </div>
      <!-- Stats -->
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:0;border-bottom:1px solid var(--border)">
        <div style="padding:0.75rem 1.25rem;border-right:1px solid var(--border)">
          <div class="text-muted text-xs">Clases asignadas</div>
          <div style="font-size:1.4rem;font-family:'Bebas Neue',sans-serif;color:${color}">${trClasses.length}</div>
        </div>
        <div style="padding:0.75rem 1.25rem">
          <div class="text-muted text-xs">Miembros asignados</div>
          <div style="font-size:1.4rem;font-family:'Bebas Neue',sans-serif;color:var(--text-1)">${trMembers.length}</div>
        </div>
      </div>
      <!-- Bio -->
      <div style="padding:1rem 1.25rem;flex:1">
        <p style="font-size:0.82rem;color:var(--text-2);line-height:1.5">${t.bio || 'Sin descripción.'}</p>
        ${t.email ? `<div style="margin-top:0.5rem;font-size:0.78rem;color:var(--text-3)">📧 ${t.email}</div>` : ''}
        ${t.phone ? `<div style="font-size:0.78rem;color:var(--text-3)">📞 ${t.phone}</div>` : ''}
      </div>
      <!-- Clases del entrenador -->
      ${trClasses.length ? `<div style="padding:0.75rem 1.25rem;border-top:1px solid var(--border);background:var(--bg-3)">
        <div class="text-muted text-xs" style="margin-bottom:0.4rem">CLASES</div>
        <div style="display:flex;flex-wrap:wrap;gap:0.35rem">
          ${trClasses.map(c=>`<span class="badge badge-info" style="background:${c.color}22;color:${c.color};border:1px solid ${c.color}44">${c.name} ${c.day}</span>`).join('')}
        </div>
      </div>` : ''}
      <!-- Acciones -->
      <div style="padding:1rem 1.25rem;border-top:1px solid var(--border);display:flex;gap:0.5rem">
        <button class="btn btn-sm btn-secondary" onclick="editTrainer('${t.id}')" style="flex:1">✏️ Editar</button>
        <button class="btn btn-sm ${t.active?'btn-danger':'btn-success'}" onclick="toggleTrainer('${t.id}')">${t.active?'🔴 Desactivar':'🟢 Activar'}</button>
        <button class="btn btn-sm btn-danger" onclick="deleteTrainer('${t.id}')">🗑</button>
      </div>
    </div>`;
  }).join('');
}

function openCreate() {
  currentTrainerId = null;
  document.getElementById('modal-title').textContent = 'Nuevo Entrenador';
  ['t-name','t-specialty','t-email','t-phone','t-schedule','t-bio'].forEach(id => document.getElementById(id).value = '');
  document.getElementById('t-error').classList.add('hidden');
  Modal.open('modal-trainer');
}

function editTrainer(id) {
  const t = GymAPI.Trainers.getById(id).data;
  if (!t) return;
  currentTrainerId = id;
  document.getElementById('modal-title').textContent = 'Editar Entrenador';
  document.getElementById('t-name').value     = t.name;
  document.getElementById('t-specialty').value = t.specialty;
  document.getElementById('t-email').value    = t.email || '';
  document.getElementById('t-phone').value    = t.phone || '';
  document.getElementById('t-schedule').value = t.schedule || '';
  document.getElementById('t-bio').value      = t.bio || '';
  document.getElementById('t-error').classList.add('hidden');
  Modal.open('modal-trainer');
}

function saveTrainer() {
  const data = {
    name:      document.getElementById('t-name').value.trim(),
    specialty: document.getElementById('t-specialty').value.trim(),
    email:     document.getElementById('t-email').value.trim(),
    phone:     document.getElementById('t-phone').value.trim(),
    schedule:  document.getElementById('t-schedule').value.trim(),
    bio:       document.getElementById('t-bio').value.trim(),
  };
  const errEl = document.getElementById('t-error');
  const res   = currentTrainerId ? GymAPI.Trainers.update(currentTrainerId, data) : GymAPI.Trainers.create(data);
  if (res.success) { Modal.close('modal-trainer'); Toast.success(res.message); loadTrainers(); }
  else { errEl.textContent = res.message; errEl.classList.remove('hidden'); }
}

async function deleteTrainer(id) {
  const t = GymAPI.Trainers.getById(id).data;
  if (!await confirmDialog(`¿Eliminar al entrenador <strong>${t.name}</strong>?`)) return;
  const res = GymAPI.Trainers.delete(id);
  res.success ? (Toast.success(res.message), loadTrainers()) : Toast.error(res.message);
}

function toggleTrainer(id) {
  const res = GymAPI.Trainers.toggle(id);
  res.success ? (Toast.info(res.message), loadTrainers()) : Toast.error(res.message);
}
