/* Reglas de un gasto: qué datos le faltan, su revisión y qué cambió al
   corregirlo. Sin DOM.

   No hay borradores ni paso de envío: un gasto se guarda solo si está
   completo, y al guardarlo queda en la rendición del mes elegido, donde la
   jefatura lo revisa. La revisión la entrega la web; la app solo la muestra. */

/** Revisión de la jefatura: texto, ícono y tono de cada una. */
const REVISION = {
  pendiente: { texto: "Pendiente", icono: "reloj" },
  aprobado: { texto: "Aprobado", icono: "check" },
  rechazado: { texto: "Rechazado", icono: "cerrar" },
};

const REQUERIDOS = [
  { clave: "comprobante", etiqueta: "comprobante", ok: (g) => !!g.comprobante },
  { clave: "monto", etiqueta: "monto", ok: (g) => g.monto !== null && g.monto > 0 },
  { clave: "fecha", etiqueta: "fecha", ok: (g) => !!g.fecha },
  { clave: "proveedor", etiqueta: "proveedor", ok: (g) => !!g.proveedor?.nombre && !!g.proveedor?.rut },
  { clave: "documento", etiqueta: "n° de documento", ok: (g) => !!g.documento?.numero?.trim() },
  { clave: "categoria", etiqueta: "categoría", ok: (g) => !!g.categoria },
  { clave: "centrosCosto", etiqueta: "centro de costo", ok: (g) => g.centrosCosto?.length > 0 },
];

/** Lista de claves que faltan. */
function faltantes(g) {
  return REQUERIDOS.filter((r) => !r.ok(g)).map((r) => r.clave);
}

function etiquetasFaltantes(g) {
  return REQUERIDOS.filter((r) => !r.ok(g)).map((r) => r.etiqueta);
}

function estaCompleto(g) {
  return faltantes(g).length === 0;
}

/** Texto legible de cada campo, para mostrar el "antes" de una corrección. */
const LECTORES = {
  monto: (g) => monto(g.monto, g.moneda),
  moneda: (g) => g.moneda,
  fecha: (g) => fechaCorta(g.fecha),
  proveedor: (g) => g.proveedor?.nombre ?? "",
  documento: (g) => `${g.documento?.tipo ?? ""} ${g.documento?.numero ?? ""}`.trim(),
  categoria: (g) => g.categoria ?? "",
  centrosCosto: (g) => (g.centrosCosto ?? []).join(", "),
  producto: (g) => g.producto ?? "",
  observaciones: (g) => g.observaciones ?? "",
  comprobante: (g) => g.comprobante?.nombre ?? "",
};

const NOMBRES_CAMPO = {
  monto: "Monto", moneda: "Moneda", fecha: "Fecha", proveedor: "Proveedor", documento: "Documento",
  categoria: "Categoría", centrosCosto: "Centro de costo", producto: "Producto", observaciones: "Observaciones", comprobante: "Comprobante",
};

/** Campos que cambiaron entre el gasto registrado y su corrección. */
function diferencias(antes, despues) {
  return Object.entries(LECTORES)
    .map(([campo, leer]) => ({ campo, antes: leer(antes), despues: leer(despues) }))
    .filter((d) => d.antes !== d.despues);
}

function antesDe(campo, original) {
  return LECTORES[campo] ? LECTORES[campo](original) : "";
}
