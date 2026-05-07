// =============================================
// FITO CRM — Main App Logic
// =============================================

// ---- STATE ----
let currentUser = null;
let orders = [];       // All orders from Google Sheets
let users = [];        // All users
let refreshTimer = null;

// ---- INIT ----
window.onload = () => {
  updateClock();
  setInterval(updateClock, 1000);
  const saved = sessionStorage.getItem("fito_user");
  if (saved) {
    currentUser = JSON.parse(saved);
    showMain();
  }
  // Load demo data
  users = [...CONFIG.DEMO_USERS];
  loadDemoOrders();
};

function updateClock() {
  const now = new Date();
  const el = document.getElementById("clock");
  if (el) el.textContent = now.toLocaleTimeString("uz-UZ", { hour12: false });
}

// ---- DEMO DATA ----
function loadDemoOrders() {
  const viloyatlar = CONFIG.VILOYATLAR;
  const tovarlar = CONFIG.TOVARLAR;
  const operatorNames = ["Malika Hasanova", "Sherzod Qodirov", "Zulfiya Nazarova"];
  const ropIds = ["ROP-1", "ROP-1", "ROP-2"];
  const statuses = ["pending", "done", "canceled", "pending", "done"];
  const shaharlar = ["Chilonzor", "Yunusobod", "Mirzo Ulug'bek", "Shayxontohur", "Bektemir", "Sergeli", "Uchtepa"];
  const firstNames = ["Aziz", "Dilnoza", "Jamshid", "Nargiza", "Ulugbek", "Mohira", "Bekzod", "Feruza", "Sanjar", "Dilorom"];
  const lastNames  = ["Toshmatov", "Rahimova", "Karimov", "Yusupova", "Xoliqov", "Nazarova", "Ergashev", "Hasanova", "Qodirov", "Mirzayev"];

  for (let i = 0; i < 18; i++) {
    const opIdx = i % 3;
    const d = new Date(Date.now() - i * 3600000 * 4);
    const chiqish = new Date(d.getTime() + 30 * 24 * 3600000);
    orders.push({
      id: "ORD-" + String(i + 1).padStart(4, "0"),
      sana: d.toLocaleDateString("uz-UZ"),
      vaqt: d.toLocaleTimeString("uz-UZ", { hour: "2-digit", minute: "2-digit" }),
      mijozFIO: lastNames[i % 10] + " " + firstNames[(i + 2) % 10] + " " + firstNames[(i + 1) % 10][0] + ".",
      telefon: "+998 9" + (0 + (i % 9)) + " " + (100 + i) + " " + (10 + i) + " " + (20 + i),
      telefon2: i % 3 === 0 ? "+998 9" + (1 + (i % 8)) + " " + (200 + i) + " " + (30 + i) + " " + (40 + i) : "",
      viloyat: viloyatlar[i % viloyatlar.length],
      shahar: shaharlar[i % shaharlar.length],
      manzil: "Ko'cha " + (i + 1) + ", " + (i * 3 + 5) + "-uy",
      narxi: (150000 + i * 25000).toLocaleString("uz-UZ") + " so'm",
      tovar: tovarlar[i % tovarlar.length],
      chiqishSana: chiqish.toLocaleDateString("uz-UZ"),
      izoh: i % 4 === 0 ? "Mijoz qo'ng'iroqqa javob bermadi, SMS yuborildi." : "",
      operatorIsmi: operatorNames[opIdx],
      ropId: ropIds[opIdx],
      status: statuses[i % statuses.length],
      dispatcherId: "DISP-1"
    });
  }
}

// ---- LOGIN ----
function doLogin() {
  const username = document.getElementById("login-username").value.trim();
  const password = document.getElementById("login-password").value.trim();
  const errEl = document.getElementById("login-error");
  errEl.textContent = "";

  const user = users.find(u => u.username === username && u.password === password);
  if (!user) { errEl.textContent = "Noto'g'ri login yoki parol!"; return; }

  currentUser = user;
  sessionStorage.setItem("fito_user", JSON.stringify(user));
  showMain();
}

function doLogout() {
  currentUser = null;
  sessionStorage.removeItem("fito_user");
  clearInterval(refreshTimer);
  document.getElementById("login-page").classList.add("active");
  document.getElementById("main-page").classList.remove("active");
  document.getElementById("main-page").style.display = "";
  document.getElementById("login-username").value = "";
  document.getElementById("login-password").value = "";
}

// ---- SHOW MAIN ----
function showMain() {
  document.getElementById("login-page").classList.remove("active");
  document.getElementById("main-page").classList.add("active");
  document.getElementById("main-page").style.display = "flex";

  // Role badge
  const roleNames = { admin: "Admin", operator: "Operator", rop: "ROP", dispatcher: "Tasdiqlovchi" };
  document.getElementById("role-badge").textContent = roleNames[currentUser.role] || currentUser.role;
  document.getElementById("user-info-sidebar").innerHTML = `<strong>${currentUser.name}</strong>${roleNames[currentUser.role]}`;

  buildNav();
  startAutoRefresh();
}

