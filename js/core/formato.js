/* Formato de montos, fechas y texto. Sin DOM. */

const MESES_CORTOS = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
const MESES_LARGOS = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];

const SIMBOLOS = { CLP: "$", USD: "US$", EUR: "€", UF: "UF" };

/** Escapa texto que entra por innerHTML. */
function escapar(v) {
  return String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
}

function simbolo(moneda = "CLP") {
  return SIMBOLOS[moneda] ?? moneda;
}

/** 32000 -> "32.000" ; 12.5 -> "12,50" para monedas con decimales. */
function numero(n, moneda = "CLP") {
  if (n === null || n === undefined || Number.isNaN(n)) return "";
  const decimales = moneda === "CLP" ? 0 : 2;
  return n.toLocaleString("es-CL", { minimumFractionDigits: decimales, maximumFractionDigits: decimales });
}

/** Monto con símbolo: "$32.000", "US$12,50", "UF 1,20". */
function monto(n, moneda = "CLP") {
  if (n === null || n === undefined) return "—";
  const s = simbolo(moneda);
  return moneda === "UF" ? `${s} ${numero(n, moneda)}` : `${s}${numero(n, moneda)}`;
}

/** Lee lo que el usuario escribe en el campo de monto. */
function leerMonto(texto, moneda = "CLP") {
  if (moneda === "CLP") {
    const digitos = String(texto).replace(/\D/g, "");
    return digitos ? Number(digitos) : null;
  }
  const limpio = String(texto).replace(/\./g, "").replace(",", ".").replace(/[^\d.]/g, "");
  return limpio ? Number(limpio) : null;
}

/** "2026-12-08" -> "08 dic" */
function fechaCorta(iso) {
  if (!iso) return "";
  const [, m, d] = iso.split("-");
  return `${d} ${MESES_CORTOS[Number(m) - 1]}`;
}

/** "2026-12" -> "Diciembre 2026" */
function nombreMes(idMes) {
  const [a, m] = idMes.split("-");
  return `${MESES_LARGOS[Number(m) - 1]} ${a}`;
}

/** Días enteros entre dos fechas ISO. */
function diasEntre(desde, hasta) {
  const ms = new Date(`${hasta}T00:00:00`) - new Date(`${desde}T00:00:00`);
  return Math.round(ms / 86400000);
}

function iniciales(nombre = "") {
  const partes = nombre.trim().split(/\s+/).filter(Boolean);
  if (!partes.length) return "?";
  return (partes[0][0] + (partes[1]?.[0] ?? partes[0][1] ?? "")).toUpperCase();
}

function plural(n, uno, varios) {
  return `${n} ${n === 1 ? uno : varios}`;
}

/* --- RUT chileno -------------------------------------------------------- */

/** Solo dígitos y K, en mayúscula: "76.123.456-k" → "76123456K". */
function limpiarRut(texto = "") {
  return texto.replace(/[^0-9kK]/g, "").toUpperCase();
}

/** Valida el dígito verificador (módulo 11). */
function validarRut(texto) {
  const r = limpiarRut(texto);
  if (r.length < 8 || r.length > 9) return false;
  const cuerpo = r.slice(0, -1);
  const dv = r.slice(-1);
  if (!/^\d+$/.test(cuerpo)) return false;
  let suma = 0;
  let factor = 2;
  for (let i = cuerpo.length - 1; i >= 0; i--) {
    suma += Number(cuerpo[i]) * factor;
    factor = factor === 7 ? 2 : factor + 1;
  }
  const resto = 11 - (suma % 11);
  const esperado = resto === 11 ? "0" : resto === 10 ? "K" : String(resto);
  return dv === esperado;
}

/** "761234561" → "76.123.456-1". */
function formatearRut(texto) {
  const r = limpiarRut(texto);
  if (r.length < 2) return r;
  const cuerpo = r.slice(0, -1).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return `${cuerpo}-${r.slice(-1)}`;
}
