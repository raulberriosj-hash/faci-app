/* Shell: rutas, pintado, eventos y hardware (cámara y archivos).

   Navegación pensada para Android: cada pantalla es una entrada del historial,
   así que el botón atrás del sistema funciona. Abrir una hoja también agrega
   una entrada, para que «atrás» la cierre en vez de salir de la pantalla. */


const app = document.getElementById("app");
const entradaComprobante = document.getElementById("entrada-comprobante");

/* --- Rutas -------------------------------------------------------------- */

const PROFUNDIDAD = { inicio: 0, historial: 0, perfil: 1, mes: 1, detalle: 2, gasto: 3, proveedor: 4, camara: 4 };
const CON_NAV = new Set(["inicio", "historial"]);

function rutaActual() {
  return location.hash.replace(/^#\/?/, "") || "inicio";
}
const nombreRuta = (r) => r.split("/")[0];

function pantallaPara(ruta) {
  const [nombre, id] = ruta.split("/");
  switch (nombre) {
    case "historial": return historial();
    case "perfil": return perfil();
    case "mes": return mesCerrado(id);
    case "detalle": return detalle(id);
    case "gasto": return formulario();
    case "proveedor": return buscadorProveedor();
    case "camara": return camara();
    default: return inicio();
  }
}

/** Rutas que necesitan datos previos: si no están, vuelve al inicio. */
function rutaValida(ruta) {
  const [n, id] = ruta.split("/");
  if (["gasto", "proveedor", "camara"].includes(n) && !estado.borrador) return false;
  if (n === "detalle" && !porId(id)) return false;
  if (n === "mes" && !mesPorId(id)) return false;
  return true;
}

/* --- Historial del navegador ------------------------------------------- */

let entradas = 0;          // entradas propias sobre la de partida
let destinoPendiente = null;
let hojaTrasNavegar = null;  // hoja que se abre al llegar a destino

function navegar(ruta, { reemplazar = false } = {}) {
  if (estado.hoja) {
    estado.hoja = null;
    if (history.state?.hoja) reemplazar = true; // la entrada de la hoja pasa a ser la pantalla
  }
  if (reemplazar) location.replace(`#/${ruta}`);
  else { entradas++; location.hash = `#/${ruta}`; }
}

function atras(destino) {
  if (entradas > 0) { entradas--; history.back(); }
  else location.replace(`#/${destino}`);
}

/** Vuelve a la base del historial y deja ahí la ruta pedida. */
function irARaiz(ruta, { hoja = null } = {}) {
  estado.hoja = null;
  hojaTrasNavegar = hoja;
  if (entradas > 0) {
    const n = entradas;
    entradas = 0;
    destinoPendiente = ruta;
    history.go(-n);
  } else {
    location.replace(`#/${ruta}`);
    alNavegar();
  }
}

function abrirHoja(hoja) {
  if (!estado.hoja) { history.pushState({ hoja: true }, ""); entradas++; }
  estado.hoja = hoja;
  pintar();
}

/** Retrocede n entradas propias (pantallas u hojas) de una vez. */
function retroceder(n, respaldo) {
  estado.hoja = null;
  if (entradas >= n) { entradas -= n; history.go(-n); }
  else location.replace(`#/${respaldo}`);
}

function cerrarHoja() {
  if (!estado.hoja) return;
  estado.hoja = null;
  if (history.state?.hoja) { entradas--; history.back(); }
  else pintar();
}

function alNavegar() {
  const ruta = rutaActual();
  if (destinoPendiente) {
    const destino = destinoPendiente;
    if (ruta !== destino) { location.replace(`#/${destino}`); return; }
    destinoPendiente = null;
  }
  if (estado.hoja && !history.state?.hoja) estado.hoja = null; // «atrás» con una hoja abierta
  if (!rutaValida(ruta)) { location.replace("#/inicio"); return; }
  pintar();
  if (hojaTrasNavegar) {
    const h = hojaTrasNavegar;
    hojaTrasNavegar = null;
    abrirHoja(h);
  }
}

let pintadoPendiente = false;
function programar() {
  if (pintadoPendiente) return;
  pintadoPendiente = true;
  queueMicrotask(() => { pintadoPendiente = false; alNavegar(); });
}
window.addEventListener("hashchange", programar);
window.addEventListener("popstate", programar);

/* --- Pintado ----------------------------------------------------------- */

let rutaPintada = null;
let temporizadorSnack = null;

function pintar() {
  const ruta = rutaActual();
  const misma = ruta === rutaPintada;
  const scroll = misma ? app.querySelector(".contenido")?.scrollTop ?? 0 : 0;

  let html = pantallaPara(ruta);
  if (estado.hoja) html += hojaHTML();
  if (estado.snackbar && nombreRuta(ruta) !== "camara") html += snackbarHTML(ruta);
  app.innerHTML = html;

  const pantalla = app.querySelector(".pantalla");
  if (!misma && rutaPintada !== null && pantalla) {
    const antes = PROFUNDIDAD[nombreRuta(rutaPintada)] ?? 0;
    const ahora = PROFUNDIDAD[nombreRuta(ruta)] ?? 0;
    if (ahora !== antes) pantalla.classList.add(ahora > antes ? "pantalla--entra" : "pantalla--vuelve");
  }
  if (misma) {
    app.querySelector(".escalonado")?.classList.remove("escalonado");
    const c = app.querySelector(".contenido");
    if (c) c.scrollTop = scroll;
  }
  rutaPintada = ruta;
  ubicarSnackbar();

  if (nombreRuta(ruta) === "camara") iniciarCamara();
  else detenerCamara();
}

function hojaHTML() {
  switch (estado.hoja.tipo) {
    case "agregar": return hojaAgregar();
    case "mes": return hojaMes();
    case "comprobante": return hojaComprobante();
    case "eliminar": return hojaEliminar();
    case "crear-proveedor": return hojaCrearProveedor();
    default: return "";
  }
}

function snackbarHTML(ruta) {
  const s = estado.snackbar;
  const clase = CON_NAV.has(nombreRuta(ruta)) ? "" : "snackbar--sin-nav";
  return `<div class="snackbar ${clase}" role="status"><span>${escapar(s.texto)}</span>
    ${s.deshacer ? `<button data-accion="deshacer">Deshacer</button>` : ""}</div>`;
}

/** En pantallas con pie, el snackbar va justo encima de él. */
function ubicarSnackbar() {
  const snack = app.querySelector(".snackbar--sin-nav");
  const pie = app.querySelector(".pie");
  if (snack && pie) snack.style.setProperty("--_sobre-pie", `${pie.offsetHeight + 12}px`);
}

function avisar(texto, { deshacer = false } = {}) {
  estado.snackbar = { texto, deshacer };
  clearTimeout(temporizadorSnack);
  temporizadorSnack = setTimeout(() => {
    estado.snackbar = null;
    app.querySelector(".snackbar")?.remove();
  }, 5000);
}

/** Repinta solo lo que cambia al escribir en el formulario, sin perder el foco. */
function refrescarFormulario() {
  app.querySelectorAll("[data-marca]").forEach((el) => { el.innerHTML = marcaHTML(el.dataset.marca); });
  app.querySelectorAll("[data-contenedor]").forEach((el) => {
    el.classList.toggle("campo--falta", claseFaltaDe(el.dataset.contenedor));
  });
  const p = app.querySelector("#pie-formulario");
  if (p) p.outerHTML = pie();
}

/** Un gasto solo se guarda completo. Si falta algo, lo marca y lleva ahí. */
function listoParaGuardar() {
  if (estaCompleto(estado.borrador)) return true;
  estado.mostrarFaltas = true;
  refrescarFormulario();
  app.querySelector(".campo--falta")?.scrollIntoView({ behavior: "smooth", block: "center" });
  return false;
}

/** Repinta y deja el foco donde estaba el usuario. */
function pintarConFoco(selector) {
  pintar();
  app.querySelector(selector)?.focus();
}

/* --- Acciones ---------------------------------------------------------- */

const ACCIONES = {
  atras: (el) => atras(el.dataset.destino || "inicio"),
  "cerrar-hoja": () => cerrarHoja(),

  /* Navegación */
  "nuevo-gasto": () => abrirHoja({ tipo: "agregar" }),
  "nuevo-camara": () => { nuevoBorrador(); estado.capturaNueva = true; navegar("camara"); },
  "nuevo-archivo": () => { nuevoBorrador(); estado.capturaNueva = true; entradaComprobante.click(); },
  "nuevo-manual": () => { nuevoBorrador(); estado.capturaNueva = false; navegar("gasto"); },
  "camara-manual": () => { estado.capturaNueva = false; navegar("gasto", { reemplazar: true }); },
  "ver-gasto": (el) => navegar(`detalle/${el.dataset.id}`),
  "editar-gasto": (el) => { editarBorrador(el.dataset.id); navegar("gasto"); },

  /* Hojas */
  "hoja-mes": () => abrirHoja({ tipo: "mes" }),
  "hoja-comprobante": () => abrirHoja({ tipo: "comprobante" }),
  "hoja-eliminar": (el) => abrirHoja({ tipo: "eliminar", id: el.dataset.id ?? estado.borrador?.id }),
  "hoja-crear-proveedor": () => {
    const q = estado.busquedaProveedor.trim();
    const pareceRut = /^[0-9.\-kK]+$/.test(q) && limpiarRut(q).length > 6;
    estado.nuevoProveedor = { nombre: pareceRut ? "" : q, rut: pareceRut ? formatearRut(q) : "" };
    abrirHoja({ tipo: "crear-proveedor" });
    app.querySelector(estado.nuevoProveedor.nombre ? "#nuevo-rut" : "#nuevo-nombre")?.focus();
  },
  "elegir-mes": (el) => { estado.borrador.mes = el.dataset.valor; pintar(); },

  /* Proveedor */
  "ir-proveedor": () => { estado.busquedaProveedor = ""; navegar("proveedor"); },
  "elegir-proveedor": (el) => { elegirProveedor(el.dataset.valor); atras("gasto"); },
  "crear-proveedor": () => {
    const n = estado.nuevoProveedor;
    crearProveedor(n.nombre, n.rut);
    avisar(`Proveedor «${n.nombre.trim()}» creado.`);
    retroceder(2, "gasto"); // cierra la hoja y el buscador
  },

  /* Centros de costo */
  "agregar-centro": (el) => { alternarCentro(el.dataset.valor); pintarConFoco("#campo-centro"); },
  "quitar-centro": (el) => { alternarCentro(el.dataset.valor); pintar(); },

  /* Comprobante */
  "ir-camara": () => { estado.capturaNueva = false; navegar("camara"); },
  "abrir-archivo": () => {
    if (nombreRuta(rutaActual()) !== "camara") estado.capturaNueva = false;
    entradaComprobante.click();
  },
  capturar: () => capturar(),

  /* Guardar */
  guardar: () => {
    if (!listoParaGuardar()) return;
    const nuevo = estado.modo === "nuevo";
    const correccion = esCorreccion();
    const g = guardarBorrador();
    if (nuevo) {
      avisar(`Gasto registrado en ${nombreMes(g.mes)}.`, { deshacer: true });
      irARaiz("inicio");
    } else {
      avisar(correccion ? "Corrección guardada. Tu jefatura la verá como «Corregido»." : "Cambios guardados.", { deshacer: true });
      atras(`detalle/${g.id}`);
    }
  },
  eliminar: () => {
    const id = estado.hoja?.id ?? estado.borrador?.id;
    estado.borrador = null;
    eliminarGasto(id);
    avisar("Gasto eliminado.", { deshacer: true });
    irARaiz("inicio");
  },

  /* Perfil */
  ajuste: (el) => { estado.ajustes[el.dataset.valor] = el.checked; },
  reiniciar: () => { reiniciar(); avisar("Datos de ejemplo restablecidos."); pintar(); },

  deshacer: () => { deshacer(); estado.snackbar = null; pintar(); },
};

app.addEventListener("click", (e) => {
  const el = e.target.closest("[data-accion]");
  if (!el || !app.contains(el)) return;
  const accion = ACCIONES[el.dataset.accion];
  if (accion) accion(el, e);
});

/* Tocar una sugerencia no debe quitarle el foco al buscador. */
app.addEventListener("mousedown", (e) => {
  if (e.target.closest(".lista-sugerida")) e.preventDefault();
});

/* Escritura: actualiza el estado sin repintar todo. */
app.addEventListener("input", (e) => {
  const el = e.target;
  const campo = el.dataset?.campo;
  if (!campo) return;

  if (campo === "nuevo-nombre" || campo === "nuevo-rut") {
    estado.nuevoProveedor[campo === "nuevo-nombre" ? "nombre" : "rut"] = el.value;
    app.querySelector("[data-error-rut]").innerHTML = errorRut();
    app.querySelector('[data-accion="crear-proveedor"]').disabled = !proveedorValido();
    return;
  }
  if (campo === "proveedor") {
    estado.busquedaProveedor = el.value;
    app.querySelector("#sugerencias-proveedor").innerHTML = sugerenciasProveedor();
    return;
  }

  const b = estado.borrador;
  if (!b) return;
  if (campo === "centro") {
    estado.busquedaCentro = el.value;
    app.querySelector("#sugerencias-centro").innerHTML = sugerenciasCentro();
    return;
  }
  if (campo === "monto") {
    b.monto = leerMonto(el.value, b.moneda);
    if (b.moneda === "CLP") el.value = b.monto !== null ? numero(b.monto) : "";
  } else if (campo === "moneda") {
    b.moneda = el.value;
    app.querySelector("[data-simbolo]").textContent = simbolo(b.moneda);
    const m = app.querySelector("#campo-monto");
    m.value = b.monto !== null ? numero(b.monto, b.moneda) : "";
  } else if (campo === "tipo") b.documento.tipo = el.value;
  else if (campo === "categoria") b.categoria = el.value || null;
  else if (campo === "numero") b.documento.numero = el.value;
  else if (campo === "producto") b.producto = el.value;
  else if (campo === "observaciones") b.observaciones = el.value;
  else if (campo === "fecha") b.fecha = el.value || null;
  refrescarFormulario();
});

/* Ripple Material en todo lo tocable. */
const TOCABLES = ".boton, .nav__agregar, .fila, .opcion, .sugerencia, .boton-icono, .selector-mes, .ajuste, .control--boton, .adjuntar";
app.addEventListener("pointerdown", (e) => {
  const el = e.target.closest(TOCABLES);
  if (!el || el.disabled) return;
  const r = el.getBoundingClientRect();
  const tam = Math.max(r.width, r.height) * 2;
  const onda = document.createElement("span");
  onda.className = "ripple";
  onda.style.cssText = `width:${tam}px;height:${tam}px;left:${e.clientX - r.left - tam / 2}px;top:${e.clientY - r.top - tam / 2}px`;
  if (getComputedStyle(el).position === "static") el.style.position = "relative";
  el.appendChild(onda);
  setTimeout(() => onda.remove(), 600);
});

/* --- Archivos ---------------------------------------------------------- */

function leerArchivo(archivo) {
  return new Promise((ok) => {
    const esPdf = archivo.type === "application/pdf";
    if (esPdf) { ok({ nombre: archivo.name, tipo: "pdf", url: null }); return; }
    const lector = new FileReader();
    lector.onload = () => ok({ nombre: archivo.name, tipo: "imagen", url: lector.result });
    lector.readAsDataURL(archivo);
  });
}

/** El archivo elegido inicia un gasto nuevo o se adjunta al que se llena. */
async function alElegirArchivo(e) {
  const archivo = e.target.files?.[0];
  e.target.value = "";
  if (!archivo || !estado.borrador) return;
  estado.borrador.comprobante = await leerArchivo(archivo);
  const enCamara = nombreRuta(rutaActual()) === "camara";
  if (estado.capturaNueva) {
    estado.capturaNueva = false;
    navegar("gasto", { reemplazar: enCamara });
  } else if (enCamara) atras("gasto");
  else if (estado.hoja) cerrarHoja();
  else pintar();
}
entradaComprobante.addEventListener("change", alElegirArchivo);

/* --- Cámara ------------------------------------------------------------ */
/* En el teléfono usa la cámara trasera. En escritorio muestra un visor
   simulado, para no pedir permiso de cámara al revisar el diseño. */

let flujo = null;
const esTactil = matchMedia("(pointer: coarse)").matches;

async function iniciarCamara() {
  if (!esTactil || !navigator.mediaDevices?.getUserMedia) return;
  try {
    flujo ??= await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" }, audio: false });
    const visor = app.querySelector("#visor");
    if (!visor || visor.querySelector("video")) return;
    const video = document.createElement("video");
    Object.assign(video, { autoplay: true, muted: true, playsInline: true, srcObject: flujo });
    visor.prepend(video);
    app.querySelector("#visor-simulado")?.remove();
  } catch { /* sin permiso: queda el visor simulado */ }
}

function detenerCamara() {
  flujo?.getTracks().forEach((t) => t.stop());
  flujo = null;
}

function capturar() {
  const destello = document.createElement("div");
  destello.className = "destello";
  app.appendChild(destello);

  const video = app.querySelector("#visor video");
  let url = null;
  if (video?.videoWidth) {
    const lienzo = document.createElement("canvas");
    lienzo.width = video.videoWidth;
    lienzo.height = video.videoHeight;
    lienzo.getContext("2d").drawImage(video, 0, 0);
    url = lienzo.toDataURL("image/jpeg", 0.85);
  }
  const c = { nombre: `foto_${new Date().toTimeString().slice(0, 5).replace(":", "")}.jpg`, tipo: "imagen", url };

  setTimeout(() => {
    estado.borrador.comprobante = c;
    if (estado.capturaNueva) {
      estado.capturaNueva = false;
      navegar("gasto", { reemplazar: true });
    } else atras("gasto");
  }, 200);
}

/* --- Arranque ---------------------------------------------------------- */
if (!rutaValida(rutaActual())) location.replace("#/inicio");
pintar();
