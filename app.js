// ============================================================
//  app.js — Lógica principal
//  Usa la API REST de Supabase directamente (sin SDK externo).
// ============================================================

const HEADERS = {
  "Content-Type": "application/json",
  "apikey": SUPABASE_KEY,
  "Authorization": `Bearer ${SUPABASE_KEY}`,
  "Prefer": "return=representation"
};

const API = `${SUPABASE_URL}/rest/v1/personas`;

let registros = [];
let filtroBusqueda = "";
let eliminandoId = null;

// ── Utilidades ────────────────────────────────────────────

function mostrarToast(msg) {
  const t = document.getElementById("toast");
  t.textContent = msg;
  t.classList.add("show");
  setTimeout(() => t.classList.remove("show"), 2600);
}

function mostrarEstado(msg) {
  const est = document.getElementById("estadoTabla");
  est.style.display = "flex";
  est.querySelector("p").textContent = msg;
  document.getElementById("tabla").style.display = "none";
}

function ocultarEstado() {
  document.getElementById("estadoTabla").style.display = "none";
  document.getElementById("tabla").style.display = "table";
}

// ── Supabase REST calls ───────────────────────────────────

async function cargarDatos() {
  mostrarEstado("Cargando datos...");
  try {
    const res = await fetch(`${API}?select=*&order=id.asc`, { headers: HEADERS });
    if (!res.ok) throw new Error(await res.text());
    registros = await res.json();
    renderTabla();
  } catch (e) {
    mostrarEstado("Error al conectar con Supabase. Revisa config.js.");
    console.error(e);
  }
}

async function insertar(datos) {
  const res = await fetch(API, {
    method: "POST",
    headers: HEADERS,
    body: JSON.stringify(datos)
  });
  if (!res.ok) throw new Error(await res.text());
  return (await res.json())[0];
}

async function actualizar(id, datos) {
  const res = await fetch(`${API}?id=eq.${id}`, {
    method: "PATCH",
    headers: HEADERS,
    body: JSON.stringify(datos)
  });
  if (!res.ok) throw new Error(await res.text());
  return (await res.json())[0];
}

async function eliminar(id) {
  const res = await fetch(`${API}?id=eq.${id}`, {
    method: "DELETE",
    headers: { ...HEADERS, "Prefer": "return=minimal" }
  });
  if (!res.ok) throw new Error(await res.text());
}

// ── Render ────────────────────────────────────────────────

function renderTabla() {
  const q = filtroBusqueda.toLowerCase().trim();
  const filtrados = q
    ? registros.filter(r =>
        (r.nombre || "").toLowerCase().includes(q) ||
        (r.cc || "").toLowerCase().includes(q)
      )
    : registros;

  document.getElementById("countBadge").textContent =
    filtrados.length + " registro" + (filtrados.length !== 1 ? "s" : "");

  const tbody = document.getElementById("tbody");

  if (filtrados.length === 0) {
    tbody.innerHTML = "";
    mostrarEstado(q ? "Sin resultados para esa búsqueda." : "No hay registros aún. ¡Agrega el primero!");
    return;
  }

  ocultarEstado();

  tbody.innerHTML = filtrados.map((r, i) => `
    <tr>
      <td><span class="num-chip">${i + 1}</span></td>
      <td>${esc(r.nombre || "")}</td>
      <td class="col-cc">${esc(r.cc || "")}</td>
      <td>${esc(r.telefono || "")}</td>
      <td>
        <div class="td-actions">
          <button class="btn-icon" title="Editar" onclick="abrirEditar(${r.id})">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
          </button>
          <button class="btn-icon danger" title="Eliminar" onclick="pedirConfirm(${r.id}, '${esc(r.nombre || "")}')">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>
          </button>
        </div>
      </td>
    </tr>
  `).join("");
}

function esc(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// ── Búsqueda ─────────────────────────────────────────────

function filtrar() {
  filtroBusqueda = document.getElementById("searchInput").value;
  renderTabla();
}

// ── Modal agregar / editar ────────────────────────────────

function abrirModal() {
  document.getElementById("editId").value = "";
  document.getElementById("fNombre").value = "";
  document.getElementById("fCC").value = "";
  document.getElementById("fTel").value = "";
  document.getElementById("modalTitulo").textContent = "Nueva persona";
  document.getElementById("modalOverlay").classList.add("visible");
  setTimeout(() => document.getElementById("fNombre").focus(), 60);
}

function abrirEditar(id) {
  const r = registros.find(x => x.id === id);
  if (!r) return;
  document.getElementById("editId").value = id;
  document.getElementById("fNombre").value = r.nombre || "";
  document.getElementById("fCC").value = r.cc || "";
  document.getElementById("fTel").value = r.telefono || "";
  document.getElementById("modalTitulo").textContent = "Editar persona";
  document.getElementById("modalOverlay").classList.add("visible");
  setTimeout(() => document.getElementById("fNombre").focus(), 60);
}

function cerrarModal(e) {
  if (e && e.target !== document.getElementById("modalOverlay")) return;
  document.getElementById("modalOverlay").classList.remove("visible");
}

async function guardar() {
  const nombre = document.getElementById("fNombre").value.trim();
  const cc     = document.getElementById("fCC").value.trim();
  const tel    = document.getElementById("fTel").value.trim();
  const id     = document.getElementById("editId").value;

  if (!nombre) {
    document.getElementById("fNombre").focus();
    return;
  }

  const datos = { nombre, cc, telefono: tel };

  try {
    if (id) {
      const actualizado = await actualizar(Number(id), datos);
      const idx = registros.findIndex(r => r.id === Number(id));
      if (idx !== -1) registros[idx] = { ...registros[idx], ...actualizado };
      mostrarToast("Registro actualizado ✓");
    } else {
      const nuevo = await insertar(datos);
      registros.push(nuevo);
      mostrarToast("Persona agregada ✓");
    }
    document.getElementById("modalOverlay").classList.remove("visible");
    renderTabla();
  } catch (e) {
    mostrarToast("Error al guardar. Revisa la consola.");
    console.error(e);
  }
}

// ── Eliminar con confirmación ─────────────────────────────

function pedirConfirm(id, nombre) {
  eliminandoId = id;
  document.getElementById("confirmNombre").textContent = nombre || "este registro";
  document.getElementById("confirmOverlay").classList.add("visible");
}

function cerrarConfirm(e) {
  if (e && e.target !== document.getElementById("confirmOverlay")) return;
  document.getElementById("confirmOverlay").classList.remove("visible");
  eliminandoId = null;
}

async function confirmarEliminar() {
  if (!eliminandoId) return;
  try {
    await eliminar(eliminandoId);
    registros = registros.filter(r => r.id !== eliminandoId);
    document.getElementById("confirmOverlay").classList.remove("visible");
    eliminandoId = null;
    renderTabla();
    mostrarToast("Registro eliminado");
  } catch (e) {
    mostrarToast("Error al eliminar.");
    console.error(e);
  }
}

// ── Teclado ───────────────────────────────────────────────

document.addEventListener("keydown", e => {
  if (e.key === "Escape") {
    cerrarModal();
    cerrarConfirm();
  }
  if (e.key === "Enter" && document.getElementById("modalOverlay").classList.contains("visible")) {
    guardar();
  }
});

// ── Init ──────────────────────────────────────────────────

cargarDatos();
