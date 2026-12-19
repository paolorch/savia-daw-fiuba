# ![Símbolo de Savia](../src/frontend/static/savia/img/simbolo.svg) Savia · Documentación técnica

**Trabajo final de Desarrollo de Aplicaciones Web · CEIoT · FIUBA · 12.ª cohorte · 2026**

**Alumno** André Paolo Rojas Chacón · **Docente** Matías Ramos

[README](../README.md) · [Manual de uso](manual_uso.md) · [Historial de cambios](../CHANGELOG.md)

¿Qué ocurre cuando se mueve el control del aire acondicionado de 24 a 19 °C? El navegador convierte la temperatura a la escala que usa el servidor, la API verifica que el equipo siga en la versión leída y MySQL guarda tanto el cambio como su historial. Ese recorrido permite entender las principales decisiones de diseño de Savia.

[Arquitectura](#arquitectura) · [Frontend](#cliente) · [Base de datos](#datos) · [Transacciones](#escrituras) · [API](#api) · [Pruebas](#pruebas) · [Despliegue](#despliegue)

## 1. Problema y alcance

Una vivienda reúne controles que se interpretan de maneras diferentes. Un valor de 0,6 puede representar una cortina abierta al 60 % o un ventilador en nivel 3. Savia conserva un estado común y consulta el catálogo para expresar cada valor en la unidad que entiende el usuario. La aplicación simula el control de dispositivos. Una escritura exitosa acredita el cambio de un registro en MySQL. Comprobar la actuación física requeriría incorporar dispositivos y un canal de comunicación con ellos.

### Origen e identidad

Vivo en Huancayo, en el valle del Mantaro. Quería que el tablero tuviera un nombre que pudiera imaginar como marca. La palabra *savia* me recordó la vegetación que veo en mi entorno y me dio un punto de partida para elegir el verde de los controles. El paisaje del encabezado y el nombre *Casa del Valle* sitúan la demostración en un lugar familiar. La ubicación es una referencia visual fija, independiente de la zona horaria del visitante.

![Vista inicial en Safari](img/portada.png)

*Figura 1. Instalación de prueba en macOS. Las seis tarjetas iniciales permiten comparar interruptores y reguladores sin crear datos adicionales.*

### Punto de partida

El [proyecto base de la asignatura](https://github.com/mramos88/app-fullstack-base-2026-i11) aporta el entorno de trabajo con Docker, TypeScript, Node.js y MySQL. En Savia, el alcance se amplió al catálogo de tipos, la organización por ambientes, la edición desde el tablero, la validación de escalas, el control de concurrencia y el historial. Los ejercicios de las primeras clases se conservan en [doc/ejercicios/typescript](ejercicios/typescript/) para separarlos de los módulos de la aplicación.

<a id="arquitectura"></a>

## 2. Arquitectura y arranque

```mermaid
flowchart TD
    B["Navegador"] -->|"HTTP 8000"| N["Node y Express · 3000"]
    T["Compilador TypeScript"] -->|"Escribe JavaScript"| F["Directorio frontend"]
    N -->|"Sirve archivos"| F
    N -->|"SQL parametrizado"| M["MySQL 5.7 · 3306"]
    P["phpMyAdmin · 8001 local"] --> M
    D["smart_home.sql"] -->|"Primera instalación"| M
    M -->|"Persistencia"| V["db/data"]
```

[Compose](../docker-compose.yml) define cuatro servicios. El navegador obtiene HTML y recursos del mismo servidor que atiende las peticiones de datos. El compilador intercambia archivos con el backend mediante directorios montados. Por eso no necesita consultar MySQL.

| Servicio | Responsabilidad | Cómo verificarlo |
|---|---|---|
| ts-compiler | Lee la carpeta ts en /workspace y escribe en /output, montado en frontend/js. Observa los cambios. | Revisar los registros del compilador. |
| node-backend | Ejecuta Node con nodemon y expone el puerto interno 3000 como 8000. | Consultar GET /health y abrir la portada. |
| mysql-server | Inicializa smart_home y conserva los datos en el anfitrión. | Revisar el estado healthy y las tablas. |
| mysql-admin | Permite inspeccionar la base desde el anfitrión. | Abrir 127.0.0.1:8001 en una instalación local. |

El backend, MySQL y phpMyAdmin comparten la red app-fullstack-net. La API se comunica con el servicio mysql-server por la red interna. El puerto 3306 no está publicado en el anfitrión. En el servidor remoto, localhost pertenece al servidor. La dirección temporal se comunica al docente por correo.

Al iniciar por primera vez, MySQL procesa el [archivo de inicialización](../db/dumps/smart_home.sql). Una instalación con datos existentes conserva su contenido. Modificar el volcado no migra automáticamente una base previa. El módulo de actividad incluye una creación condicional para instalaciones anteriores que carezcan de esa tabla. No corrige una estructura preexistente incompatible.

### Cuándo está disponible el tablero

La imagen del [backend](../src/backend/Dockerfile) parte de Node.js 22 sobre Debian Bookworm. MySQL se ejecuta con la plataforma `linux/amd64`, dato relevante para reproducir la instalación en Apple Silicon. Compose espera el estado saludable de MySQL antes de iniciar el backend y phpMyAdmin. El compilador trabaja por separado y puede terminar después de que Express abra el puerto.

La función `anunciarInicio()` hace solicitudes HEAD a la raíz y a los módulos compilados `main.js`, `tarjeta.js`, `device.js` y `frameWork.js`. Exige una respuesta satisfactoria con contenido. Después consulta `/health`, que ejecuta esta lectura sobre la base de la aplicación.

```sql
SELECT 1 FROM Devices LIMIT 1
```

Si falla una comprobación, el backend espera cinco segundos y vuelve a intentarlo. Esta distinción ayuda en la primera instalación, cuando las imágenes ya se descargaron pero todavía se están generando archivos. La verificación cubre la lectura de Devices y la disponibilidad de los recursos principales. El resto de las tablas y las escrituras se comprueban por separado.

![Anuncio de disponibilidad durante la ejecución local](img/inicio.webp)

*Figura 2. Salida de Compose en primer plano. Con la opción `-d`, el mismo mensaje se consulta mediante `docker compose logs node-backend`.*

<a id="cliente"></a>

## 3. Diseño del cliente

```mermaid
classDiagram
    class Tarjeta {
        <<abstract>>
        para(equipo, tipo)
        mostrar(padre)
    }
    class Interruptor
    class Regulador
    class Device
    class Tipo
    class ResponseListener {
        <<interface>>
        handlerResponse(status, result)
    }
    Tarjeta <|-- Interruptor
    Tarjeta <|-- Regulador
    Tarjeta --> Device
    Tarjeta --> Tipo
    FrameWork ..> ResponseListener
```

| Archivo | Decisión |
|---|---|
| [device.ts](../src/frontend/ts/device.ts) | Modela Device y los contratos Tipo y Ambiente. |
| [tarjeta.ts](../src/frontend/ts/tarjeta.ts) | Tarjeta.para elige la implementación. El código que construye la interfaz invoca mostrar sin repetir la construcción de cada control. |
| [frameWork.ts](../src/frontend/ts/frameWork.ts) y [ResponseListener.ts](../src/frontend/ts/ResponseListener.ts) | Separan el intercambio HTTP de la interpretación del estado y del texto de respuesta. |
| [main.ts](../src/frontend/ts/main.ts) | Coordina carga, filtros, formulario, escrituras, recuperación, favoritos y actividad. Concentra estado de pantalla y es el primer candidato para una futura separación por funciones. |

Materialize aporta la grilla `col s12 m6 l4 xl3`, el progreso y los avisos de M.toast. La grilla asigna doce, seis, cuatro o tres columnas de un total de doce a cada tarjeta. Así entran de una a cuatro tarjetas por fila. El formulario usa dialog y controles nativos. La confirmación de baja muestra el nombre y ofrece cancelar antes de enviar DELETE. El aviso de éxito permite continuar en el tablero.

### De la consulta a la tarjeta

La función `cargar()` solicita en orden `/types`, `/rooms` y `/devices`. Con esos datos completa los selectores y resuelve el tipo y el ambiente de cada dispositivo. Al cambiar un filtro, la búsqueda trabaja sobre los datos cargados. Para comparar texto se eliminan espacios exteriores, se pasa a minúsculas y se normalizan los acentos. Así, escribir *iluminacion* también encuentra una descripción con *iluminación*.

`FrameWork.ejecutarRequest()` usa XMLHttpRequest en modo asíncrono, con un tiempo de espera de 12 segundos. Al llegar al estado 4 entrega el código HTTP y el texto de respuesta a `handlerResponse`. La función `solicitar()` adapta ese intercambio a una promesa que el coordinador puede esperar. El cliente envía JSON cuando existe un cuerpo de solicitud.

El método de fábrica `Tarjeta.para()` recibe el equipo y los metadatos del tipo. Tanto el formulario como el tablero utilizan el método `mostrar()`. El interruptor traduce la posición de la casilla a 0 o 1. El regulador interpreta mínimos, máximos y pasos. Por ejemplo, incorporar otra escala compatible con el control de rango permite reutilizar el regulador.

### Interacción y prevención de errores

Durante una escritura, `guardar()` marca el tablero como ocupado con `aria-busy`, deshabilita los controles y evita el reenvío simultáneo. Al finalizar vuelve a habilitarlos desde `finally`. El cliente crea nodos y asigna texto mediante `textContent` para presentar los valores ingresados como texto.

![Confirmación integrada en el formulario de edición](img/eliminar.webp)

*Figura 3. La confirmación identifica el dispositivo antes de la operación irreversible. Cancelar permite revisar la selección sin enviar DELETE.*

### Escalas y precisión

| ID | Tipo | Control | Valores visibles |
|---|---|---|---|
| 0 | Luz | Interruptor | Apagada o encendida |
| 1 | Persiana | Regulador | 0 a 100 % |
| 2 | Luz regulable | Regulador | 0 a 100 % |
| 3 | Ventilador | Regulador | 0 a 5 |
| 4 | Aire acondicionado | Regulador | 17 a 30 °C |
| 5 | Congelador | Regulador | −25 a 0 °C |
| 6 | Enchufe | Interruptor | Apagado o encendido |

Para un regulador, el valor físico se calcula con `mínimo + estado × (máximo − mínimo)` y se ajusta al paso definido por el tipo. La operación inversa es `(valor − mínimo) / (máximo − mínimo)`. Para 24 °C, el aire acondicionado guarda 7/13, aproximado a 0,5385. Para −18 °C, el congelador guarda 7/25, equivalente a 0,28. Los interruptores solo admiten 0 o 1. El identificador 0 del catálogo es válido y debe distinguirse de un campo vacío.

### Ejemplo de validación de un paso

La columna de estado conserva cuatro decimales. En un ventilador de cinco niveles, 0,6 representa exactamente el nivel 3. El valor 0,65 está dentro del intervalo general pero implicaría el nivel 3,25. El backend busca el paso más próximo y reconstruye su valor normalizado con cuatro decimales. Como 0,65 difiere de 0,6, rechaza la escritura. En una persiana de cien pasos, el mismo 0,65 es válido.

Para el aire acondicionado del ejemplo inicial, el cálculo es `(19 − 17) / (30 − 17) = 2 / 13`. El cliente transmite 0,1538. La comprobación con cuatro decimales permite aceptar ese valor aunque la división no tenga una representación decimal exacta.

<a id="datos"></a>

## 4. Modelo de datos

```mermaid
erDiagram
    DeviceTypes ||--o{ Devices : clasifica
    Rooms o|--o{ Devices : agrupa
    Devices o|..o{ DeviceActivity : referencia_logica
    Devices {
        int id PK
        int type FK
        int room_id FK
        decimal state
        int version
    }
    DeviceTypes {
        int id PK
        string control
        decimal min_value
        decimal max_value
        decimal step_value
    }
    Rooms {
        int id PK
        string name
    }
    DeviceActivity {
        int id PK
        int dispositivo
        datetime fecha
        string accion
        text anterior
        text actual
    }
```

La relación punteada expresa una referencia histórica por número. DeviceActivity.dispositivo carece de clave foránea para conservar el registro de una baja. El nombre y el estado se reconstruyen desde las copias guardadas.

| Tabla | Diccionario y restricciones |
|---|---|
| DeviceTypes | id entero, name único de 64 caracteres, control y unit de 16, icon de 64. min_value, max_value y step_value son DECIMAL(7,2). |
| Rooms | id entero, name único e icon de hasta 64 caracteres. El conjunto inicial contiene Sala, Cocina, Dormitorio y Terraza. |
| Devices | id autoincremental, name de 64, description de 128, state DECIMAL(5,4), type obligatorio, room_id opcional, version entero sin signo iniciado en 1, created_at y updated_at de tipo TIMESTAMP. |
| DeviceActivity | id entero sin signo, fecha DATETIME en UTC, accion de 24 caracteres, dispositivo entero y copias anterior y actual de tipo TEXT que admiten NULL. |

Las tablas usan InnoDB y utf8mb4. Si se elimina un ambiente mediante SQL, su clave en Devices queda en NULL. La interfaz representa este caso como **Sin ambiente**. Las modificaciones directas en SQL quedan fuera del mecanismo de registro de la API.

<a id="escrituras"></a>

## 5. Escrituras, concurrencia y actividad

### Conexiones y consultas

[mysql-connector.js](../src/backend/mysql-connector.js) configura un grupo de hasta diez conexiones, con espera cuando están ocupadas y diez segundos como límite para establecer la conexión. Lee los parámetros de conexión desde el entorno. [consultas.js](../src/backend/consultas.js) reúne las búsquedas de tipo y ambiente.

La validación previa permite explicar un problema al usuario. La condición de versión en la propia escritura cubre el intervalo entre esa validación y la modificación efectiva. Para actualizar el estado, el backend utiliza la siguiente sentencia parametrizada.

```sql
UPDATE Devices
SET state = ?, version = version + 1
WHERE id = ? AND version = ?
```

Los parámetros corresponden al estado normalizado, el identificador y la versión que recibió el navegador. La cantidad de filas afectadas permite determinar si se aplicó el cambio.

### Secuencia de una modificación

El [backend](../src/backend/index.js) valida la solicitud y realiza consultas con parámetros. Las rutas usan callbacks. En [actividad.js](../src/backend/actividad.js), las promesas permiten expresar en orden los pasos de una transacción y concentrar la recuperación ante fallos.

```mermaid
sequenceDiagram
    participant U as Navegador
    participant E as Express
    participant A as Actividad
    participant M as MySQL
    U->>E: PATCH con estado y versión
    E->>E: Validar datos y escala
    E->>A: Ejecutar escritura
    A->>M: Iniciar y leer con FOR UPDATE
    A->>M: Actualizar por id y versión
    alt Una fila modificada
        A->>M: Leer resultado e insertar actividad
        A->>M: COMMIT
        A-->>E: Cambio aplicado
        E-->>U: 200 y nueva versión
    else Cero filas
        A->>M: COMMIT sin evento
        A-->>E: Sin cambio
        E->>M: Comprobar existencia
        E-->>U: 409 o 404
    else Falla SQL
        A->>M: ROLLBACK
        A-->>E: Propagar error
        E-->>U: Mensaje de error
    end
```

Dos pestañas leen la versión 1. La primera guarda y el registro pasa a versión 2. La segunda intenta guardar con versión 1. La condición SQL impide sobrescribir el dato nuevo. El servidor distingue un conflicto de un dispositivo eliminado. El bloqueo de fila protege las copias dentro de la transacción. La comparación de versiones protege el intervalo en que el usuario tenía el formulario abierto.

El alta obtiene el identificador generado y guarda la copia posterior. En una baja queda la copia anterior. Las ediciones y cambios de estado conservan ambas. Si falla el registro de actividad dentro de la transacción, se revierte la escritura. La conexión se libera al terminar.

Los favoritos pertenecen al almacenamiento local del navegador. El servidor registra cada aviso recibido con el nombre consultado en la base, sin incrementar la versión del equipo. Esa operación no puede garantizar atomicidad entre el almacenamiento del navegador y MySQL. El historial compartido carece de identidad de usuario. Su finalidad es explicar qué se modificó en la vivienda.

La consulta ordena por id descendente y solicita 21 filas. Entrega hasta 20 y usa la restante para calcular hayMas. La página siguiente usa el último id recibido como límite exclusivo. El servidor registra UTC y el navegador muestra hora local. Por ejemplo, las 21:02 UTC del 18 de diciembre corresponden a las 16:02 en Lima y las 18:02 en Buenos Aires.

### Hora local y preferencias

La base guarda `UTC_TIMESTAMP()` en `fecha`. Al consultar, el servidor calcula los segundos transcurridos desde el inicio de 1970 y los multiplica por mil. El navegador recibe un instante en milisegundos y aplica su zona horaria. Un docente en Argentina y un alumno en Perú pueden ver horas distintas para un único movimiento.

![Actividad en Safari con valores anteriores y posteriores](img/safari.png)

*Figura 4. La cortina pasó de 75 % a 33 %, la luz principal de 65 % a 77 % y la luz de cocina de apagada a encendida. Los movimientos aparecen del más reciente al más antiguo.*

Al pulsar el corazón, la aplicación espera la confirmación de la API antes de actualizar el conjunto de favoritos. La clave `savia.favoritos` de localStorage conserva los identificadores y el evento `storage` permite sincronizar las pestañas del mismo origen. Si el navegador rechaza el almacenamiento, la selección queda disponible durante la sesión de esa pestaña. Un favorito de localhost y otro de la instancia remota pertenecen a orígenes distintos.

El [detalle de actividad](savia/actividad.md) complementa este recorrido.

<a id="api"></a>

## 6. Contrato HTTP

Las rutas se resuelven sobre el mismo origen que la interfaz. Las solicitudes con cuerpo utilizan application/json. Los identificadores de ejemplo deben sustituirse por los de la instalación.

| Método | Ruta | Entrada o ejemplo | Éxito |
|---|---|---|---|
| GET | /health | Sin parámetros | 200, estado y mensaje |
| GET | /devices | Sin parámetros | 200, colección |
| GET | /devices/1 | ID positivo | 200, dispositivo |
| GET | /types | Sin parámetros | 200, catálogo de escalas |
| GET | /rooms | Sin parámetros | 200, ambientes |
| POST | /devices | Cuerpo de alta indicado abajo | 201, dispositivo y Location |
| PUT | /devices/7 | Datos completos del alta más la versión vigente | 200, edición |
| PATCH | /devices/7/state | `{"state":0.4,"version":1}` | 200, estado actualizado |
| DELETE | /devices/7?version=2 | Versión vigente en la consulta | 200, confirmación |
| GET | /activity?before=21 | before opcional | 200, registros y hayMas |
| POST | /devices/7/favorite | `{"favorite":true}` | 201, id y favorite |

Ejemplo de alta para un ventilador de nivel 3 en Terraza.

```json
{
  "name": "Ventilador de prueba",
  "description": "Demostración del control de velocidad",
  "type": 3,
  "room_id": 4,
  "state": 0.6
}
```

Las filas de la tabla son ejemplos independientes. Para ejecutar varias escrituras sobre el mismo dispositivo, leer la versión devuelta antes de enviar la siguiente. Una eliminación impide posteriores operaciones sobre el mismo identificador.

### Caso reproducible en una instalación local

En PowerShell, con Savia en ejecución, el siguiente ejemplo crea un ventilador de prueba y usa la versión devuelta por el servidor para cambiar su velocidad de 3 a 2. Conviene ejecutarlo una sola vez sobre una base de pruebas.

```powershell
$base = "http://localhost:8000"
$datos = @{
    name = "Ventilador de laboratorio"
    description = "Prueba local de velocidad"
    type = 3
    room_id = 4
    state = 0.6
} | ConvertTo-Json
$equipo = Invoke-RestMethod -Method Post -Uri "$base/devices" -ContentType "application/json" -Body $datos
$ruta = "$base/devices/$($equipo.id)"
$cambio = @{ state = 0.4
    version = $equipo.version } | ConvertTo-Json
$actual = Invoke-RestMethod -Method Patch -Uri "$ruta/state" -ContentType "application/json" -Body $cambio
$actual | Format-List id,name,state,version
Invoke-RestMethod -Uri "$base/activity" | ConvertTo-Json -Depth 5
```

En ausencia de otras escrituras sobre el mismo equipo, la versión pasa de 1 a 2. Para reproducir el conflicto, repetir únicamente la línea que envía PATCH conservando el cuerpo anterior. La API debe responder 409 y mantener el nivel 2. Para cerrar el ensayo, eliminar desde el tablero el ventilador creado y comprobar que su historial siga visible.

### Validación y errores

[validaciones.js](../src/backend/validaciones.js) comprueba nombre y descripción con contenido, longitudes máximas, identificadores enteros, versión positiva y estado finito entre 0 y 1. El servidor comprueba también la existencia de las referencias y la escala del tipo.

| Código | Situación | Acción del cliente |
|---|---|---|
| 400 | Campos inválidos o id como abc | Corregir los campos señalados. |
| 404 | Ruta desconocida o dispositivo ausente | Revisar la ruta o actualizar la lista. |
| 409 | Versión desactualizada | Volver a leer antes de decidir qué guardar. |
| 413 | Solicitud demasiado grande | Reducir el cuerpo. |
| 500 | Fallo interno de procesamiento | Consultar registros del backend. |
| 503 | Servicio de base de datos indisponible | Recuperar MySQL y consultar el estado. |

Una solicitud sin respuesta deja un resultado incierto. Repetir un alta a ciegas puede duplicarla. El cliente conserva el borrador cuando corresponde y vuelve a consultar el servidor. Si el backend está detenido, el navegador puede comunicar un fallo de conexión sin recibir un código HTTP.

### Recuperación de un envío interrumpido

```mermaid
flowchart TD
    A["Enviar operación"] --> B{"Resultado"}
    B -->|"Éxito"| C["Actualizar el tablero"]
    B -->|"400 con campos"| D["Mantener el formulario abierto"]
    B -->|"404, 409, fallo del servidor o sin respuesta"| E["Conservar borrador de alta o edición"]
    E --> F{"¿Se pudo consultar la vivienda?"}
    F -->|"Sí"| G["Revisar el estado recibido"]
    F -->|"No"| H["Ofrecer Reintentar"]
    H -->|"Nueva consulta"| F
```

El borrador se guarda en memoria. Cerrar la pestaña o recargarla puede descartarlo. El reintento vuelve a consultar los datos y permite comprobar qué alcanzó a guardar el servidor antes de volver a editar.

<a id="pruebas"></a>

## 7. Pruebas y límites de la evidencia

| Entorno | Evidencia | Alcance |
|---|---|---|
| Windows y Docker Desktop con motor Linux sobre WSL 2 | Clon temporal, carga, filtros, favoritos, fallos y recuperación. Compilación estricta y confirmación de baja en las pruebas locales posteriores. | No se contó WSL como instalación independiente de Ubuntu. |
| macOS 26.3.2, Apple Silicon, Safari | Clon 4077cdb, seis dispositivos, cambios e historial. | Prueba anterior a los últimos ajustes. |
| Ubuntu 24.04.5 LTS x86_64 en DigitalOcean | Clon 41397b1, cuatro servicios, cuatro tablas, health 200, navegador externo y cambios comunicados desde 4G. | Instalación limpia de la revisión publicada durante la prueba. |

En Ubuntu se usaron Git 2.43.0, Docker 29.1.3, Compose 2.40.3 y Buildx 0.30.1. El Droplet de NYC3 tenía una CPU virtual, 1,9 GiB de memoria reconocida y 46 GiB libres antes de instalar Docker. Una muestra inicial de docker stats registró 65,80 MiB para Node, 45,26 para phpMyAdmin, 216 para MySQL y 130,90 para TypeScript. La suma fue 457,96 MiB. El sistema informó 1,2 GiB disponibles. Esta medición describe el arranque, sin pruebas de carga simultánea.

### Comprobaciones reproducibles

Ejecutar en la raíz con los servicios activos.

```sh
docker compose ps
docker compose exec ts-compiler tsc --project /workspace --noEmit --strict
docker compose exec node-backend node --check src/index.js
docker compose exec node-backend node --check src/actividad.js
docker compose exec node-backend node --check src/validaciones.js
```

| Prueba local | Resultado esperado |
|---|---|
| Consultar /nada y /devices/abc | 404 y 400 respectivamente, con mensaje en JSON. |
| Guardar un formulario vacío | Campos señalados y sin alta. |
| Abrir la misma edición en dos pestañas y guardar valores distintos en orden | La segunda escritura desactualizada recibe 409. |
| Crear un equipo, cambiarlo de ambiente y eliminarlo | El historial conserva el equipo borrado y el cambio de ambiente. |
| Detener mysql-server en una copia de prueba y volver a iniciarlo | health informa indisponibilidad y luego recuperación. Comparar los datos antes y después. |

<a id="despliegue"></a>

## 8. Despliegue y límites de operación

### Despliegue en DigitalOcean

El 18 de diciembre de 2026 se instaló la revisión `41397b1` desde la rama `master` en un servidor Ubuntu recién creado. Se clonó el repositorio en `/opt/savia-daw-fiuba` y se ejecutó `docker compose up -d`. El acceso desde la red móvil permitió comprobar que el tablero respondía fuera de la red local del equipo de desarrollo.

| Comprobación | Resultado observado |
|---|---|
| Inicio de Compose | Cuatro contenedores activos y MySQL en estado saludable. |
| Consulta local desde Ubuntu | GET /health respondió HTTP 200 y estado ok. |
| Inspección antes de abrir la interfaz | SHOW TABLES enumeró DeviceTypes, Rooms, Devices y DeviceActivity. |
| Consulta externa | La API devolvió seis dispositivos iniciales y una primera página de actividad vacía. |
| Prueba desde otra red | Se informó acceso y modificación de estados mediante datos móviles 4G. |

El panel del proveedor mostraba una tarifa de USD 12 mensuales para el tamaño elegido en la fecha de la prueba. El costo corresponde al servidor de demostración. La instalación local no requiere una cuenta en DigitalOcean.

### Límites de la demostración

La instancia de evaluación acepta HTTP público sin autenticación. Cualquier visitante puede modificar los dispositivos compartidos. Los datos de demostración son ficticios. Para operar una vivienda real se requerirían, entre otras medidas, HTTPS, autenticación, autorización, gestión de secretos, copias verificadas y una política de conservación de actividad. Consultar el [procedimiento de instalación y retiro](manual_uso.md#6-digitalocean).
