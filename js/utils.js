/**
 * Utilidades compartidas — GymPro
 */

// ─── PERMISOS POR ROL ──────────────────────────────────────────────────────

const Permissions = {
  // Devuelve el rol de la sesión actual
  getRole() {
    const s = GymAPI.Auth.getSession();
    return s ? s.role : null;
  },
  isAdmin() { return this.getRole() === 'admin'; },
  isReceptionist() { return this.getRole() === 'receptionist'; },

  // true si puede hacer la acción
  can(action) {
    const role = this.getRole();
    const rules = {
      admin: ['view', 'create', 'edit', 'delete', 'reports', 'plans_manage', 'payments_delete'],
      receptionist: ['view', 'create', 'edit'],
    };
    return (rules[role] || []).includes(action);
  },

  // Oculta o deshabilita elementos según permisos
  applyToDOM() {
    const role = this.getRole();
    // Elementos que solo ve admin
    document.querySelectorAll('[data-perm="admin"]').forEach(el => {
      if (role !== 'admin') el.remove();
    });
    // Elementos que solo ve recepcion
    document.querySelectorAll('[data-perm="receptionist"]').forEach(el => {
      if (role !== 'receptionist') el.remove();
    });
    // Mostrar badge de rol en topbar
    const badge = document.getElementById('role-indicator');
    if (badge) {
      badge.textContent = role === 'admin' ? '🛡️ Admin' : '🗂️ Recepción';
      badge.style.color = role === 'admin' ? 'var(--accent)' : 'var(--yellow)';
    }
  }
};

// ─── TEMA ──────────────────────────────────────────────────────────────────

const Theme = {
  init() {
    const saved = localStorage.getItem('gym_theme') || 'dark';
    document.documentElement.setAttribute('data-theme', saved);
    this._updateIcon(saved);
  },
  toggle() {
    const curr = document.documentElement.getAttribute('data-theme') || 'dark';
    const next = curr === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('gym_theme', next);
    this._updateIcon(next);
  },
  _updateIcon(theme) {
    document.querySelectorAll('.theme-toggle-btn').forEach(btn => {
      btn.textContent = theme === 'light' ? '🌙' : '☀️';
      btn.title = theme === 'light' ? 'Cambiar a modo oscuro' : 'Cambiar a modo claro';
    });
  }
};

// ─── TOAST ─────────────────────────────────────────────────────────────────

const Toast = {
  show(message, type = 'info', duration = 3500) {
    let container = document.getElementById('toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toast-container';
      document.body.appendChild(container);
    }
    const icons = { success: '✅', error: '❌', warning: '⚠️', info: 'ℹ️' };
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `<span>${icons[type]}</span><span>${message}</span>`;
    container.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(20px)';
      toast.style.transition = '0.3s ease';
      setTimeout(() => toast.remove(), 300);
    }, duration);
  },
  success: (msg) => Toast.show(msg, 'success'),
  error:   (msg) => Toast.show(msg, 'error'),
  warning: (msg) => Toast.show(msg, 'warning'),
  info:    (msg) => Toast.show(msg, 'info'),
};

// ─── MODAL ─────────────────────────────────────────────────────────────────

const Modal = {
  open(id)  { const el = document.getElementById(id); if (el) { el.style.display = 'flex'; } },
  close(id) { const el = document.getElementById(id); if (el) { el.style.display = 'none'; } },
  closeAll(){ document.querySelectorAll('.modal-overlay').forEach(m => m.style.display = 'none'); }
};

document.addEventListener('click', (e) => {
  if (e.target.classList.contains('modal-overlay')) e.target.style.display = 'none';
  if (e.target.dataset.closeModal) Modal.close(e.target.dataset.closeModal);
});

// ─── FORMATTERS ────────────────────────────────────────────────────────────

