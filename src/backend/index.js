//=======[ Settings, Imports & Data ]==========================================

const PORT = 3000;

const express = require('express');
const app = express();
const connection = require('./mysql-connector');

// Interpretar el contenido JSON de las solicitudes.
app.use(express.json());

// Publicar los archivos del cliente web.
app.use(express.static('/home/node/app/static/'));

//=======[ Main module code ]==================================================

// Consultar los dispositivos registrados en la vivienda.
app.get('/devices', function(req, res) {

    const sql = `
        SELECT
            id,
            name,
            description,
            state,
            type,
            room_id,
            version
        FROM Devices
        ORDER BY id
    `;

    connection.query(sql, function(error, respuesta) {

        if (error) {
            console.error('Error al consultar dispositivos:', error.code);

            return res.status(500).send({
                mensaje: 'No se pudieron consultar los dispositivos.'
            });
        }

        res.status(200).send(respuesta);
    });
});

// Consultar un dispositivo por su identificador.
app.get('/devices/:id', function(req, res) {

    const id = Number(req.params.id);

    if (!/^[0-9]+$/.test(req.params.id) || !Number.isSafeInteger(id) || id <= 0) {
        return res.status(400).send({
            mensaje: 'El campo id debe ser un número entero positivo.'
        });
    }

    const sql = `
        SELECT id, name, description, state, type, room_id, version
        FROM Devices
        WHERE id = ?
    `;

    connection.query(sql, [id], function(error, respuesta) {

        if (error) {
            console.error('Error al consultar el dispositivo:', error.code);

            return res.status(500).send({
                mensaje: 'No se pudo consultar el dispositivo.'
            });
        }

        if (respuesta.length === 0) {
            return res.status(404).send({
                mensaje: 'El dispositivo solicitado no existe.'
            });
        }

        return res.status(200).send(respuesta[0]);
    });
});

// Consultar los tipos de dispositivos y sus rangos de funcionamiento.
app.get('/types', function(req, res) {

    const sql = `
        SELECT
            id,
            name,
            control,
            min_value,
            max_value,
            step_value,
            unit,
            icon
        FROM DeviceTypes
        ORDER BY id
    `;

    connection.query(sql, function(error, respuesta) {

        if (error) {
            console.error('Error al consultar tipos:', error.code);

            return res.status(500).send({
                mensaje: 'No se pudieron consultar los tipos de dispositivos.'
            });
        }

        res.status(200).send(respuesta);
    });
});

// Consultar los ambientes disponibles en la vivienda.
app.get('/rooms', function(req, res) {

    const sql = `
        SELECT
            id,
            name,
            icon
        FROM Rooms
        ORDER BY id
    `;

    connection.query(sql, function(error, respuesta) {

        if (error) {
            console.error('Error al consultar ambientes:', error.code);

            return res.status(500).send({
                mensaje: 'No se pudieron consultar los ambientes.'
            });
        }

        res.status(200).send(respuesta);
    });
});

// Verificar que el servidor pueda consultar la base de datos.
app.get('/health', function(req, res) {

    const sql = 'SELECT 1 FROM Devices LIMIT 1';

    connection.query(sql, function(error, respuesta) {

        if (error) {
            console.error('Error de disponibilidad:', error.code);

            return res.status(503).send({
                estado: 'error',
                mensaje: 'La base de datos no se encuentra disponible.'
            });
        }

        res.status(200).send({
            estado: 'ok',
            mensaje: 'Servicio disponible.'
        });
    });
});

// Iniciar el servidor HTTP.
app.listen(PORT, function() {
    console.log('Servidor Savia activo en el puerto ' + PORT);
});

//=======[ End of file ]=======================================================