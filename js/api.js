/**
 * GymAPI — API Simulada para Sistema de Gimnasio
 * Versión: 3.0 — Módulos completos
 */

const GymAPI = (() => {

  // ─── UTILIDADES INTERNAS ───────────────────────────────────────────────────

  const _db = {
    get: (key) => JSON.parse(localStorage.getItem(`gym_${key}`)) || null,
    set: (key, val) => localStorage.setItem(`gym_${key}`, JSON.stringify(val)),
    remove: (key) => localStorage.removeItem(`gym_${key}`),
  };

  const _generateId = () => `id_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  const _now = () => new Date().toISOString();
  const _response = (success, data = null, message = '', code = 200) => ({ success, data, message, code, timestamp: _now() });

  const _initDB = () => {
    if (_db.get('initialized_v3')) return;

    _db.set('users', [
      { id: 'admin_001', username: 'admin', password: btoa('admin123'), role: 'admin', name: 'Administrador', email: 'admin@gym.com', active: true, createdAt: _now() },
      { id: 'recep_001', username: 'recepcion', password: btoa('recep123'), role: 'receptionist', name: 'Recepcionista', email: 'recepcion@gym.com', active: true, createdAt: _now() },
    ]);

    _db.set('settings', {
      gymName: 'GymPro',
      gymAddress: 'Calle 10 #5-30, Pereira',
      gymPhone: '3001234567',
      gymEmail: 'info@gympro.com',
      gymNit: '900.123.456-7',
      currency: 'COP',
      timezone: 'America/Bogota',
      logo: null,
      alertDaysBefore: 5,
    });

    _db.set('plans', [
      { id: 'plan_001', name: 'Básico', price: 50000, duration: 30, description: 'Acceso a sala de pesas y cardio', features: ['Sala pesas', 'Cardio', 'Duchas'], color: '#6366f1', active: true, createdAt: _now() },
      { id: 'plan_002', name: 'Estándar', price: 80000, duration: 30, description: 'Acceso completo + clases grupales', features: ['Todo Básico', 'Clases grupales', 'Casillero'], color: '#f59e0b', active: true, createdAt: _now() },
      { id: 'plan_003', name: 'Premium', price: 120000, duration: 30, description: 'Acceso VIP + entrenador personal', features: ['Todo Estándar', 'Entrenador personal', 'Nutricionista', 'Sauna'], color: '#ef4444', active: true, createdAt: _now() },
      { id: 'plan_004', name: 'Trimestral', price: 200000, duration: 90, description: 'Plan 3 meses con descuento', features: ['Todo Estándar', 'Ahorra 40%', '3 meses'], color: '#10b981', active: true, createdAt: _now() },
    ]);

    _db.set('trainers', [
      { id: 'tr_001', name: 'Diego Ramírez', specialty: 'Musculación', email: 'diego@gym.com', phone: '3011111111', schedule: 'Lun-Vie 6am-2pm', active: true, photo: null, bio: 'Entrenador certificado con 5 años de experiencia.', createdAt: _now() },
      { id: 'tr_002', name: 'Laura Ospina', specialty: 'Yoga & Pilates', email: 'laura@gym.com', phone: '3022222222', schedule: 'Mar-Sáb 8am-4pm', active: true, photo: null, bio: 'Instructora certificada en Yoga Hatha y Pilates Mat.', createdAt: _now() },
      { id: 'tr_003', name: 'Carlos Vega', specialty: 'CrossFit', email: 'carlos@gym.com', phone: '3033333333', schedule: 'Lun-Vie 2pm-10pm', active: true, photo: null, bio: 'Coach CrossFit Level 2, especialista en alto rendimiento.', createdAt: _now() },
    ]);

    _db.set('classes', [
      { id: 'cls_001', name: 'Spinning', trainerId: 'tr_003', day: 'Lunes', time: '06:00', duration: 60, capacity: 20, enrolled: 12, room: 'Sala A', active: true, color: '#ef4444', createdAt: _now() },
      { id: 'cls_002', name: 'Yoga', trainerId: 'tr_002', day: 'Martes', time: '08:00', duration: 60, capacity: 15, enrolled: 8, room: 'Sala B', active: true, color: '#10b981', createdAt: _now() },
      { id: 'cls_003', name: 'CrossFit', trainerId: 'tr_003', day: 'Miércoles', time: '17:00', duration: 90, capacity: 18, enrolled: 15, room: 'Sala A', active: true, color: '#f59e0b', createdAt: _now() },
      { id: 'cls_004', name: 'Pilates', trainerId: 'tr_002', day: 'Jueves', time: '09:00', duration: 60, capacity: 12, enrolled: 9, room: 'Sala B', active: true, color: '#6366f1', createdAt: _now() },
      { id: 'cls_005', name: 'Zumba', trainerId: 'tr_001', day: 'Viernes', time: '18:00', duration: 60, capacity: 25, enrolled: 20, room: 'Sala A', active: true, color: '#f43f5e', createdAt: _now() },
      { id: 'cls_006', name: 'Funcional', trainerId: 'tr_001', day: 'Sábado', time: '07:00', duration: 75, capacity: 20, enrolled: 14, room: 'Sala A', active: true, color: '#0ea5e9', createdAt: _now() },
    ]);

    _db.set('classEnrollments', []);

    const today = new Date();
    const members = [
      { id: 'mem_001', name: 'Carlos Rodríguez', email: 'carlos@email.com', phone: '3001234567', document: '12345678', planId: 'plan_002', trainerId: 'tr_001', startDate: '2025-01-15', endDate: '2025-02-14', status: 'active', photo: null, notes: '', goal: 'Ganar masa muscular', birthday: '1990-03-15', createdAt: _now() },
      { id: 'mem_002', name: 'María González', email: 'maria@email.com', phone: '3009876543', document: '87654321', planId: 'plan_003', trainerId: 'tr_002', startDate: '2025-01-20', endDate: '2025-02-19', status: 'active', photo: null, notes: '', goal: 'Tonificación y flexibilidad', birthday: '1995-04-22', createdAt: _now() },
      { id: 'mem_003', name: 'Juan Pérez', email: 'juan@email.com', phone: '3105555555', document: '11223344', planId: 'plan_001', trainerId: null, startDate: '2024-12-01', endDate: '2024-12-31', status: 'expired', photo: null, notes: '', goal: 'Bajar de peso', birthday: '1988-07-10', createdAt: _now() },
      { id: 'mem_004', name: 'Ana Martínez', email: 'ana@email.com', phone: '3207777777', document: '44332211', planId: 'plan_004', trainerId: 'tr_002', startDate: '2025-01-01', endDate: '2025-03-31', status: 'active', photo: null, notes: '', goal: 'Mejorar resistencia cardio', birthday: `${today.getFullYear()}-${String(today.getMonth()+1).padStart(2,'0')}-20`, createdAt: _now() },
      { id: 'mem_005', name: 'Luis Hernández', email: 'luis@email.com', phone: '3104444444', document: '99887766', planId: 'plan_002', trainerId: 'tr_003', startDate: '2025-01-25', endDate: '2025-02-24', status: 'pending', photo: null, notes: '', goal: 'CrossFit competitivo', birthday: `${today.getFullYear()}-${String(today.getMonth()+1).padStart(2,'0')}-${String(today.getDate()).padStart(2,'0')}`, createdAt: _now() },
    ];
    _db.set('members', members);

    _db.set('payments', [
      { id: 'pay_001', memberId: 'mem_001', planId: 'plan_002', amount: 80000, date: '2025-01-15', method: 'efectivo', reference: 'REF001', notes: 'Primer pago', createdAt: _now() },
      { id: 'pay_002', memberId: 'mem_002', planId: 'plan_003', amount: 120000, date: '2025-01-20', method: 'tarjeta', reference: 'REF002', notes: '', createdAt: _now() },
      { id: 'pay_003', memberId: 'mem_003', planId: 'plan_001', amount: 50000, date: '2024-12-01', method: 'efectivo', reference: 'REF003', notes: '', createdAt: _now() },
      { id: 'pay_004', memberId: 'mem_004', planId: 'plan_004', amount: 200000, date: '2025-01-01', method: 'transferencia', reference: 'REF004', notes: 'Plan trimestral', createdAt: _now() },
    ]);

    _db.set('notifications', []);
    _db.set('attendance', []);
    _db.set('initialized_v3', true);
  };

  _initDB();

  // ─── AUTH ──────────────────────────────────────────────────────────────────

  const Auth = {
    login(username, password) {
      const users = _db.get('users') || [];
      const user = users.find(u => u.username === username && u.password === btoa(password) && u.active !== false);
      if (!user) return _response(false, null, 'Usuario o contraseña incorrectos', 401);
      const session = { token: _generateId(), userId: user.id, role: user.role, name: user.name, expiresAt: new Date(Date.now() + 8*60*60*1000).toISOString() };
      _db.set('session', session);
      return _response(true, { ...session, username: user.username });
    },
    logout() { _db.remove('session'); return _response(true, null, 'Sesión cerrada'); },
    getSession() {
      const s = _db.get('session');
      if (!s) return null;
      if (new Date(s.expiresAt) < new Date()) { _db.remove('session'); return null; }
      return s;
    },
    isAuthenticated() { return !!this.getSession(); },
    changePassword(userId, oldPwd, newPwd) {
      const users = _db.get('users') || [];
      const idx = users.findIndex(u => u.id === userId && u.password === btoa(oldPwd));
      if (idx === -1) return _response(false, null, 'Contraseña actual incorrecta');
      users[idx].password = btoa(newPwd); users[idx].updatedAt = _now();
      _db.set('users', users);
      return _response(true, null, 'Contraseña actualizada');
    },
    updateProfile(userId, data) {
      const users = _db.get('users') || [];
      const idx = users.findIndex(u => u.id === userId);
      if (idx === -1) return _response(false, null, 'Usuario no encontrado');
      users[idx] = { ...users[idx], ...data, id: userId, updatedAt: _now() };
      _db.set('users', users);
      const session = _db.get('session');
      if (session && session.userId === userId) {
        session.name = users[idx].name;
        _db.set('session', session);
      }
      return _response(true, users[idx], 'Perfil actualizado');
    }
  };

  // ─── MEMBERS ───────────────────────────────────────────────────────────────

  const Members = {
    getAll(filters = {}) {
      let members = _db.get('members') || [];
      members = members.map(m => { m.status = this._calcStatus(m); return m; });
      _db.set('members', members);
      if (filters.search) {
        const q = filters.search.toLowerCase();
        members = members.filter(m => m.name.toLowerCase().includes(q) || m.email.toLowerCase().includes(q) || m.document.includes(q));
      }
      if (filters.status) members = members.filter(m => m.status === filters.status);
      if (filters.planId) members = members.filter(m => m.planId === filters.planId);
      if (filters.trainerId) members = members.filter(m => m.trainerId === filters.trainerId);
      return _response(true, members);
    },
    getById(id) {
      const members = _db.get('members') || [];
      const m = members.find(m => m.id === id);
      if (!m) return _response(false, null, 'Miembro no encontrado', 404);
      m.status = this._calcStatus(m);
      return _response(true, m);
    },
    create(data) {
      const members = _db.get('members') || [];
      if (!data.name || !data.email || !data.document || !data.planId) return _response(false, null, 'Campos obligatorios incompletos', 400);
      if (members.find(m => m.document === data.document)) return _response(false, null, 'Ya existe un miembro con ese documento', 409);
      if (members.find(m => m.email === data.email)) return _response(false, null, 'Ya existe un miembro con ese email', 409);
      const plan = Plans.getById(data.planId).data;
      if (!plan) return _response(false, null, 'Plan no encontrado');
      const startDate = data.startDate || new Date().toISOString().split('T')[0];
      const member = { id: _generateId(), ...data, startDate, endDate: data.endDate || this._calcEndDate(startDate, plan.duration), status: 'active', photo: data.photo || null, notes: data.notes || '', goal: data.goal || '', birthday: data.birthday || null, trainerId: data.trainerId || null, createdAt: _now() };
      members.push(member);
      _db.set('members', members);
      Notifications._push(member.id, 'bienvenida', `¡Bienvenido ${member.name}!`);
      return _response(true, member, 'Miembro registrado exitosamente', 201);
    },
    update(id, data) {
      const members = _db.get('members') || [];
      const idx = members.findIndex(m => m.id === id);
      if (idx === -1) return _response(false, null, 'Miembro no encontrado', 404);
      if (data.document && members.find(m => m.document === data.document && m.id !== id)) return _response(false, null, 'Documento ya registrado');
      members[idx] = { ...members[idx], ...data, id, updatedAt: _now() };
      _db.set('members', members);
      return _response(true, members[idx], 'Miembro actualizado');
    },
    delete(id) {
      const members = _db.get('members') || [];
      const idx = members.findIndex(m => m.id === id);
      if (idx === -1) return _response(false, null, 'Miembro no encontrado', 404);
      members.splice(idx, 1);
      _db.set('members', members);
      return _response(true, null, 'Miembro eliminado');
    },
    renewPlan(memberId, planId, startDate) {
      const members = _db.get('members') || [];
      const idx = members.findIndex(m => m.id === memberId);
      if (idx === -1) return _response(false, null, 'Miembro no encontrado', 404);
      const plan = Plans.getById(planId).data;
      if (!plan) return _response(false, null, 'Plan no encontrado');
      const sd = startDate || new Date().toISOString().split('T')[0];
      members[idx] = { ...members[idx], planId, startDate: sd, endDate: this._calcEndDate(sd, plan.duration), status: 'active', updatedAt: _now() };
      _db.set('members', members);
      return _response(true, members[idx], 'Plan renovado exitosamente');
    },
    getStats() {
      const members = _db.get('members') || [];
      const updated = members.map(m => { m.status = this._calcStatus(m); return m; });
      return _response(true, {
        total: members.length,
        active: updated.filter(m => m.status === 'active').length,
        expired: updated.filter(m => m.status === 'expired').length,
        pending: updated.filter(m => m.status === 'pending').length,
        expiringIn7: updated.filter(m => { const d = (new Date(m.endDate)-new Date())/(864e5); return d>=0&&d<=7; }).length,
      });
    },
    getBirthdays() {
      const members = _db.get('members') || [];
      const today = new Date();
      const mm = String(today.getMonth()+1).padStart(2,'0');
      return _response(true, members.filter(m => m.birthday && m.birthday.slice(5,7) === mm).map(m => ({
        ...m, birthdayDay: parseInt(m.birthday.slice(8,10)),
        isToday: m.birthday.slice(5) === `${mm}-${String(today.getDate()).padStart(2,'0')}`
      })).sort((a,b) => a.birthdayDay - b.birthdayDay));
    },
    registerAttendance(memberId) {
      const member = this.getById(memberId).data;
      if (!member) return _response(false, null, 'Miembro no encontrado', 404);
      if (member.status === 'expired') return _response(false, null, 'Membresía vencida — debe renovar antes de ingresar', 403);
      const attendance = _db.get('attendance') || [];
      attendance.unshift({ id: _generateId(), memberId, memberName: member.name, memberDoc: member.document, date: _now() });
      _db.set('attendance', attendance.slice(0, 1000));
      return _response(true, null, 'Asistencia registrada');
    },
    getAttendance(memberId = null, limit = 100) {
      let att = _db.get('attendance') || [];
      if (memberId) att = att.filter(a => a.memberId === memberId);
      return _response(true, att.slice(0, limit));
    },
    getAttendanceStats() {
      const att = _db.get('attendance') || [];
      const today = new Date().toISOString().split('T')[0];
      const mm = today.slice(0,7);
      const byMember = {};
      att.forEach(a => { byMember[a.memberId] = (byMember[a.memberId]||0)+1; });
      return _response(true, {
        today: att.filter(a => a.date.startsWith(today)).length,
        thisMonth: att.filter(a => a.date.startsWith(mm)).length,
        total: att.length,
        topMembers: Object.entries(byMember).sort((a,b)=>b[1]-a[1]).slice(0,5).map(([id,count])=>({ memberId:id, count }))
      });
    },
    _calcStatus(m) {
      const end = new Date(m.endDate); const today = new Date(); today.setHours(0,0,0,0);
      if (end < today) return 'expired';
      return (end-today)/(864e5) <= 5 ? 'pending' : 'active';
    },
    _calcEndDate(start, days) {
      const d = new Date(start); d.setDate(d.getDate()+days); return d.toISOString().split('T')[0];
    },
  };

  // ─── PLANS ─────────────────────────────────────────────────────────────────

  const Plans = {
    getAll(activeOnly=false) {
      let p = _db.get('plans') || [];
      if (activeOnly) p = p.filter(x=>x.active);
      return _response(true, p);
    },
    getById(id) {
      const p = (_db.get('plans')||[]).find(x=>x.id===id);
      return p ? _response(true,p) : _response(false,null,'Plan no encontrado',404);
    },
    create(data) {
      const plans = _db.get('plans') || [];
      if (!data.name||!data.price||!data.duration) return _response(false,null,'Campos obligatorios incompletos');
      if (plans.find(p=>p.name.toLowerCase()===data.name.toLowerCase())) return _response(false,null,'Ya existe un plan con ese nombre');
      const plan = { id:_generateId(), ...data, features:data.features||[], active:true, createdAt:_now() };
      plans.push(plan); _db.set('plans',plans);
      return _response(true,plan,'Plan creado',201);
    },
    update(id,data) {
      const plans = _db.get('plans')||[];
      const idx = plans.findIndex(p=>p.id===id);
      if (idx===-1) return _response(false,null,'Plan no encontrado',404);
      plans[idx] = {...plans[idx],...data,id,updatedAt:_now()};
      _db.set('plans',plans);
      return _response(true,plans[idx],'Plan actualizado');
    },
    delete(id) {
      const plans = _db.get('plans')||[], members = _db.get('members')||[];
      if (members.find(m=>m.planId===id)) return _response(false,null,'No se puede eliminar: hay miembros con este plan');
      const idx = plans.findIndex(p=>p.id===id);
      if (idx===-1) return _response(false,null,'Plan no encontrado',404);
      plans.splice(idx,1); _db.set('plans',plans);
      return _response(true,null,'Plan eliminado');
    },
    toggle(id) {
      const plans=_db.get('plans')||[];
      const idx=plans.findIndex(p=>p.id===id);
      if(idx===-1) return _response(false,null,'Plan no encontrado',404);
      plans[idx].active=!plans[idx].active; plans[idx].updatedAt=_now();
      _db.set('plans',plans);
      return _response(true,plans[idx],`Plan ${plans[idx].active?'activado':'desactivado'}`);
    },
    getStats() {
      const plans=_db.get('plans')||[], members=_db.get('members')||[];
      return _response(true, plans.map(p=>({...p, memberCount:members.filter(m=>m.planId===p.id).length, revenue:members.filter(m=>m.planId===p.id).length*p.price})));
    }
  };

  // ─── PAYMENTS ──────────────────────────────────────────────────────────────

  const Payments = {
    getAll(filters={}) {
      let p = _db.get('payments')||[];
      if(filters.memberId) p=p.filter(x=>x.memberId===filters.memberId);
      if(filters.method) p=p.filter(x=>x.method===filters.method);
      if(filters.dateFrom) p=p.filter(x=>x.date>=filters.dateFrom);
      if(filters.dateTo) p=p.filter(x=>x.date<=filters.dateTo);
      return _response(true, p.sort((a,b)=>new Date(b.date)-new Date(a.date)));
    },
    getById(id) {
      const p=(_db.get('payments')||[]).find(x=>x.id===id);
      return p?_response(true,p):_response(false,null,'Pago no encontrado',404);
    },
    create(data) {
      if(!data.memberId||!data.amount||!data.method) return _response(false,null,'Campos obligatorios incompletos');
      const member=Members.getById(data.memberId).data;
      if(!member) return _response(false,null,'Miembro no encontrado');
      const payments=_db.get('payments')||[];
      const payment={id:_generateId(),...data, date:data.date||new Date().toISOString().split('T')[0], reference:data.reference||`REC-${Date.now()}`, notes:data.notes||'', createdAt:_now()};
      payments.push(payment); _db.set('payments',payments);
      if(data.renewPlan&&data.planId) Members.renewPlan(data.memberId,data.planId,data.date);
      return _response(true,payment,'Pago registrado exitosamente',201);
    },
    delete(id) {
      const payments=_db.get('payments')||[];
      const idx=payments.findIndex(p=>p.id===id);
      if(idx===-1) return _response(false,null,'Pago no encontrado',404);
      payments.splice(idx,1); _db.set('payments',payments);
      return _response(true,null,'Pago eliminado');
    },
    getStats() {
      const payments=_db.get('payments')||[];
      const today=new Date().toISOString().split('T')[0], mm=today.slice(0,7);
      const byMethod={};
      payments.forEach(p=>{byMethod[p.method]=(byMethod[p.method]||0)+p.amount;});
      return _response(true,{
        total: payments.reduce((s,p)=>s+p.amount,0),
        count: payments.length,
        thisMonth: payments.filter(p=>p.date.startsWith(mm)).reduce((s,p)=>s+p.amount,0),
        thisMonthCount: payments.filter(p=>p.date.startsWith(mm)).length,
        today: payments.filter(p=>p.date===today).reduce((s,p)=>s+p.amount,0),
        todayCount: payments.filter(p=>p.date===today).length,
        byMethod,
        lastPayments: [...payments].sort((a,b)=>new Date(b.date)-new Date(a.date)).slice(0,5)
      });
    },
    getMonthlyRevenue(months=6) {
      const payments=_db.get('payments')||[], result=[];
      for(let i=months-1;i>=0;i--){
        const d=new Date(); d.setMonth(d.getMonth()-i);
        const key=d.toISOString().slice(0,7);
        result.push({month:key, label:d.toLocaleDateString('es-CO',{month:'short',year:'2-digit'}), total:payments.filter(p=>p.date.startsWith(key)).reduce((s,p)=>s+p.amount,0)});
      }
      return _response(true,result);
    },
    generateReceipt(paymentId) {
      const payment = this.getById(paymentId).data;
      if(!payment) return _response(false,null,'Pago no encontrado');
      const member = Members.getById(payment.memberId).data;
      const plan = Plans.getById(payment.planId).data;
      const settings = Settings.get().data;
      return _response(true,{payment,member,plan,settings});
    }
  };

  // ─── TRAINERS ──────────────────────────────────────────────────────────────

  const Trainers = {
    getAll(activeOnly=false) {
      let t=_db.get('trainers')||[];
      if(activeOnly) t=t.filter(x=>x.active);
      return _response(true,t);
    },
    getById(id) {
      const t=(_db.get('trainers')||[]).find(x=>x.id===id);
      return t?_response(true,t):_response(false,null,'Entrenador no encontrado',404);
    },
    create(data) {
      if(!data.name||!data.specialty) return _response(false,null,'Nombre y especialidad son obligatorios');
      const trainers=_db.get('trainers')||[];
      if(trainers.find(t=>t.email===data.email)) return _response(false,null,'Ya existe un entrenador con ese email');
      const trainer={id:_generateId(),...data,active:true,photo:data.photo||null,createdAt:_now()};
      trainers.push(trainer); _db.set('trainers',trainers);
      return _response(true,trainer,'Entrenador registrado',201);
    },
    update(id,data) {
      const trainers=_db.get('trainers')||[];
      const idx=trainers.findIndex(t=>t.id===id);
      if(idx===-1) return _response(false,null,'Entrenador no encontrado',404);
      trainers[idx]={...trainers[idx],...data,id,updatedAt:_now()};
      _db.set('trainers',trainers);
      return _response(true,trainers[idx],'Entrenador actualizado');
    },
    delete(id) {
      const trainers=_db.get('trainers')||[], members=_db.get('members')||[];
      if(members.find(m=>m.trainerId===id)) return _response(false,null,'Hay miembros asignados a este entrenador');
      const idx=trainers.findIndex(t=>t.id===id);
      if(idx===-1) return _response(false,null,'Entrenador no encontrado',404);
      trainers.splice(idx,1); _db.set('trainers',trainers);
      return _response(true,null,'Entrenador eliminado');
    },
    toggle(id) {
      const trainers=_db.get('trainers')||[];
      const idx=trainers.findIndex(t=>t.id===id);
      if(idx===-1) return _response(false,null,'Entrenador no encontrado',404);
      trainers[idx].active=!trainers[idx].active; trainers[idx].updatedAt=_now();
      _db.set('trainers',trainers);
      return _response(true,trainers[idx]);
    },
    getStats(id) {
      const members=_db.get('members')||[], classes=_db.get('classes')||[];
      return _response(true,{
        memberCount: members.filter(m=>m.trainerId===id).length,
        classCount: classes.filter(c=>c.trainerId===id).length,
      });
    }
  };

  // ─── CLASSES ───────────────────────────────────────────────────────────────

  const Classes = {
    getAll(filters={}) {
      let c=_db.get('classes')||[];
      if(filters.trainerId) c=c.filter(x=>x.trainerId===filters.trainerId);
      if(filters.day) c=c.filter(x=>x.day===filters.day);
      if(filters.activeOnly) c=c.filter(x=>x.active);
      const days=['Lunes','Martes','Miércoles','Jueves','Viernes','Sábado','Domingo'];
      return _response(true, c.sort((a,b)=>days.indexOf(a.day)-days.indexOf(b.day)||(a.time>b.time?1:-1)));
    },
    getById(id) {
      const c=(_db.get('classes')||[]).find(x=>x.id===id);
      return c?_response(true,c):_response(false,null,'Clase no encontrada',404);
    },
    create(data) {
      if(!data.name||!data.day||!data.time||!data.capacity) return _response(false,null,'Campos obligatorios incompletos');
      const classes=_db.get('classes')||[];
      const cls={id:_generateId(),...data,enrolled:0,active:true,createdAt:_now()};
      classes.push(cls); _db.set('classes',classes);
      return _response(true,cls,'Clase creada',201);
    },
    update(id,data) {
      const classes=_db.get('classes')||[];
      const idx=classes.findIndex(c=>c.id===id);
      if(idx===-1) return _response(false,null,'Clase no encontrada',404);
      classes[idx]={...classes[idx],...data,id,updatedAt:_now()};
      _db.set('classes',classes);
      return _response(true,classes[idx],'Clase actualizada');
    },
    delete(id) {
      const classes=_db.get('classes')||[];
      const idx=classes.findIndex(c=>c.id===id);
      if(idx===-1) return _response(false,null,'Clase no encontrada',404);
      classes.splice(idx,1); _db.set('classes',classes);
      return _response(true,null,'Clase eliminada');
    },
    toggle(id) {
      const classes=_db.get('classes')||[];
      const idx=classes.findIndex(c=>c.id===id);
      if(idx===-1) return _response(false,null,'Clase no encontrada',404);
      classes[idx].active=!classes[idx].active; classes[idx].updatedAt=_now();
      _db.set('classes',classes);
      return _response(true,classes[idx]);
    },
    enroll(classId, memberId) {
      const classes=_db.get('classes')||[];
      const idx=classes.findIndex(c=>c.id===classId);
      if(idx===-1) return _response(false,null,'Clase no encontrada');
      if(classes[idx].enrolled>=classes[idx].capacity) return _response(false,null,'La clase está llena');
      const enrollments=_db.get('classEnrollments')||[];
      if(enrollments.find(e=>e.classId===classId&&e.memberId===memberId)) return _response(false,null,'El miembro ya está inscrito');
      enrollments.push({id:_generateId(),classId,memberId,enrolledAt:_now()});
      _db.set('classEnrollments',enrollments);
      classes[idx].enrolled++;
      _db.set('classes',classes);
      return _response(true,null,'Inscripción exitosa');
    },
    unenroll(classId, memberId) {
      const classes=_db.get('classes')||[];
      const idx=classes.findIndex(c=>c.id===classId);
      const enrollments=_db.get('classEnrollments')||[];
      const eIdx=enrollments.findIndex(e=>e.classId===classId&&e.memberId===memberId);
      if(eIdx===-1) return _response(false,null,'El miembro no está inscrito');
      enrollments.splice(eIdx,1); _db.set('classEnrollments',enrollments);
      if(idx!==-1){classes[idx].enrolled=Math.max(0,classes[idx].enrolled-1);_db.set('classes',classes);}
      return _response(true,null,'Desinscripción exitosa');
    }
  };

  // ─── SYSTEM USERS ──────────────────────────────────────────────────────────

  const SystemUsers = {
    getAll() {
      return _response(true, (_db.get('users')||[]).map(u=>({...u,password:undefined})));
    },
    create(data) {
      if(!data.username||!data.password||!data.name||!data.role) return _response(false,null,'Campos obligatorios incompletos');
      const users=_db.get('users')||[];
      if(users.find(u=>u.username===data.username)) return _response(false,null,'Nombre de usuario ya existe');
      const user={id:_generateId(),...data,password:btoa(data.password),active:true,createdAt:_now()};
      users.push(user); _db.set('users',users);
      return _response(true,{...user,password:undefined},'Usuario creado',201);
    },
    update(id,data) {
      const users=_db.get('users')||[];
      const idx=users.findIndex(u=>u.id===id);
      if(idx===-1) return _response(false,null,'Usuario no encontrado',404);
      if(data.password) data.password=btoa(data.password);
      users[idx]={...users[idx],...data,id,updatedAt:_now()};
      _db.set('users',users);
      return _response(true,{...users[idx],password:undefined},'Usuario actualizado');
    },
    toggle(id) {
      const users=_db.get('users')||[], session=_db.get('session');
      if(session&&session.userId===id) return _response(false,null,'No puedes desactivar tu propia cuenta');
      const idx=users.findIndex(u=>u.id===id);
      if(idx===-1) return _response(false,null,'Usuario no encontrado',404);
      users[idx].active=!users[idx].active; users[idx].updatedAt=_now();
      _db.set('users',users);
      return _response(true,users[idx]);
    },
    delete(id) {
      const users=_db.get('users')||[], session=_db.get('session');
      if(session&&session.userId===id) return _response(false,null,'No puedes eliminar tu propia cuenta');
      const idx=users.findIndex(u=>u.id===id);
      if(idx===-1) return _response(false,null,'Usuario no encontrado',404);
      users.splice(idx,1); _db.set('users',users);
      return _response(true,null,'Usuario eliminado');
    }
  };

  // ─── SETTINGS ──────────────────────────────────────────────────────────────

  const Settings = {
    get() { return _response(true, _db.get('settings') || {}); },
    update(data) {
      const current = _db.get('settings') || {};
      _db.set('settings', {...current,...data});
      return _response(true, _db.get('settings'), 'Configuración guardada');
    }
  };

  // ─── NOTIFICATIONS ─────────────────────────────────────────────────────────

  const Notifications = {
    getAll() { return _response(true, (_db.get('notifications')||[]).slice(0,20)); },
    markRead(id) {
      const n=_db.get('notifications')||[];
      const idx=n.findIndex(x=>x.id===id);
      if(idx!==-1){n[idx].read=true;_db.set('notifications',n);}
      return _response(true,null);
    },
    markAllRead() {
      _db.set('notifications', (_db.get('notifications')||[]).map(n=>({...n,read:true})));
      return _response(true,null);
    },
    checkExpiring() {
      const members=_db.get('members')||[], notifs=_db.get('notifications')||[];
      const settings=_db.get('settings')||{}, days=settings.alertDaysBefore||5;
      const alerts=[];
      members.forEach(m=>{
        const diff=Math.ceil((new Date(m.endDate)-new Date())/(864e5));
        if(diff>=0&&diff<=days){
          alerts.push({memberId:m.id,memberName:m.name,daysLeft:diff,endDate:m.endDate});
          const today=new Date().toISOString().split('T')[0];
          if(!notifs.find(n=>n.memberId===m.id&&n.type==='expiring'&&n.createdAt.startsWith(today)))
            notifs.unshift({id:_generateId(),memberId:m.id,type:'expiring',message:`${m.name} — membresía vence en ${diff} día(s)`,read:false,createdAt:_now()});
        }
      });
      _db.set('notifications',notifs.slice(0,100));
      return _response(true,alerts);
    },
    getUnreadCount() { return _response(true,(_db.get('notifications')||[]).filter(n=>!n.read).length); },
    _push(memberId,type,message) {
      const n=_db.get('notifications')||[];
      n.unshift({id:_generateId(),memberId,type,message,read:false,createdAt:_now()});
      _db.set('notifications',n.slice(0,100));
    },
    generateWhatsApp(memberId) {
      const member = Members.getById(memberId).data;
      if(!member) return _response(false,null,'Miembro no encontrado');
      const settings = Settings.get().data;
      const diff = Math.ceil((new Date(member.endDate)-new Date())/(864e5));
      let msg;
      if(diff<0) msg=`Hola ${member.name.split(' ')[0]} 👋, te saluda *${settings.gymName}*. Tu membresía venció el *${member.endDate}*. ¡Renueva ahora y sigue entrenando! 💪`;
      else msg=`Hola ${member.name.split(' ')[0]} 👋, te recuerda *${settings.gymName}*. Tu membresía vence en *${diff} día(s)* (${member.endDate}). ¡Renuévala a tiempo! 🏋️`;
      const url=`https://wa.me/57${(member.phone||'').replace(/\D/g,'')}?text=${encodeURIComponent(msg)}`;
      return _response(true,{message:msg,url,phone:member.phone});
    }
  };

  // ─── REPORTS ───────────────────────────────────────────────────────────────

  const Reports = {
    dashboard() {
      return _response(true,{
        memberStats: Members.getStats().data,
        paymentStats: Payments.getStats().data,
        revenue: Payments.getMonthlyRevenue(6).data,
        planStats: Plans.getStats().data,
        attendanceStats: Members.getAttendanceStats().data,
        birthdays: Members.getBirthdays().data,
      });
    },
    expiredMembers() {
      return _response(true, (_db.get('members')||[]).map(m=>{m.status=Members._calcStatus(m);return m;}).filter(m=>m.status==='expired'));
    },
    pendingMembers() {
      return _response(true, (_db.get('members')||[]).map(m=>{m.status=Members._calcStatus(m);return m;}).filter(m=>m.status==='pending'));
    },
  };

  return { Auth, Members, Plans, Payments, Trainers, Classes, SystemUsers, Settings, Notifications, Reports };
})();

window.GymAPI = GymAPI;
