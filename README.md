# ![Símbolo de Savia](src/frontend/static/savia/img/simbolo.svg) Savia · Casa del Valle

**Trabajo final de Desarrollo de Aplicaciones Web · CEIoT · FIUBA · 12.ª cohorte · 2026**

**Alumno** André Paolo Rojas Chacón · **Docente** Matías Ramos

Savia es una aplicación web para administrar los dispositivos de una vivienda simulada desde una computadora o un celular. Desde el mismo tablero se puede encender una luz, regular una cortina, cambiar un dispositivo de ambiente y consultar qué cambió en la casa durante el día.

[Instalación rápida](#instalación-rápida) · [Manual de uso](doc/manual_uso.md) · [Documentación técnica](doc/documentacion_tecnica.md) · [Historial de cambios](CHANGELOG.md)

![Casa del Valle en Safari. El tablero inicial muestra seis dispositivos distribuidos en cuatro ambientes.](doc/img/portada.png)

## Por qué Savia

Vivo en Huancayo, en el valle del Mantaro. Cuando empecé a pensar en la identidad de la aplicación, quería un nombre corto que pudiera funcionar como marca. Pensé en la vegetación que me rodea y en la savia que circula por las plantas. Me gustó la idea de asociarla con la información que circula entre los dispositivos de una casa y el tablero desde el que se controlan.

De ahí surgieron el nombre **Savia**, la paleta de verdes y el paisaje de **Casa del Valle**. Elegí Huancayo como ubicación de la vivienda para darle al proyecto una referencia personal.

## Qué permite hacer

| Función | En el tablero |
|---|---|
| Controlar dispositivos | Encender luces y enchufes, regular intensidad y apertura, elegir la velocidad del ventilador o ajustar la temperatura del aire acondicionado y del congelador. |
| Administrar la vivienda | Agregar, editar y eliminar dispositivos. Cambiar su tipo y ambiente o dejarlos sin ambiente asignado. Antes de eliminar, se muestra el nombre del equipo y se pide confirmación. |
| Encontrar un equipo | Buscar por nombre o descripción y combinar la búsqueda con filtros de ambiente y tipo. El contador indica cuántos resultados coinciden. |
| Guardar favoritos | Marcar con un corazón los equipos más usados. Cada navegador conserva su propia selección. |
| Consultar la actividad | Revisar altas, ediciones, bajas, cambios de estado y acciones sobre favoritos. Los eventos muestran fecha y hora local del visitante. |
| Recuperarse de un error | Corregir campos inválidos, reintentar una consulta y detectar si otra pestaña modificó el dispositivo antes de guardar. |

## Instalación rápida

Se necesitan Git y Docker con Compose. En Windows y macOS, iniciar Docker Desktop y esperar a que el motor esté disponible. En Linux, comprobar que el servicio Docker esté activo.

Desde una terminal, ejecutar las siguientes líneas en orden.

```sh
git clone https://github.com/paolorch/savia-daw-fiuba.git
cd savia-daw-fiuba
docker-compose up
```

Si el equipo tiene Compose integrado en Docker, usar `docker compose up` en la última línea. La primera ejecución descarga las imágenes, prepara MySQL y compila el frontend. El proyecto incluye los datos de ejemplo y puede probarse sin dispositivos físicos.

Cuando aparezca **Savia está lista**, mantener abierta la terminal y entrar en [http://localhost:8000](http://localhost:8000). Para detener los servicios en primer plano, presionar **Ctrl+C**.

| Acceso local | Para qué sirve |
|---|---|
| [Savia](http://localhost:8000) | Abrir el tablero de la vivienda. |
| [Estado del servicio](http://localhost:8000/health) | Comprobar la disponibilidad del backend y la base de datos. |
| [phpMyAdmin](http://localhost:8001) | Inspeccionar las tablas de la instalación local. |

El [manual de uso](doc/manual_uso.md) acompaña la instalación paso a paso y explica cómo resolver problemas de arranque.

## Primer recorrido

Una instalación nueva incluye **6 dispositivos, 4 ambientes y 7 tipos de dispositivo**. Para comprobar el funcionamiento completo en pocos pasos, se puede hacer esta prueba.

1. Buscar **luz**, ajustar la intensidad de **Luz principal** y recargar la página. El valor guardado debe conservarse.
2. Limpiar los filtros y agregar un ventilador de prueba en **Terraza**. Seleccionar la velocidad **3 de 5**.
3. Marcarlo como favorito, entrar en **Favoritos** y usar el lápiz para trasladarlo a **Sala**.
4. Eliminar únicamente el ventilador de prueba. Abrir **Actividad** y consultar el cambio de ambiente y la baja. El historial conserva el nombre del equipo después de eliminarlo.

## Cómo funciona

El navegador consulta los dispositivos, los ambientes y los tipos al abrir la página. Cada tipo determina qué control se muestra y en qué unidad. Por ejemplo, un estado de `0.6` representa una apertura del **60 %** en una cortina y una velocidad de **3 de 5** en un ventilador.

| Componente | Implementación |
|---|---|
| Interfaz | TypeScript, HTML y CSS. La clase abstracta `Tarjeta` y sus implementaciones `Interruptor` y `Regulador` permiten representar controles distintos a partir del catálogo. |
| Diseño adaptable | Materialize aporta la grilla, el indicador de progreso y los avisos de `M.toast`. El formulario usa un diálogo HTML nativo con confirmación de eliminación integrada. |
| Comunicación | `FrameWork` y `ResponseListener` gestionan las solicitudes asíncronas. El tablero actualiza los datos sin recargar toda la página. |
| API | Node.js y Express sirven la interfaz, validan las solicitudes y devuelven mensajes de error en JSON con el código HTTP correspondiente. |
| Persistencia | MySQL 5.7 almacena tipos, ambientes, dispositivos e historial. Las escrituras de dispositivos y su registro de actividad comparten una transacción. |
| Ejecución | Docker Compose coordina el compilador de TypeScript, el backend, MySQL y phpMyAdmin. |

Si dos pestañas intentan guardar cambios sobre la misma versión de un dispositivo, el servidor acepta la primera escritura y responde **HTTP 409** a la segunda. Así se evita perder un cambio realizado mientras otra persona tenía abierto el formulario.

La [documentación técnica](doc/documentacion_tecnica.md) incluye los diagramas de arquitectura, clases, modelo de datos y secuencia de escritura, además del contrato de la API y las pruebas realizadas.

## Plataformas probadas

| Entorno | Pruebas realizadas |
|---|---|
| **Windows** · Docker Desktop con WSL 2 | Instalación desde un clon limpio, controles, filtros, favoritos, historial, vista móvil y recuperación ante interrupciones del backend y de MySQL. |
| **MacBook** · macOS 26.3.2 · Apple Silicon | Instalación desde GitHub con Docker Desktop, carga de los seis dispositivos en Safari, cambios de estado y consulta del historial. |
| **Ubuntu 24.04 LTS** · DigitalOcean · x86_64 | Despliegue desde un clon limpio con Docker Compose, verificación de las cuatro tablas, consulta de la API y cambios desde una conexión móvil 4G. |

Las pruebas se realizaron en distintas etapas del desarrollo. La documentación técnica identifica las revisiones utilizadas y el alcance de cada prueba.

**Demostración remota.** Durante la evaluación se habilitó una instancia temporal en DigitalOcean. La dirección de acceso se comparte por correo con el docente. La demostración funciona por HTTP, sin registro y con datos compartidos. Se recomienda utilizar únicamente datos ficticios.

## Créditos y licencia

Trabajo desarrollado a partir del [proyecto base de la asignatura](https://github.com/mramos88/app-fullstack-base-2026-i11), con material original de [Goto IoT](https://www.gotoiot.com), © 2021. [Licencia MIT](LICENSE).
