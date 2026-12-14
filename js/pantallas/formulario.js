/* Formulario de gasto, con los mismos datos que pide la web de FACi.
     nuevo   — se guarda solo si está completo y queda de inmediato en la
               rendición del mes elegido. No hay borradores: si el usuario
               sale sin guardar, el gasto se descarta.
     editar  — corregir un gasto registrado: se marca qué cambió y la
               jefatura lo ve como «Corregido» y lo vuelve a revisar.

   También vive aquí el buscador de proveedores (pantalla propia). */


function formulario() {
  const b = estado.borrador;
  const nuevo = estado.modo === "nuevo";

  const marca = (campo) => `<span data-marca="${campo}">${marcaHTML(campo)}</span>`;
  const falta = (campo) => (claseFaltaDe(campo) ? "campo--falta" : "");
  const etiqueta = (campo, texto, para, extra = "") =>
    `<span class="control-etiqueta"><label ${para ? `for="${para}"` : ""}>${texto}</label>${extra}${marca(campo)}</span>`;

  const acciones = nuevo
    ? ""
    : `<button class="boton-icono" data-accion="hoja-eliminar" aria-label="Eliminar gasto">${icono("papelera")}</button>`;

  const comentario = !nuevo && estado.original.comentario
    ? `<div class="aviso aviso--alerta">${icono("comentario", "icono--sm")}
        <span><span class="aviso__titulo">${escapar(estado.original.comentario.autor)}</span>${escapar(estado.original.comentario.texto)}</span></div>`
    : "";

  const mes = nuevo
    ? `<button class="selector-mes" data-accion="hoja-mes">${icono("calendario", "icono--xs")}Rendir en ${nombreMes(b.mes)}${icono("abajo", "icono--xs")}</button>`
    : `<span class="selector-mes selector-mes--fijo">${icono("carpeta", "icono--xs")}Rendición de ${nombreMes(b.mes)}</span>`;

  const seleccion = (campo, opciones, valor, vacio = "") => `<span class="control-select">
      <select id="campo-${campo}" class="control" data-campo="${campo}">
        ${vacio ? `<option value="" ${valor ? "" : "selected"} disabled>${vacio}</option>` : ""}
        ${opciones.map((o) => `<option ${o === valor ? "selected" : ""}>${o}</option>`).join("")}
      </select>${icono("abajo", "icono--sm")}</span>`;

  const centros = b.centrosCosto.length;

  return `<section class="pantalla pantalla--clara">
    ${barraSuperior({ titulo: nuevo ? "Nuevo gasto" : "Corregir gasto", atras: nuevo ? "inicio" : `detalle/${b.id}`, acciones })}

    <div class="contenido formulario">
      ${comentario}
      ${mes}

      <div class="control-grupo ${falta("proveedor")}" data-contenedor="proveedor">
        ${etiqueta("proveedor", "Proveedor", null)}
        <button class="control control--boton" data-accion="ir-proveedor">
          <span class="${b.proveedor ? "" : "control__vacio"}">${b.proveedor ? escapar(b.proveedor.nombre) : "Busca un proveedor"}</span>${icono("buscar", "icono--sm")}
        </button>
      </div>

      <div class="control-grupo">
        <span class="control-etiqueta"><label for="campo-rut">RUT proveedor</label><span class="control-etiqueta__ayuda">Automático</span></span>
        <input id="campo-rut" class="control num" disabled value="${escapar(b.proveedor?.rut ?? "")}" placeholder="Se completa al elegir el proveedor">
      </div>

      <div class="controles-dobles">
        <div class="control-grupo">
          ${etiqueta("tipo", "Tipo documento", "campo-tipo")}
          ${seleccion("tipo", TIPOS_DOCUMENTO, b.documento.tipo)}
        </div>
        <div class="control-grupo ${falta("documento")}" data-contenedor="documento">
          ${etiqueta("documento", "N° documento", "campo-numero")}
          <input id="campo-numero" class="control num" data-campo="numero" inputmode="numeric" placeholder="Ej. 104552" value="${escapar(b.documento.numero)}">
        </div>
      </div>

      <div class="control-grupo ${falta("categoria")}" data-contenedor="categoria">
        ${etiqueta("categoria", "Categoría", "campo-categoria")}
        ${seleccion("categoria", CATEGORIAS, b.categoria, "Selecciona una categoría")}
      </div>

      <div class="control-grupo ${falta("centrosCosto")}" data-contenedor="centrosCosto">
        ${etiqueta("centrosCosto", "Centros de costo", "campo-centro",
          `<span class="contador" data-contador-centros>${plural(centros, "seleccionado", "seleccionados")}</span>`)}
        <div class="buscador">
          ${icono("buscar", "icono--sm")}
          <input id="campo-centro" class="control" data-campo="centro" autocomplete="off" placeholder="Buscar y agregar centros de costo" value="${escapar(estado.busquedaCentro)}">
          <div class="lista-sugerida" id="sugerencias-centro">${sugerenciasCentro()}</div>
        </div>
        ${centros ? `<div class="fichas">${b.centrosCosto.map((c) => `<span class="ficha">${escapar(c)}
          <button data-accion="quitar-centro" data-valor="${escapar(c)}" aria-label="Quitar ${escapar(c)}">${icono("cerrar", "icono--xs")}</button></span>`).join("")}</div>` : ""}
      </div>

      <div class="controles-dobles">
        <div class="control-grupo">
          ${etiqueta("fecha", "Fecha de compra", "campo-fecha")}
          <input id="campo-fecha" type="date" class="control num" data-campo="fecha" max="${estado.hoy}" value="${b.fecha ?? ""}">
        </div>
        <div class="control-grupo">
          ${etiqueta("moneda", "Moneda", "campo-moneda")}
          ${seleccion("moneda", MONEDAS, b.moneda)}
        </div>
      </div>

      <div class="control-grupo ${falta("monto")}" data-contenedor="monto">
        ${etiqueta("monto", "Monto", "campo-monto")}
        <span class="control-prefijo">
          <span data-simbolo>${simbolo(b.moneda)}</span>
          <input id="campo-monto" class="control num control--monto" data-campo="monto" inputmode="decimal" autocomplete="off"
            placeholder="0" value="${b.monto !== null ? numero(b.monto, b.moneda) : ""}">
        </span>
      </div>

      <div class="control-grupo">
        ${etiqueta("producto", "Producto", "campo-producto")}
        <input id="campo-producto" class="control" data-campo="producto" placeholder="Qué compraste, en pocas palabras" value="${escapar(b.producto)}">
      </div>

      <div class="control-grupo ${falta("comprobante")}" data-contenedor="comprobante">
        ${etiqueta("comprobante", "Documento de gasto", null)}
        ${b.comprobante
          ? comprobante(b.comprobante)
          : `<button class="adjuntar" data-accion="hoja-comprobante">${icono("subir", "icono--sm")}Adjuntar comprobante</button>`}
        <span class="control-ayuda">Foto, PDF, JPG o PNG. Máximo 10 MB.</span>
      </div>

      <div class="control-grupo">
        ${etiqueta("observaciones", `Observaciones <span class="control-etiqueta__ayuda">(opcional)</span>`, "campo-observaciones")}
        <textarea id="campo-observaciones" class="control control--area" data-campo="observaciones" rows="2" placeholder="Escribe aquí">${escapar(b.observaciones ?? "")}</textarea>
      </div>
    </div>

    ${pie()}
  </section>`;
}

