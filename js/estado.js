/* Estado de la app y único archivo que lo muta.
   Vive en memoria: al recargar vuelven los datos de ejemplo. */


const estado = {
  hoy: HOY,
  usuario: USUARIO,
  meses: MESES,
  gastos: gastosIniciales(),
  proveedores: [...PROVEEDORES],

  borrador: null,       // gasto que se edita en el formulario
  original: null,       // copia del gasto registrado antes de editarlo
  modo: "nuevo",        // nuevo | editar
  busquedaProveedor: "",
  busquedaCentro: "",
  nuevoProveedor: { nombre: "", rut: "" },

  mostrarFaltas: false, // marca lo que falta tras intentar guardar incompleto
  capturaNueva: false,  // la foto o archivo inicia un gasto nuevo (si no, se adjunta)

  hoja: null,           // agregar | mes | comprobante | eliminar | crear-proveedor
  snackbar: null,       // { texto, deshacer? }
  ajustes: { avisoCierre: true, avisoRevision: true, avisoComentarios: true, biometria: true },
};

let deshacerPendiente = null;
let siguienteId = 100;

/* --- Consultas --------------------------------------------------------- */

const mesesAbiertos = () => estado.meses.filter((m) => m.abierto);
const esMesAbierto = (id) => estado.meses.some((m) => m.id === id && m.abierto);
const mesActual = () => mesesAbiertos()[0];
const mesPorId = (id) => estado.meses.find((m) => m.id === id);
const porId = (id) => estado.gastos.find((g) => g.id === id);

/** Gastos de un mes de rendición, lo último registrado primero. */
function gastosDe(mes) {
  return estado.gastos
    .map((g, i) => ({ g, i }))
    .filter(({ g }) => g.mes === mes)
    .sort((a, b) => (b.g.registradoEl ?? "").localeCompare(a.g.registradoEl ?? "") || b.i - a.i)
    .map(({ g }) => g);
}
const suma = (lista) => lista.reduce((t, g) => t + (g.moneda === "CLP" ? g.monto ?? 0 : 0), 0);
const esNuevo = (g) => g.registradoEl === estado.hoy;

/** Todo gasto registrado está completo: editarlo es una corrección. */
const esCorreccion = () => estado.modo === "editar" && !!estado.original;

/* --- Formulario -------------------------------------------------------- */

function gastoVacio() {
  return {
    id: null, mes: mesActual().id, revision: "pendiente", moneda: "CLP", monto: null, fecha: estado.hoy, registradoEl: null,
    proveedor: null, documento: { tipo: "Boleta", numero: "" }, categoria: null,
    centrosCosto: ultimoCentroCosto(), producto: "", observaciones: "", comprobante: null,
    comentario: null, corregido: false, cambios: [],
  };
}

function ultimoCentroCosto() {
  const ultimo = [...estado.gastos]
    .filter((g) => g.centrosCosto?.length && g.registradoEl)
    .sort((a, b) => b.registradoEl.localeCompare(a.registradoEl))[0];
  return ultimo ? [...ultimo.centrosCosto] : [];
}

function limpiarBusquedas() {
  estado.mostrarFaltas = false;
  estado.busquedaProveedor = "";
  estado.busquedaCentro = "";
}

function nuevoBorrador() {
  estado.modo = "nuevo";
  estado.borrador = gastoVacio();
  estado.original = null;
  limpiarBusquedas();
}

function editarBorrador(id) {
  const g = porId(id);
  estado.modo = "editar";
  estado.original = structuredClone(g);
  estado.borrador = structuredClone(g);
  limpiarBusquedas();
}

function cambiosEdicion() {
  return estado.original && estado.borrador ? diferencias(estado.original, estado.borrador) : [];
}

/** Registra el borrador (completo) en la rendición de su mes. Devuelve el gasto.
    No hay borradores: un gasto que no se completa no se guarda. */
function guardarBorrador() {
  const b = estado.borrador;
  if (b.id) {
    const i = estado.gastos.findIndex((g) => g.id === b.id);
    const previo = estado.gastos[i];
    if (esCorreccion()) {
      const cambios = cambiosEdicion();
      if (cambios.length) {
        b.corregido = true;
        b.cambios = cambios;
        b.comentario = null;
        b.revision = "pendiente"; // la jefatura lo vuelve a revisar
      }
    }
    estado.gastos[i] = b;
    deshacerPendiente = () => { estado.gastos[i] = previo; };
  } else {
    b.id = `g${siguienteId++}`;
    b.registradoEl = estado.hoy;
    estado.gastos.push(b);
    deshacerPendiente = () => { estado.gastos = estado.gastos.filter((g) => g !== b); };
  }
  estado.borrador = null;
  estado.original = null;
  return b;
}

function eliminarGasto(id) {
  const i = estado.gastos.findIndex((g) => g.id === id);
  const [quitado] = estado.gastos.splice(i, 1);
  deshacerPendiente = () => { estado.gastos.splice(i, 0, quitado); };
}

/* --- Proveedores y centros de costo ------------------------------------ */

function elegirProveedor(nombre) {
  const prov = estado.proveedores.find((x) => x.nombre === nombre);
  estado.borrador.proveedor = { ...prov };
  estado.busquedaProveedor = "";
}

function crearProveedor(nombre, rut) {
  const nuevo = { nombre: nombre.trim(), rut: formatearRut(rut) };
  estado.proveedores.push(nuevo);
  estado.proveedores.sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));
  estado.borrador.proveedor = { ...nuevo };
  estado.busquedaProveedor = "";
}

function alternarCentro(centro) {
  const lista = estado.borrador.centrosCosto;
  const i = lista.indexOf(centro);
  if (i >= 0) lista.splice(i, 1); else lista.push(centro);
  estado.busquedaCentro = "";
}

/* --- Varios ------------------------------------------------------------ */

function deshacer() {
  deshacerPendiente?.();
  deshacerPendiente = null;
}

function reiniciar() {
  estado.gastos = gastosIniciales();
  estado.proveedores = [...PROVEEDORES];
  deshacerPendiente = null;
}
