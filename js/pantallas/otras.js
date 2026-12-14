/* Cámara, historial de carpetas, mes cerrado, detalle de un gasto y perfil. */


/* --- Cámara ------------------------------------------------------------
   Inicia un gasto nuevo (la forma principal de rendir) o adjunta la foto al
   gasto que se está llenando. La foto no autocompleta datos. */
function camara() {
  const nueva = estado.capturaNueva;
  return `<section class="pantalla pantalla--oscura">
    <header class="barra-superior" style="padding-inline:8px">
      <button class="boton-icono" data-accion="atras" data-destino="${nueva ? "inicio" : "gasto"}" aria-label="Cerrar cámara">${icono("cerrar")}</button>
      <div class="barra-superior__titulo" style="align-items:center"><span style="color:var(--neutral-300)">${nueva ? "Rendir en" : "Documento de gasto"}</span><strong style="font-size:15px">${nueva ? nombreMes(estado.borrador.mes) : "Foto de la boleta"}</strong></div>
      <span style="width:48px"></span>
    </header>
    <div class="visor" id="visor">
      <div class="visor__boleta" id="visor-simulado" aria-hidden="true"><i style="width:55%"></i><i style="width:80%"></i><i style="width:68%"></i><i style="width:40%;margin-left:auto"></i><b></b></div>
      <div class="visor__marco" aria-hidden="true"><span class="visor__esquina"></span><span class="visor__esquina"></span><span class="visor__esquina"></span><span class="visor__esquina"></span></div>
      <span class="visor__ayuda">Encuadra la boleta completa, con su timbre</span>
    </div>
    <div class="camara__controles">
      <button class="camara__galeria" data-accion="abrir-archivo" aria-label="Elegir de la galería">${icono("imagen")}</button>
      <button class="camara__obturador" data-accion="capturar" aria-label="Tomar foto"><span></span></button>
      ${nueva ? `<button class="camara__contador" data-accion="camara-manual" style="border:0;background:none">${icono("lapiz")}<span>Manual</span></button>` : "<span></span>"}
    </div>
  </section>`;
}

/* --- Historial: una carpeta por rendición mensual ---------------------- */
function historial() {
  const actual = mesActual();
  const listaActual = gastosDe(actual.id);
  const cerrados = estado.meses.filter((m) => !m.abierto);

  const enCurso = carpeta({
    variante: "media", etiqueta: "a",
    atributos: `href="#/inicio" aria-label="${nombreMes(actual.id)}, en curso: ${plural(listaActual.length, "gasto", "gastos")}, ${monto(suma(listaActual))}"`,
    lengueta: "En curso",
    contenido: `<span class="carpeta__pie">
        <span style="display:flex;flex-direction:column"><span class="carpeta__titulo carpeta__titulo--medio">${nombreMes(actual.id)}</span>
        <span class="carpeta__dato">${plural(listaActual.length, "gasto", "gastos")}</span></span>
        <strong class="carpeta__monto num">${monto(suma(listaActual))}</strong>
      </span>`,
  });

  const carpetasCerradas = cerrados.map((m) => {
    const lista = gastosDe(m.id);
    return carpeta({
      variante: "media", clase: "carpeta--gris", etiqueta: "a",
      atributos: `href="#/mes/${m.id}" aria-label="${nombreMes(m.id)}, cerrada: ${plural(lista.length, "gasto", "gastos")}, ${monto(suma(lista))}"`,
      lengueta: `${icono("candado")}Cerrada`,
      contenido: `<span class="carpeta__pie">
          <span style="display:flex;flex-direction:column"><span class="carpeta__titulo carpeta__titulo--medio">${nombreMes(m.id)}</span>
          <span class="carpeta__dato">${plural(lista.length, "gasto", "gastos")}</span></span>
          <strong class="carpeta__monto num">${monto(suma(lista))}</strong>
        </span>`,
    });
  }).join("");

  return `<section class="pantalla">
    <header class="barra-superior" style="padding-inline:16px 12px">
      <div class="barra-superior__titulo"><h1>Historial</h1></div>
    </header>
    <div class="contenido contenido--con-nav escalonado">
      ${enCurso}
      <div class="seccion__cabecera" style="margin-top:4px"><h2 class="seccion__titulo">Meses cerrados</h2></div>
      <div class="lista-carpetas">${carpetasCerradas}</div>
    </div>
    ${navegacion("historial")}
  </section>`;
}

/* --- Un mes cerrado ---------------------------------------------------- */
function mesCerrado(id) {
  const m = mesPorId(id);
  if (!m || m.abierto) return historial();
  const lista = gastosDe(id);
  const frente = `
    <span class="carpeta__titulo">${nombreMes(id)}</span>
    <span class="carpeta__pie">
      <span class="carpeta__dato">${icono("documento", "icono--xs")}${plural(lista.length, "gasto", "gastos")}</span>
      <span class="carpeta__total"><small>Total rendido</small><strong class="num">${monto(suma(lista))}</strong></span>
    </span>`;
  return `<section class="pantalla">
    ${barraSuperior({ titulo: nombreMes(id), subtitulo: "Rendición cerrada", atras: "historial" })}
    <div class="contenido escalonado">
      ${carpeta({ variante: "grande", clase: "carpeta--gris", lengueta: `${icono("candado", "icono--xs")}Cerrada el ${fechaCorta(m.cerradoEl)}`, contenido: frente })}
      <section class="seccion">
        <div class="seccion__cabecera"><h2 class="seccion__titulo">Gastos rendidos</h2></div>
        <div class="tarjeta">${lista.map((g) => filaGasto(g)).join("")}</div>
      </section>
    </div>
  </section>`;
}