/** Marca a la derecha de una etiqueta: «Falta» (tras intentar guardar) o,
    al corregir, «Antes: …». */
function marcaHTML(campo) {
  if (claseFaltaDe(campo)) return `<span class="campo__falta"><span class="punto"></span>Falta</span>`;
  if (!esCorreccion() || campo === "documento") return "";
  const clave = campo === "tipo" ? "documento" : campo;
  const cambiado = cambiosEdicion().some((c) => c.campo === clave);
  return cambiado ? `<span class="campo__cambio">Antes: ${escapar(antesDe(clave, estado.original) || "vacío")}</span>` : "";
}

function claseFaltaDe(campo) {
  return estado.mostrarFaltas && faltantes(estado.borrador).includes(campo);
}

/** Centros de costo que coinciden con lo escrito y aún no están elegidos. */
function sugerenciasCentro() {
  const q = estado.busquedaCentro.trim().toLowerCase();
  const elegidos = estado.borrador.centrosCosto;
  const lista = CENTROS_COSTO.filter((c) => !elegidos.includes(c) && (!q || c.toLowerCase().includes(q)));
  if (!lista.length) return `<span class="lista-sugerida__vacio">${q ? "Sin coincidencias" : "Ya elegiste todos"}</span>`;
  return lista.map((c) => `<button class="sugerencia" data-accion="agregar-centro" data-valor="${escapar(c)}">${icono("mas", "icono--sm")}<span><strong>${escapar(c)}</strong></span></button>`).join("");
}

