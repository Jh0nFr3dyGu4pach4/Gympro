const Layout = {
  sidebar(currentPage) {
    const role = GymAPI.Auth.getSession()?.role;
    const links = [
      { page:'panel.html',   icon:'📊', label:'Dashboard'   },
      { page:'modulo1.html', icon:'👥', label:'Miembros'    },
      { page:'modulo2.html', icon:'📋', label:'Planes',       admin:true },
      { page:'modulo3.html', icon:'💳', label:'Pagos'        },
      { page:'modulo4.html', icon:'📅', label:'Asistencia'   },
      { page:'modulo6.html', icon:'🏋️', label:'Entrenadores', admin:true },
      { page:'modulo7.html', icon:'🗓️', label:'Clases'       },
      { page:'modulo5.html', icon:'📈', label:'Reportes',     admin:true },
      { page:'modulo8.html', icon:'👤', label:'Usuarios',     admin:true },
      { page:'modulo9.html', icon:'⚙️', label:'Configuración', admin:true },
    ];
    return `<nav class="sidebar">
      <span class="sidebar-section">Menú Principal</span>
      ${links.map(l => {
        if(l.admin && role!=='admin') return '';
        return `<a href="${l.page}" class="nav-link ${currentPage===l.page?'active':''}" data-page="${l.page}">
          <span class="nav-icon">${l.icon}</span>${l.label}
        </a>`;
      }).join('')}
      <span class="sidebar-section" style="margin-top:auto;padding-top:1rem;border-top:1px solid var(--border)">Cuenta</span>
      <div class="nav-link" id="btn-logout-nav" style="cursor:pointer">
        <span class="nav-icon">🚪</span>Cerrar sesión
      </div>
    </nav>`;
  }
};