const Format = {
  currency: (amount) => `$${Number(amount).toLocaleString('es-CO')}`,
  date: (d) => {
    if (!d) return '—';
    return new Date(d + 'T00:00:00').toLocaleDateString('es-CO', { day: '2-digit', month: 'short', year: 'numeric' });
  },
  dateTime: (d) => {
    if (!d) return '—';
    return new Date(d).toLocaleString('es-CO', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  },
  timeAgo: (d) => {
    const diff = Date.now() - new Date(d).getTime();
    const mins = Math.floor(diff / 60000);
    const hrs  = Math.floor(mins / 60);
    const days = Math.floor(hrs / 24);
    if (days > 0) return `hace ${days}d`;
    if (hrs > 0)  return `hace ${hrs}h`;
    if (mins > 0) return `hace ${mins}m`;
    return 'ahora';
  },
  initials: (name) => name ? name.split(' ').slice(0, 2).map(n => n[0]).join('').toUpperCase() : '?',
  statusBadge: (status) => {
    const map = {
      active:  ['badge-active',  '● Activo'],
      expired: ['badge-expired', '✕ Vencido'],
      pending: ['badge-pending', '⏱ Por vencer'],
    };
    const [cls, label] = map[status] || ['badge-info', status];
    return `<span class="badge ${cls}">${label}</span>`;
  }
};

// ─── INICIALIZAR LAYOUT ────────────────────────────────────────────────────

function initLayout() {
  // Aplicar tema guardado
  Theme.init();

  const session = GymAPI.Auth.getSession();
  if (!session && !window.location.pathname.includes('login')) {
    window.location.href = 'login.html';
    return;
  }
  if (!session) return;

  // Nombre y avatar en topbar
  const userNameEl   = document.getElementById('user-name');
  const userAvatarEl = document.getElementById('user-avatar');
  if (userNameEl)   userNameEl.textContent   = session.name;
  if (userAvatarEl) userAvatarEl.textContent = Format.initials(session.name);

  // Aplicar permisos al DOM
  Permissions.applyToDOM();

  // Notificaciones
  GymAPI.Notifications.checkExpiring();
  updateNotifBadge();

  // Nav activo
  const currentPage = window.location.pathname.split('/').pop();
  document.querySelectorAll('.nav-link[data-page]').forEach(link => {
    if (link.dataset.page === currentPage) link.classList.add('active');
  });

  // Cerrar sesión (topbar y sidebar)
  ['btn-logout', 'btn-logout-nav'].forEach(id => {
    document.getElementById(id)?.addEventListener('click', () => {
      GymAPI.Auth.logout();
      window.location.href = 'login.html';
    });
  });

  // Toggle tema
  document.querySelectorAll('.theme-toggle-btn').forEach(btn => {
    btn.addEventListener('click', () => Theme.toggle());
  });

  // Notificaciones dropdown
  const notifBtn      = document.getElementById('notif-btn');
  const notifDropdown = document.getElementById('notif-dropdown');
  if (notifBtn && notifDropdown) {
    notifBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      notifDropdown.classList.toggle('open');
      if (notifDropdown.classList.contains('open')) renderNotifications();
    });
    document.addEventListener('click', () => notifDropdown.classList.remove('open'));
    notifDropdown.addEventListener('click', e => e.stopPropagation());
  }

  // Sidebar mobile
  const menuBtn = document.getElementById('menu-btn');
  const sidebar = document.querySelector('.sidebar');
  menuBtn?.addEventListener('click', () => sidebar?.classList.toggle('open'));
}

function updateNotifBadge() {
  const count = GymAPI.Notifications.getUnreadCount().data;
  const badge = document.getElementById('notif-count');
  if (badge) { badge.textContent = count; badge.style.display = count > 0 ? 'flex' : 'none'; }
}

function renderNotifications() {
  const list = document.getElementById('notif-list');
  if (!list) return;
  const notifs = GymAPI.Notifications.getAll().data;
  if (!notifs.length) {
    list.innerHTML = '<div class="notif-item text-muted">No hay notificaciones</div>';
    return;
  }
  list.innerHTML = notifs.map(n => `
    <div class="notif-item ${n.read ? '' : 'unread'}"
         onclick="GymAPI.Notifications.markRead('${n.id}');this.classList.remove('unread');updateNotifBadge();">
      ${!n.read ? '<div class="notif-dot"></div>' : '<div style="width:8px"></div>'}
      <div>
        <div>${n.message}</div>
        <div class="notif-time">${Format.timeAgo(n.createdAt)}</div>
      </div>
    </div>
  `).join('');
}

// ─── CONFIRM DIALOG ────────────────────────────────────────────────────────

function confirmDialog(message) {
  return new Promise(resolve => {
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.style.cssText = 'display:flex;';
    overlay.innerHTML = `
      <div class="modal" style="max-width:400px">
        <div class="modal-header"><h3>Confirmar acción</h3></div>
        <div class="modal-body"><p style="color:var(--text-2)">${message}</p></div>
        <div class="modal-footer">
          <button class="btn btn-secondary" id="conf-cancel">Cancelar</button>
          <button class="btn btn-danger" id="conf-ok">Confirmar</button>
        </div>
      </div>`;
    document.body.appendChild(overlay);
    overlay.querySelector('#conf-cancel').onclick = () => { overlay.remove(); resolve(false); };
    overlay.querySelector('#conf-ok').onclick     = () => { overlay.remove(); resolve(true);  };
    overlay.onclick = (e) => { if (e.target === overlay) { overlay.remove(); resolve(false); } };
  });
}

// Inicializar al cargar el DOM
document.addEventListener('DOMContentLoaded', initLayout);
