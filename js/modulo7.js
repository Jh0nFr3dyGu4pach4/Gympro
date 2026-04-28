/* ── MÓDULO 7: CLASES GRUPALES ───────────────────────────── */
let currentClassId = null;
const DAYS = ['Lunes','Martes','Miércoles','Jueves','Viernes','Sábado','Domingo'];

document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('sidebar-container').innerHTML = Layout.sidebar('modulo7.html');
  populateTrainers();
  loadClasses();
});

function populateTrainers() {
  const trainers = GymAPI.Trainers.getAll().data;
  const sel = document.getElementById('c-trainer');
  sel.innerHTML = '<option value="">— Sin entrenador —</option>';
  trainers.forEach(t => sel.innerHTML += `<option value="${t.id}">${t.name} — ${t.specialty}</option>`);
}

function loadClasses() {
  const classes  = GymAPI.Classes.getAll().data;
  const trainers = GymAPI.Trainers.getAll().data;

  document.getElementById('s-total').textContent  = classes.length;
  document.getElementById('s-active').textContent = classes.filter(c=>c.active).length;
  const enrolled = classes.reduce((s,c)=>s+c.enrolled,0);
  const capacity = classes.reduce((s,c)=>s+c.capacity,0);
  document.getElementById('s-enrolled').textContent = `${enrolled}/${capacity}`;

  // Vista horario semanal
  const scheduleEl = document.getElementById('schedule-grid');
  const cols = DAYS.map(day => {
    const dayCls = classes.filter(c => c.day === day);
    return `
    <div style="min-width:130px">
      <div style="padding:0.5rem 0.75rem;font-size:0.72rem;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:var(--text-3);border-bottom:1px solid var(--border);background:var(--bg-3)">${day}</div>
      <div style="display:flex;flex-direction:column;gap:0.5rem;padding:0.75rem">
        ${dayCls.length ? dayCls.map(c => {
          const t = trainers.find(x=>x.id===c.trainerId);
          const pct = Math.round((c.enrolled/c.capacity)*100);
          return `
          <div onclick="openEditClass('${c.id}')" style="background:${c.color}18;border:1px solid ${c.color}44;border-left:3px solid ${c.color};border-radius:8px;padding:0.625rem;cursor:pointer;transition:var(--transition)"
               onmouseenter="this.style.background='${c.color}30'" onmouseleave="this.style.background='${c.color}18'">
            <div style="font-size:0.82rem;font-weight:700;color:var(--text-1)">${c.name}</div>
            <div style="font-size:0.72rem;color:var(--text-3)">⏰ ${c.time} · ${c.duration}min</div>
            ${t ? `<div style="font-size:0.72rem;color:var(--text-3)">👤 ${t.name.split(' ')[0]}</div>` : ''}
            <div style="font-size:0.72rem;color:var(--text-3)">🚪 ${c.room}</div>
            <div style="margin-top:0.4rem;background:var(--bg-4);border-radius:100px;height:5px;overflow:hidden">
              <div style="height:100%;width:${pct}%;background:${c.color};border-radius:100px"></div>
            </div>
            <div style="font-size:0.68rem;color:var(--text-3);margin-top:0.2rem">${c.enrolled}/${c.capacity} cupos</div>
          </div>`;
        }).join('') : `<div style="font-size:0.75rem;color:var(--text-3);text-align:center;padding:1rem">Sin clases</div>`}
        <button onclick="openCreate('${day}')" style="background:none;border:1px dashed var(--border-strong);border-radius:8px;padding:0.4rem;font-size:0.72rem;color:var(--text-3);cursor:pointer;width:100%;transition:var(--transition)"
                onmouseenter="this.style.borderColor='var(--accent)';this.style.color='var(--accent)'"
                onmouseleave="this.style.borderColor='var(--border-strong)';this.style.color='var(--text-3)'">+ Agregar</button>
      </div>
    </div>`;
  }).join('');
  scheduleEl.innerHTML = cols;

  // Lista de clases
  const listEl = document.getElementById('classes-list');
  listEl.innerHTML = classes.length ? `<table>
    <thead><tr><th>Clase</th><th>Entrenador</th><th>Día / Hora</th><th>Duración</th><th>Sala</th><th>Cupos</th><th>Estado</th><th>Acciones</th></tr></thead>
    <tbody>${classes.map(c => {
      const t = trainers.find(x=>x.id===c.trainerId);
      const pct = Math.round((c.enrolled/c.capacity)*100);
      return `<tr>
        <td><div style="display:flex;align-items:center;gap:0.5rem"><div style="width:10px;height:10px;border-radius:50%;background:${c.color};flex-shrink:0"></div><strong>${c.name}</strong></div></td>
        <td>${t?t.name:'—'}</td>
        <td>${c.day} ${c.time}</td>
        <td>${c.duration} min</td>
        <td>${c.room||'—'}</td>
        <td>
          <div style="display:flex;align-items:center;gap:0.5rem">
            <div style="background:var(--bg-4);border-radius:100px;height:6px;width:60px;overflow:hidden"><div style="height:100%;width:${pct}%;background:${pct>80?'var(--red)':pct>50?'var(--yellow)':'var(--green)'}"></div></div>
            <span style="font-size:0.78rem">${c.enrolled}/${c.capacity}</span>
          </div>
        </td>
        <td><span class="badge ${c.active?'badge-active':'badge-expired'}">${c.active?'● Activo':'Inactivo'}</span></td>
        <td><div class="flex gap-1">
          <button class="btn btn-sm btn-secondary" onclick="openEditClass('${c.id}')">✏️</button>
          <button class="btn btn-sm ${c.active?'btn-danger':'btn-success'}" onclick="toggleClass('${c.id}')">${c.active?'🔴':'🟢'}</button>
          <button class="btn btn-sm btn-danger" onclick="deleteClass('${c.id}')">🗑</button>
        </div></td>
      </tr>`;
    }).join('')}</tbody></table>` : '<div class="empty-state" style="padding:3rem"><div class="empty-icon">🗓️</div><h4>Sin clases registradas</h4><button class="btn btn-primary" onclick="openCreate()">+ Nueva clase</button></div>';
}

