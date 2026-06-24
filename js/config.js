// Учётные данные (можно изменить перед деплоем)
const USERS = {
  admin: { password: "admin123", role: "admin",  label: "Администратор" },
  ods:   { password: "ods123",   role: "ods",    label: "ОДС" },
  sf:    { password: "sf123",    role: "sf",     label: "СФ" },
  dtk:   { password: "dtk123",  role: "dtk",    label: "ДТК" },
  dit:   { password: "dit123",  role: "dit",    label: "ДИТ" },
};

const SF_REGIONS = [
  "Алматы","Костанай","Петропавловск","Южная область",
  "Западная область","Центр","Семей","Усть-Каменогорск","Павлодар"
];
const HEATING_TYPES = ["Центральное","Собственное","Отсутствует"];

// ── Auth helpers ─────────────────────────────────────────────────────────────
function getSession() {
  try { return JSON.parse(sessionStorage.getItem("er_user") || "null"); }
  catch { return null; }
}
function setSession(username, role, label) {
  sessionStorage.setItem("er_user", JSON.stringify({ username, role, label }));
}
function clearSession() { sessionStorage.removeItem("er_user"); }
function requireRole(...roles) {
  const u = getSession();
  if (!u) { window.location.href = "index.html"; return null; }
  if (roles.length && !roles.includes(u.role)) {
    alert("Нет доступа"); window.location.href = "index.html"; return null;
  }
  return u;
}

// ── LocalStorage DB ──────────────────────────────────────────────────────────
function dbGet(key) {
  try { return JSON.parse(localStorage.getItem("er_" + key) || "[]"); }
  catch { return []; }
}
function dbSet(key, data) {
  localStorage.setItem("er_" + key, JSON.stringify(data));
}
function dbNextId(key) {
  const rows = dbGet(key);
  return rows.length ? Math.max(...rows.map(r => r.id)) + 1 : 1;
}
function dbAdd(key, obj) {
  const rows = dbGet(key);
  obj.id = dbNextId(key);
  obj.updated_at = new Date().toISOString();
  rows.push(obj);
  dbSet(key, rows);
  return obj;
}
function dbUpdate(key, id, obj) {
  const rows = dbGet(key).map(r => r.id === id ? { ...r, ...obj, id, updated_at: new Date().toISOString() } : r);
  dbSet(key, rows);
}
function dbDelete(key, id) {
  dbSet(key, dbGet(key).filter(r => r.id !== id));
}
function dbLastUpdated(key) {
  const rows = dbGet(key);
  if (!rows.length) return null;
  return rows.map(r => r.updated_at).sort().reverse()[0];
}

// ── Utilities ────────────────────────────────────────────────────────────────
function fmtDate(iso) {
  if (!iso) return "—";
  const d = new Date(iso);
  return d.toLocaleDateString("ru-RU") + " " + d.toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" });
}
function n(v) { const f = parseFloat(v); return isNaN(f) ? null : f; }
function i(v) { const x = parseInt(v); return isNaN(x) ? null : x; }
function esc(s) {
  return String(s ?? "").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
}

// ── Nav render ───────────────────────────────────────────────────────────────
function renderNav(activePage) {
  const u = getSession();
  if (!u) return;
  const role = u.role;
  let links = "";
  if (role === "admin") {
    links = `
      <a href="admin.html">Панель администратора</a>
      <a href="sf.html">СФ</a><a href="dtk.html">ДТК</a>
      <a href="dit.html">ДИТ</a><a href="ods.html">ОДС</a>`;
  } else if (role === "sf") {
    links = `<a href="sf.html">Недвижимость</a><a href="sf.html#transport">Автотранспорт</a>`;
  } else if (role === "dtk") {
    links = `<a href="dtk.html">Реестр ДТК</a>`;
  } else if (role === "dit") {
    links = `<a href="dit.html">Реестр ДИТ</a>`;
  } else if (role === "ods") {
    links = `<a href="ods.html#dga">ДГА</a>
      <a href="ods.html#transformers">Трансформаторы</a>
      <a href="ods.html#conditioners">Кондиционеры</a>
      <a href="ods.html#lighting">Освещение</a>
      <a href="ods.html#epu">ЭПУ</a>
      <a href="ods.html#cod">ЦОДы</a>`;
  }
  document.getElementById("nav").innerHTML = `
    <span class="nav-brand">⚡ Энергореестр КТ</span>
    <div class="nav-links">${links}
      <span class="nav-user">${esc(u.label)}</span>
      <a href="#" onclick="logout()">Выйти</a>
    </div>`;
}
function logout() { clearSession(); window.location.href = "index.html"; }
