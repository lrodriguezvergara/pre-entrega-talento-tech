/* =========================================================
   NexoTech - Proyecto Final Front-End JS (Talento Tech)
   ---------------------------------------------------------
   1. Configuración y utilidades
   2. Productos: fetch a la API (data/productos.json) y cards
   3. Carrito: localStorage, contador, edición y total
   4. Simulación de compra (modal de Bootstrap)
   5. Avisos al usuario (toast de Bootstrap)
   6. Validación y envío del formulario de contacto
   7. Inicio
   ========================================================= */

/* ---------- 1. Configuración y utilidades ---------- */

const URL_PRODUCTOS = "data/productos.json";
const CLAVE_CARRITO = "nexotech-carrito";

let productos = [];                 
let carrito = leerCarrito();       

// Formatea un número como precio en pesos: 85000 -> "$ 85.000"
const formatoPesos = new Intl.NumberFormat("es-AR", {
  style: "currency",
  currency: "ARS",
  maximumFractionDigits: 0,
});

function formatearPrecio(valor) {
  return formatoPesos.format(valor);
}

// Referencias a elementos del DOM que se usan varias veces
const contenedorProductos = document.getElementById("lista-productos");
const listaCarrito = document.getElementById("carrito-lista");
const mensajeCarritoVacio = document.getElementById("carrito-vacio");
const textoTotal = document.getElementById("carrito-total");
const textoCantidad = document.getElementById("carrito-cantidad");
const contador = document.getElementById("contador-carrito");
const botonCarrito = document.getElementById("boton-carrito");
const botonVaciar = document.getElementById("boton-vaciar");
const botonFinalizar = document.getElementById("boton-finalizar");


/* ---------- 2. Productos ---------- */

async function cargarProductos() {
  contenedorProductos.setAttribute("aria-busy", "true");
  contenedorProductos.innerHTML = '<p class="productos__estado">Cargando productos…</p>';

  try {
    const respuesta = await fetch(URL_PRODUCTOS);
    if (!respuesta.ok) {
      throw new Error(`La API respondió con el código ${respuesta.status}`);
    }
    productos = await respuesta.json();
    mostrarProductos(productos);
    sincronizarCarritoConCatalogo();
  } catch (error) {
    console.error("Error al cargar los productos:", error);
    contenedorProductos.innerHTML = `
      <div class="productos__estado productos__estado--error">
        <p>No pudimos cargar los productos. Revisá tu conexión e intentá de nuevo.</p>
        <button type="button" class="boton" id="boton-reintentar">Reintentar</button>
      </div>`;
    document.getElementById("boton-reintentar").addEventListener("click", cargarProductos);
  } finally {
    contenedorProductos.setAttribute("aria-busy", "false");
  }
}


function mostrarProductos(lista) {
  contenedorProductos.innerHTML = "";

  lista.forEach((producto) => {
    const tieneDescuento = producto.precioLista && producto.precioLista > producto.precio;
    const descuento = tieneDescuento
      ? Math.round((1 - producto.precio / producto.precioLista) * 100)
      : 0;

    const card = document.createElement("article");
    card.className = "card producto";
    card.innerHTML = `
      <div class="producto__imagen">
        <img src="${producto.imagen}" alt="${producto.alt}" width="300" height="200" loading="lazy">
        ${tieneDescuento ? `<span class="producto__descuento">${descuento}% OFF</span>` : ""}
      </div>
      <div class="card-body card__cuerpo">
        <p class="producto__categoria">${producto.categoria}</p>
        <h3 class="card-title">${producto.nombre}</h3>
        <p>${producto.descripcion}</p>
        <div class="card__precio">
          ${tieneDescuento ? `<del class="producto__precio-lista"><span class="visually-hidden">Precio anterior: </span>${formatearPrecio(producto.precioLista)}</del>` : ""}
          <span><span class="visually-hidden">Precio: </span>${formatearPrecio(producto.precio)}</span>
        </div>
        <p class="producto__stock">Stock disponible: ${producto.stock}</p>
        <button type="button" class="boton producto__boton" data-id="${producto.id}">
          Agregar al carrito
        </button>
      </div>`;
    contenedorProductos.appendChild(card);
  });
}