// ---- NAV ----
const NAV_ITEMS = {
  admin:      [{ id: "dashboard", icon: "📊", label: "Bosh sahifa" }, { id: "orders", icon: "📦", label: "Buyurtmalar" }, { id: "employees", icon: "👥", label: "Xodimlar" }, { id: "settings", icon: "⚙️", label: "Sozlamalar" }],
  operator:   [{ id: "new-order", icon: "➕", label: "Yangi buyurtma" }, { id: "my-orders", icon: "📋", label: "Mening buyurtmalarim" }],
  rop:        [{ id: "dashboard", icon: "📊", label: "Bosh sahifa" }, { id: "team-orders", icon: "📋", label: "Buyurtmalar" }],
  dispatcher: [{ id: "dashboard", icon: "📊", label: "Bosh sahifa" }, { id: "confirm-orders", icon: "✅", label: "Tasdiqlash" }],
};

function buildNav() {
  const nav = document.getElementById("sidebar-nav");
  const items = NAV_ITEMS[currentUser.role] || [];
  nav.innerHTML = items.map(it =>
    `<div class="nav-item" data-page="${it.id}" onclick="navigate('${it.id}')">
      <span class="nav-icon">${it.icon}</span><span>${it.label}</span>
    </div>`
  ).join("");
  navigate(items[0]?.id);
}

function navigate(pageId) {
  document.querySelectorAll(".nav-item").forEach(el => el.classList.toggle("active", el.dataset.page === pageId));
  const titles = {
    "dashboard": "Bosh sahifa", "orders": "Barcha buyurtmalar",
    "employees": "Xodimlar boshqaruvi", "settings": "Sozlamalar",
    "new-order": "Yangi buyurtma", "my-orders": "Mening buyurtmalarim",
    "team-orders": "Jamoa buyurtmalari", "confirm-orders": "Tasdiqlash bo'limi"
  };
  document.getElementById("page-title").textContent = titles[pageId] || pageId;
  renderPage(pageId);
}

// ---- RENDER PAGES ----
function renderPage(pageId) {
  const ca = document.getElementById("content-area");
  switch (pageId) {
    case "dashboard":   renderDashboard(ca); break;
    case "new-order":   renderNewOrder(ca); break;
    case "my-orders":   renderMyOrders(ca); break;
    case "team-orders": renderTeamOrders(ca); break;
    case "confirm-orders": renderConfirmOrders(ca); break;
    case "orders":      renderAllOrders(ca); break;
    case "employees":   renderEmployees(ca); break;
    case "settings":    renderSettings(ca); break;
    default: ca.innerHTML = "<p>Topilmadi</p>";
  }
}

// ---- DASHBOARD ----
function renderDashboard(ca) {
  let myOrders = getVisibleOrders();
  const total    = myOrders.length;
  const done     = myOrders.filter(o => o.status === "done").length;
  const canceled = myOrders.filter(o => o.status === "canceled").length;
  const pending  = myOrders.filter(o => o.status === "pending").length;

  ca.innerHTML = `
    <div class="stats-grid">
      <div class="stat-card"><div class="stat-label">Jami buyurtmalar</div><div class="stat-value blue">${total}</div></div>
      <div class="stat-card"><div class="stat-label">Bajarilgan</div><div class="stat-value green">${done}</div></div>
      <div class="stat-card"><div class="stat-label">Kutilmoqda</div><div class="stat-value yellow">${pending}</div></div>
      <div class="stat-card"><div class="stat-label">Bekor qilingan</div><div class="stat-value red">${canceled}</div></div>
    </div>
    <div class="table-card">
      <div class="table-toolbar"><span style="font-weight:600;">So'nggi buyurtmalar</span></div>
      <div class="table-wrap">${buildOrdersTable(myOrders.slice(0, 8), false)}</div>
    </div>`;
}

