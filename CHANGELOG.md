# DAW Base App - Changes Log

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](http://keepachangelog.com/) and this project adheres to [Semantic Versioning](http://semver.org/).

## [Unreleased]

### Added

* Se incorpora el archivo `.gitattributes` para mantener los finales de línea LF entre Windows, Linux y macOS.
* Se incorpora la tabla `DeviceTypes` para definir los tipos de dispositivos, sus controles, rangos de funcionamiento, unidades e iconos.
* Se incorpora la tabla `Rooms` para organizar los dispositivos por ambientes.
* Se incorporan las relaciones entre dispositivos, tipos y ambientes.
* Se incorpora el campo `version` en la tabla `Devices`, con un valor inicial de 1, para permitir posteriormente la detección de modificaciones simultáneas.
* Se incorporan los campos de fecha de creación y última actualización de los dispositivos.
* Se incorporan registros iniciales para siete tipos de dispositivos, cuatro ambientes y seis dispositivos.

### Changed

* Se modifica el campo `state` de la tabla `Devices` para admitir valores decimales normalizados entre 0 y 1.
* Se actualiza la codificación de las tablas a `utf8mb4` para admitir caracteres especiales y unidades de temperatura.
* Se configura la eliminación de ambientes mediante `ON DELETE SET NULL`, permitiendo conservar los dispositivos asociados.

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