contenedorProductos.addEventListener("click", (evento) => {
  const boton = evento.target.closest(".producto__boton");
  if (boton) {
    agregarAlCarrito(Number(boton.dataset.id));
  }
});


/* ---------- 3. Carrito ---------- */

function leerCarrito() {
  try {
    const guardado = localStorage.getItem(CLAVE_CARRITO);
    return guardado ? JSON.parse(guardado) : [];
  } catch (error) {
  
    return [];
  }
}

function guardarCarrito() {
  try {
    localStorage.setItem(CLAVE_CARRITO, JSON.stringify(carrito));
  } catch (error) {
    console.warn("No se pudo guardar el carrito en localStorage:", error);
  }
}

function buscarProducto(id) {
  return productos.find((producto) => producto.id === id);
}

function agregarAlCarrito(id) {
  const producto = buscarProducto(id);
  if (!producto) return;

  const item = carrito.find((elemento) => elemento.id === id);

  if (item) {
    if (item.cantidad >= producto.stock) {
      mostrarAviso(`No hay más stock de ${producto.nombre}.`, "error");
      return;
    }
    item.cantidad++;
  } else {
    carrito.push({
      id: producto.id,
      nombre: producto.nombre,
      precio: producto.precio,
      imagen: producto.imagen,
      alt: producto.alt,
      cantidad: 1,
    });
  }

  actualizarCarrito();
  mostrarAviso(`Agregaste ${producto.nombre} al carrito.`);
}

function cambiarCantidad(id, nuevaCantidad) {
  const item = carrito.find((elemento) => elemento.id === id);
  if (!item) return;

  const producto = buscarProducto(id);
  const maximo = producto ? producto.stock : 99;
  let cantidad = Math.floor(Number(nuevaCantidad));

  if (Number.isNaN(cantidad) || cantidad < 1) cantidad = 1;
  if (cantidad > maximo) {
    cantidad = maximo;
    mostrarAviso(`Solo hay ${maximo} unidades de ${item.nombre}.`, "error");
  }

  item.cantidad = cantidad;
  actualizarCarrito();
}

function eliminarDelCarrito(id) {
  const item = carrito.find((elemento) => elemento.id === id);
  carrito = carrito.filter((elemento) => elemento.id !== id);
  actualizarCarrito();
  if (item) mostrarAviso(`Quitaste ${item.nombre} del carrito.`);
}

function vaciarCarrito() {
  carrito = [];
  actualizarCarrito();
}

function calcularTotal() {
  return carrito.reduce((total, item) => total + item.precio * item.cantidad, 0);
}

function contarProductos() {
  return carrito.reduce((total, item) => total + item.cantidad, 0);
}

function actualizarCarrito() {
  guardarCarrito();
  mostrarCarrito();
  actualizarContador();
}

function actualizarContador() {
  const cantidad = contarProductos();
  contador.textContent = cantidad;
  contador.classList.toggle("carrito-boton__contador--activo", cantidad > 0);
  botonCarrito.setAttribute("aria-label", `Abrir carrito. ${cantidad} ${cantidad === 1 ? "producto" : "productos"}`);
}

function mostrarCarrito() {
  listaCarrito.innerHTML = "";
  const estaVacio = carrito.length === 0;

  mensajeCarritoVacio.hidden = !estaVacio;
  botonVaciar.disabled = estaVacio;
  botonFinalizar.disabled = estaVacio;

  carrito.forEach((item) => {
    const li = document.createElement("li");
    li.className = "carrito__item";
    li.innerHTML = `
      <img src="${item.imagen}" alt="${item.alt}" width="72" height="48">
      <div class="carrito__info">
        <h3>${item.nombre}</h3>
        <p>${formatearPrecio(item.precio)} c/u</p>
        <div class="cantidad" role="group" aria-label="Cantidad de ${item.nombre}">
          <button type="button" class="cantidad__boton" data-accion="restar" data-id="${item.id}"
                  aria-label="Restar una unidad" ${item.cantidad <= 1 ? "disabled" : ""}>−</button>
          <input type="number" class="cantidad__input" data-id="${item.id}" value="${item.cantidad}"
                 min="1" aria-label="Cantidad">
          <button type="button" class="cantidad__boton" data-accion="sumar" data-id="${item.id}"
                  aria-label="Sumar una unidad">+</button>
        </div>
      </div>
      <div class="carrito__lateral">
        <p class="carrito__subtotal">${formatearPrecio(item.precio * item.cantidad)}</p>
        <button type="button" class="carrito__eliminar" data-accion="eliminar" data-id="${item.id}"
                aria-label="Eliminar ${item.nombre} del carrito">Eliminar</button>
      </div>`;
    listaCarrito.appendChild(li);
  });

  textoTotal.textContent = formatearPrecio(calcularTotal());
  const cantidad = contarProductos();
  textoCantidad.textContent = `${cantidad} ${cantidad === 1 ? "producto" : "productos"}`;
}


