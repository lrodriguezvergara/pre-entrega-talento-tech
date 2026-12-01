# NexoTech – Proyecto Final Front-End JS (Talento Tech)

E-commerce de una tienda de tecnología y accesorios gamer, desarrollado como **Proyecto Final** del curso Front-End JS de Talento Tech.

## Propósito

Permitir que el usuario vea el catálogo de productos, los agregue a un carrito de compras, edite cantidades y simule la compra. También puede leer reseñas de clientes y enviar consultas por un formulario de contacto. El sitio es responsivo y aplica buenas prácticas de accesibilidad y SEO.

## Funcionalidades

- **Catálogo dinámico:** los productos se obtienen con `fetch` desde `data/productos.json` y se muestran en cards con imagen, título, categoría, precio en pesos y stock. Los productos en oferta muestran el precio anterior y el porcentaje de descuento.
- **Carrito de compras:**
  - Agregar productos desde las cards, sin superar el stock disponible.
  - Contador de productos en el header, actualizado en tiempo real.
  - Panel lateral con cada producto, su cantidad, precio unitario, subtotal y el total de la compra.
  - Sumar, restar o escribir la cantidad, y eliminar productos o vaciar el carrito.
  - Guardado en `localStorage`: el carrito no se pierde al recargar o cerrar la página.
- **Compra simulada:** un modal muestra el resumen del pedido. Al confirmar, genera un número de pedido y vacía el carrito.
- **Formulario de contacto:** validación con JavaScript (campos obligatorios, largo mínimo y formato de correo) y envío a Formspree con mensajes de éxito o error.
- **Avisos al usuario:** mensajes emergentes al agregar o quitar productos.

## Cumplimiento de la consigna

| Requisito | Dónde está |
|---|---|
| Estructura semántica (`header`, `nav`, `main`, `section`, `footer`) | `index.html` |
| Formulario de contacto con Formspree | Sección **Contacto** |
| CSS externo, Google Fonts y propiedades `background` | `css/styles.css` |
| Bootstrap | Panel del carrito (offcanvas), modal de compra, avisos (toast), botones y tabla |
| Cards con **Flexbox** | Sección **Productos** |
| **Grid** | Sección **Reseñas** |
| **Media Queries** | Contacto, Reseñas, header y carrito |
| Multimedia | Imágenes SVG e `iframe` de Google Maps |
| Lista de navegación interna | `nav` del header |
| `script.js` con validación de formulario y manipulación del DOM | `js/script.js` |
| Consumo de API REST con `fetch` | `cargarProductos()` en `js/script.js` |
| Carrito con `localStorage`, contador, edición y total dinámico | `js/script.js`, sección 3 |
| Accesibilidad | `alt` en imágenes, enlace "Saltar al contenido", foco visible, etiquetas `aria-*`, todo usable con teclado |
| SEO | Metaetiquetas `description`, `keywords`, `author`, `robots` y Open Graph |
| Hosting | GitHub Pages |


## Tecnologías

- HTML5
- CSS3 (Flexbox, Grid, Media Queries)
- Bootstrap 5
- JavaScript (DOM, eventos, `fetch`, `async/await`, `localStorage`)
- Google Fonts
- Formspree
- Git y GitHub Pages

## Fuente de los precios

Los productos de JBL, Xiaomi, Admiral y Sony toman nombres y precios publicados en Frávega el 30/11/2026. Son solo de referencia para este proyecto educativo.

## Sitio publicado

- Repositorio: `https://github.com/lrodriguezvergara/talento-tech-proyecto-final`
- GitHub Pages: `https://lrodriguezvergara.github.io/talento-tech-proyecto-final/`

## Autor

Luis Rodríguez – Talento Tech 2026
