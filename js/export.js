// Excel export using SheetJS (loaded from CDN in admin.html)

function exportAllToExcel() {
  if (typeof XLSX === "undefined") {
    alert("Библиотека Excel не загружена. Проверьте подключение к интернету.");
    return;
  }

  const wb = XLSX.utils.book_new();

  function addSheet(sheetName, headers, rows) {
    const data = [headers, ...rows];
    const ws = XLSX.utils.aoa_to_sheet(data);
    // Style header row bold (basic)
    const range = XLSX.utils.decode_range(ws["!ref"]);
    for (let C = range.s.c; C <= range.e.c; C++) {
      const cell = ws[XLSX.utils.encode_cell({ r: 0, c: C })];
      if (cell) {
        cell.s = { font: { bold: true }, fill: { fgColor: { rgb: "1F4E79" } } };
      }
    }
    // Auto column widths
    const colWidths = headers.map((h, ci) => {
      const maxLen = Math.max(
        String(h).length,
        ...rows.map(row => String(row[ci] ?? "").length)
      );
      return { wch: Math.min(Math.max(maxLen + 2, 10), 40) };
    });
    ws["!cols"] = colWidths;
    XLSX.utils.book_append_sheet(wb, ws, sheetName);
  }

  // ── СФ: Недвижимость ───────────────────────────────────────────────────────
  const sfRe = dbGet("sf_realestate");
  addSheet("СФ — Недвижимость",
    ["№","Регион","Филиал/Подразделение","Объект","Адрес объекта",
     "Площадь, м²","Вид отопления","Потребление теплоэнергии, Гкал",
     "Заводская мощность котлов","Потребление воды","Учёт водопотребления",
     "Кол-во персонала","Обновлено"],
    sfRe.map((r,i) => [i+1,r.region,r.branch,r.object_name,r.address,
      r.area,r.heating_type,r.heat_consumption,r.boiler_capacity,
      r.water_consumption,r.water_accounting,r.staff_count,fmtDate(r.updated_at)])
  );

  // ── СФ: Автотранспорт ──────────────────────────────────────────────────────
  const sfTr = dbGet("sf_transport");
  addSheet("СФ — Автотранспорт",
    ["№","Регион","Марка автомобиля","Год выпуска","Гос. номер","Закрепление",
     "Планируемый пробег, км","Ср. пробег, км/мес","Ср. расход, л/100км",
     "АИ-92, л","Дизтопливо, л","Газ, л",
     "Цена топлива, тг без НДС","Сумма на год, тыс.тг",
     "Цена ГАЗ, тг без НДС","Сумма ГАЗ на год, тыс.тг","Примечание","Обновлено"],
    sfTr.map((r,i) => [i+1,r.region,r.car_brand,r.year,r.gov_number,r.assignment,
      r.planned_mileage,r.avg_monthly_mileage,r.avg_fuel_consumption,
      r.fuel_ai92,r.fuel_diesel,r.fuel_gas,r.fuel_price,r.fuel_sum_year,
      r.gas_price,r.gas_sum_year,r.note,fmtDate(r.updated_at)])
  );

  // ── ДТК ───────────────────────────────────────────────────────────────────
  const dtk = dbGet("dtk");
  addSheet("ДТК",
    ["№","Населённый пункт","Филиал/Подразделение","Адрес объекта",
     "Группа оборудования","Ответственный дивизион","Ед. оборудования",
     "Мощность","Время работы","Место регистрации а/т","Вид транспорта",
     "Тип топлива","Объём двигателя","Пробег, км","Площадь, м²",
     "Вид отопления","Потребление тепла, Гкал","Потребление воды",
     "Учёт водопотребления","Кол-во персонала","Обновлено"],
    dtk.map((r,i) => [i+1,r.settlement,r.branch,r.address,r.equipment_group,
      r.responsible_division,r.equipment_units,r.power,r.work_hours,
      r.transport_location,r.transport_type,r.fuel_type,r.engine_volume,
      r.mileage,r.area,r.heating_type,r.heat_consumption,
      r.water_consumption,r.water_accounting,r.staff_count,fmtDate(r.updated_at)])
  );

  // ── ДИТ ───────────────────────────────────────────────────────────────────
  const dit = dbGet("dit");
  addSheet("ДИТ",
    ["№","Дивизион/Подразделение","Ед. оборудования","Мощность","Время работы",
     "Место регистрации а/т","Вид транспорта","Тип топлива","Объём двигателя",
     "Пробег, км","Площадь (центр.отопл.), м²","Теплоэнергия (центр.), Гкал",
     "Площадь (собств.отопл.), м²","Вид топлива (собств.)","Мощность котлов",
     "Учёт водопотребления","Кол-во персонала","Обновлено"],
    dit.map((r,i) => [i+1,r.division,r.equipment_units,r.power,r.work_hours,
      r.transport_location,r.transport_type,r.fuel_type,r.engine_volume,
      r.mileage,r.area_central,r.heat_central,r.area_own,r.fuel_own,
      r.boiler_capacity,r.water_accounting,r.staff_count,fmtDate(r.updated_at)])
  );

  // ── ОДС: ДГА ──────────────────────────────────────────────────────────────
  const dga = dbGet("ods_dga");
  addSheet("ОДС — ДГА",
    ["№","Область/Город/Район","Филиал/Подразделение","Адрес объекта",
     "Группа оборудования","Ответственный дивизион","Ед. оборудования",
     "Мощность","Время работы","Вид топлива",
     "Норма расхода ДТ (100%), л/час","Потребление ДТ, л/час","Обновлено"],
    dga.map((r,i) => [i+1,r.region,r.branch,r.address,r.equipment_group,
      r.responsible_division,r.equipment_units,r.power,r.work_hours,
      r.fuel_type,r.dt_norm_consumption,r.dt_consumption,fmtDate(r.updated_at)])
  );

  // ── ОДС: Трансформаторы ───────────────────────────────────────────────────
  const tr = dbGet("ods_transformers");
  addSheet("ОДС — Трансформаторы",
    ["№","Название объекта","Место нахождения","Наименование оборудования",
     "Марка оборудования","Мощность, кВА","Обновлено"],
    tr.map((r,i) => [i+1,r.object_name,r.location,r.equipment_name,
      r.equipment_brand,r.power_kva,fmtDate(r.updated_at)])
  );

  // ── ОДС: Кондиционеры ────────────────────────────────────────────────────
  const cond = dbGet("ods_conditioners");
  addSheet("ОДС — Кондиционеры",
    ["№","Населённый пункт","Филиал/Подразделение","Адрес объекта",
     "Группа оборудования","Ответственный дивизион","Наименование оборудования",
     "Мощность, кВт","Потребление годовое, кВт","Потребление ежемес., кВт","Обновлено"],
    cond.map((r,i) => [i+1,r.settlement,r.branch,r.address,r.equipment_group,
      r.responsible_division,r.equipment_name,r.power_kw,
      r.annual_consumption,r.monthly_consumption,fmtDate(r.updated_at)])
  );

  // ── ОДС: Освещение ────────────────────────────────────────────────────────
  const light = dbGet("ods_lighting");
  addSheet("ОДС — Освещение",
    ["№","Населённый пункт","Филиал/Подразделение","Группа оборудования",
     "Ответственный дивизион","Ед. оборудования","Мощность, Вт",
     "Время работы, ч/день","Количество","Потребление, кВт в год","Обновлено"],
    light.map((r,i) => [i+1,r.settlement,r.branch,r.equipment_group,
      r.responsible_division,r.equipment_units,r.power_w,
      r.work_hours_per_day,r.quantity,r.annual_consumption,fmtDate(r.updated_at)])
  );

  // ── ОДС: ЭПУ ─────────────────────────────────────────────────────────────
  const epu = dbGet("ods_epu");
  addSheet("ОДС — ЭПУ",
    ["№","Область","Населённый пункт","Филиал/Подразделение",
     "Группа оборудования","Ответственный дивизион","Ед. оборудования",
     "Факт. ток нагрузки, А","Напряжение, В","Потребляемая мощность, кВт",
     "Потребление годовое","Потребление ежемес.","Обновлено"],
    epu.map((r,i) => [i+1,r.region,r.settlement,r.branch,r.equipment_group,
      r.responsible_division,r.equipment_units,r.current_load_a,
      r.voltage_v,r.power_kw,r.annual_consumption,r.monthly_consumption,
      fmtDate(r.updated_at)])
  );

  // ── ОДС: ЦОДы ────────────────────────────────────────────────────────────
  const cod = dbGet("ods_cod");
  addSheet("ОДС — ЦОДы",
    ["№","Регион","Адрес объекта","Наименование технол. объекта",
     "Ответственный дивизион","Общая подкл. мощность, кВт",
     "Полезная подкл. мощность","PUE по мощности",
     "Потребление за тек. год, кВт·ч","Потребление за пред. год, кВт·ч",
     "Примечание","Обновлено"],
    cod.map((r,i) => [i+1,r.region,r.address,r.tech_object,r.responsible_division,
      r.total_power_kw,r.useful_power_kw,r.pue,
      r.current_year_consumption,r.prev_year_consumption,r.note,fmtDate(r.updated_at)])
  );

  const now = new Date();
  const ts = `${now.getFullYear()}${String(now.getMonth()+1).padStart(2,"0")}${String(now.getDate()).padStart(2,"0")}`;
  XLSX.writeFile(wb, `Энергореестр_${ts}.xlsx`);
}

// ── Export current branch data as JSON (for sharing with admin) ──────────────
function exportBranchJson(keys) {
  const data = {};
  keys.forEach(k => { data[k] = dbGet(k); });
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `data_${new Date().toISOString().slice(0,10)}.json`;
  a.click();
}

// ── Import JSON into localStorage ────────────────────────────────────────────
function importBranchJson(file, allowedKeys) {
  const reader = new FileReader();
  reader.onload = e => {
    try {
      const data = JSON.parse(e.target.result);
      let count = 0;
      Object.entries(data).forEach(([k, v]) => {
        if (!allowedKeys || allowedKeys.includes(k)) {
          dbSet(k, v);
          count++;
        }
      });
      alert(`Импортировано разделов: ${count}`);
      window.location.reload();
    } catch {
      alert("Ошибка: некорректный JSON-файл.");
    }
  };
  reader.readAsText(file);
}