// ---- NEW ORDER (Operator) ----
function renderNewOrder(ca) {
  ca.innerHTML = `
    <div style="max-width:720px;">
      <div class="table-card">
        <div class="table-toolbar"><span style="font-weight:700;font-size:15px;">Yangi buyurtma qo'shish</span></div>
        <div class="modal-body">
          <div class="form-grid">
            <div class="form-group">
              <label>Sana va vaqt</label>
              <input type="datetime-local" id="f-sana" value="${getLocalDateTimeInput()}"/>
            </div>
            <div class="form-group">
              <label>Tovar</label>
              <select id="f-tovar">${CONFIG.TOVARLAR.map(t=>`<option>${t}</option>`).join("")}</select>
            </div>
            <div class="form-group span-2">
              <label>Mijoz F.I.SH</label>
              <input type="text" id="f-fio" placeholder="Familiya Ism Sharif"/>
            </div>
            <div class="form-group">
              <label>Telefon raqami</label>
              <input type="tel" id="f-tel" placeholder="+998 90 000 00 00"/>
            </div>
            <div class="form-group">
              <label>Qo'shimcha telefon</label>
              <input type="tel" id="f-tel2" placeholder="+998 90 000 00 00 (ixtiyoriy)"/>
            </div>
            <div class="form-group">
              <label>Viloyat</label>
              <select id="f-viloyat">${CONFIG.VILOYATLAR.map(v=>`<option>${v}</option>`).join("")}</select>
            </div>
            <div class="form-group">
              <label>Shahar / Tuman</label>
              <input type="text" id="f-shahar" placeholder="Shahar yoki tuman nomi"/>
            </div>
            <div class="form-group span-2">
              <label>Manzil</label>
              <input type="text" id="f-manzil" placeholder="Ko'cha, uy raqami"/>
            </div>
            <div class="form-group">
              <label>Narxi</label>
              <input type="text" id="f-narx" placeholder="250 000 so'm"/>
            </div>
            <div class="form-group">
              <label>Chiqib ketish sanasi</label>
              <input type="date" id="f-chiqish"/>
            </div>
            <div class="form-group span-2">
              <label>Qo'shimcha izoh</label>
              <textarea id="f-izoh" placeholder="Qo'shimcha ma'lumot..."></textarea>
            </div>
          </div>
          <div style="margin-top:16px;display:flex;gap:10px;">
            <button class="btn btn-accent" onclick="submitOrder()">💾 Saqlash</button>
            <button class="btn btn-outline" onclick="clearOrderForm()">🗑️ Tozalash</button>
          </div>
        </div>
      </div>
    </div>`;
}

function getLocalDateTimeInput() {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 16);
}

function clearOrderForm() {
  ["f-fio","f-tel","f-tel2","f-shahar","f-manzil","f-narx","f-chiqish","f-izoh"].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = "";
  });
  document.getElementById("f-sana").value = getLocalDateTimeInput();
}

function submitOrder() {
  const fio = document.getElementById("f-fio").value.trim();
  const tel = document.getElementById("f-tel").value.trim();
  const shahar = document.getElementById("f-shahar").value.trim();
  const manzil = document.getElementById("f-manzil").value.trim();
  const narx = document.getElementById("f-narx").value.trim();

  if (!fio || !tel || !shahar || !manzil || !narx) {
    showToast("Majburiy maydonlarni to'ldiring!", "error"); return;
  }

  const sanaRaw = document.getElementById("f-sana").value;
  const sanaObj = new Date(sanaRaw);
  const order = {
    id: "ORD-" + String(orders.length + 1).padStart(4, "0"),
    sana: sanaObj.toLocaleDateString("uz-UZ"),
    vaqt: sanaObj.toLocaleTimeString("uz-UZ", { hour: "2-digit", minute: "2-digit" }),
    mijozFIO: fio,
    telefon: tel,
    telefon2: document.getElementById("f-tel2").value.trim(),
    viloyat: document.getElementById("f-viloyat").value,
    shahar: shahar,
    manzil: manzil,
    narxi: narx,
    tovar: document.getElementById("f-tovar").value,
    chiqishSana: document.getElementById("f-chiqish").value,
    izoh: document.getElementById("f-izoh").value.trim(),
    operatorIsmi: currentUser.name,
    ropId: currentUser.ropId,
    status: "pending",
    dispatcherId: "DISP-1"
  };

  orders.unshift(order);
  sendToGAS(order);
  showToast("Buyurtma muvaffaqiyatli qo'shildi! ✅", "success");
  clearOrderForm();
}

// ---- MY ORDERS (Operator) ----
function renderMyOrders(ca) {
  const mine = orders.filter(o => o.operatorIsmi === currentUser.name);
  ca.innerHTML = `
    <div class="section-header">
      <h2>Mening buyurtmalarim (${mine.length})</h2>
    </div>
    <div class="table-card">
      <div class="table-toolbar">
        <input class="search-input" placeholder="🔍 Qidirish..." oninput="filterMyOrders(this.value)"/>
      </div>
      <div class="table-wrap" id="my-orders-table">${buildOrdersTable(mine, false)}</div>
    </div>`;
}

function filterMyOrders(q) {
  const mine = orders.filter(o => o.operatorIsmi === currentUser.name);
  const filtered = filterOrders(mine, q);
  document.getElementById("my-orders-table").innerHTML = buildOrdersTable(filtered, false);
}

// ---- TEAM ORDERS (ROP) ----
function renderTeamOrders(ca) {
  const mine = orders.filter(o => o.ropId === currentUser.ropId);
  ca.innerHTML = `
    <div class="section-header">
      <h2>Jamoa buyurtmalari (${mine.length})</h2>
    </div>
    <div class="table-card">
      <div class="table-toolbar">
        <input class="search-input" placeholder="🔍 Qidirish..." oninput="filterTeamOrders(this.value,'')"/>
        <select class="filter-select" onchange="filterTeamOrders('',this.value)" id="rop-status-filter">
          <option value="">Barcha statuslar</option>
          <option value="pending">Kutilmoqda</option>
          <option value="done">Bajarilgan</option>
          <option value="canceled">Bekor qilingan</option>
        </select>
        <select class="filter-select" onchange="filterTeamOrders('','')" id="rop-op-filter">
          <option value="">Barcha operatorlar</option>
          ${[...new Set(mine.map(o=>o.operatorIsmi))].map(n=>`<option>${n}</option>`).join("")}
        </select>
      </div>
      <div class="table-wrap" id="team-orders-table">${buildOrdersTable(mine, false)}</div>
    </div>`;
}

