// =============================
// 1) Datos base (catálogo + IVA)
// =============================
const IVA = 22;
const productos = [
  { id: 1, nombre: "Mouse inalámbrico", precio: 450 },
  { id: 2, nombre: "Teclado mecánico", precio: 1200 },
  { id: 3, nombre: "Auriculares Bluetooth", precio: 980 },
  { id: 4, nombre: 'Monitor LED 24"', precio: 5600 },
  { id: 5, nombre: "Pendrive 64GB", precio: 400 },
];

// Estado
let carrito = [];

// =============================
// 2) Utilidades de formato
// =============================
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);
const money = (n) => `$${Number(n).toFixed(2)}`;

// =============================
// 3) Cálculo
// =============================
function calcularTotales(items) {
  const subtotal = items.reduce((acc, it) => acc + it.precio * it.cantidad, 0);
  const iva = subtotal * (IVA / 100);
  const total = subtotal + iva;
  return { subtotal, iva, total };
}

// =============================
// 4) Storage
// =============================
const STORAGE_KEY = "carrito_tecnologia";

function guardarCarrito() {
  // Se guarda como JSON (lo mínimo necesario para objetos/arrays)
  localStorage.setItem(STORAGE_KEY, JSON.stringify(carrito));
}

function cargarCarrito() {
  const raw = localStorage.getItem(STORAGE_KEY);
  carrito = raw ? JSON.parse(raw) : [];
}

// =============================
// 5) Render de catálogo y carrito
// =============================
function renderCatalogo() {
  const cont = $("#catalogo");
  cont.innerHTML = "";
  productos.forEach((p) => {
    const card = document.createElement("article");
    card.className = "card";
    card.innerHTML = `
      <h3>${p.nombre}</h3>
      <div class="precio">${money(p.precio)}</div>
      <div class="acciones">
        <label>
          Cant.: 
          <input type="number" min="1" value="1" data-qty-input="${p.id}">
        </label>
        <button class="btn primario" data-add="${p.id}">Agregar</button>
      </div>
    `;
    cont.appendChild(card);
  });
}

function renderCarrito() {
  const tbody = $("#carritoBody");
  tbody.innerHTML = "";

  if (carrito.length === 0) {
    $("#mensajes").innerHTML = `<span class="mensaje-ok">Tu carrito está vacío. Agregá productos del catálogo.</span>`;
  } else {
    $("#mensajes").textContent = "";
  }

  carrito.forEach((item) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${item.nombre}</td>
      <td class="num">${money(item.precio)}</td>
      <td class="num">
        <input type="number" min="1" value="${item.cantidad}" data-cant="${item.id}">
      </td>
      <td class="num">${money(item.precio * item.cantidad)}</td>
      <td class="num">
        <button class="btn peligro" title="Eliminar" data-del="${item.id}">✕</button>
      </td>
    `;
    tbody.appendChild(tr);
  });

  const { subtotal, iva, total } = calcularTotales(carrito);
  $("#subtotal").textContent = money(subtotal);
  $("#iva").textContent = money(iva);
  $("#total").textContent = money(total);
}

// =============================
// 6) Variaciones de carrito
// =============================
function agregarAlCarrito(id, cantidad = 1) {
  const prod = productos.find((p) => p.id === id);
  if (!prod) return;

  const ya = carrito.find((i) => i.id === id);
  if (ya) {
    ya.cantidad += cantidad;
  } else {
    carrito.push({ ...prod, cantidad });
  }
  guardarCarrito();
  renderCarrito();
  feedback(`Agregado: ${prod.nombre} x${cantidad}`, "ok");
}

function cambiarCantidad(id, nuevaCant) {
  const it = carrito.find((i) => i.id === id);
  if (!it) return;
  const cant = Number(nuevaCant);
  if (!Number.isInteger(cant) || cant <= 0) {
    feedback("Cantidad inválida (mínimo 1).", "error");
    return;
  }
  it.cantidad = cant;
  guardarCarrito();
  renderCarrito();
}

function eliminarItem(id) {
  carrito = carrito.filter((i) => i.id !== id);
  guardarCarrito();
  renderCarrito();
  feedback("Producto eliminado.", "ok");
}

function vaciarCarrito() {
  carrito = [];
  guardarCarrito();
  renderCarrito();
  feedback("Carrito vaciado.", "ok");
}

// =============================
// 7) Feedback de UI (sin alert/prompt)
// =============================
function feedback(msg, tipo = "ok") {
  const box = $("#mensajes");
  box.innerHTML = `<span class="${tipo === "ok" ? "mensaje-ok" : "mensaje-error"}">${msg}</span>`;
  // limpiar mensaje luego de un rato
  setTimeout(() => {
    if (box.textContent === msg) box.textContent = "";
  }, 2500);
}

// =============================
// 8) Eventos (delegación)
// =============================
function wireEventos() {
  // Catálogo: agregar
  $("#catalogo").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-add]");
    if (!btn) return;
    const id = Number(btn.getAttribute("data-add"));
    const qtyInput = document.querySelector(`[data-qty-input="${id}"]`);
    const cant = Number(qtyInput?.value || 1);
    if (!Number.isInteger(cant) || cant <= 0) {
      feedback("Cantidad inválida (mínimo 1).", "error");
      return;
    }
    agregarAlCarrito(id, cant);
  });

  // Carrito: cambiar cantidad / eliminar
  $("#tablaCarrito").addEventListener("input", (e) => {
    const input = e.target.closest("[data-cant]");
    if (!input) return;
    const id = Number(input.getAttribute("data-cant"));
    cambiarCantidad(id, input.value);
  });

  $("#tablaCarrito").addEventListener("click", (e) => {
    const btnDel = e.target.closest("[data-del]");
    if (!btnDel) return;
    const id = Number(btnDel.getAttribute("data-del"));
    eliminarItem(id);
  });

  // Botones
  $("#btnVaciar").addEventListener("click", () => vaciarCarrito());
  $("#btnFinalizar").addEventListener("click", () => {
    if (carrito.length === 0) {
      feedback("No tenés productos en el carrito.", "error");
      return;
    }
    // Simulación de flujo final
    feedback("¡Compra registrada! (simulación académica)", "ok");
    vaciarCarrito();
  });
}

// =============================
// 9) Init
// =============================
function init() {
  cargarCarrito();
  renderCatalogo();
  renderCarrito();
  wireEventos();
}
document.addEventListener("DOMContentLoaded", init);
