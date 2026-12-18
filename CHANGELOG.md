# DAW Base App - Changes Log

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](http://keepachangelog.com/) and this project adheres to [Semantic Versioning](http://semver.org/).

## [Unreleased]

### Added

* Se confirma la eliminación dentro del diálogo de edición y se conserva el borrador al cancelar o pulsar Escape.
* Se documenta el uso de Materialize y de los controles HTML del tablero.
* Se incluye DeviceActivity en el esquema inicial de MySQL y se mantiene la creación automática para bases existentes.
* Se responde con un mensaje JSON y estado 404 cuando la ruta solicitada no existe.

* Se separan los ejercicios de clase del código que compila el tablero.
* Se unifica la validación del identificador en las rutas de dispositivos y se aclara el manejo de Escape en el formulario.
* Se muestra un aviso de inicio con los datos del trabajo final, los enlaces locales y las instrucciones de cierre una vez disponibles los archivos del tablero y la consulta de salud.
* Se muestra la fecha y hora local de cada movimiento y se registran los cambios de favoritos sin alterar la versión del dispositivo.
* Se incorpora el historial de actividad de la vivienda con consulta paginada y vista adaptable a celulares.
* Se registran altas, ediciones, estados y eliminaciones en MySQL dentro de la misma transacción del dispositivo.
* Se incorpora el filtro por tipo, el contador de resultados y la opción de limpiar los filtros.
* Se muestra el progreso de carga y se distinguen una vivienda sin dispositivos, una búsqueda sin coincidencias y un fallo de conexión.

* Se muestran los errores de validación junto al campo correspondiente al registrar o editar dispositivos y se enfoca el primer campo inválido.

* Se incorpora el tablero adaptable de Savia con filtros por ambiente, búsqueda y favoritos locales.
* Se incorporan las tarjetas de interruptor y regulación según los límites, pasos y unidades de cada tipo de dispositivo.
* Se incorporan el alta, la edición y la eliminación con confirmación desde el tablero.
* Se incorporan las ilustraciones y tipografías locales de Savia.

* Se incorpora el archivo `.gitattributes` para mantener los finales de línea LF entre Windows, Linux y macOS.
* Se incorpora la tabla `DeviceTypes` para definir los tipos de dispositivos, sus controles, rangos de funcionamiento, unidades e iconos.
* Se incorpora la tabla `Rooms` para organizar los dispositivos por ambientes.
* Se incorporan las relaciones entre dispositivos, tipos y ambientes.
* Se incorpora el campo `version` en la tabla `Devices`, con un valor inicial de 1, para permitir posteriormente la detección de modificaciones simultáneas.
* Se incorporan los campos de fecha de creación y última actualización de los dispositivos.
* Se incorporan registros iniciales para siete tipos de dispositivos, cuatro ambientes y seis dispositivos.
* Se incorpora un archivo `Dockerfile` para la construcción de la imagen del servidor Node.js y la instalación de sus dependencias.
* Se incorpora el archivo `.env.example` como referencia para la configuración de las credenciales de MySQL.
* Se incorpora una comprobación de disponibilidad de MySQL mediante una consulta a la tabla `DeviceTypes`.
* Se incorpora la configuración de un usuario de MySQL destinado a la aplicación.
* Se incorpora un límite de diez conexiones simultáneas a la base de datos y una cola de espera para las solicitudes adicionales.
* Se incorpora la configuración explícita de la codificación `utf8mb4` en el conector de MySQL.
* Se incorpora el endpoint `GET /types` para consultar los tipos de dispositivos y sus características de funcionamiento.
* Se incorpora el endpoint `GET /rooms` para consultar los ambientes registrados.
* Se incorpora el endpoint `GET /health` para verificar la disponibilidad del servidor y su comunicación con MySQL.
* Se incorpora la consulta automática de dispositivos al iniciar la aplicación.
* Se incorporan constantes para identificar los tipos de dispositivos correspondientes a luces y persianas.
* Se restablece la consulta individual mediante `GET /devices/:id`. Se devuelve un objeto con el dispositivo solicitado, el código 400 si el identificador es inválido o el código 404 si el dispositivo no existe.
* Se incorpora el módulo `validaciones.js` para comprobar los campos de alta y edición de dispositivos y devolver los errores por campo.
* Se valida el estado según el control, el rango y el paso definidos en `DeviceTypes`, con la precisión de cuatro decimales de `Devices.state`.
* Se comprueba que la versión recibida para editar un dispositivo sea un entero positivo.
* Se incorpora `POST /devices` para registrar dispositivos con ambiente opcional. Se devuelve el código 201, la ubicación del recurso en `Location` y el registro recuperado de MySQL.
* Se incorpora `consultas.js` para verificar el tipo y el ambiente antes del alta. Se valida el estado según la escala del tipo seleccionado.
* Se identifican los campos inválidos mediante una respuesta HTTP 400.
* Se incorpora `PATCH /devices/:id/state` para actualizar el estado de un dispositivo según la escala y el paso definidos para su tipo.
* Se implementa el control de concurrencia optimista mediante la comprobación y el incremento de la versión en una misma sentencia SQL.
* Se distinguen los conflictos por versión desactualizada y por repetición del estado vigente mediante mensajes específicos y el código HTTP 409.
* Se incorpora `PUT /devices/:id` para editar el nombre, la descripción, el tipo, el estado y el ambiente sin modificar el identificador.
* Se valida el estado según el tipo seleccionado y se comprueba la versión del registro al guardar la edición.
* Se incorpora `DELETE /devices/:id?version=...` para eliminar un dispositivo únicamente cuando coincide la versión registrada.
* Se distingue entre una versión ausente o inválida (400), un dispositivo inexistente (404) y una versión desactualizada (409).

### Changed

* Se amplía la búsqueda a la descripción y se admiten consultas sin tildes. Se evita operar sobre tarjetas desactualizadas tras un fallo de recarga.

* Se organiza el tablero con la grilla de Materialize de una, dos, tres y cuatro columnas según el ancho de pantalla.

* Se organiza el cliente en módulos ES6 y se conserva el envío de solicitudes mediante FrameWork y ResponseListener.
* Se representa el estado mediante un número normalizado y se envía la versión en las modificaciones y bajas.
* Se reemplaza el listado inicial por tarjetas que consultan dispositivos, tipos y ambientes y actualizan la vista ante conflictos.

* Se modifica el campo `state` de la tabla `Devices` para admitir valores decimales normalizados entre 0 y 1.
* Se actualiza la codificación de las tablas a `utf8mb4` para admitir caracteres especiales y unidades de temperatura.
* Se configura la eliminación de ambientes mediante `ON DELETE SET NULL`, permitiendo conservar los dispositivos asociados.
* Se actualiza la configuración de Docker Compose para establecer el orden de inicio de los servicios en función de la disponibilidad de MySQL.
* Se configura la ejecución de MySQL 5.7 mediante la plataforma `linux/amd64` para permitir su ejecución mediante emulación en equipos ARM64 compatibles.
* Se modifica la distribución de los volúmenes del servidor Node.js para conservar las dependencias instaladas durante la construcción de la imagen.
* Se limita la supervisión de archivos de `nodemon` al directorio del backend para evitar reinicios durante la compilación del frontend.
* Se restringe el acceso a phpMyAdmin a la interfaz local del equipo.
* Se reemplaza la conexión individual a MySQL por un pool de conexiones mediante `mysql.createPool()`, permitiendo administrar y reutilizar las conexiones disponibles.
* Se modifica el conector de MySQL para obtener los parámetros de conexión mediante las variables de entorno proporcionadas por Docker Compose.
* Se actualiza el endpoint `GET /devices` para incluir el identificador del ambiente y la versión de cada dispositivo, ordenando los resultados por identificador.
* Se actualiza el manejo de errores de las consultas a MySQL mediante códigos de respuesta HTTP y mensajes descriptivos.
* Se actualiza el tipado de los parámetros y del retorno del método `ejecutarRequest` de la clase `FrameWork`.
* Se reemplazan las direcciones HTTP locales del frontend por rutas relativas para permitir el acceso desde distintos equipos.
* Se actualiza la declaración de los componentes de Materialize utilizados en TypeScript.
* Se presenta el estado numérico en el listado de consulta y se informa cuando no existen dispositivos o falla la consulta.

### Fixed

* Se comprueba el tipo de las excepciones en el frontend y se conservan los mensajes por campo y los códigos HTTP en modo estricto.

* Se conserva el estado seleccionado por tipo durante la edición de un dispositivo.
* Se permite recuperar el último borrador de alta o edición tras una interrupción, sin repetir automáticamente la escritura.
* Se devuelven mensajes JSON ante cuerpos JSON mal formados o demasiado grandes.

* Se unifica el manejo de errores temporales de conexión con MySQL para devolver HTTP 503 y distinguirlos de errores internos en las consultas.

* Se evita duplicar el mensaje de conexión cuando fallan una escritura y la recarga posterior. Reintentar vuelve a consultar el tablero sin reenviar la modificación.

* Se muestra el mensaje de conflicto HTTP 409 en un aviso visible durante cinco segundos y se conserva debajo del listado.

* Se muestra cada cambio confirmado con el nombre del dispositivo y su estado. Los avisos se apilan en escritorio y en pantallas de hasta 992 px solo se muestra el último con una nueva animación.
* Se desactivan los controles del tablero durante una escritura pendiente para evitar cambios aparentes que el servidor no recibe.
* Se adapta la fila de ambientes al ancho disponible en celulares y se compactan los avisos del formulario.

* Se centra el indicador de los controles deslizantes y se sincroniza el relleno de la barra con el valor seleccionado en las tarjetas y el formulario.
* Se muestran los límites de cada escala y se identifica el valor con su unidad para lectores de pantalla.

* Se corrige el envío de datos en formato JSON mediante `XMLHttpRequest`, permitiendo utilizar solicitudes `PUT` y `PATCH` además de `POST`.
* Se establece el encabezado `Content-Type` correspondiente cuando la solicitud incluye datos en formato JSON.
* Se corrige la referencia a la instancia de `FrameWork` utilizada para consultar los dispositivos.
* Se corrigen los errores de tipado asociados a los elementos HTML en `main.ts`.
* Se verifica la existencia de los elementos del listado y del formulario modal antes de utilizarlos.
* Se limpia el contenido del listado antes de incorporar los dispositivos obtenidos en cada consulta, evitando registros duplicados.
* Se corrige la identificación de los iconos correspondientes a luces y persianas de la aplicación base.

### Removed

* Se elimina la propiedad obsoleta `version` del archivo `docker-compose.yml`.
* Se retiran las rutas de demostración `/algo` y `/cambiarEstado` de la aplicación base.
* Se elimina el botón Consultar y su controlador de eventos, debido a la implementación de la carga automática de dispositivos.

### Security

* Se reemplaza el uso de la cuenta administrativa `root` en el backend por una cuenta independiente destinada a la aplicación.
* Se eliminan las credenciales de acceso a MySQL escritas directamente en el código del conector.
* Se valida el identificador del dispositivo y se proporciona su valor por separado mediante el marcador `?` del controlador MySQL.
* Se utiliza `textContent` para mostrar los nombres y las descripciones como texto. El alta utiliza una consulta parametrizada.

## 2.2.0

* Project modification
    * Adds TypeScript compiler service to Docker Compose
    * Reestructures frontend folder for TypeScript
    * Adds new info to README accordingly
    * Changes project architecture image

## 2.1.0

* Project modification
    * Enhaces README accordingly to Goto IoT
    * Adds example of finished application
    * Removes unnecessary frontend images
    * Changes src code folders names

## 2.0.0

* Project modification
    * Changes project and organization names
    * Removes Typescript container
    * Removes Typescript Code
    * Executes Javascript code directly
    * Changes licence to MIT
    * Modifies README accordingly

## 1.0.0

* Project creation
    * Docker Compose implementation for whole project.
    * Typescript compilation into docker-compose.
    * MySQL 5.7 DB Server.
    * PHPMyAdmin.
    * NodeJS backend application.
    * Materialize CSS framework.