function filterTeamOrders(q, status) {
  const searchVal = q || (document.querySelector("#my-orders-table") ? "" : "");
  const statusVal = status || document.getElementById("rop-status-filter")?.value || "";
  const opVal = document.getElementById("rop-op-filter")?.value || "";
  let list = orders.filter(o => o.ropId === currentUser.ropId);
  if (statusVal) list = list.filter(o => o.status === statusVal);
  if (opVal)     list = list.filter(o => o.operatorIsmi === opVal);
  if (q)         list = filterOrders(list, q);
  const el = document.getElementById("team-orders-table");
  if (el) el.innerHTML = buildOrdersTable(list, false);
}

// ---- CONFIRM ORDERS (Dispatcher) ----
function renderConfirmOrders(ca) {
  const mine = orders.filter(o => o.dispatcherId === currentUser.dispatcherId);
  ca.innerHTML = `
    <div class="section-header">
      <h2>Tasdiqlash buyurtmalari (${mine.length})</h2>
    </div>
    <div class="table-card">
      <div class="table-toolbar">
        <input class="search-input" placeholder="🔍 Qidirish..." oninput="filterConfirmOrders(this.value)"/>
        <select class="filter-select" onchange="filterConfirmOrders('')" id="disp-status-filter">
          <option value="">Barcha statuslar</option>
          <option value="pending">Kutilmoqda</option>
          <option value="done">Bajarilgan</option>
          <option value="canceled">Bekor qilingan</option>
        </select>
      </div>
      <div class="table-wrap" id="confirm-table">${buildOrdersTable(mine, true)}</div>
    </div>`;
}

function filterConfirmOrders(q) {
  const statusVal = document.getElementById("disp-status-filter")?.value || "";
  let list = orders.filter(o => o.dispatcherId === currentUser.dispatcherId);
  if (statusVal) list = list.filter(o => o.status === statusVal);
  if (q) list = filterOrders(list, q);
  const el = document.getElementById("confirm-table");
  if (el) el.innerHTML = buildOrdersTable(list, true);
}

// ---- ALL ORDERS (Admin) ----
function renderAllOrders(ca) {
  ca.innerHTML = `
    <div class="section-header">
      <h2>Barcha buyurtmalar (${orders.length})</h2>
      <button class="btn btn-accent" onclick="exportCSV()">📥 CSV yuklab olish</button>
    </div>
    <div class="table-card">
      <div class="table-toolbar">
        <input class="search-input" placeholder="🔍 Qidirish..." oninput="filterAllOrders(this.value)"/>
        <select class="filter-select" onchange="filterAllOrders('')" id="admin-status-filter">
          <option value="">Barcha statuslar</option>
          <option value="pending">Kutilmoqda</option>
          <option value="done">Bajarilgan</option>
          <option value="canceled">Bekor qilingan</option>
        </select>
        <select class="filter-select" onchange="filterAllOrders('')" id="admin-rop-filter">
          <option value="">Barcha ROPlar</option>
          ${[...new Set(orders.map(o=>o.ropId).filter(Boolean))].map(r=>`<option>${r}</option>`).join("")}
        </select>
      </div>
      <div class="table-wrap" id="admin-orders-table">${buildOrdersTable(orders, true, true)}</div>
    </div>`;
}

function filterAllOrders(q) {
  const statusVal = document.getElementById("admin-status-filter")?.value || "";
  const ropVal    = document.getElementById("admin-rop-filter")?.value || "";
  let list = [...orders];
  if (statusVal) list = list.filter(o => o.status === statusVal);
  if (ropVal)    list = list.filter(o => o.ropId === ropVal);
  if (q)         list = filterOrders(list, q);
  const el = document.getElementById("admin-orders-table");
  if (el) el.innerHTML = buildOrdersTable(list, true, true);
}

// ---- EMPLOYEES (Admin) ----
function renderEmployees(ca) {
  ca.innerHTML = `
    <div class="tabs">
      <button class="tab-btn active" onclick="switchEmployeeTab('list',this)">Xodimlar ro'yxati</button>
      <button class="tab-btn" onclick="switchEmployeeTab('add',this)">Yangi xodim qo'shish</button>
    </div>
    <div id="emp-tab-content"></div>`;
  renderEmployeeList();
}

function switchEmployeeTab(tab, btn) {
  document.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("active"));
  btn.classList.add("active");
  if (tab === "list") renderEmployeeList();
  else renderAddEmployee();
}

