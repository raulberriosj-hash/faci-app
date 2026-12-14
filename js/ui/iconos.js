/* Íconos de trazo, 24×24, en currentColor. Mientras el design system no
   tenga su set de íconos, se usan estos (estilo Material Symbols Rounded). */

const P = {
  mas: '<path d="M12 5v14M5 12h14"/>',
  volver: '<path d="M19 12H5M11 18l-6-6 6-6"/>',
  cerrar: '<path d="M6 6l12 12M18 6 6 18"/>',
  camara: '<path d="M4 8.5A1.5 1.5 0 0 1 5.5 7h2l1.6-2.2A1.5 1.5 0 0 1 10.3 4h3.4a1.5 1.5 0 0 1 1.2.8L16.5 7h2A1.5 1.5 0 0 1 20 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5z"/><circle cx="12" cy="13" r="3.5"/>',
  imagen: '<rect x="3.5" y="4.5" width="17" height="15" rx="3"/><circle cx="9" cy="10" r="1.8"/><path d="m20.5 15.5-4.6-4.6a1 1 0 0 0-1.4 0L6 19.5"/>',
  lapiz: '<path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>',
  abajo: '<path d="m6 9 6 6 6-6"/>',
  derecha: '<path d="m9 6 6 6-6 6"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  calendario: '<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  reloj: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  alerta: '<path d="M12 9.5v4M12 17h.01"/><path d="M10.3 4.2 2.9 17a2 2 0 0 0 1.7 3h14.8a2 2 0 0 0 1.7-3L13.7 4.2a2 2 0 0 0-3.4 0z"/>',
  comentario: '<path d="M20 12a8 8 0 0 1-11.7 7.1L4 20l1-4.1A8 8 0 1 1 20 12z"/>',
  documento: '<path d="M14 3.5H7.5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2V8z"/><path d="M14 3.5V8h4.5M9 13h6M9 16.5h4"/>',
  papelera: '<path d="M4.5 7h15M9.5 7V5a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v2M6.5 7l.8 11.2a2 2 0 0 0 2 1.8h5.4a2 2 0 0 0 2-1.8L17.5 7"/>',
  enviar: '<path d="M20.5 3.5 10 14M20.5 3.5 14 20.5l-4-6.5-6.5-4z"/>',
  inicio: '<path d="M4 10.5 12 4l8 6.5V19a1.5 1.5 0 0 1-1.5 1.5H15V15h-6v5.5H5.5A1.5 1.5 0 0 1 4 19z"/>',
  historial: '<path d="M6 3.5h12a1 1 0 0 1 1 1v16l-3-2-2 2-2-2-2 2-2-2-3 2v-16a1 1 0 0 1 1-1z"/><path d="M9 8.5h6M9 12h6"/>',
  info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5M12 8h.01"/>',
  candado: '<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>',
  huella: '<path d="M7 18.5c1.2-2 1.8-4.2 1.8-6.5a3.2 3.2 0 0 1 6.4 0c0 3-.6 5.6-1.8 8"/><path d="M4.5 15.5c.6-1.2 1-2.3 1-3.5a6.5 6.5 0 0 1 13 0c0 1.5-.1 2.9-.4 4.2"/><path d="M12 12c0 3.3-1 6.2-2.8 8.5"/>',
  campana: '<path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
  salir: '<path d="M14 4.5h4a1.5 1.5 0 0 1 1.5 1.5v12a1.5 1.5 0 0 1-1.5 1.5h-4M10 16l4-4-4-4M14 12H4"/>',
  rayo: '<path d="M13 3 5 13.5h6L10 21l8-10.5h-6z"/>',
  buscar: '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>',
  subir: '<path d="M12 15.5V4M7 8.5l5-4.5 5 4.5"/><path d="M4.5 15v3.5a1.5 1.5 0 0 0 1.5 1.5h12a1.5 1.5 0 0 0 1.5-1.5V15"/>',
  carpeta: '<path d="M3.5 7.5A2 2 0 0 1 5.5 5.5h3.6l2 2.2h7.4a2 2 0 0 1 2 2v7.8a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z"/>',
  carpetas: '<path d="M6 8V6.8a1.8 1.8 0 0 1 1.8-1.8h2.8l1.8 1.8h4.8A1.8 1.8 0 0 1 19 8.6"/><path d="M3.5 11.3a1.8 1.8 0 0 1 1.8-1.8h3.4l1.8 1.8h8.2a1.8 1.8 0 0 1 1.8 1.8v5.1a1.8 1.8 0 0 1-1.8 1.8H5.3a1.8 1.8 0 0 1-1.8-1.8z"/>',
  correo: '<rect x="3.5" y="5.5" width="17" height="13" rx="2.5"/><path d="m4.5 7.5 7.5 5.5 7.5-5.5"/>',
  equipo: '<circle cx="9" cy="8.5" r="3"/><path d="M3.5 19c.6-3 2.8-4.8 5.5-4.8s4.9 1.8 5.5 4.8"/><path d="M15.5 5.8a3 3 0 0 1 0 5.4M17.5 14.6c1.6.6 2.7 2.2 3 4.4"/>',
  banco: '<path d="M3.5 9.5 12 4.5l8.5 5M5.5 10v7M10 10v7M14 10v7M18.5 10v7M3.5 19.5h17"/>',
  persona: '<circle cx="12" cy="8.5" r="3.5"/><path d="M5 20c.8-3.4 3.6-5.5 7-5.5s6.2 2.1 7 5.5"/>',

  /* Categorías */
  combustible: '<path d="M5 20V5.5A1.5 1.5 0 0 1 6.5 4h6A1.5 1.5 0 0 1 14 5.5V20M3.5 20h12M5 10h9"/><path d="M14 9.5h1.5a1.5 1.5 0 0 1 1.5 1.5v5a1.5 1.5 0 0 0 3 0V8.5L17.5 6"/>',
  peaje: '<path d="M4 20V8M4 8h16v4H4M8 8V4.5M20 12v8"/><path d="M9 16h7"/>',
  estacionamiento: '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M10 16.5V8h3a2.5 2.5 0 0 1 0 5h-3"/>',
  alimentacion: '<path d="M7 3.5v7a2 2 0 0 0 2 2v8M11 3.5v7a2 2 0 0 1-2 2M9 3.5v5M17 20.5V3.5c-1.8.8-3 2.8-3 5.5v4h3"/>',
  alojamiento: '<path d="M3.5 19V6M3.5 15h17v4M20.5 15v-3a3 3 0 0 0-3-3H11v6"/><circle cx="7.3" cy="11.2" r="1.8"/>',
  transporte: '<path d="M5 16.5V12l1.8-4.6A2 2 0 0 1 8.7 6h6.6a2 2 0 0 1 1.9 1.4L19 12v4.5"/><path d="M4 16.5h16v1.5a1 1 0 0 1-1 1h-1.5a1 1 0 0 1-1-1v-1.5M7.5 16.5V18a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1M5 12h14"/><path d="M7.5 14h.01M16.5 14h.01"/>',
  materiales: '<path d="m12 3.5 8 4.2v8.6l-8 4.2-8-4.2V7.7z"/><path d="m4 7.7 8 4.3 8-4.3M12 12v8.5"/>',
  herramientas: '<path d="M14.5 6.5a4 4 0 0 0 5 5l-9 9a2.1 2.1 0 0 1-3-3l9-9a4 4 0 0 0-2-2z"/>',
  otros: '<path d="M4 12.6V5.5A1.5 1.5 0 0 1 5.5 4h7.1a1.5 1.5 0 0 1 1 .4l6 6a1.5 1.5 0 0 1 0 2.2l-7.1 7.1a1.5 1.5 0 0 1-2.2 0l-6-6a1.5 1.5 0 0 1-.3-.6z"/><circle cx="8.5" cy="8.5" r="1.3"/>',
};

const ICONO_CATEGORIA = {
  Combustible: "combustible", Peajes: "peaje", Estacionamiento: "estacionamiento", "Alimentación": "alimentacion",
  Alojamiento: "alojamiento", Transporte: "transporte", Materiales: "materiales", Herramientas: "herramientas", Otros: "otros",
};

function icono(nombre, clase = "") {
  return `<svg class="icono ${clase}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[nombre] ?? ""}</svg>`;
}
