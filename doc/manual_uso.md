# ![Savia](../src/frontend/static/savia/img/simbolo.svg) Savia · Manual de uso

**Desarrollo de Aplicaciones Web · CEIoT · FIUBA · 12.ª cohorte · 2026**

**Alumno** André Paolo Rojas Chacón · **Docente** Matías Ramos

[Inicio](../README.md) · [Documentación técnica](documentacion_tecnica.md) · [DigitalOcean](#6-digitalocean)

Para probar Savia con datos propios, seguí el apartado 1. Si recibiste el enlace de la demostración por correo, consultá el [acceso remoto](#6-digitalocean) y seguí desde el apartado 2 con la dirección recibida. La demostración es compartida. Usá datos ficticios y modificá únicamente equipos de prueba.

[Instalación](#1-instalación-local) · [Controles](#2-primer-acceso-y-controles) · [Dispositivos](#3-administrar-dispositivos) · [Vista móvil](#4-uso-desde-una-pantalla-pequeña) · [Reinicio](#5-apagado-y-reinicio) · [Ayuda](#7-solución-de-problemas)

## 1. Instalación local

### Preparar la computadora

Instalá [Git](https://git-scm.com/downloads) para descargar el proyecto y [Docker Desktop](https://www.docker.com/products/docker-desktop/) para ejecutar sus servicios en Windows o macOS. Abrí Docker Desktop y esperá a que el motor esté en ejecución. En Windows usá contenedores Linux. El ejemplo utiliza PowerShell. En macOS podés ejecutar los comandos de Git y Docker desde Terminal.

Abrí una terminal y ejecutá cada línea con Enter. Copiá solamente los comandos de los bloques.

```sh
git --version
docker --version
docker compose version
```

![01. Versiones comprobadas en Windows](img/manual/01-requisitos.png)

Las versiones pueden variar. La captura también muestra la variante `docker-compose` con guion. Durante el recorrido basta con usar una de las dos variantes.

### Descargar el proyecto

Elegí una carpeta donde quieras conservar el proyecto y abrí allí la terminal. Si ya existe una carpeta llamada savia-daw-fiuba, elegí otra ubicación para la copia nueva.

```sh
git clone https://github.com/paolorch/savia-daw-fiuba.git
cd savia-daw-fiuba
```

![02. Descarga del repositorio en una carpeta temporal de prueba](img/manual/02-clonacion.webp)

Para documentar la instalación se eligió una carpeta temporal llamada **Savia-Manual-2026**. Con los comandos anteriores, Git utiliza el nombre **savia-daw-fiuba**. En ambos casos, la carpeta que abriste debe contener `docker-compose.yml`. En PowerShell podés comprobarlo con `Get-ChildItem` y en macOS con `ls`.

![03. Carpeta raíz del proyecto](img/manual/03-estructura.webp)

La carpeta **db** contiene la inicialización de MySQL, **src** reúne el código y **doc** contiene las guías. La revisión que aparece al pie de la imagen identifica la copia usada durante la prueba. Puede cambiar con las siguientes entregas.

### Arrancar los servicios

```sh
docker-compose up
```

Si tu instalación reconoce la variante sin guion, usá `docker compose up`. En el primer arranque se descargan las imágenes necesarias, se construye el backend, se prepara la base de datos y se compila la interfaz. Esperá el mensaje **Savia está lista**.

![04. MySQL saludable y mensaje de disponibilidad](img/manual/04-arranque.webp)

Dejá abierta la terminal. Mientras muestra los registros, podés trabajar en el navegador. Al final del recorrido se explica cómo detener los servicios.

## 2. Primer acceso y controles

Si instalaste Savia en tu computadora, abrí [http://localhost:8000](http://localhost:8000). Si entrás por la demostración remota, mantené abierta la dirección que recibiste. En una instalación nueva, **Casa del Valle** muestra seis dispositivos y cuatro ambientes. La cantidad de corazones marcados puede variar si el navegador conserva preferencias anteriores.

![05. Tablero inicial de Casa del Valle](img/manual/05-tablero.webp)

Para comprobar la conexión con la base de datos en la instalación local, abrí [el estado del servicio](http://localhost:8000/health) en otra pestaña. La respuesta esperada contiene **Servicio disponible**. Volvé a la pestaña de Savia para continuar.

![06. Respuesta del servicio disponible](img/manual/06-salud.webp)

### Encontrar un dispositivo

Escribí **luz** en el buscador. Se comparan el nombre y la descripción. El contador **3 de 6** indica cuántos equipos coinciden entre los seis disponibles.

![07. Tres coincidencias al buscar luz](img/manual/07-busqueda.webp)

Conservá la búsqueda y elegí **Cocina**. Queda una sola tarjeta porque ambos criterios se aplican juntos. Pulsá **Limpiar filtros** para recuperar la vista completa.

![08. Luz de cocina como único resultado](img/manual/08-ambiente.webp)

### Cambiar y comprobar los estados

Pulsá el interruptor de la luz de cocina para encenderla y el de la luz de lectura para apagarla. En los reguladores, arrastrá el círculo y soltalo al llegar al valor elegido. En este recorrido se ajustaron la intensidad al 40 %, la apertura al 30 % y el aire acondicionado a 19 °C. El ventilador permaneció en el nivel 3 de 5.

![09. Tablero después de modificar cinco equipos](img/manual/09-controles.webp)

Actualizá la página y comprobá que los valores se conservan. Abrí **Actividad**. El movimiento más reciente aparece arriba y la flecha separa el valor anterior del nuevo. La fecha y la hora se presentan en la zona del navegador. En la captura, GMT−5 corresponde a la hora de Perú.

![10. Cinco cambios de estado con hora local](img/manual/10-actividad.webp)

### Guardar favoritos

Cerrá el historial con **×**. Marcá el corazón de Luz principal, Luz de cocina y Aire acondicionado si todavía está vacío. Elegí **Favoritos** para ver la selección. Volvé a pulsar un corazón para quitarlo de la lista. Esta acción conserva el equipo en la vivienda.

![11. Tres equipos seleccionados como favoritos](img/manual/11-favoritos.webp)

Los favoritos pertenecen al navegador. Otro navegador o una sesión privada pueden mostrar una selección diferente.

## 3. Administrar dispositivos

### Agregar un congelador

Volvé a **Mi hogar** y pulsá **Agregar dispositivo**. Si intentás guardar sin nombre ni descripción, el formulario señala ambos campos. Completalos y pulsá **Guardar** para validar de nuevo. Los avisos de un intento anterior pueden seguir visibles mientras escribís.

![12. Campos obligatorios pendientes](img/manual/12-validacion.webp)

Para repetir la prueba, escribí **Congelador auxiliar** y la descripción **Conservación de alimentos congelados**. Elegí **Cocina** y luego el tipo **Congelador**. El formulario presenta una escala de −25 a 0 °C. Ajustala a **−18 °C**.

![13. Alta con temperatura negativa](img/manual/13-alta.webp)

Pulsá **Guardar** una sola vez. El contador cambia a **7 de 7** y aparece la nueva tarjeta. Si no la encontrás, revisá los filtros.

![14. Séptimo dispositivo agregado en Cocina](img/manual/14-agregado.webp)

### Buscar por texto o por tipo

Escribí **Congelador** en la búsqueda. Esta prueba encuentra el término en el nombre del equipo.

![15. Búsqueda de texto con el selector en Todos los tipos](img/manual/15-buscar-congelador.webp)

Pulsá **Limpiar filtros** y elegí **Congelador** en el selector **Todos los tipos**. El resultado coincide con el anterior, pero este filtro también encontraría un congelador llamado *Reserva* aunque su descripción no mencionara la palabra buscada.

![16. Selección de Congelador en el catálogo de tipos](img/manual/16-tipo.webp)

### Editar y cambiar de ambiente

Pulsá el lápiz de la tarjeta. Cambiá el nombre a **Congelador principal**, la descripción a **Conservación de alimentos y bebidas**, el ambiente a **Terraza** y la temperatura a **−15 °C**. Mantené el tipo Congelador.

![17. Formulario de edición antes de guardar](img/manual/17-edicion.webp)

Guardá, limpiá los filtros y elegí **Terraza**. El congelador ahora figura junto al ventilador. El total de la vivienda sigue siendo siete.

![18. Dos equipos en Terraza](img/manual/18-terraza.webp)

En **Actividad**, la edición reúne los cuatro cambios en una entrada. Debajo se conserva el alta original en Cocina.

![19. Nombre, descripción, ambiente y temperatura anteriores y nuevos](img/manual/19-cambios.webp)

### Eliminar el dispositivo de prueba

Cerrá el historial, abrí el lápiz del congelador y pulsá **Eliminar**. Revisá el nombre. Si seleccionaste otro equipo, pulsá **Cancelar**. Para completar el recorrido, confirmá la eliminación de **Congelador principal**. La acción es definitiva.

![20. Confirmación de eliminación](img/manual/20-confirmacion.webp)

Abrí **Actividad**. El historial conserva la baja, la edición y el alta. Eliminar la tarjeta devuelve la vivienda a seis dispositivos. El historial permite consultar los datos anteriores, pero no restaura el equipo.

![21. Secuencia completa del congelador](img/manual/21-baja.webp)

## 4. Uso desde una pantalla pequeña

Al reducir el ancho del navegador, las tarjetas se ordenan en una columna. El botón **+** abre el formulario y el reloj con flecha abre **Actividad**. Las tres vistas corresponden a la simulación móvil en Chrome.

| Tablero | Alta | Actividad |
|---|---|---|
| ![22. Tablero móvil](img/manual/22-movil.webp) | ![23. Formulario móvil](img/manual/23-formulario.webp) | ![24. Historial móvil](img/manual/24-historial.webp) |

Deslizá la pantalla para ver las demás tarjetas. Dentro del historial, desplazate hacia abajo para consultar los movimientos anteriores. Si hay más páginas, pulsá **Ver anteriores**.

## 5. Apagado y reinicio

Cerrar la pestaña del navegador deja Savia en ejecución. Para detener una instalación propia, identificá cómo la iniciaste. Si usás la demostración compartida, basta con cerrar la pestaña.

| Cómo iniciaste Savia | Cómo detenerla |
|---|---|
| Con `docker-compose up`, viendo los registros en la terminal | Volvé a esa terminal, presioná **Ctrl+C** una vez y esperá a que reaparezca el indicador de comandos. |
| Con `docker-compose up -d`, en segundo plano | Abrí una terminal en la carpeta del proyecto y ejecutá `docker-compose stop`. |

### Volver a iniciar la misma vivienda

Usá la misma carpeta donde hiciste la instalación. Si abriste otra terminal, comprobá que allí se encuentre `docker-compose.yml`. Ejecutá estas dos líneas en orden.

```sh
docker-compose up -d
docker-compose ps
```

La opción `-d` deja los servicios en segundo plano y devuelve el control de la terminal. Buscá cuatro filas en estado **Up**. Cuando MySQL indique **healthy**, abrí el tablero. Si todavía dice **starting**, esperá unos segundos y repetí el segundo comando.

![25. Reinicio en segundo plano y estado de los cuatro servicios](img/manual/25-reinicio.webp)

### Verificar que los cambios se conservaron

Actualizá la página con **F5** en Windows o **⌘ + R** en macOS. En **Mi hogar**, limpiá los filtros y comprobá que queden seis dispositivos. Abrí **Actividad** y compará las fechas y los valores con la captura 21.

![26. Historial de la vivienda consultado después del reinicio](img/manual/26-persistencia.webp)

En la prueba, el alta de las 20:34:40, la edición de las 20:41:19 y la eliminación de las 20:43:42 conservaron sus horarios originales. El congelador quedó fuera del tablero y sus tres movimientos siguieron disponibles.

**Conservá la carpeta `db/data`**. Allí se guardan los datos de MySQL de esta instalación. Una copia nueva descargada de GitHub inicia otra base. Los corazones, en cambio, dependen del navegador.

## 6. DigitalOcean

### Entrar como visitante

Abrí la dirección enviada por correo durante la evaluación. No hace falta instalar herramientas, crear una cuenta ni conectarse por SSH. El acceso se probó desde una computadora y también mediante datos móviles 4G.

La demostración utiliza **HTTP sin cifrado**. El navegador puede indicar «No seguro». Conservá el puerto `8000` de la dirección recibida y usá únicamente datos ficticios. Cualquier visitante puede cambiar los dispositivos compartidos. Para repetir el recorrido sin afectar a otros usuarios, elegí la instalación local.

Desde el teléfono, `localhost` apunta al propio teléfono. Para usar el servidor remoto, abrí el enlace recibido. Para consultar su estado, agregá `/health` al final de la dirección base. Si la instancia temporal fue retirada, seguí el apartado 1.

### Reproducir el despliegue como administrador

Este procedimiento es opcional. Solo lo necesita quien vaya a administrar otra instancia. La prueba usó un Droplet de NYC3 con Ubuntu 24.04 LTS x64, una CPU virtual, 2 GB de RAM y 50 GB de almacenamiento. El panel mostró USD 12 al mes para esa configuración en la fecha de la prueba.

1. En DigitalOcean elegí **Create → Droplets**. Seleccioná Ubuntu, el tamaño de máquina, IPv4 pública y autenticación mediante una llave SSH cuya clave privada conserves. Revisá el costo antes de crear el recurso.
2. En **Networking → Firewalls**, asociá el firewall al Droplet. Permití TCP 22 únicamente desde la IPv4 pública del administrador con sufijo /32. Para una prueba privada, restringí también TCP 8000 a las direcciones autorizadas. Abrir ese puerto a todas las IPv4 permite que cualquier persona consulte y modifique los datos de la demostración. Conservá la salida necesaria para descargar los paquetes. Mantené cerrados 3306 y 8001 al público.
3. Desde PowerShell reemplazá los dos valores de ejemplo por la ruta de tu clave privada y la IPv4 del servidor. Comprobá la huella del servidor con la consola del proveedor antes de aceptar la primera conexión.

```powershell
ssh -i "RUTA_DE_LA_CLAVE_PRIVADA" root@IP_DEL_SERVIDOR
```

Cuando la terminal muestre el nombre del servidor, los siguientes comandos se ejecutan en Ubuntu. La instalación de prueba utilizó la cuenta root de aprovisionamiento.

```bash
apt-get update && apt-get install -y docker.io docker-compose-v2 docker-buildx
systemctl enable --now docker
systemctl is-active docker
docker --version
docker compose version
docker buildx version
git --version
```

Si falta Git, instalalo con `apt-get install -y git`. Cuando Docker indique active, descargá el proyecto en el servidor.

```bash
cd /opt
git clone https://github.com/paolorch/savia-daw-fiuba.git
cd savia-daw-fiuba
git log --oneline -1
docker compose up -d
docker compose ps
docker compose logs --tail=30 node-backend
curl -i http://localhost:8000/health
```

Con la opción `-d` los contenedores quedan en segundo plano. Podés cerrar SSH tras verificar el arranque. El mensaje general sobre mantener abierta la terminal corresponde a la ejecución en primer plano. Buscá cuatro servicios activos, MySQL healthy y HTTP 200. Desde tu computadora usá la IP pública del Droplet en lugar de localhost.

### Comprobar el acceso y finalizar la prueba

Desde otra red, abrí en el navegador la dirección formada por `http://`, la IPv4 pública asignada y `:8000`. Si administrás esta instancia, probá un cambio de estado y consultá **Actividad**. En la terminal remota podés escribir `exit` para salir de SSH. Los contenedores iniciados en segundo plano seguirán disponibles.

Al terminar la evaluación, retirale el acceso público a la instancia y guardá los datos que necesites conservar. Si el servidor se creó exclusivamente para esta prueba, revisá su nombre antes de destruirlo desde el panel del proveedor. Comprobá también los recursos asociados y la facturación. Detener los contenedores deja el servidor contratado.

## 7. Solución de problemas

| Qué ocurre | Qué hacer |
|---|---|
| La terminal no reconoce `docker-compose` | Probá `docker compose version`. Si muestra una versión, usá `docker compose` en los comandos del manual. |
| Aparece *Cannot connect to the Docker daemon* | Abrí Docker Desktop y esperá a que el motor esté disponible. En Ubuntu comprobá `systemctl is-active docker`. |
| Compose no encuentra su archivo de configuración | Entrá en la carpeta que contiene `docker-compose.yml`. |
| El puerto 8000 u 8001 ya está ocupado | Consultá `docker ps`. Si hay otra copia de Savia en ejecución, detenela desde su propia carpeta antes de iniciar la nueva. |
| La terminal sigue mostrando mensajes | En primer plano es normal. Buscá **Savia está lista** y abrí el navegador. |
| El tablero indica que no pudo conectarse | Verificá el estado de los servicios y consultá `/health`. Cuando responda **Servicio disponible**, pulsá **Reintentar**. |
| Falta una tarjeta después de editarla | Volvé a **Mi hogar** y pulsá **Limpiar filtros**. Comprobá si cambió de ambiente o tipo. |
| La aplicación avisa que otra pestaña modificó el equipo | Revisá el valor actualizado antes de guardar otra vez. Evitá sobrescribir un cambio que querés conservar. |
| Se perdió la conexión mientras guardabas | Consultá primero el tablero y **Actividad**. El cambio pudo haberse guardado aunque se perdiera la respuesta. |
| El servidor remoto responde por SSH pero la web no abre | Comprobá la dirección recibida, el puerto 8000, la regla del firewall y el estado de los contenedores. |

Si el problema continúa, desde la carpeta del proyecto consultá las últimas líneas de los servicios.

```sh
docker compose ps
docker compose logs --tail=50 mysql-server node-backend ts-compiler
```

Al pedir ayuda, indicá qué acción realizaste, qué esperabas ver y qué mensaje apareció. Antes de compartir capturas, ocultá contraseñas, claves privadas y direcciones de acceso reservadas.

[Volver al inicio del proyecto](../README.md) · [Consultar arquitectura, API y pruebas](documentacion_tecnica.md)