function renderEmployeeList() {
  const tc = document.getElementById("emp-tab-content");
  tc.innerHTML = `
    <div class="table-card">
      <div class="table-toolbar"><span style="font-weight:600;">Xodimlar (${users.length})</span></div>
      <div class="table-wrap">
        <table>
          <thead><tr>
            <th>Ism Familiya</th><th>Username</th><th>Rol</th><th>ROP ID</th><th>Dispatcher ID</th><th>Amallar</th>
          </tr></thead>
          <tbody>
            ${users.map((u,i) => `
              <tr>
                <td><strong>${u.name}</strong></td>
                <td><code style="font-family:var(--mono);font-size:12px;background:var(--gray-lt);padding:2px 6px;border-radius:4px;">${u.username}</code></td>
                <td>${roleBadge(u.role)}</td>
                <td>${u.ropId || "—"}</td>
                <td>${u.dispatcherId || "—"}</td>
                <td>
                  <button class="btn btn-outline btn-sm" onclick="openEditUser(${i})">✏️ Tahrirlash</button>
                  ${u.username !== "admin" ? `<button class="btn btn-red btn-sm" onclick="deleteUser(${i})" style="margin-left:6px;">🗑️</button>` : ""}
                </td>
              </tr>`).join("")}
          </tbody>
        </table>
      </div>
    </div>`;
}

function roleBadge(role) {
  const map = { admin: "badge-blue", operator: "badge-green", rop: "badge-yellow", dispatcher: "badge-gray" };
  const names = { admin: "Admin", operator: "Operator", rop: "ROP", dispatcher: "Dispatcher" };
  return `<span class="badge ${map[role]||'badge-gray'}">${names[role]||role}</span>`;
}

function openEditUser(idx) {
  const u = users[idx];
  openModal("Xodimni tahrirlash", `
    <div class="form-grid">
      <div class="form-group span-2"><label>Ism Familiya</label><input id="eu-name" value="${u.name}"/></div>
      <div class="form-group"><label>Username</label><input id="eu-username" value="${u.username}"/></div>
      <div class="form-group"><label>Parol</label><input id="eu-password" value="${u.password}"/></div>
      <div class="form-group">
        <label>Rol</label>
        <select id="eu-role">
          <option ${u.role==="admin"?"selected":""}>admin</option>
          <option ${u.role==="operator"?"selected":""}>operator</option>
          <option ${u.role==="rop"?"selected":""}>rop</option>
          <option ${u.role==="dispatcher"?"selected":""}>dispatcher</option>
        </select>
      </div>
      <div class="form-group"><label>ROP ID</label><input id="eu-rop" value="${u.ropId||""}"/></div>
      <div class="form-group"><label>Dispatcher ID</label><input id="eu-disp" value="${u.dispatcherId||""}"/></div>
    </div>
    <div class="modal-footer" style="padding:16px 0 0;">
      <button class="btn btn-accent" onclick="saveEditUser(${idx})">💾 Saqlash</button>
      <button class="btn btn-outline" onclick="closeModal()">Bekor</button>
    </div>`);
}

function saveEditUser(idx) {
  users[idx] = {
    ...users[idx],
    name: document.getElementById("eu-name").value.trim(),
    username: document.getElementById("eu-username").value.trim(),
    password: document.getElementById("eu-password").value.trim(),
    role: document.getElementById("eu-role").value,
    ropId: document.getElementById("eu-rop").value.trim() || null,
    dispatcherId: document.getElementById("eu-disp").value.trim() || null,
  };
  closeModal();
  showToast("Xodim ma'lumotlari yangilandi ✅", "success");
  renderEmployeeList();
}

function deleteUser(idx) {
  if (!confirm("Xodimni o'chirishni tasdiqlaysizmi?")) return;
  users.splice(idx, 1);
  showToast("Xodim o'chirildi", "success");
  renderEmployeeList();
}

function renderAddEmployee() {
  const tc = document.getElementById("emp-tab-content");
  tc.innerHTML = `
    <div style="max-width:560px;">
      <div class="table-card">
        <div class="table-toolbar"><span style="font-weight:700;font-size:15px;">Yangi xodim qo'shish</span></div>
        <div class="modal-body">
          <div class="form-grid">
            <div class="form-group span-2"><label>Ism Familiya Sharif</label><input id="ne-name" placeholder="To'liq ism"/></div>
            <div class="form-group"><label>Username</label><input id="ne-username" placeholder="login"/></div>
            <div class="form-group"><label>Parol</label><input id="ne-password" type="password" placeholder="••••••"/></div>
            <div class="form-group">
              <label>Rol</label>
              <select id="ne-role" onchange="toggleRopFields()">
                <option value="operator">Operator</option>
                <option value="rop">ROP</option>
                <option value="dispatcher">Dispatcher</option>
                <option value="admin">Admin</option>
              </select>
            </div>
            <div class="form-group" id="ne-rop-wrap"><label>ROP ID</label><input id="ne-rop" placeholder="ROP-1"/></div>
            <div class="form-group" id="ne-disp-wrap"><label>Dispatcher ID</label><input id="ne-disp" placeholder="DISP-1"/></div>
          </div>
          <div style="margin-top:16px;">
            <button class="btn btn-accent" onclick="addEmployee()">➕ Qo'shish</button>
          </div>
        </div>
      </div>
    </div>`;
}

