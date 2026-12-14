/* Piezas de interfaz compartidas entre pantallas. Devuelven HTML. */


/**
 * Carpeta: la pieza visual de la app. Una rendición mensual es una carpeta.
 *   variante  grande (inicio) | media (mes en curso del historial) | cerrada
 *   lengueta  texto opcional en la lengüeta derecha del frente
 *   contenido HTML del frente
 *   atributos atributos extra del elemento (href, data-accion, aria-label…)
 */
function carpeta({ variante = "grande", lengueta = "", contenido = "", etiqueta = "div", atributos = "", clase = "" }) {
  return `<${etiqueta} class="carpeta carpeta--${variante} ${clase}" ${atributos}>
    <span class="carpeta__pestana" aria-hidden="true"></span>
    <span class="carpeta__fondo" aria-hidden="true"></span>
    <span class="carpeta__hoja" aria-hidden="true"><i></i><i></i><i></i></span>
    ${lengueta !== null ? `<span class="carpeta__lengueta">${lengueta}</span>` : ""}
    <span class="carpeta__frente">${contenido}</span>
  </${etiqueta}>`;
}

/** Insignia con forma de pestaña: muestra la revisión del gasto. */
function insignia(g, { grande = false } = {}) {
  const r = REVISION[g.revision] ?? REVISION.pendiente;
  return `<span class="insignia insignia--${g.revision}${grande ? " insignia--grande" : ""}" title="${r.texto}">${icono(r.icono, grande ? "" : "icono--sm")}</span>`;
}

/** Píldora con el texto de la revisión. */
function pildoraRevision(g, { mini = false } = {}) {
  const r = REVISION[g.revision] ?? REVISION.pendiente;
  return `<span class="pildora pildora--${g.revision}${mini ? " pildora--mini" : ""}">${r.texto}</span>`;
}

/** Fila de gasto para listas. `accion` es lo que pasa al tocarla. */
function filaGasto(g, { accion = "ver-gasto" } = {}) {
  const nuevo = esNuevo(g) ? `<span class="etiqueta-nuevo">Nuevo</span>` : "";
  const linea = g.comentario
    ? `<span class="fila__meta fila__meta--comentario">${icono("comentario", "icono--xs")}Comentario de tu jefatura</span>`
    : `<span class="fila__meta">${escapar([g.categoria, fechaCorta(g.fecha)].filter(Boolean).join(" · "))}</span>`;

  return `<button class="fila" data-accion="${accion}" data-id="${g.id}">
    ${insignia(g)}
    <span class="fila__cuerpo"><span class="fila__titulo-linea"><span class="fila__titulo">${escapar(g.proveedor.nombre)}</span>${nuevo}</span>${linea}</span>
    <span class="fila__lado">
      <span class="fila__monto num">${monto(g.monto, g.moneda)}</span>
      ${pildoraRevision(g, { mini: true })}
    </span>
  </button>`;
}

function barraSuperior({ titulo, subtitulo = "", atras = null, acciones = "" }) {
  return `<header class="barra-superior">
    ${atras ? `<button class="boton-icono" data-accion="atras" data-destino="${atras}" aria-label="Volver">${icono("volver")}</button>` : `<span style="width:12px"></span>`}
    <div class="barra-superior__titulo"><h1>${escapar(titulo)}</h1>${subtitulo ? `<span>${escapar(subtitulo)}</span>` : ""}</div>
    ${acciones}
  </header>`;
}

/** Barra de navegación: Este mes · (+) · Historial. */
function navegacion(actual) {
  const item = (ruta, nombre, ic) => `<a class="nav__item" href="#/${ruta}" ${actual === ruta ? 'aria-current="page"' : ""}>
      <span class="nav__icono">${icono(ic)}</span>${nombre}</a>`;
  return `<nav class="nav" aria-label="Navegación principal">
    ${item("inicio", "Este mes", "carpeta")}
    <button class="nav__agregar" data-accion="nuevo-gasto" aria-label="Agregar gasto">${icono("mas")}</button>
    ${item("historial", "Historial", "carpetas")}
  </nav>`;
}

/** Comprobante adjunto, en el detalle o el formulario. */
function comprobante(c, { accion = "hoja-comprobante", etiqueta = "Cambiar" } = {}) {
  const fondo = c.url ? ` style="background-image:url('${c.url}')"` : "";
  return `<div class="comprobante">
    <span class="comprobante__miniatura"${fondo}>${c.url ? "" : icono(c.tipo === "pdf" ? "documento" : "imagen")}</span>
    <span class="comprobante__texto"><strong>Comprobante</strong><span>${escapar(c.nombre)}</span></span>
    ${accion ? `<button class="boton boton--texto" data-accion="${accion}">${etiqueta}</button>` : ""}
  </div>`;
}
