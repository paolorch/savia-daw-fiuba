# Actividad de la vivienda

El tablero de Savia muestra el estado actual. Si una cortina pasa del 75 % al 50 % y más tarde se elimina, el tablero deja de mostrarla. El historial permite reconstruir esa secuencia y comprobar si un cambio llegó a guardarse.

## Uso

Abrir **Actividad** en la cabecera. En pantallas pequeñas el mismo botón se representa mediante un reloj con una flecha. Los movimientos aparecen desde el más reciente, con fecha, hora, segundos y zona del navegador de quien consulta. **Ver anteriores** recupera otros 20 registros. Cerrar y volver a abrir actualiza la lista.

| Operación | Información que se muestra |
| --- | --- |
| Alta | Nombre, tipo, ambiente, estado inicial y descripción |
| Estado | Valor anterior y nuevo en la escala del dispositivo |
| Edición | Diferencias de nombre, descripción, ambiente, tipo y estado |
| Favoritos | Dispositivo marcado o desmarcado desde un navegador |
| Cambio de ambiente | Ambiente anterior y nuevo, incluida la opción Sin ambiente |
| Eliminación | Últimos datos del equipo antes de quitarlo |

Un guardado aceptado que solo incrementa la versión se identifica como guardado sin cambios de valores.

## Decisión técnica

La API centraliza las escrituras de todas las ventanas. Registrar allí las operaciones permite consultar la misma actividad desde otro navegador y conservarla después de reiniciar la aplicación. Una solicitud rechazada por validación o por conflicto de versión no genera una entrada.

```mermaid
flowchart TD
    A[Solicitud validada] --> B[Iniciar transacción en MySQL]
    B --> C[Leer y bloquear el equipo si existe]
    C --> D[Ejecutar la escritura]
    D --> E{¿Se modificó una fila?}
    E -->|Sí| F[Guardar el movimiento]
    E -->|No| G[Finalizar sin evento y resolver el conflicto]
    F --> H[Confirmar ambos cambios]
    D -->|Error| I[Revertir la transacción]
    F -->|Error| I
```

[actividad.js](../../src/backend/actividad.js) reutiliza el pool existente. Al consultar la actividad o intentar la primera escritura, crea la tabla DeviceActivity con CREATE TABLE IF NOT EXISTS fuera de la transacción. Esto permite actualizar una instalación que ya tiene registros. El usuario de MySQL necesita permiso CREATE en smart_home. La configuración original de Compose concede permisos sobre esa base.

Cada fila contiene un ID incremental, fecha UTC, operación, ID del dispositivo y dos copias JSON de sus atributos. En el alta falta la copia anterior y en la eliminación falta la actual. El identificador histórico se conserva sin clave foránea hacia Devices para que la eliminación del equipo no borre sus movimientos. Los nombres de ambientes y las escalas se resuelven con los catálogos del tablero.

La lectura con FOR UPDATE, la escritura del equipo y el registro del evento comparten una conexión de InnoDB. Si falla el registro, ROLLBACK revierte también el cambio del dispositivo. La función guardar mantiene el formato de callbacks de las rutas existentes.

## Consulta HTTP

GET /activity devuelve hasta 20 movimientos por ID descendente. Si hayMas vale true, usar el ID más bajo recibido como límite exclusivo en la siguiente consulta. Por ejemplo, GET /activity?before=41 recupera registros con ID menor que 41. La API expresa la fecha en milisegundos desde el inicio de la época Unix. Un límite inválido devuelve 400.

```json
{"hayMas":false,"registros":[]}
```

## Hora local y favoritos

La base guarda la fecha UTC del servidor con precisión de un segundo. La API transmite el instante en milisegundos y el navegador lo convierte a su propia zona horaria al mostrarlo. Por ejemplo, el 18 de diciembre de 2026 a las 20:00 UTC se verá como las 15:00 en Lima y las 17:00 en Buenos Aires. La hora depende de la configuración del equipo, sin solicitar ubicación.

La selección de favoritos sigue siendo local para que cada navegador conserve su lista. El historial compartido registra las nuevas altas y bajas de favoritos mediante POST /devices/:id/favorite con un cuerpo como `{"favorite":true}` o `{"favorite":false}`. El servidor obtiene el nombre del dispositivo y registra la acción en una sola sentencia SQL. Si el equipo ya fue eliminado, devuelve 404. El navegador actualiza el corazón al recibir la confirmación. La preferencia local y MySQL son almacenamientos independientes. Si se pierde la respuesta, puede existir un evento aunque el corazón no haya cambiado.

Asignar un equipo a otro ambiente modifica la vivienda y se registra dentro de la edición. Seleccionar Sala para ver sus equipos solo filtra la pantalla. Los movimientos de un regulador se registran al confirmar el valor, sin generar una fila por cada posición intermedia del puntero.

## Alcance y comprobación

El historial empieza al instalar esta versión. Registra las operaciones de dispositivos aceptadas por la API. Las consultas, la navegación por filtros, los cambios directos por SQL y las acciones previas quedan fuera. La aplicación carece de cuentas, por lo que los eventos describen qué ocurrió y cuándo, sin atribuirlos a una persona. Los movimientos se conservan hasta que se retiren explícitamente de la base. La paginación limita cada respuesta, mientras que la tabla crece con el uso.

1. Crear una persiana de prueba al 75 % y regularla al 50 %.
2. Cambiarle el nombre y eliminarla.
3. Abrir Actividad y comprobar los cuatro movimientos, incluida la lectura del 75 % al 50 %.
4. Recargar el navegador y verificar que los registros siguen disponibles.
5. Con dos ventanas abiertas, intentar cambiar el mismo equipo con una versión vencida. Solo la operación aceptada debe generar una entrada.
6. Marcar y desmarcar un favorito y comprobar los dos movimientos. Cambiar un equipo de Sala a Cocina y verificar que la edición muestre ambos ambientes.