function toggleRopFields() {
  const role = document.getElementById("ne-role")?.value;
  const ropWrap  = document.getElementById("ne-rop-wrap");
  const dispWrap = document.getElementById("ne-disp-wrap");
  if (!ropWrap) return;
  ropWrap.style.display  = (role === "operator" || role === "rop") ? "" : "none";
  dispWrap.style.display = (role === "operator" || role === "dispatcher") ? "" : "none";
}

function addEmployee() {
  const name = document.getElementById("ne-name").value.trim();
  const username = document.getElementById("ne-username").value.trim();
  const password = document.getElementById("ne-password").value.trim();
  const role = document.getElementById("ne-role").value;
  if (!name || !username || !password) { showToast("Barcha maydonlarni to'ldiring!", "error"); return; }
  if (users.find(u => u.username === username)) { showToast("Bu username allaqachon mavjud!", "error"); return; }
  users.push({
    username, password, role, name,
    ropId: document.getElementById("ne-rop")?.value.trim() || null,
    dispatcherId: document.getElementById("ne-disp")?.value.trim() || null,
  });
  showToast("Yangi xodim qo'shildi ✅", "success");
  document.querySelectorAll(".tab-btn")[0].click();
}

// ---- SETTINGS (Admin) ----
function renderSettings(ca) {
  ca.innerHTML = `
    <div style="max-width:520px;">
      <div class="table-card">
        <div class="table-toolbar"><span style="font-weight:700;font-size:15px;">⚙️ Sozlamalar</span></div>
        <div class="modal-body">
          <div class="form-section-title">Google Apps Script URL</div>
          <div class="form-group">
            <label>Web App URL</label>
            <input type="url" id="gas-url" value="${CONFIG.GAS_URL}" placeholder="https://script.google.com/macros/s/..."/>
          </div>
          <div class="form-section-title" style="margin-top:20px;">Auto yangilash</div>
          <div class="form-group">
            <label>Interval (soniya)</label>
            <input type="number" id="refresh-interval" value="${CONFIG.REFRESH_INTERVAL/1000}" min="10" max="300"/>
          </div>
          <div style="margin-top:16px;display:flex;gap:10px;">
            <button class="btn btn-accent" onclick="saveSettings()">💾 Saqlash</button>
            <button class="btn btn-outline" onclick="testGAS()">🔗 Ulanishni tekshirish</button>
          </div>
        </div>
      </div>
    </div>`;
}

function saveSettings() {
  CONFIG.GAS_URL = document.getElementById("gas-url").value.trim();
  CONFIG.REFRESH_INTERVAL = parseInt(document.getElementById("refresh-interval").value) * 1000;
  startAutoRefresh();
  showToast("Sozlamalar saqlandi ✅", "success");
}

function testGAS() {
  showToast("GAS URL tekshirilmoqda...", "");
  fetch(CONFIG.GAS_URL + "?action=ping")
    .then(r => r.text())
    .then(() => showToast("Ulanish muvaffaqiyatli! ✅", "success"))
    .catch(() => showToast("Ulanishda xatolik! URL ni tekshiring.", "error"));
}

// ---- TABLE BUILDER ----
function buildOrdersTable(list, canChangeStatus, canEdit) {
  if (!list.length) return `<div class="no-data">📭 Ma'lumot topilmadi</div>`;
  return `<table>
    <thead><tr>
      <th>ID</th><th>Sana / Vaqt</th><th>Mijoz F.I.SH</th><th>Telefon</th>
      <th>Viloyat</th><th>Tovar</th><th>Narxi</th><th>Operator</th>
      <th>Status</th><th>Amallar</th>
    </tr></thead>
    <tbody>
      ${list.map(o => `
        <tr>
          <td><span style="font-family:var(--mono);font-size:12px;color:var(--text-2);">${o.id}</span></td>
          <td>${o.sana}<br><span style="color:var(--text-3);font-size:12px;">${o.vaqt}</span></td>
          <td><strong>${o.mijozFIO}</strong></td>
          <td style="font-family:var(--mono);font-size:12.5px;">${o.telefon}</td>
          <td>${o.viloyat}</td>
          <td style="font-size:12.5px;">${o.tovar}</td>
          <td style="font-family:var(--mono);font-size:12.5px;white-space:nowrap;">${o.narxi}</td>
          <td style="font-size:12.5px;">${o.operatorIsmi}</td>
          <td>${canChangeStatus
            ? `<select class="status-select ${o.status}" onchange="changeStatus('${o.id}',this.value,this)">
                <option value="pending"  ${o.status==="pending" ?"selected":""}>⏳ Kutilmoqda</option>
                <option value="done"     ${o.status==="done"    ?"selected":""}>✅ Bajarildi</option>
                <option value="canceled" ${o.status==="canceled"?"selected":""}>❌ Bekor qilindi</option>
               </select>`
            : statusBadge(o.status)}</td>
          <td>
            <button class="btn btn-outline btn-sm btn-icon" onclick="viewOrder('${o.id}')" title="Ko'rish">👁</button>
            ${canEdit ? `<button class="btn btn-outline btn-sm btn-icon" onclick="editOrder('${o.id}')" title="Tahrirlash" style="margin-left:4px;">✏️</button>` : ""}
          </td>
        </tr>`).join("")}
    </tbody>
  </table>`;
}

