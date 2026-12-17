# SUPER ABONADOS — Alestra TV (v2)
Aplicación estática para sorteos, en español. No requiere servidor propio, base de datos, API, Node.js ni instalación de dependencias.

## Publicar en GitHub Pages
1. Crea un repositorio público llamado `super-abonados`.
2. Descomprime el ZIP y sube **todo su contenido**, incluida la carpeta `assets`, a la raíz del repositorio. `index.html` debe quedar directamente en la raíz.
3. Confirma los cambios en la rama `main`.
4. En Settings > Pages selecciona Deploy from a branch, `main`, `/ (root)` y Save.
5. Comparte la dirección publicada por GitHub. Ejemplo: `https://TU-USUARIO.github.io/super-abonados/`.

## Cargar abonados
Abre la página y usa el panel **Administrar abonados**, a la derecha. Pega los handles, preferiblemente uno por línea. Ejemplo:

    @ArturitoGamers
    @Pepe123
    @MariaPeru
    @Juan1995
    @CarlosTV

También se aceptan usuarios separados por espacios. Cada usuario debe empezar con @ inmediatamente seguido del nombre. Se admiten letras (incluidas las acentuadas), números, guiones, guiones bajos, puntos y punto medio. No se admiten espacios internos. Texto sin @ válido se ignora. Las apariciones duplicadas se eliminan sin distinguir mayúsculas y minúsculas. El contador y «Ver lista válida» permiten revisar la selección antes de cargar.
Pulsa **CARGAR ABONADOS**. Se necesitan al menos tres usuarios únicos. La ruleta se ajusta a la lista. Para modificar una lista, edítala y vuelve a cargarla antes del sorteo; si ya hay historial se pide confirmar el reinicio. No publiques las listas en GitHub.

## Realizar el sorteo
- Pulsa **12 de prueba** para practicar con nombres ficticios.
- Usa **Pantalla completa** para mostrar únicamente la ruleta en formato 16:9 (captura la ventana del navegador en OBS). Escape sale de pantalla completa. «Ocultar panel» también permite esconder los controles del host y recuperar el espacio.
- Gira tres veces. Los dos primeros seleccionados son runner-ups, no ganan y no pueden volver a ser elegidos en la misma ronda. El tercero es el ganador potencial y se activa el temporizador de 60 segundos y los fuegos artificiales animados.
- El host verifica el chat por su cuenta. Pulsa **CONFIRMAR GANADOR** antes del vencimiento si el participante responde.
- Al terminar el tiempo aparece «¿A GIRAR DE NUEVO?». El botón elimina al candidato que no respondió y gira automáticamente para un reemplazo, conservando los dos runner-ups originales.
- Si se agotan los participantes se detiene el sorteo.
- Exporta el historial antes de cargar una nueva lista si deseas conservarlo.

## Archivos
- index.html: interfaz.
- style.css: diseño adaptable y panel lateral.
- ruleta.js: selección uniforme con Web Crypto, animación, lógica y guardado en el navegador.
- assets/approved-art.webp: arte horizontal aprobado. El título SUPER ABONADOS se dibuja como una capa independiente sobre el título de origen, sin regenerar los rostros. La ruleta, retrato fijo, nombres, resultados, temporizador y fuegos artificiales son dinámicos. El fondo y los personajes están combinados en esta versión.

Los usuarios conservan sesiones independientes. Los datos se guardan con localStorage cuando el navegador lo permite. No hay control remoto compartido ni conexión con el chat de YouTube. Evita usar varias pestañas en un mismo perfil para sorteos simultáneos. El código y el arte de un repositorio público son visibles; no contiene información privada de abonados. El historial local no es una auditoría externa certificada. Para más de 150 usuarios los segmentos omiten las etiquetas pequeñas, pero todos siguen participando.

## Pruebas
La lógica se verificó con Node: filtrado, duplicados, carga, tres giros, alineación matemática del dedo, expiración, eliminación, reintento, confirmación y ocultación del panel. La prueba visual y de pantalla completa en un navegador real, la publicación en GitHub y OBS deben verificarse antes de transmitir.
