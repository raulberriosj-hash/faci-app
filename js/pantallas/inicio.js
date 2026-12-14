/* Inicio: la carpeta de la rendición en curso y los gastos registrados en ella.
   No hay paso de envío: todo lo que se guarda ya está en la rendición.
   Tesorería cierra el mes en cualquier fecha, así que no se muestra un plazo. */


function inicio() {
  const mes = mesActual();
  const lista = gastosDe(mes.id);
  const nombre = estado.usuario.nombre.split(" ")[0];
  const [mesNombre] = nombreMes(mes.id).split(" ");

  const frente = `
    <span class="carpeta__titulo">${nombreMes(mes.id)}</span>
    <span class="carpeta__pie">
      <span class="carpeta__dato">${icono("documento", "icono--xs")}${plural(lista.length, "gasto", "gastos")}</span>
      <span class="carpeta__total"><small>Total rendido</small><strong class="num">${monto(suma(lista))}</strong></span>
    </span>`;

  return `<section class="pantalla">
    <header class="barra-superior" style="padding-inline:16px 12px">
      <div class="barra-superior__titulo"><span>Hola, ${escapar(nombre)}</span><h1>Mis rendiciones</h1></div>
      <a class="avatar" href="#/perfil" aria-label="Perfil">${escapar(iniciales(estado.usuario.nombre))}</a>
    </header>

    <div class="contenido contenido--con-nav escalonado">
      ${carpeta({ variante: "grande", lengueta: "En curso", contenido: frente, etiqueta: "article", atributos: `aria-label="Rendición de ${nombreMes(mes.id)}, en curso"` })}

      <section class="seccion">
        <div class="seccion__cabecera">
          <h2 class="seccion__titulo">Gastos de ${mesNombre.toLowerCase()}</h2>
          <span class="seccion__meta">${plural(lista.length, "registrado", "registrados")}</span>
        </div>
        ${lista.length
          ? `<div class="tarjeta">${lista.map((g) => filaGasto(g)).join("")}</div>`
          : `<div class="tarjeta"><div class="vacio">${icono("carpeta")}<strong>La carpeta está vacía</strong>Toca + para registrar tu primer gasto del mes.</div></div>`}
      </section>
    </div>

    ${navegacion("inicio")}
  </section>`;
}