function openCreate(day = '') {
  currentClassId = null;
  document.getElementById('modal-class-title').textContent = 'Nueva Clase';
  ['c-name','c-time','c-room'].forEach(id => document.getElementById(id).value = '');
  document.getElementById('c-duration').value = 60;
  document.getElementById('c-capacity').value = 20;
  document.getElementById('c-day').value   = day;
  document.getElementById('c-color').value = '#00d4ff';
  document.getElementById('c-trainer').value = '';
  document.getElementById('c-error').classList.add('hidden');
  Modal.open('modal-class');
}

function openEditClass(id) {
  const c = GymAPI.Classes.getById(id).data;
  if (!c) return;
  currentClassId = id;
  document.getElementById('modal-class-title').textContent = 'Editar Clase';
  document.getElementById('c-name').value     = c.name;
  document.getElementById('c-trainer').value  = c.trainerId || '';
  document.getElementById('c-day').value      = c.day;
  document.getElementById('c-time').value     = c.time;
  document.getElementById('c-duration').value = c.duration;
  document.getElementById('c-capacity').value = c.capacity;
  document.getElementById('c-room').value     = c.room || '';
  document.getElementById('c-color').value    = c.color || '#00d4ff';
  document.getElementById('c-error').classList.add('hidden');
  Modal.open('modal-class');
}

function saveClass() {
  const data = {
    name:      document.getElementById('c-name').value.trim(),
    trainerId: document.getElementById('c-trainer').value || null,
    day:       document.getElementById('c-day').value,
    time:      document.getElementById('c-time').value,
    duration:  Number(document.getElementById('c-duration').value),
    capacity:  Number(document.getElementById('c-capacity').value),
    room:      document.getElementById('c-room').value.trim(),
    color:     document.getElementById('c-color').value,
  };
  const errEl = document.getElementById('c-error');
  const res   = currentClassId ? GymAPI.Classes.update(currentClassId, data) : GymAPI.Classes.create(data);
  if (res.success) { Modal.close('modal-class'); Toast.success(res.message); loadClasses(); }
  else { errEl.textContent = res.message; errEl.classList.remove('hidden'); }
}

async function deleteClass(id) {
  const c = GymAPI.Classes.getById(id).data;
  if (!await confirmDialog(`¿Eliminar la clase <strong>${c.name}</strong>?`)) return;
  const res = GymAPI.Classes.delete(id);
  res.success ? (Toast.success(res.message), loadClasses()) : Toast.error(res.message);
}

function toggleClass(id) {
  const res = GymAPI.Classes.toggle(id);
  res.success ? (Toast.info(res.message), loadClasses()) : Toast.error(res.message);
}

function switchTab(tab) {
  ['tab-schedule','tab-list'].forEach(id => {
    document.getElementById(id).style.display = 'none';
    document.getElementById(`btn-${id}`).classList.remove('btn-primary');
    document.getElementById(`btn-${id}`).classList.add('btn-secondary');
  });
  document.getElementById(`tab-${tab}`).style.display = tab === 'schedule' ? '' : '';
  document.getElementById(`tab-${tab}`).style.removeProperty('display');
  document.getElementById(`btn-tab-${tab}`).classList.remove('btn-secondary');
  document.getElementById(`btn-tab-${tab}`).classList.add('btn-primary');
  if (tab === 'schedule') { document.getElementById('tab-list').style.display = 'none'; }
  else { document.getElementById('tab-schedule').style.display = 'none'; }
}