listaCarrito.addEventListener("click", (evento) => {
  const boton = evento.target.closest("button[data-accion]");
  if (!boton) return;

  const id = Number(boton.dataset.id);
  const item = carrito.find((elemento) => elemento.id === id);
  if (!item) return;

  if (boton.dataset.accion === "sumar") cambiarCantidad(id, item.cantidad + 1);
  if (boton.dataset.accion === "restar") cambiarCantidad(id, item.cantidad - 1);
  if (boton.dataset.accion === "eliminar") eliminarDelCarrito(id);
});


listaCarrito.addEventListener("change", (evento) => {
  if (evento.target.matches(".cantidad__input")) {
    cambiarCantidad(Number(evento.target.dataset.id), evento.target.value);
  }
});

botonVaciar.addEventListener("click", () => {
  vaciarCarrito();
  mostrarAviso("Vaciaste el carrito.");
});


function sincronizarCarritoConCatalogo() {
  carrito = carrito
    .filter((item) => buscarProducto(item.id))
    .map((item) => {
      const producto = buscarProducto(item.id);
      return {
        ...item,
        nombre: producto.nombre,
        precio: producto.precio,
        imagen: producto.imagen,
        alt: producto.alt,
        cantidad: Math.min(item.cantidad, producto.stock),
      };
    });
  actualizarCarrito();
}


window.addEventListener("storage", (evento) => {
  if (evento.key === CLAVE_CARRITO) {
    carrito = leerCarrito();
    mostrarCarrito();
    actualizarContador();
  }
});


/* ---------- 4. Simulación de compra ---------- */

const modalCompra = document.getElementById("modal-compra");
const resumenCompra = document.getElementById("resumen-compra");
const pieCompra = document.getElementById("pie-compra");


modalCompra.addEventListener("show.bs.modal", () => {

  const panel = bootstrap.Offcanvas.getInstance(document.getElementById("carrito"));
  if (panel) panel.hide();

  pieCompra.hidden = false;

  const filas = carrito.map((item) => `
      <tr>
        <td>${item.nombre}</td>
        <td class="text-center">${item.cantidad}</td>
        <td class="text-end">${formatearPrecio(item.precio * item.cantidad)}</td>
      </tr>`).join("");

  resumenCompra.innerHTML = `
    <p>Revisá tu pedido antes de confirmar:</p>
    <table class="table table-sm align-middle">
      <thead>
        <tr><th scope="col">Producto</th><th scope="col" class="text-center">Cant.</th><th scope="col" class="text-end">Subtotal</th></tr>
      </thead>
      <tbody>${filas}</tbody>
      <tfoot>
        <tr><th scope="row" colspan="2">Total</th><th class="text-end">${formatearPrecio(calcularTotal())}</th></tr>
      </tfoot>
    </table>
    <p class="small text-muted mb-0">Esta es una compra simulada: no se realiza ningún cobro.</p>`;
});