function statusBadge(s) {
  if (s === "done")     return `<span class="badge badge-green">✅ Bajarildi</span>`;
  if (s === "canceled") return `<span class="badge badge-red">❌ Bekor qilindi</span>`;
  return `<span class="badge badge-yellow">⏳ Kutilmoqda</span>`;
}

// ---- STATUS CHANGE ----
function changeStatus(orderId, newStatus, selectEl) {
  const order = orders.find(o => o.id === orderId);
  if (!order) return;
  order.status = newStatus;
  selectEl.className = "status-select " + newStatus;
  updateGAS(order);
  showToast("Status yangilandi ✅", "success");
}

// ---- VIEW ORDER DETAIL ----
function viewOrder(orderId) {
  const o = orders.find(x => x.id === orderId);
  if (!o) return;
  openModal(`Buyurtma: ${o.id}`, `
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px 24px;font-size:13.5px;">
      ${detailRow("🆔 ID", o.id)}
      ${detailRow("📅 Sana", o.sana + " " + o.vaqt)}
      ${detailRow("👤 Mijoz F.I.SH", o.mijozFIO)}
      ${detailRow("📞 Telefon", o.telefon)}
      ${detailRow("📞 Qo'sh. tel.", o.telefon2 || "—")}
      ${detailRow("🗺️ Viloyat", o.viloyat)}
      ${detailRow("🏙️ Shahar", o.shahar)}
      ${detailRow("📍 Manzil", o.manzil)}
      ${detailRow("💊 Tovar", o.tovar)}
      ${detailRow("💰 Narxi", o.narxi)}
      ${detailRow("📤 Chiqish sanasi", o.chiqishSana || "—")}
      ${detailRow("👩‍💼 Operator", o.operatorIsmi)}
      ${detailRow("📌 Status", statusBadge(o.status))}
      <div style="grid-column:span 2;">
        <div style="color:var(--text-2);font-size:12px;margin-bottom:4px;">💬 Izoh</div>
        <div style="background:var(--gray-lt);padding:10px;border-radius:6px;">${o.izoh || "—"}</div>
      </div>
    </div>`);
}

function detailRow(label, value) {
  return `<div><div style="color:var(--text-2);font-size:12px;margin-bottom:3px;">${label}</div><div style="font-weight:500;">${value}</div></div>`;
}

// ---- EDIT ORDER (Admin) ----
function editOrder(orderId) {
  const o = orders.find(x => x.id === orderId);
  if (!o) return;
  openModal(`Tahrirlash: ${o.id}`, `
    <div class="form-grid">
      <div class="form-group span-2"><label>Mijoz F.I.SH</label><input id="eo-fio" value="${o.mijozFIO}"/></div>
      <div class="form-group"><label>Telefon</label><input id="eo-tel" value="${o.telefon}"/></div>
      <div class="form-group"><label>Qo'sh. telefon</label><input id="eo-tel2" value="${o.telefon2}"/></div>
      <div class="form-group"><label>Viloyat</label><select id="eo-viloyat">${CONFIG.VILOYATLAR.map(v=>`<option ${v===o.viloyat?"selected":""}>${v}</option>`).join("")}</select></div>
      <div class="form-group"><label>Shahar</label><input id="eo-shahar" value="${o.shahar}"/></div>
      <div class="form-group span-2"><label>Manzil</label><input id="eo-manzil" value="${o.manzil}"/></div>
      <div class="form-group"><label>Narxi</label><input id="eo-narx" value="${o.narxi}"/></div>
      <div class="form-group"><label>Tovar</label><select id="eo-tovar">${CONFIG.TOVARLAR.map(t=>`<option ${t===o.tovar?"selected":""}>${t}</option>`).join("")}</select></div>
      <div class="form-group"><label>Chiqish sanasi</label><input type="date" id="eo-chiqish" value="${o.chiqishSana}"/></div>
      <div class="form-group">
        <label>Status</label>
        <select id="eo-status">
          <option value="pending"  ${o.status==="pending" ?"selected":""}>⏳ Kutilmoqda</option>
          <option value="done"     ${o.status==="done"    ?"selected":""}>✅ Bajarildi</option>
          <option value="canceled" ${o.status==="canceled"?"selected":""}>❌ Bekor qilindi</option>
        </select>
      </div>
      <div class="form-group span-2"><label>Izoh</label><textarea id="eo-izoh">${o.izoh}</textarea></div>
    </div>
    <div class="modal-footer" style="padding:16px 0 0;">
      <button class="btn btn-accent" onclick="saveEditOrder('${orderId}')">💾 Saqlash</button>
      <button class="btn btn-outline" onclick="closeModal()">Bekor</button>
    </div>`);
}

