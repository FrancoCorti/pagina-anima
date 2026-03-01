# Verona - Catálogo con Google Sheets

Este sitio puede cargar el catálogo automáticamente desde una hoja de Google Sheets.

- Home con productos destacados: `index.html`
- Catálogo completo con filtros: `catalogo.html`

## 1) Crear la hoja

1. Crear un Google Sheet nuevo.
2. Renombrar la pestaña a: `Productos Somos Verona` (o cambiar el nombre en `js/catalog-service.js`).
3. En la primera fila, crear estas columnas (en minúsculas):

- `id`
- `nombre`
- `descripcion`
- `precio`
- `imagen`
- `categoria`
- `activo`

## 2) Cargar productos

Cada fila representa un producto.

Ejemplo:

- `id`: `p-1`
- `nombre`: `Verona City Mini`
- `descripcion`: `Eco cuero · Negro, beige y suela`
- `precio`: `42900`
- `imagen`: `https://...` (URL pública de la foto)
- `categoria`: `Bandolera`
- `activo`: `true`

Si querés ocultar un producto sin borrarlo, poner `activo` en `false`.

## 3) Compartir la hoja

1. Click en **Compartir**.
2. Cambiar acceso a: **Cualquier persona con el enlace**.
3. Permiso: **Lector**.

## 4) Conectar la web

En `js/catalog-service.js` completar:

- `GOOGLE_SHEET_ID`
- `GOOGLE_SHEET_NAME` (por defecto `Productos Somos Verona`)

El `GOOGLE_SHEET_ID` es el texto entre `/d/` y `/edit` en la URL de la hoja.

## 5) Número de WhatsApp

En `js/catalog-service.js` actualizar:

- `WHATSAPP_NUMBER` con formato internacional, por ejemplo: `54911XXXXXXXX`.

## Notas

- Si la hoja no está configurada, la web usa el catálogo local de respaldo.
- Si no hay productos activos en la hoja, también usa el catálogo local.