document.getElementById("boton-confirmar").addEventListener("click", () => {
  const numeroPedido = "NT-" + Date.now().toString().slice(-6);
  const total = formatearPrecio(calcularTotal());

  vaciarCarrito();


  pieCompra.hidden = true;
  resumenCompra.innerHTML = `
    <div class="compra-exitosa" tabindex="-1">
      <p class="compra-exitosa__icono" aria-hidden="true">✓</p>
      <h3>¡Gracias por tu compra!</h3>
      <p>Tu pedido <strong>${numeroPedido}</strong> por <strong>${total}</strong> fue registrado.</p>
      <p class="small text-muted">Te vamos a escribir por correo para coordinar el pago y el envío.</p>
      <button type="button" class="btn btn-warning fw-semibold" data-bs-dismiss="modal">Volver a la tienda</button>
    </div>`;
  resumenCompra.querySelector(".compra-exitosa").focus();
});


/* ---------- 5. Avisos al usuario ---------- */

const aviso = document.getElementById("aviso");
const avisoMensaje = document.getElementById("aviso-mensaje");

function mostrarAviso(mensaje, tipo = "ok") {
  avisoMensaje.textContent = mensaje;
  aviso.classList.toggle("aviso--error", tipo === "error");
  if (window.bootstrap) {
    bootstrap.Toast.getOrCreateInstance(aviso, { delay: 2500 }).show();
  }
}


/* ---------- 6. Formulario de contacto ---------- */

const formulario = document.getElementById("formulario-contacto");
const estadoFormulario = document.getElementById("estado-formulario");
const botonEnviar = document.getElementById("boton-enviar");
const REGEX_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;


function obtenerError(campo) {
  const valor = campo.value.trim();

  if (campo.name === "nombre") {
    if (!valor) return "Ingresá tu nombre.";
    if (valor.length < 3) return "El nombre debe tener al menos 3 caracteres.";
  }
  if (campo.name === "email") {
    if (!valor) return "Ingresá tu correo electrónico.";
    if (!REGEX_EMAIL.test(valor)) return "El correo no tiene un formato válido (ejemplo: nombre@correo.com).";
  }
  if (campo.name === "mensaje") {
    if (!valor) return "Escribí tu mensaje.";
    if (valor.length < 10) return "El mensaje debe tener al menos 10 caracteres.";
  }
  return "";
}

function validarCampo(campo) {
  const error = obtenerError(campo);
  const textoError = document.getElementById(`error-${campo.name}`);

  textoError.textContent = error;
  campo.classList.toggle("is-invalid", Boolean(error));
  campo.setAttribute("aria-invalid", Boolean(error));
  return !error;
}

const campos = [...formulario.querySelectorAll("input, textarea")];


campos.forEach((campo) => {
  campo.addEventListener("blur", () => validarCampo(campo));
  campo.addEventListener("input", () => {
    if (campo.classList.contains("is-invalid")) validarCampo(campo);
  });
});

function mostrarEstadoFormulario(mensaje, tipo) {
  estadoFormulario.textContent = mensaje;
  estadoFormulario.className = `formulario__estado formulario__estado--${tipo}`;
}

formulario.addEventListener("submit", async (evento) => {
  evento.preventDefault();

  const resultados = campos.map(validarCampo);
  if (resultados.includes(false)) {
    mostrarEstadoFormulario("Revisá los campos marcados en rojo.", "error");
    formulario.querySelector(".is-invalid").focus();
    return;
  }

  if (formulario.action.includes("TU_ID_FORMSPREE")) {
    mostrarEstadoFormulario("Falta configurar el ID de Formspree en el formulario.", "error");
    return;
  }

  botonEnviar.disabled = true;
  botonEnviar.textContent = "Enviando…";

  try {
    const respuesta = await fetch(formulario.action, {
      method: "POST",
      body: new FormData(formulario),
      headers: { Accept: "application/json" },
    });
    if (!respuesta.ok) throw new Error(`Formspree respondió ${respuesta.status}`);

    formulario.reset();
    campos.forEach((campo) => campo.removeAttribute("aria-invalid"));
    mostrarEstadoFormulario("¡Gracias! Recibimos tu mensaje y te vamos a responder pronto.", "ok");
  } catch (error) {
    console.error(error);
    mostrarEstadoFormulario("No pudimos enviar el mensaje. Intentá de nuevo en unos minutos.", "error");
  } finally {
    botonEnviar.disabled = false;
    botonEnviar.textContent = "Enviar mensaje";
  }
});


/* ---------- 7. Inicio ---------- */

mostrarCarrito();
actualizarContador();
cargarProductos();