/* --- Detalle de un gasto ----------------------------------------------- */
function detalle(id) {
  const g = porId(id);
  if (!g) return inicio();
  const editable = esMesAbierto(g.mes);
  const datos = [
    ["Fecha de compra", g.fecha ? fechaCorta(g.fecha) : "—"],
    ["Documento", `${g.documento.tipo} ${g.documento.numero || "—"}`],
    ["RUT proveedor", g.proveedor?.rut ?? "—"],
    ["Categoría", g.categoria ?? "—"],
    ["Centros de costo", g.centrosCosto.join(", ") || "—"],
    ["Producto", g.producto || "—"],
    ["Moneda", g.moneda],
    ["Rendición", nombreMes(g.mes)],
  ];

  return `<section class="pantalla">
    ${barraSuperior({ titulo: "", atras: editable ? "inicio" : `mes/${g.mes}` })}
    <div class="contenido escalonado">
      <div class="detalle-cabeza">
        ${insignia(g, { grande: true })}
        <span class="detalle-cabeza__proveedor">${escapar(g.proveedor.nombre)}</span>
        <span class="detalle-cabeza__monto num">${monto(g.monto, g.moneda)}</span>
        <div class="detalle-cabeza__pildoras">
          ${pildoraRevision(g)}
          <span class="pildora">Registrado ${fechaCorta(g.registradoEl)}</span>
          ${g.corregido ? `<span class="pildora pildora--marca">${icono("lapiz", "icono--xs")}Corregido</span>` : ""}
        </div>
      </div>

      ${g.comentario ? `<div class="aviso aviso--alerta">${icono("comentario", "icono--sm")}
        <span><span class="aviso__titulo">${escapar(g.comentario.autor)} · ${fechaCorta(g.comentario.fecha)}</span>${escapar(g.comentario.texto)}</span></div>` : ""}

      ${g.corregido && g.cambios.length ? `<div class="aviso aviso--info">${icono("info", "icono--sm")}<span>
        <span class="aviso__titulo" style="color:var(--text-info)">Lo que corregiste</span>
        ${g.cambios.map((c) => `${escapar(NOMBRES_CAMPO[c.campo])}: ${escapar(c.antes || "vacío")} → <strong>${escapar(c.despues)}</strong>`).join("<br>")}</span></div>` : ""}

      ${g.comprobante ? comprobante(g.comprobante, { accion: null }) : ""}

      <dl class="tarjeta datos">${datos.map(([k, v]) => `<div><dt>${k}</dt><dd>${escapar(v)}</dd></div>`).join("")}</dl>

      ${g.observaciones ? `<div class="tarjeta tarjeta--relleno nota-observaciones"><span>Observaciones</span><p>${escapar(g.observaciones)}</p></div>` : ""}
    </div>
    ${editable ? `<footer class="pie">
      <div class="pie__fila">
        <button class="boton boton--secundario" data-accion="hoja-eliminar" data-id="${g.id}" style="flex:0 0 52px;padding:0;color:var(--text-error)" aria-label="Eliminar gasto">${icono("papelera", "icono--sm")}</button>
        <button class="boton boton--primario" data-accion="editar-gasto" data-id="${g.id}">${icono("lapiz", "icono--sm")}Corregir</button>
      </div>
    </footer>` : ""}
  </section>`;
}

/* --- Perfil ------------------------------------------------------------ */
function perfil() {
  const u = estado.usuario;
  const fila = (ic, etiqueta, valor, ayuda = "") => `<div class="perfil-dato">
      <span class="perfil-dato__icono">${icono(ic)}</span>
      <span class="perfil-dato__texto"><small>${etiqueta}</small><strong>${escapar(valor)}</strong>${ayuda ? `<span>${ayuda}</span>` : ""}</span>
    </div>`;

  return `<section class="pantalla">
    ${barraSuperior({ titulo: "Perfil", atras: "inicio" })}
    <div class="contenido escalonado">
      <div class="perfil-cabeza">
        <span class="avatar avatar--grande">${escapar(iniciales(u.nombre))}</span>
        <strong>${escapar(u.nombre)}</strong>
        <span class="num">${escapar(u.rut)}</span>
      </div>
      <div class="tarjeta">
        ${fila("correo", "Correo", u.correo)}
        ${fila("equipo", "Jefatura", u.jefatura)}
        ${fila("banco", "Cuenta de reembolso", u.cuenta, "Para cambiarla, contacta a tesorería.")}
      </div>
      <button class="boton boton--secundario boton--ancho" style="color:var(--text-error)">${icono("salir", "icono--sm")}Cerrar sesión</button>
    </div>
  </section>`;
}
