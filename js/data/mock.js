/* Datos de ejemplo. Los reemplaza el backend de FACi.
   Nombres, RUT y montos son ficticios. */

const HOY = "2026-12-10";

const USUARIO = {
  nombre: "Raúl Berríos",
  rut: "12.345.678-9",
  correo: "usuario@empresa.cl",
  jefatura: "Paula Contreras",
  cuenta: "Banco Estado · Cuenta RUT ···4821",
};

/** Meses de rendición. Abierto = tesorería aún no lo cierra (lo hace en cualquier fecha). */
const MESES = [
  { id: "2026-12", abierto: true },
  { id: "2026-11", abierto: false, cerradoEl: "2026-12-05" },
  { id: "2026-10", abierto: false, cerradoEl: "2026-11-05" },
  { id: "2026-09", abierto: false, cerradoEl: "2026-10-06" },
  { id: "2026-08", abierto: false, cerradoEl: "2026-09-05" },
];

const CATEGORIAS = ["Combustible", "Peajes", "Estacionamiento", "Alimentación", "Alojamiento", "Transporte", "Materiales", "Herramientas", "Otros"];

const TIPOS_DOCUMENTO = ["Boleta", "Factura", "Otro"];

const MONEDAS = ["CLP", "USD", "EUR", "UF"];

const CENTROS_COSTO = ["Operaciones Norte", "Operaciones Centro", "Operaciones Sur", "Proyectos Fibra", "Proyectos Radio", "Administración", "Mantención"];

/* Proveedores ya registrados en FACi. Se pueden crear nuevos desde la app. */
const PROVEEDORES = [
  { nombre: "3D Networks SpA", rut: "77.660.341-4" },
  { nombre: "Autopista Central", rut: "96.945.440-8" },
  { nombre: "Copec", rut: "99.520.000-7" },
  { nombre: "Easy", rut: "76.568.660-1" },
  { nombre: "Hotel Antofagasta", rut: "76.123.456-1" },
  { nombre: "Parking Center", rut: "77.001.234-5" },
  { nombre: "Shell", rut: "79.588.870-5" },
  { nombre: "Sodimac", rut: "96.792.430-K" },
  { nombre: "Uber", rut: "76.508.102-0" },
];

const p = (nombre) => PROVEEDORES.find((x) => x.nombre === nombre);

/* Revisión de la jefatura (la entrega la web): pendiente | aprobado | rechazado. */
const base = {
  moneda: "CLP", producto: "", observaciones: "", revision: "pendiente",
  comentario: null, corregido: false, cambios: [],
};

/* Atajo para los meses cerrados: solo consulta. */
const cerrado = (id, mes, monto, fecha, prov, tipo, numero, categoria, centro, revision = "aprobado") => ({
  ...base, id, mes, revision, monto, fecha, registradoEl: fecha, proveedor: p(prov),
  documento: { tipo, numero }, categoria, centrosCosto: [centro],
  comprobante: { nombre: `${numero}.pdf`, tipo: "pdf", url: null },
});

function gastosIniciales() {
  return [
    // --- Diciembre (en curso) ---
    { ...base, id: "g1", mes: "2026-12", monto: 32000, fecha: "2026-12-10", registradoEl: "2026-12-10", proveedor: p("Copec"),
      documento: { tipo: "Boleta", numero: "88213" }, categoria: "Combustible", centrosCosto: ["Operaciones Norte"],
      producto: "Bencina 93", comprobante: { nombre: "boleta_copec.jpg", tipo: "imagen", url: null } },
    { ...base, id: "g2", mes: "2026-12", monto: 3800, fecha: "2026-12-09", registradoEl: "2026-12-09", proveedor: p("Autopista Central"),
      documento: { tipo: "Boleta", numero: "551920" }, categoria: "Peajes", centrosCosto: ["Operaciones Norte"],
      comprobante: { nombre: "peaje_0912.pdf", tipo: "pdf", url: null } },
    { ...base, id: "e1", mes: "2026-12", monto: 54990, fecha: "2026-12-04", registradoEl: "2026-12-05", proveedor: p("Sodimac"),
      documento: { tipo: "Factura", numero: "77410" }, categoria: "Materiales", centrosCosto: ["Proyectos Fibra"],
      producto: "Canaletas y fijaciones", comprobante: { nombre: "factura_77410.pdf", tipo: "pdf", url: null }, revision: "rechazado",
      comentario: { autor: "Paula Contreras", fecha: "2026-12-07", texto: "El monto no coincide con la factura adjunta, que dice $45.990. Revisa y corrige." } },
    { ...base, id: "e2", mes: "2026-12", monto: 61060, fecha: "2026-12-03", registradoEl: "2026-12-04", proveedor: p("Hotel Antofagasta"),
      documento: { tipo: "Factura", numero: "20391" }, categoria: "Alojamiento", centrosCosto: ["Operaciones Norte"],
      producto: "1 noche, visita a nodo", observaciones: "Visita técnica al nodo Antofagasta Centro.",
      comprobante: { nombre: "hotel.pdf", tipo: "pdf", url: null }, revision: "aprobado" },
    { ...base, id: "e3", mes: "2026-12", monto: 12400, fecha: "2026-12-02", registradoEl: "2026-12-03", proveedor: p("Uber"),
      documento: { tipo: "Boleta", numero: "UB-99812" }, categoria: "Transporte", centrosCosto: ["Operaciones Norte"],
      comprobante: { nombre: "uber.pdf", tipo: "pdf", url: null }, revision: "aprobado" },

    // --- Meses cerrados ---
    cerrado("n1", "2026-11", 40000, "2026-11-21", "Shell", "Boleta", "33012", "Combustible", "Operaciones Centro"),
    cerrado("n2", "2026-11", 7300, "2026-11-18", "Autopista Central", "Boleta", "540021", "Peajes", "Operaciones Centro", "rechazado"),
    cerrado("n3", "2026-11", 165000, "2026-11-10", "Easy", "Factura", "88120", "Herramientas", "Proyectos Fibra"),
    cerrado("o1", "2026-10", 4500, "2026-10-14", "Parking Center", "Boleta", "1180", "Estacionamiento", "Administración"),
    cerrado("o2", "2026-10", 118400, "2026-10-08", "3D Networks SpA", "Factura", "4410", "Materiales", "Proyectos Radio"),
    cerrado("s1", "2026-09", 28500, "2026-09-22", "Copec", "Boleta", "70211", "Combustible", "Operaciones Sur"),
    cerrado("s2", "2026-09", 9900, "2026-09-12", "Uber", "Boleta", "UB-50122", "Transporte", "Operaciones Sur"),
    cerrado("a1", "2026-08", 74990, "2026-08-19", "Sodimac", "Factura", "66102", "Materiales", "Mantención"),
  ];
}