function saveEditOrder(orderId) {
  const o = orders.find(x => x.id === orderId);
  if (!o) return;
  o.mijozFIO   = document.getElementById("eo-fio").value.trim();
  o.telefon    = document.getElementById("eo-tel").value.trim();
  o.telefon2   = document.getElementById("eo-tel2").value.trim();
  o.viloyat    = document.getElementById("eo-viloyat").value;
  o.shahar     = document.getElementById("eo-shahar").value.trim();
  o.manzil     = document.getElementById("eo-manzil").value.trim();
  o.narxi      = document.getElementById("eo-narx").value.trim();
  o.tovar      = document.getElementById("eo-tovar").value;
  o.chiqishSana= document.getElementById("eo-chiqish").value;
  o.status     = document.getElementById("eo-status").value;
  o.izoh       = document.getElementById("eo-izoh").value.trim();
  closeModal();
  updateGAS(o);
  showToast("Buyurtma yangilandi ✅", "success");
  filterAllOrders("");
}

// ---- FILTERS ----
function filterOrders(list, q) {
  q = q.toLowerCase();
  return list.filter(o =>
    o.mijozFIO.toLowerCase().includes(q) ||
    o.telefon.includes(q) ||
    o.viloyat.toLowerCase().includes(q) ||
    o.id.toLowerCase().includes(q) ||
    o.operatorIsmi.toLowerCase().includes(q)
  );
}

function getVisibleOrders() {
  if (currentUser.role === "admin") return orders;
  if (currentUser.role === "operator") return orders.filter(o => o.operatorIsmi === currentUser.name);
  if (currentUser.role === "rop") return orders.filter(o => o.ropId === currentUser.ropId);
  if (currentUser.role === "dispatcher") return orders.filter(o => o.dispatcherId === currentUser.dispatcherId);
  return [];
}

// ---- EXPORT CSV ----
function exportCSV() {
  const headers = ["ID","Sana","Vaqt","Mijoz FIO","Telefon","Qo'sh.Telefon","Viloyat","Shahar","Manzil","Narxi","Tovar","Chiqish sanasi","Operator","ROP ID","Status","Izoh"];
  const rows = orders.map(o => [o.id,o.sana,o.vaqt,o.mijozFIO,o.telefon,o.telefon2,o.viloyat,o.shahar,o.manzil,o.narxi,o.tovar,o.chiqishSana,o.operatorIsmi,o.ropId,o.status,o.izoh]);
  const csv = [headers, ...rows].map(r => r.map(c => `"${(c||"").toString().replace(/"/g,'""')}"`).join(",")).join("\n");
  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "fito_crm_" + new Date().toISOString().slice(0,10) + ".csv";
  a.click();
  showToast("CSV fayl yuklab olindi ✅", "success");
}

// ---- MODAL ----
function openModal(title, body) {
  document.getElementById("modal-title").textContent = title;
  document.getElementById("modal-body").innerHTML = body;
  document.getElementById("modal-overlay").classList.add("open");
}
function closeModal() {
  document.getElementById("modal-overlay").classList.remove("open");
}

// ---- TOAST ----
function showToast(msg, type) {
  const t = document.getElementById("toast");
  t.textContent = msg;
  t.className = "toast show" + (type ? " " + type : "");
  setTimeout(() => t.className = "toast", 3000);
}

// ---- GOOGLE APPS SCRIPT ----
function sendToGAS(order) {
  if (!CONFIG.GAS_URL || CONFIG.GAS_URL.includes("YOUR_SCRIPT")) return;
  fetch(CONFIG.GAS_URL, {
    method: "POST",
    body: JSON.stringify({ action: "addOrder", data: order }),
  }).catch(console.error);
}

function updateGAS(order) {
  if (!CONFIG.GAS_URL || CONFIG.GAS_URL.includes("YOUR_SCRIPT")) return;
  fetch(CONFIG.GAS_URL, {
    method: "POST",
    body: JSON.stringify({ action: "updateOrder", data: order }),
  }).catch(console.error);
}

function fetchFromGAS() {
  if (!CONFIG.GAS_URL || CONFIG.GAS_URL.includes("YOUR_SCRIPT")) return;
  fetch(CONFIG.GAS_URL + "?action=getOrders")
    .then(r => r.json())
    .then(data => {
      if (data && Array.isArray(data.orders)) {
        orders = data.orders;
        const active = document.querySelector(".nav-item.active");
        if (active) navigate(active.dataset.page);
      }
    }).catch(console.error);
}

function startAutoRefresh() {
  clearInterval(refreshTimer);
  refreshTimer = setInterval(fetchFromGAS, CONFIG.REFRESH_INTERVAL);
}
