-- phpMyAdmin SQL Dump
-- version 4.8.5
-- https://www.phpmyadmin.net/
--
-- Host: localhost
-- Generation Time: May 26, 2019 at 02:50 PM
-- Server version: 5.7.26-0ubuntu0.16.04.1
-- PHP Version: 7.0.33-0ubuntu0.16.04.4

CREATE DATABASE IF NOT EXISTS smart_home;

USE smart_home;

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
SET AUTOCOMMIT = 0;
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

-- Savia. Los identificadores 0 y 1 conservan los tipos de la aplicación base.
CREATE TABLE DeviceTypes (
    id INT NOT NULL AUTO_INCREMENT,
    name VARCHAR(64) NOT NULL,
    control VARCHAR(16) NOT NULL,
    min_value DECIMAL(7,2) NOT NULL,
    max_value DECIMAL(7,2) NOT NULL,
    step_value DECIMAL(7,2) NOT NULL,
    unit VARCHAR(16) NOT NULL DEFAULT '',
    icon VARCHAR(64) NOT NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uk_device_types_name (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE Rooms (
    id INT NOT NULL AUTO_INCREMENT,
    name VARCHAR(64) NOT NULL,
    icon VARCHAR(64) NOT NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uk_rooms_name (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- El estado se expresa entre 0 y 1. El tipo define la escala física.
CREATE TABLE Devices (
    id INT NOT NULL AUTO_INCREMENT,
    name VARCHAR(64) NOT NULL,
    description VARCHAR(128) NOT NULL,
    state DECIMAL(5,4) NOT NULL DEFAULT 0.0000,
    type INT NOT NULL,
    room_id INT DEFAULT NULL,
    version INT UNSIGNED NOT NULL DEFAULT 1,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    CONSTRAINT fk_devices_type
        FOREIGN KEY (type) REFERENCES DeviceTypes (id),
    CONSTRAINT fk_devices_room
        FOREIGN KEY (room_id) REFERENCES Rooms (id)
        ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- El historial conserva los datos de los equipos eliminados.
CREATE TABLE IF NOT EXISTS DeviceActivity (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
    fecha DATETIME NOT NULL,
    accion VARCHAR(24) NOT NULL,
    dispositivo INT NOT NULL,
    anterior TEXT,
    actual TEXT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO DeviceTypes
    (id, name, control, min_value, max_value, step_value, unit, icon)
VALUES
    (0, 'Luz', 'switch', 0, 1, 1, '', 'light'),
    (1, 'Persiana', 'range', 0, 100, 1, '%', 'curtain'),
    (2, 'Luz regulable', 'range', 0, 100, 1, '%', 'lamp'),
    (3, 'Ventilador', 'range', 0, 5, 1, '', 'fan'),
    (4, 'Aire acondicionado', 'range', 17, 30, 1, '°C', 'air'),
    (5, 'Congelador', 'range', -25, 0, 1, '°C', 'freezer'),
    (6, 'Enchufe', 'switch', 0, 1, 1, '', 'plug');

INSERT INTO Rooms (id, name, icon) VALUES
    (1, 'Sala', 'living'),
    (2, 'Cocina', 'kitchen'),
    (3, 'Dormitorio', 'bedroom'),
    (4, 'Terraza', 'terrace');

INSERT INTO Devices
    (id, name, description, state, type, room_id, version)
VALUES
    (1, 'Luz principal', 'Iluminación general de la sala', 0.6500, 2, 1, 1),
    (2, 'Luz de cocina', 'Iluminación del área de preparación', 0.0000, 0, 2, 1),
    (3, 'Luz de lectura', 'Iluminación de la mesa de noche', 1.0000, 0, 3, 1),
    (4, 'Cortina', 'Apertura de la cortina principal', 0.7500, 1, 1, 1),
    (5, 'Ventilador', 'Ventilación de la terraza', 0.6000, 3, 4, 1),
    (6, 'Aire acondicionado', 'Temperatura del dormitorio', 0.5385, 4, 3, 1);

COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
