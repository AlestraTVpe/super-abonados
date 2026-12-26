# Super Abonados — Especial Año Nuevo 2027 | Alestra TV

Edición independiente de la ruleta original. Funciona en un navegador sin servidor, instalación ni dependencias externas.

## Publicación en GitHub Pages

1. Descarga y descomprime el ZIP.
2. En el repositorio, sube los archivos `index.html`, `ruleta.js`, `style.css`, `README.md` y la carpeta `assets` con `new-year-2027-vecindad.png`. Conserva la estructura; no subas el ZIP directamente.
3. Haz Commit changes en la rama `main`.
4. Si es un repositorio nuevo, activa Settings → Pages → Deploy from a branch → main → / (root).
5. Cuando Pages termine de publicar, abre la página y recárgala. El enlace del repositorio original no cambia si reemplazas sus archivos. La imagen anterior puede quedar en assets sin afectar al juego.

## Sorteo

- Pega los nombres con @, preferentemente uno por línea, en Administrar abonados. Los duplicados exactos sin distinguir mayúsculas y minúsculas se eliminan; los textos sin un @ válido se ignoran.
- Carga al menos tres participantes. Pulsa la cara de Julio G o Girar ruleta.
- Los dos primeros giros determinan los runner-ups y los excluyen del grupo de participantes disponibles para esta sesión.
- En el tercer giro aparece el candidato a ganador en un popup compacto anclado al centro de la ruleta que mantiene visible el fondo y se adapta a iPhone y tablet, con un contador de 60 segundos y fuegos artificiales. El host debe verificar el chat y pulsar Confirmar ganador.
- Si se agota el tiempo, Girar de nuevo elimina al candidato de la selección y vuelve a girar entre los restantes. No repite los dos runner-ups.
- Al confirmar un ganador, pulsa Volver a la ruleta para regresar a la pantalla original.
- Pantalla completa permite ocupar el monitor cuando el navegador admite esa función. En móvil las barras del navegador pueden seguir visibles.
- Los datos se guardan en sessionStorage de la pestaña. El código no conserva una lista histórica entre sesiones independientes. No se utiliza un servidor ni una base de datos.

El generador aleatorio criptográfico y la lógica de selección son los del ZIP original, sin cambios. La edición usa una clave de sesión propia para no restaurar por error un sorteo de la edición anterior.

© Alestra TV. Todos los derechos reservados.