/** Pie con los botones. Al corregir, resume cuántos cambios hay. */
function pie() {
  const b = estado.borrador;

  if (estado.modo === "editar") {
    const cambios = cambiosEdicion();
    return `<footer class="pie" id="pie-formulario">
      ${cambios.length ? `<p class="pie__nota">${plural(cambios.length, "cambio", "cambios")}. Tu jefatura lo verá como «Corregido» y lo volverá a revisar.</p>` : ""}
      <div class="pie__fila">
        <button class="boton boton--secundario" data-accion="atras" data-destino="detalle/${b.id}">Cancelar</button>
        <button class="boton boton--primario" data-accion="guardar" ${cambios.length ? "" : "disabled"}>Guardar cambios</button>
      </div>
    </footer>`;
  }

  return `<footer class="pie" id="pie-formulario">
    <div class="pie__fila">
      <button class="boton boton--secundario" data-accion="atras" data-destino="inicio">Cancelar</button>
      <button class="boton boton--primario" data-accion="guardar">Guardar gasto</button>
    </div>
  </footer>`;
}

/* --- Buscador de proveedores ------------------------------------------- */

function buscadorProveedor() {
  return `<section class="pantalla pantalla--clara">
    ${barraSuperior({ titulo: "Proveedor", subtitulo: "Proveedores registrados en FACi", atras: "gasto" })}
    <div class="buscador buscador--pantalla">
      ${icono("buscar", "icono--sm")}
      <input class="control" data-campo="proveedor" autocomplete="off" placeholder="Busca por nombre o RUT" value="${escapar(estado.busquedaProveedor)}" aria-label="Buscar proveedor">
    </div>
    <div class="contenido" style="padding-top:0;gap:0">
      <div id="sugerencias-proveedor" class="lista-proveedores">${sugerenciasProveedor()}</div>
    </div>
    <footer class="pie">
      <button class="boton boton--secundario boton--ancho" data-accion="hoja-crear-proveedor">${icono("mas", "icono--sm")}Crear proveedor</button>
    </footer>
  </section>`;
}

/** Proveedores que coinciden con lo escrito, más la opción de crearlo. */
function sugerenciasProveedor() {
  const q = estado.busquedaProveedor.trim();
  const qMin = q.toLowerCase();
  const qRut = limpiarRut(q);
  const elegido = estado.borrador?.proveedor?.nombre;
  const lista = estado.proveedores.filter((x) => !q || x.nombre.toLowerCase().includes(qMin) || (qRut && limpiarRut(x.rut).includes(qRut)));
  const filas = lista.map((x) => `<button class="sugerencia sugerencia--proveedor" data-accion="elegir-proveedor" data-valor="${escapar(x.nombre)}">
      <span class="insignia insignia--suave">${escapar(iniciales(x.nombre))}</span>
      <span><strong>${escapar(x.nombre)}</strong><small class="num">RUT ${escapar(x.rut)}</small></span>
      ${x.nombre === elegido ? icono("check", "icono--sm") : ""}</button>`);
  if (q && !lista.some((x) => x.nombre.toLowerCase() === qMin)) {
    filas.push(`<button class="sugerencia sugerencia--crear" data-accion="hoja-crear-proveedor">
      <span class="insignia insignia--marca">${icono("mas", "icono--sm")}</span>
      <span><strong>Crear «${escapar(q)}»</strong><small>No está en la lista: agrégalo con su RUT</small></span></button>`);
  }
  if (!lista.length && !q) filas.push(`<div class="vacio">Aún no hay proveedores.</div>`);
  return filas.join("");
}
