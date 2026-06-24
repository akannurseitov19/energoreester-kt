// Universal table + form renderer
// cols: [{key, label, type, options, span}]
// key "updated_at" is auto-added

function buildTable(containerId, dbKey, cols, formTitle) {
  const wrap = document.getElementById(containerId);
  if (!wrap) return;

  function render() {
    const rows = dbGet(dbKey);
    const colsHtml = cols.map(c => `<th>${esc(c.label)}</th>`).join("") + "<th>Обновлено</th><th></th>";
    const bodyHtml = rows.length ? rows.map((r, idx) => {
      const cells = cols.map(c => `<td class="${c.type==="number"?"num":""}">${esc(r[c.key] ?? "")}</td>`).join("");
      return `<tr>${cells}<td>${fmtDate(r.updated_at)}</td><td class="actions">
        <button class="btn btn-warning btn-sm" onclick='editRow_${containerId}(${r.id})'>✏</button>
        <button class="btn btn-danger btn-sm" onclick='deleteRow_${containerId}(${r.id})'>✕</button>
      </td></tr>`;
    }).join("") : `<tr><td colspan="${cols.length+2}" class="empty">Нет записей. Нажмите «+ Добавить».</td></tr>`;

    wrap.innerHTML = `
      <div class="add-form-toggle">
        <button class="btn btn-success" onclick="togglePanel('panel_${containerId}')">+ Добавить запись</button>
      </div>
      <div class="add-panel" id="panel_${containerId}" style="display:none">
        <div class="card-title">${esc(formTitle)}</div>
        <form id="form_${containerId}" onsubmit="submitRow_${containerId}(event)">
          <input type="hidden" name="_id" value="">
          <div class="form-grid">${buildFormFields(cols)}</div>
          <div class="form-actions">
            <button class="btn btn-success" type="submit">Сохранить</button>
            <button class="btn" type="button" onclick="togglePanel('panel_${containerId}')" style="background:var(--border)">Отмена</button>
          </div>
        </form>
      </div>
      <div class="card">
        <div class="card-title">Записи (${rows.length})</div>
        <div class="table-wrap"><table>
          <thead><tr>${colsHtml}</tr></thead>
          <tbody>${bodyHtml}</tbody>
        </table></div>
      </div>`;
    attachHandlers(containerId, dbKey, cols);
  }

  render();
  window["_rerender_" + containerId] = render;
}

function buildFormFields(cols) {
  return cols.map(c => {
    if (c.key === "id") return "";
    const span = c.span ? ` style="grid-column:1/-1"` : "";
    let input;
    if (c.options) {
      input = `<select name="${c.key}">${c.options.map(o=>`<option>${esc(o)}</option>`).join("")}</select>`;
    } else if (c.type === "number") {
      input = `<input type="number" step="any" name="${c.key}">`;
    } else if (c.type === "textarea") {
      input = `<textarea name="${c.key}" rows="2"></textarea>`;
    } else {
      input = `<input type="text" name="${c.key}">`;
    }
    return `<div class="form-group"${span}><label>${esc(c.label)}</label>${input}</div>`;
  }).join("");
}

function attachHandlers(containerId, dbKey, cols) {
  window["submitRow_" + containerId] = function(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    const obj = {};
    cols.forEach(c => {
      if (c.key === "id") return;
      const v = fd.get(c.key) ?? "";
      obj[c.key] = c.type === "number" ? n(v) : v;
    });
    const id = fd.get("_id");
    if (id) {
      dbUpdate(dbKey, parseInt(id), obj);
    } else {
      dbAdd(dbKey, obj);
    }
    togglePanel("panel_" + containerId);
    window["_rerender_" + containerId]();
  };

  window["editRow_" + containerId] = function(id) {
    const row = dbGet(dbKey).find(r => r.id === id);
    if (!row) return;
    const form = document.getElementById("form_" + containerId);
    form.querySelector("[name='_id']").value = id;
    cols.forEach(c => {
      if (c.key === "id") return;
      const el = form.querySelector(`[name="${c.key}"]`);
      if (el) el.value = row[c.key] ?? "";
    });
    document.getElementById("panel_" + containerId).style.display = "block";
    document.getElementById("panel_" + containerId).scrollIntoView({ behavior: "smooth" });
  };

  window["deleteRow_" + containerId] = function(id) {
    if (!confirm("Удалить запись?")) return;
    dbDelete(dbKey, id);
    window["_rerender_" + containerId]();
  };
}

function togglePanel(id) {
  const el = document.getElementById(id);
  if (!el) return;
  const isOpen = el.style.display !== "none";
  el.style.display = isOpen ? "none" : "block";
  if (!isOpen) {
    const form = el.querySelector("form");
    if (form) { form.reset(); form.querySelector("[name='_id']").value = ""; }
  }
}
