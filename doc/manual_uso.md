# ![Savia](../src/frontend/static/savia/img/simbolo.svg) Savia · Manual de uso

**Desarrollo de Aplicaciones Web · CEIoT · FIUBA · 12.ª cohorte · 2026**

**Alumno** André Paolo Rojas Chacón · **Docente** Matías Ramos

[Inicio](../README.md) · [Documentación técnica](documentacion_tecnica.md) · [DigitalOcean](#6-digitalocean)

**Instalación local.** Para utilizar Savia en una computadora con una base de datos propia, se sigue el procedimiento del apartado 1.

**Demostración remota.** Para acceder a la vivienda de prueba, se utiliza el enlace recibido por correo y se siguen las instrucciones de [acceso remoto](#6-digitalocean). El recorrido por el tablero comienza en el apartado 2. Como la vivienda es compartida, se deben utilizar datos ficticios y modificar únicamente los dispositivos de prueba.

[Instalación](#1-instalación-local) · [Controles](#2-primer-acceso-y-controles) · [Dispositivos](#3-administrar-dispositivos) · [Vista móvil](#4-uso-desde-una-pantalla-pequeña) · [Reinicio](#5-apagado-y-reinicio) · [Ayuda](#7-solución-de-problemas)

## 1. Instalación local

### Preparar la computadora

La instalación en Windows y macOS requiere [Git](https://git-scm.com/downloads) para descargar el proyecto y [Docker Desktop](https://www.docker.com/products/docker-desktop/) para ejecutar los servicios. Una vez instalado Docker Desktop, se abre la aplicación y se espera a que el motor esté en ejecución. En Windows se utilizan contenedores Linux.

Para comprobar las versiones instaladas, se abre PowerShell en Windows o Terminal en macOS. Se copia cada comando por separado y se presiona **Enter** después de cada línea.

```sh
git --version
docker --version
docker compose version
```

![01. Versiones comprobadas en Windows](img/manual/01-requisitos.png)

Las versiones pueden variar. La captura también muestra la variante `docker-compose` con guion. Durante el recorrido basta con usar una de las dos variantes.

### Descargar el proyecto

La descarga se realiza desde una terminal abierta en la carpeta donde se desea conservar el proyecto. Si ya existe una subcarpeta llamada savia-daw-fiuba, se elige otra ubicación para la nueva copia.

```sh
git clone https://github.com/paolorch/savia-daw-fiuba.git
cd savia-daw-fiuba
```

![02. Descarga del repositorio en una carpeta temporal de prueba](img/manual/02-clonacion.webp)

En la captura se utilizó una carpeta temporal llamada **Savia-Manual-2026**. Con los comandos del ejemplo, Git crea la carpeta **savia-daw-fiuba**. En ambos casos, la presencia del archivo `docker-compose.yml` indica que la terminal se encuentra en la raíz del proyecto. El contenido de la carpeta se consulta con `Get-ChildItem` en PowerShell o con `ls` en macOS.

![03. Carpeta raíz del proyecto](img/manual/03-estructura.webp)

La carpeta **db** contiene los archivos de inicialización de MySQL, **src** reúne el código fuente y **doc** contiene las guías. El identificador al pie de la captura corresponde a la revisión utilizada en la prueba y puede variar en descargas posteriores.

### Arrancar los servicios

```sh
docker-compose up
```

Si la instalación reconoce la variante sin guion, se utiliza `docker compose up`. Durante el primer arranque se descargan las imágenes necesarias, se construye el backend, se prepara la base de datos y se compila la interfaz. El mensaje **Savia está lista** indica que se puede abrir el tablero.

![04. MySQL saludable y mensaje de disponibilidad](img/manual/04-arranque.webp)

En esta modalidad, la terminal permanece abierta y muestra los registros mientras se utiliza Savia desde el navegador. El apartado 5 explica cómo detener los servicios o ejecutarlos en segundo plano.

## 2. Primer acceso y controles

En una instalación local, el tablero se abre en [http://localhost:8000](http://localhost:8000). Para la demostración remota se mantiene la dirección recibida por correo. Una instalación nueva de **Casa del Valle** muestra seis dispositivos y cuatro ambientes. El número de corazones marcados puede variar si el navegador conserva preferencias anteriores.

![05. Tablero inicial de Casa del Valle](img/manual/05-tablero.webp)

Para comprobar la conexión con la base de datos local, se abre [el estado del servicio](http://localhost:8000/health) en otra pestaña. La respuesta esperada contiene **Servicio disponible**. El recorrido continúa en la pestaña de Savia.

![06. Respuesta del servicio disponible](img/manual/06-salud.webp)

### Encontrar un dispositivo

Al escribir **luz** en el buscador, se muestran los dispositivos cuyo nombre o descripción contiene ese término. El contador **3 de 6** indica que tres de los seis equipos coinciden con la búsqueda.

![07. Tres coincidencias al buscar luz](img/manual/07-busqueda.webp)

Al seleccionar **Cocina** sin borrar el texto de la búsqueda, solo queda visible la tarjeta **Luz de cocina**. El botón **Limpiar filtros** permite recuperar la vista completa.

![08. Luz de cocina como único resultado](img/manual/08-ambiente.webp)

### Cambiar y comprobar los estados

Para encender la luz de cocina y apagar la luz de lectura, se pulsa el interruptor de cada tarjeta. En los reguladores, se arrastra el círculo hasta el valor deseado y se suelta. En el ejemplo, la intensidad de la luz principal quedó en 40 %, la apertura de la cortina en 30 % y la temperatura del aire acondicionado en 19 °C. El ventilador permaneció en el nivel 3 de 5.

![09. Tablero después de modificar cinco equipos](img/manual/09-controles.webp)

Para comprobar que los cambios se conservaron, se actualiza la página y se revisan los valores de las tarjetas. Al abrir **Actividad**, el movimiento más reciente aparece primero. La flecha separa el valor anterior del nuevo. La fecha y la hora corresponden a la zona horaria del navegador. En la captura, GMT−5 corresponde a la hora de Perú.

![10. Cinco cambios de estado con hora local](img/manual/10-actividad.webp)

### Guardar favoritos

El historial se cierra con **×**. Para reproducir el ejemplo, se marca el corazón de **Luz principal**, **Luz de cocina** y **Aire acondicionado** únicamente si aparece vacío. Al seleccionar **Favoritos**, se muestran los tres equipos. Una segunda pulsación sobre el corazón retira el equipo de la lista y lo mantiene en la vivienda.

![11. Tres equipos seleccionados como favoritos](img/manual/11-favoritos.webp)

Los favoritos pertenecen al navegador. Otro navegador o una sesión privada pueden mostrar una selección diferente.

## 3. Administrar dispositivos

### Agregar un congelador

En **Mi hogar**, el botón **Agregar dispositivo** abre el formulario de registro. Si se intenta guardar sin completar el nombre y la descripción, el formulario señala ambos campos. Los avisos pueden permanecer visibles durante la corrección. Al pulsar **Guardar**, se validan nuevamente los datos.

![12. Campos obligatorios pendientes](img/manual/12-validacion.webp)

Para registrar el equipo del ejemplo, se ingresa **Congelador auxiliar** en el campo **Nombre** y **Conservación de alimentos congelados** en **Descripción**. Se selecciona **Cocina** como ambiente y **Congelador** como tipo de dispositivo. El formulario presenta una escala de −25 a 0 °C, en la que se ajusta la temperatura a **−18 °C**.

![13. Alta con temperatura negativa](img/manual/13-alta.webp)

Una vez completado el formulario, se pulsa **Guardar** una sola vez. El contador cambia a **7 de 7** y aparece la nueva tarjeta. Si la tarjeta no está visible, conviene revisar los filtros activos.

![14. Séptimo dispositivo agregado en Cocina](img/manual/14-agregado.webp)

### Buscar por texto o por tipo

Al escribir **Congelador** en el buscador, aparece el equipo recién registrado porque su nombre contiene esa palabra.

![15. Búsqueda de texto con el selector en Todos los tipos](img/manual/15-buscar-congelador.webp)

Para buscar por tipo, primero se pulsa **Limpiar filtros** y luego se selecciona **Congelador** en **Todos los tipos**. En este ejemplo se obtiene el mismo resultado. Sin embargo, el filtro por tipo también permite localizar un congelador llamado *Reserva* aunque su descripción no incluya la palabra buscada.

![16. Selección de Congelador en el catálogo de tipos](img/manual/16-tipo.webp)

### Editar y cambiar de ambiente

El ícono del lápiz abre el formulario de edición. En este ejemplo se cambia el nombre a **Congelador principal**, la descripción a **Conservación de alimentos y bebidas**, el ambiente a **Terraza** y la temperatura a **−15 °C**. Se conserva el tipo **Congelador**.

![17. Formulario de edición antes de guardar](img/manual/17-edicion.webp)

Después de guardar los cambios, se limpian los filtros y se selecciona **Terraza**. El congelador aparece junto al ventilador. La vivienda conserva los siete dispositivos.

![18. Dos equipos en Terraza](img/manual/18-terraza.webp)

En **Actividad**, la edición reúne los cuatro cambios en una entrada. Debajo se conserva el alta original en Cocina.

![19. Nombre, descripción, ambiente y temperatura anteriores y nuevos](img/manual/19-cambios.webp)

### Eliminar el dispositivo de prueba

Una vez cerrado el historial, se selecciona el ícono del lápiz en la tarjeta del congelador y se pulsa **Eliminar**. Antes de confirmar, se verifica el nombre que aparece en el mensaje. Si corresponde a otro equipo, se pulsa **Cancelar**. Para completar el ejemplo, se confirma la eliminación de **Congelador principal**. La acción es definitiva.

![20. Confirmación de eliminación](img/manual/20-confirmacion.webp)

Al volver a **Actividad**, se conservan los registros de alta, edición y eliminación del congelador. El tablero vuelve a mostrar seis dispositivos. El historial permite consultar los datos anteriores, pero no restaurar el equipo eliminado.

![21. Secuencia completa del congelador](img/manual/21-baja.webp)

## 4. Uso desde una pantalla pequeña

Al reducir el ancho del navegador, las tarjetas se ordenan en una columna. El botón **+** abre el formulario y el reloj con flecha abre **Actividad**. Las tres vistas corresponden a la simulación móvil en Chrome.

| Tablero | Alta | Actividad |
|---|---|---|
| ![22. Tablero móvil](img/manual/22-movil.webp) | ![23. Formulario móvil](img/manual/23-formulario.webp) | ![24. Historial móvil](img/manual/24-historial.webp) |

Para ver las demás tarjetas, se desplaza la pantalla hacia abajo. En **Actividad**, el desplazamiento se realiza dentro del historial. Cuando existen más registros, el botón **Ver anteriores** permite consultar la siguiente página.

## 5. Apagado y reinicio

En la demostración compartida basta con cerrar la pestaña del navegador. En una instalación local, los servicios continúan en ejecución al cerrar la pestaña. El procedimiento para detenerlos depende de la modalidad de inicio.

| Modalidad de inicio | Procedimiento de apagado |
|---|---|
| Primer plano con `docker-compose up` | En la terminal que muestra los registros, se presiona **Ctrl+C** una sola vez y se espera a que reaparezca el indicador de comandos. |
| Segundo plano con `docker-compose up -d` | Desde la carpeta del proyecto, se ejecuta `docker-compose stop`. |

### Volver a iniciar la misma vivienda

Para iniciar la misma vivienda, se utiliza la carpeta de la instalación original. Si se abre otra terminal, primero se comprueba que la carpeta actual contenga `docker-compose.yml`. A continuación, se ejecutan los siguientes comandos en orden.

```sh
docker-compose up -d
docker-compose ps
```

La opción `-d` permite ejecutar los servicios en segundo plano y devuelve el control de la terminal. El segundo comando debe mostrar cuatro servicios en estado **Up**. Cuando MySQL indique **healthy**, se puede abrir el tablero. Si aún figura **starting**, se espera unos segundos y se repite el segundo comando.

![25. Reinicio en segundo plano y estado de los cuatro servicios](img/manual/25-reinicio.webp)

### Verificar que los cambios se conservaron

La página se actualiza con **F5** en Windows o **⌘ + R** en macOS. En **Mi hogar**, se limpian los filtros y se verifica que queden seis dispositivos. Luego se abre **Actividad** para comparar las fechas y los valores con la captura 21.

![26. Historial de la vivienda consultado después del reinicio](img/manual/26-persistencia.webp)

En la prueba, el alta de las 20:34:40, la edición de las 20:41:19 y la eliminación de las 20:43:42 conservaron sus horarios originales. El congelador quedó fuera del tablero y sus tres movimientos siguieron disponibles.

**Es importante conservar la carpeta `db/data`**. MySQL almacena allí los datos de la instalación. Una copia nueva del proyecto descargada de GitHub inicia una base independiente. Los favoritos se conservan en el navegador.

## 6. DigitalOcean

### Entrar como visitante

El acceso se realiza desde el navegador mediante el enlace enviado por correo para la evaluación. No se requiere instalar herramientas, crear una cuenta ni establecer una conexión SSH. La demostración se probó desde una computadora y también mediante una conexión móvil 4G.

La demostración utiliza **HTTP sin cifrado**, por lo que el navegador puede mostrar el aviso «No seguro». La dirección de acceso debe incluir el puerto `8000`. Como cualquier visitante puede modificar los dispositivos compartidos, se deben utilizar únicamente datos ficticios. La instalación local permite repetir el recorrido sin afectar a otros usuarios.

En un teléfono, `localhost` hace referencia al propio teléfono. Para acceder al servidor remoto se utiliza el enlace recibido. El estado del servicio se consulta agregando `/health` al final de la dirección base. Si la instancia temporal ya fue retirada, se puede realizar la instalación local descrita en el apartado 1.

### Reproducir el despliegue como administrador

Este procedimiento es opcional. Solo lo necesita quien vaya a administrar otra instancia. La prueba usó un Droplet de NYC3 con Ubuntu 24.04 LTS x64, una CPU virtual, 2 GB de RAM y 50 GB de almacenamiento. El panel mostró USD 12 al mes para esa configuración en la fecha de la prueba.

1. En DigitalOcean se selecciona **Create → Droplets**. Se eligen Ubuntu, el tamaño del servidor, una dirección IPv4 pública y la autenticación mediante una clave SSH. Es necesario conservar la clave privada correspondiente y revisar el costo antes de crear el recurso.
2. En **Networking → Firewalls**, se asocia el firewall al Droplet. El acceso TCP al puerto 22 se limita a la IPv4 pública del administrador con el sufijo /32. Para una prueba privada, también se restringe el puerto TCP 8000 a las direcciones autorizadas. Si se permite el acceso desde cualquier IPv4 a ese puerto, cualquier visitante podrá consultar y modificar los datos de la demostración. Se mantienen las reglas de salida necesarias para descargar los paquetes y se dejan cerrados al público los puertos 3306 y 8001.
3. En el comando de PowerShell se sustituyen los valores de ejemplo por la ruta de la clave privada y la IPv4 del servidor. Antes de aceptar la primera conexión, se compara la huella SSH con la que figura en la consola del proveedor.

```powershell
ssh -i "RUTA_DE_LA_CLAVE_PRIVADA" root@IP_DEL_SERVIDOR
```

Una vez establecida la conexión, el nombre del servidor aparece en la terminal. Los siguientes comandos se ejecutan en Ubuntu. Para la instalación de prueba se utilizó la cuenta root del servidor.

```bash
apt-get update && apt-get install -y docker.io docker-compose-v2 docker-buildx
systemctl enable --now docker
systemctl is-active docker
docker --version
docker compose version
docker buildx version
git --version
```

Si Git no está instalado, se ejecuta `apt-get install -y git`. Una vez confirmado el estado **active** del servicio Docker, se descarga el proyecto en el servidor.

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

Con la opción `-d`, los contenedores se ejecutan en segundo plano. Antes de cerrar la sesión SSH, se comprueba que los cuatro servicios estén activos, que MySQL indique **healthy** y que la consulta de estado devuelva **HTTP 200**. El mensaje de inicio que solicita mantener abierta la terminal corresponde a la ejecución en primer plano.

### Comprobar el acceso y finalizar la prueba

Para verificar el acceso desde otra red, se abre en el navegador la dirección formada por `http://`, la IPv4 pública asignada y `:8000`. La prueba consiste en cambiar el estado de un dispositivo desde el navegador y comprobar que el movimiento aparezca en **Actividad**. La sesión SSH se cierra con `exit`. Los contenedores iniciados en segundo plano permanecen activos.

Al finalizar la evaluación, se deshabilita el acceso público a la instancia y se guardan los datos que se deseen conservar. Si el servidor se creó exclusivamente para esta prueba, se verifica el nombre del Droplet antes de destruirlo desde el panel del proveedor. También se revisan los recursos asociados y la facturación. Detener los contenedores deja el servidor contratado.

## 7. Solución de problemas

| Situación | Procedimiento recomendado |
|---|---|
| La terminal no reconoce `docker-compose`. | Se ejecuta `docker compose version`. Si aparece una versión, se utiliza `docker compose` en los comandos del manual. |
| Aparece *Cannot connect to the Docker daemon*. | Se inicia Docker Desktop y se espera a que el motor esté disponible. En Ubuntu, el estado del servicio se consulta con `systemctl is-active docker`. |
| Compose no encuentra el archivo de configuración. | Se abre la terminal en la carpeta que contiene `docker-compose.yml`. |
| El puerto 8000 u 8001 ya está ocupado. | Con `docker ps` se identifica el servicio que utiliza el puerto. Si corresponde a otra instalación de Savia, se detiene esa copia desde su propia carpeta antes de iniciar la nueva. |
| La terminal sigue mostrando mensajes. | En primer plano, este comportamiento es normal. Cuando aparece **Savia está lista**, se puede abrir el tablero en el navegador. |
| El tablero indica que no pudo conectarse. | Se verifica el estado de los servicios y se consulta `/health`. Cuando la respuesta indique **Servicio disponible**, se pulsa **Reintentar**. |
| Falta una tarjeta después de editarla. | En **Mi hogar** se pulsa **Limpiar filtros** y se comprueba si el equipo cambió de ambiente o de tipo. |
| La aplicación advierte que otra pestaña modificó el equipo. | Se revisa el valor actualizado antes de volver a guardar para evitar sobrescribir un cambio que se desea conservar. |
| Se perdió la conexión durante el guardado. | Se consultan el tablero y **Actividad** antes de repetir la operación. Es posible que el cambio se haya guardado aunque se haya perdido la respuesta. |
| El servidor remoto responde por SSH, pero la web no abre. | Se verifican la dirección recibida, el puerto 8000, la regla del firewall y el estado de los contenedores. |

Si el problema persiste, los siguientes comandos permiten consultar el estado de los servicios y los registros más recientes desde la carpeta del proyecto.

```sh
docker compose ps
docker compose logs --tail=50 mysql-server node-backend ts-compiler
```

Al solicitar asistencia, conviene indicar la acción realizada, el resultado esperado y el mensaje que apareció. Antes de compartir capturas, se deben ocultar las contraseñas, las claves privadas y las direcciones de acceso reservadas.

[Volver al inicio del proyecto](../README.md) · [Consultar arquitectura, API y pruebas](documentacion_tecnica.md)
