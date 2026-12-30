# Comentarios del blog

Las páginas de `blog/articulos/<nombre>.html` que tienen un elemento `main article` y cargan `assets/js/main.js` reciben automáticamente el formulario al terminar el artículo. El nombre del archivo identifica la conversación, así que hay que conservarlo al editar entradas. Para personalizar una pregunta, usar `<article data-pregunta="¿…?">` o editar `assets/js/preguntas.js`. Si no se indica una pregunta, aparece una invitación general.

## Moderar

Una vez activado el proyecto y retirado el bloqueo de desarrollo de `foro-datos.js`, la autora entra en `/blog/moderar.html` con Google. Puede aprobar o eliminar cada mensaje pendiente y abrir el enlace «Ver y responder». En el artículo puede contestar con la insignia Autora o retirar un comentario. Las respuestas se conservan aunque se retire el comentario original. Cerrar la sesión desde la bandeja al usar un equipo compartido.

## Configuración

Usar un proyecto independiente de Firebase, sin Analytics. El cliente usa la configuración pública de la aplicación web en `assets/js/foro-datos.js`. Se necesita Firestore en modo nativo, base predeterminada, y Firebase Authentication con el proveedor anónimo y Google. Autorizar el dominio del blog. Sustituir AUTORA_VERIFICADA en la consola de reglas por el correo de Google verificado de la autora antes de publicarlas. Sin esa sustitución, la moderación queda bloqueada. Nunca incluir claves de servicio en GitHub.

Cada envío anónimo crea una entrada privada en pending y actualiza limits para limitar el ritmo por usuario anónimo. La revisión manual y el filtro de enlaces complementan este límite, que no impide el abuso desde identidades distintas. La aprobación mueve el contenido de forma atómica a articles/{slug}/comments. No se publica el identificador anónimo. El navegador consulta solo los comentarios publicados de la entrada visitada y los carga al acercarse al formulario. Si el tráfico crece, revisar las cuotas y paginar los hilos extensos.

## Verificación local

Con el emulador de Firestore en 127.0.0.1, puerto 8080 y las dependencias de desarrollo firebase y @firebase/rules-unit-testing, ejecutar `node _comentarios/pruebas.mjs` en un emulador vacío. Se usa el proyecto demo-blog y una cuenta ficticia. No ejecutar pruebas con visitantes reales.
