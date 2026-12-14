# FACi · App del rendidor (prototipo Android)

**Ver en línea:** https://raulberriosj-hash.github.io/faci-app/ — en escritorio se muestra dentro de un marco de teléfono; en el celular ocupa toda la pantalla. En Android, menú de Chrome → «Agregar a la pantalla principal» la instala como app.

Prototipo navegable de la app móvil para rendidores. Es HTML/CSS/JS sin build,
con el Design System de Inelcom (`css/tokens.css`) y patrones de Material 3.

## Cómo abrirlo

Doble clic en `index.html`. No necesita servidor ni instalación.

Para verlo con tamaño de teléfono, en Chrome abre DevTools → modo dispositivo
(412×915). En pantallas de menos de 520 px se ve a pantalla completa.

Opcional: `python3 servidor.py` lo sirve en http://localhost:5178 (útil para
abrirlo desde un Android en la misma red).

## Cómo está armado el JavaScript

Son scripts clásicos, no módulos (los módulos no cargan desde `file://`).
Todos comparten el ámbito global y `index.html` los carga en orden de
dependencias. Al agregar un archivo, súmalo ahí en el lugar que corresponda,
y no repitas nombres de funciones o constantes de primer nivel entre archivos.

## Estructura

- `css/tokens.css`: tokens del DS (generados, no editar a mano)
- `css/app.css`: estilos de la app; solo usa tokens y variables `--app-*`.
  La pieza visual propia es `.carpeta` (variantes grande, media y cerrada).
- `js/main.js`: rutas, historial de Android (botón atrás) y acciones
- `js/estado.js`: estado en memoria, consultas y mutaciones
- `js/pantallas/`: inicio, formulario (+ buscador de proveedores), otras
  (cámara, historial, mes cerrado, detalle, perfil) y hojas inferiores
- `js/core/`: formato (montos, fechas, RUT) y reglas del gasto
- `js/data/mock.js`: datos de ejemplo (hoy = 10 dic 2026)

## Reglas del negocio

- Cada rendición mensual es una carpeta. Tesorería la cierra en cualquier
  fecha, así que la app no muestra un plazo.
- El + abre «Agregar gasto»: sacar foto (la forma principal), adjuntar foto o
  PDF, o ingreso manual. La foto no autocompleta datos.
- No hay borradores ni paso de envío: el gasto se guarda solo si está
  completo y queda de inmediato en la carpeta del mes. Si el usuario sale sin
  guardar, se descarta.
- Los datos son los mismos de la web: proveedor (de la lista de FACi; el RUT
  se completa solo y, si no existe, se crea con su RUT validado), tipo y N° de
  documento, categoría, centros de costo, fecha de compra, moneda, monto,
  producto, documento de gasto y observaciones (opcional).
- Cada gasto muestra su revisión: pendiente, aprobado o rechazado (la entrega
  la web). Corregir un gasto lo deja «Corregido» y vuelve a pendiente.
- Se puede corregir o eliminar mientras el mes esté abierto; los meses
  cerrados no tienen acciones.

## Para probar

En Perfil → Prototipo: «Restablecer datos de ejemplo».
Los datos viven en memoria: al recargar vuelven al estado inicial.
La cámara real solo se pide en pantallas táctiles; en escritorio el visor es simulado.
