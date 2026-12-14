/* Hojas inferiores (Material modal bottom sheet). */


function hoja(id, contenido) {
  return `<div class="velo" data-accion="cerrar-hoja"></div>
  <div class="hoja" role="dialog" aria-modal="true" aria-labelledby="${id}">
    <span class="hoja__asa" aria-hidden="true"></span>${contenido}</div>`;
}

const opcion = (accion, ic, titulo, texto, destacada = false) => `<button class="opcion ${destacada ? "opcion--destacada" : ""}" data-accion="${accion}">
  <span class="opcion__icono">${icono(ic)}</span><span class="opcion__texto"><strong>${titulo}</strong><small>${texto}</small></span>${icono("derecha", "icono--sm")}</button>`;

/** Agregar gasto: la foto con el celular es la forma principal. */
function hojaAgregar() {
  return hoja("t-agregar", `
    <h2 class="hoja__titulo" id="t-agregar">Agregar gasto</h2>
    <p class="hoja__texto">Se registra en la rendición de ${nombreMes(mesActual().id)}.</p>
    <div style="display:flex;flex-direction:column;gap:10px">
      ${opcion("nuevo-camara", "camara", "Sacar foto", "De la boleta o factura en papel", true)}
      ${opcion("nuevo-archivo", "subir", "Adjuntar foto o PDF", "Desde la galería o tus archivos")}
      ${opcion("nuevo-manual", "lapiz", "Ingreso manual", "Adjuntas el comprobante después")}
    </div>`);
}

function hojaMes() {
  const actual = estado.borrador.mes;
  const opciones = estado.meses.slice(0, 3).map((m) => `<label class="mes-opcion">
      <input type="radio" name="mes" data-accion="elegir-mes" data-valor="${m.id}" ${m.id === actual ? "checked" : ""} ${m.abierto ? "" : "disabled"}>
      <span><strong>${nombreMes(m.id)}</strong><small>${m.abierto ? "En curso" : `Cerrado el ${fechaCorta(m.cerradoEl)}`}</small></span>
      ${m.abierto ? "" : icono("candado", "icono--sm")}
    </label>`).join("");
  return hoja("t-mes", `
    <h2 class="hoja__titulo" id="t-mes">Mes de rendición</h2>
    <div style="display:flex;flex-direction:column;gap:10px">${opciones}</div>
    <button class="boton boton--primario boton--ancho" data-accion="cerrar-hoja">Listo</button>`);
}

function hojaComprobante() {
  return hoja("t-comp", `
    <h2 class="hoja__titulo" id="t-comp">Documento de gasto</h2>
    <div style="display:flex;flex-direction:column;gap:10px">
      ${opcion("ir-camara", "camara", "Sacar foto", "De la boleta o factura en papel", true)}
      ${opcion("abrir-archivo", "subir", "Subir foto o PDF", "Desde la galería o tus archivos")}
    </div>`);
}

function hojaEliminar() {
  return hoja("t-elim", `
    <h2 class="hoja__titulo" id="t-elim">¿Eliminar este gasto?</h2>
    <p class="hoja__texto">Sale de la rendición y tu jefatura deja de verlo. Podrás deshacerlo durante unos segundos.</p>
    <div style="display:flex;gap:8px">
      <button class="boton boton--secundario" style="flex:1" data-accion="cerrar-hoja">Cancelar</button>
      <button class="boton boton--oscuro" style="flex:1;background:var(--error-700)" data-accion="eliminar">Eliminar</button>
    </div>`);
}

/** Crear proveedor: nombre y RUT. El RUT se valida con su dígito verificador. */
function hojaCrearProveedor() {
  const n = estado.nuevoProveedor;
  return hoja("t-prov", `
    <h2 class="hoja__titulo" id="t-prov">Crear proveedor</h2>
    <p class="hoja__texto">Queda disponible para tus próximos gastos y para el resto de FACi.</p>
    <div class="control-grupo">
      <span class="control-etiqueta"><label for="nuevo-nombre">Nombre o razón social</label></span>
      <input id="nuevo-nombre" class="control" data-campo="nuevo-nombre" autocomplete="off" placeholder="Ej. 3D Networks SpA" value="${escapar(n.nombre)}">
    </div>
    <div class="control-grupo" data-rut>
      <span class="control-etiqueta"><label for="nuevo-rut">RUT</label><span data-error-rut>${errorRut()}</span></span>
      <input id="nuevo-rut" class="control num" data-campo="nuevo-rut" autocomplete="off" inputmode="text" placeholder="76.123.456-7" value="${escapar(n.rut)}">
    </div>
    <button class="boton boton--primario boton--ancho" data-accion="crear-proveedor" ${proveedorValido() ? "" : "disabled"}>Crear y usar</button>`);
}

function proveedorValido() {
  const n = estado.nuevoProveedor;
  return n.nombre.trim().length > 1 && validarRut(n.rut) && !rutRepetido();
}

const rutRepetido = () => estado.proveedores.some((x) => limpiarRut(x.rut) === limpiarRut(estado.nuevoProveedor.rut));

function errorRut() {
  const r = estado.nuevoProveedor.rut;
  if (limpiarRut(r).length < 8) return "";
  if (!validarRut(r)) return `<span class="campo__error">RUT no válido</span>`;
  if (rutRepetido()) return `<span class="campo__error">Ya existe</span>`;
  return `<span class="campo__ok">${icono("check", "icono--xs")}Válido</span>`;
}
