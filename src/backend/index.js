//=======[ Settings, Imports & Data ]==========================================

const PORT = 3000;

const express = require('express');
const app = express();
const actividad = require('./actividad');
const connection = require('./mysql-connector');

const { validarDispositivo, estadoValido, versionValida } = require('./validaciones');
const { buscarTipo, buscarAmbiente } = require('./consultas');

// Interpretar el contenido JSON de las solicitudes.
app.use(express.json());

// Express entrega los errores del analizador al middleware de cuatro argumentos.
app.use(function(error, req, res, next) {
    if (error.type === 'entity.parse.failed') {
        return res.status(400).json({ mensaje: 'El cuerpo JSON no es válido.' });
    }
    if (error.type === 'entity.too.large') {
        return res.status(413).json({ mensaje: 'El cuerpo de la solicitud es demasiado grande.' });
    }
    next(error);
});

// Publicar los archivos del cliente web.
app.use(express.static('/home/node/app/static/'));

//=======[ Main module code ]==================================================

// Distinguir una interrupción de MySQL de un fallo interno de la consulta.
function errorTemporal(error) {
    return [
        'ECONNREFUSED', 'ETIMEDOUT', 'ENOTFOUND', 'PROTOCOL_CONNECTION_LOST',
        'ECONNRESET', 'EAI_AGAIN', 'EHOSTUNREACH', 'ENETUNREACH', 'EPIPE'
    ].includes(error.code);
}

// Consultar los movimientos más recientes y continuar desde el último ID leído.
app.get('/activity', async function(req, res) {
    const antes = req.query.before === undefined ? 4294967296 : Number(req.query.before);
    if (!Number.isSafeInteger(antes) || antes < 1 || antes > 4294967296) {
        return res.status(400).json({ mensaje: 'El límite de actividad no es válido.' });
    }
    try {
        res.json(await actividad.listar(antes));
    } catch (error) {
        console.error('Error al consultar actividad:', error.code);
        res.status(errorTemporal(error) ? 503 : 500).json({ mensaje: 'No se pudo consultar la actividad.' });
    }
});

// Registrar únicamente las dos acciones de favoritos admitidas por Savia.
app.post('/devices/:id/favorite', async function(req, res) {
    const id = Number(req.params.id);
    if (!/^[0-9]+$/.test(req.params.id) || !Number.isSafeInteger(id) || id < 1 ||
        !req.body || typeof req.body.favorite !== 'boolean') {
        return res.status(400).json({ mensaje: 'Se requiere un ID positivo y un favorito booleano.' });
    }
    try {
        const existe = await actividad.favorito(id, req.body.favorite);
        if (!existe) return res.status(404).json({ mensaje: 'El dispositivo ya no existe.' });
        res.status(201).json({ id, favorite: req.body.favorite });
    } catch (error) {
        console.error('Error al registrar favorito:', error.code);
        res.status(errorTemporal(error) ? 503 : 500).json({ mensaje: 'No se pudo registrar el favorito.' });
    }
});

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

            return res.status(errorTemporal(error) ? 503 : 500).send({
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

            return res.status(errorTemporal(error) ? 503 : 500).send({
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


// Registrar un dispositivo y devolver los datos almacenados.
app.post('/devices', function(req, res) {

    const datos = req.body;
    const campos = validarDispositivo(datos, false);

    if (Object.keys(campos).length > 0) {
        return res.status(400).send({
            mensaje: 'Revise los datos ingresados.',
            campos
        });
    }

    const ambienteId = datos.room_id ?? null;

    function errorCampo(campo, mensaje) {
        return res.status(400).send({
            mensaje,
            campos: { [campo]: mensaje }
        });
    }

    function errorBase(error) {

        console.error('Error al registrar el dispositivo:', error.code);

        const temporal = errorTemporal(error);

        return res.status(temporal ? 503 : 500).send({
            mensaje: 'No se pudo confirmar el registro. Consulte el listado antes de reintentar.'
        });
    }

    function guardar() {

        const sql = `
            INSERT INTO Devices (name, description, state, type, room_id)
            VALUES (?, ?, ?, ?, ?)
        `;

        const valores = [
            datos.name.trim(),
            datos.description.trim(),
            datos.state,
            datos.type,
            ambienteId
        ];

        actividad.guardar('Alta', null, sql, valores, function(error, resultado) {

            if (error) {

                if (error.code === 'ER_NO_REFERENCED_ROW_2') {
                    return res.status(409).send({
                        mensaje: 'El tipo o el ambiente ya no existe.'
                    });
                }

                return errorBase(error);
            }

            // Recuperar el registro generado por MySQL.
            const id = resultado.insertId;

            const consulta = `
                SELECT id, name, description, state, type, room_id, version
                FROM Devices
                WHERE id = ?
            `;

            connection.query(consulta, [id], function(error, filas) {

                if (error || !filas.length) {
                    return res.status(errorTemporal(error) ? 503 : 500).send({
                        id,
                        mensaje: 'Se registró el dispositivo, pero no se pudo recuperar. Consulte el listado.'
                    });
                }

                return res.status(201).location('/devices/' + id).send(filas[0]);
            });
        });
    }

    // Comprobar el tipo y su escala antes de registrar el dispositivo.
    buscarTipo(datos.type, function(error, tipo) {

        if (error) {
            return errorBase(error);
        }

        if (!tipo) {
            return errorCampo('type', 'El tipo seleccionado no existe.');
        }

        if (!estadoValido(datos.state, tipo)) {
            return errorCampo('state', 'El estado no corresponde a la escala del dispositivo.');
        }

        // El dispositivo puede registrarse sin un ambiente asignado.
        if (ambienteId === null) {
            return guardar();
        }

        buscarAmbiente(ambienteId, function(error, ambiente) {

            if (error) {
                return errorBase(error);
            }

            if (!ambiente) {
                return errorCampo('room_id', 'El ambiente seleccionado no existe.');
            }

            guardar();
        });
    });
});

// Actualizar el estado evitando sobrescribir modificaciones simultáneas.
app.patch('/devices/:id/state', function(req, res) {

    const id = Number(req.params.id);
    const { state, version } = req.body || {};

    function invalido(campo, mensaje) {
        return res.status(400).send({
            mensaje,
            campos: { [campo]: mensaje }
        });
    }

    if (!/^[0-9]+$/.test(req.params.id) || !Number.isSafeInteger(id) || id <= 0) {
        return invalido('id', 'El id debe ser un entero positivo.');
    }

    if (!versionValida(version)) {
        return invalido('version', 'La versión debe ser un entero positivo.');
    }

    if (!Number.isFinite(state) || state < 0 || state > 1) {
        return invalido('state', 'El estado debe ser un número entre 0 y 1.');
    }

    const lectura = `
        SELECT id, name, description, state, type, room_id, version
        FROM Devices
        WHERE id = ?
    `;

    function fallo(error) {

        console.error('Error al cambiar el estado:', error.code);

        const temporal = errorTemporal(error);

        return res.status(temporal ? 503 : 500).send({
            mensaje: 'No se pudo confirmar el estado. Consulte el dispositivo antes de reintentar.'
        });
    }

    // Distinguir un dispositivo eliminado de una versión desactualizada.
    function conflicto(error, filas) {

        if (error) {
            return fallo(error);
        }

        if (!filas.length) {
            return res.status(404).send({
                mensaje: 'El dispositivo solicitado no existe.'
            });
        }

        return res.status(409).send({
            mensaje: 'El dispositivo cambió. Actualice los datos antes de continuar.'
        });
    }

    connection.query(lectura, [id], function(error, filas) {

        if (error || !filas.length) {
            return conflicto(error, filas);
        }

        const dispositivo = filas[0];

        if (dispositivo.version !== version) {
            return conflicto(null, filas);
        }

        buscarTipo(dispositivo.type, function(error, tipo) {

            if (error) {
                return fallo(error);
            }

            if (!tipo || !estadoValido(state, tipo)) {
                return invalido('state', 'El estado no corresponde a la escala del dispositivo.');
            }

            if (dispositivo.state === state) {
                return res.status(409).send({
                    mensaje: 'El dispositivo ya tiene ese estado.'
                });
            }

            // Comprobar e incrementar la versión en una misma operación.
            const sql = `
                UPDATE Devices
                SET state = ?, version = version + 1
                WHERE id = ? AND version = ?
            `;

            actividad.guardar('Estado', id, sql, [state, id, version], function(error, resultado) {

                if (error) {
                    return fallo(error);
                }

                if (resultado.affectedRows === 0) {
                    return connection.query(lectura, [id], conflicto);
                }

                dispositivo.state = state;
                dispositivo.version = version + 1;

                return res.status(200).send(dispositivo);
            });
        });
    });
});

// Editar los atributos de un dispositivo existente.
app.put('/devices/:id', function(req, res) {

    const id = Number(req.params.id);
    const datos = req.body;

    if (!/^[0-9]+$/.test(req.params.id) || !Number.isSafeInteger(id) || id <= 0) {
        return res.status(400).send({
            mensaje: 'El campo id debe ser un número entero positivo.'
        });
    }

    const campos = validarDispositivo(datos, true);

    if (Object.keys(campos).length > 0) {
        return res.status(400).send({
            mensaje: 'Revise los datos ingresados.',
            campos
        });
    }

    const ambienteId = datos.room_id ?? null;

    function errorCampo(campo, mensaje) {
        return res.status(400).send({
            mensaje,
            campos: { [campo]: mensaje }
        });
    }

    function errorBase(error) {

        console.error('Error al editar el dispositivo:', error.code);

        const temporal = errorTemporal(error);

        return res.status(temporal ? 503 : 500).send({
            mensaje: 'No se pudo confirmar la edición. Consulte el dispositivo antes de reintentar.'
        });
    }

    // Comprobar si el dispositivo fue eliminado o modificado.
    function comprobarConflicto() {

        const sql = 'SELECT id FROM Devices WHERE id = ?';

        connection.query(sql, [id], function(error, filas) {

            if (error) {
                return errorBase(error);
            }

            if (!filas.length) {
                return res.status(404).send({
                    mensaje: 'El dispositivo solicitado no existe.'
                });
            }

            return res.status(409).send({
                mensaje: 'El dispositivo cambió. Actualice los datos antes de continuar.'
            });
        });
    }

    function guardarCambios() {

        const sql = `
            UPDATE Devices
            SET name = ?,
                description = ?,
                type = ?,
                state = ?,
                room_id = ?,
                version = version + 1
            WHERE id = ? AND version = ?
        `;

        const valores = [
            datos.name.trim(),
            datos.description.trim(),
            datos.type,
            datos.state,
            ambienteId,
            id,
            datos.version
        ];

        actividad.guardar('Edición', id, sql, valores, function(error, resultado) {

            if (error) {

                if (error.code === 'ER_NO_REFERENCED_ROW_2') {
                    return res.status(409).send({
                        mensaje: 'El tipo o el ambiente ya no existe.'
                    });
                }

                return errorBase(error);
            }

            if (resultado.affectedRows === 0) {
                return comprobarConflicto();
            }

            return res.status(200).send({
                id,
                name: datos.name.trim(),
                description: datos.description.trim(),
                type: datos.type,
                state: datos.state,
                room_id: ambienteId,
                version: datos.version + 1
            });
        });
    }

    // Validar el estado de acuerdo con el nuevo tipo seleccionado.
    buscarTipo(datos.type, function(error, tipo) {

        if (error) {
            return errorBase(error);
        }

        if (!tipo) {
            return errorCampo('type', 'El tipo seleccionado no existe.');
        }

        if (!estadoValido(datos.state, tipo)) {
            return errorCampo('state', 'El estado no corresponde a la escala del dispositivo.');
        }

        if (ambienteId === null) {
            return guardarCambios();
        }

        buscarAmbiente(ambienteId, function(error, ambiente) {

            if (error) {
                return errorBase(error);
            }

            if (!ambiente) {
                return errorCampo('room_id', 'El ambiente seleccionado no existe.');
            }

            guardarCambios();
        });
    });
});

// Eliminar un dispositivo comprobando su versión actual.
app.delete('/devices/:id', function(req, res) {

    const id = Number(req.params.id);
    const valor = req.query.version;

    if (!/^[0-9]+$/.test(req.params.id) || !Number.isSafeInteger(id) || id <= 0) {
        return res.status(400).send({
            mensaje: 'El campo id debe ser un entero positivo.'
        });
    }

    if (typeof valor !== 'string' || !/^[0-9]+$/.test(valor) ||
        !versionValida(Number(valor))) {

        return res.status(400).send({
            mensaje: 'El campo version debe ser un entero positivo.'
        });
    }

    function fallo(error) {

        console.error('Error al eliminar el dispositivo:', error.code);

        const temporal = errorTemporal(error);

        return res.status(temporal ? 503 : 500).send({
            mensaje: 'No se pudo confirmar la eliminación. Consulte el listado.'
        });
    }

    const sql = 'DELETE FROM Devices WHERE id = ? AND version = ?';

    actividad.guardar('Eliminación', id, sql, [id, Number(valor)], function(error, resultado) {

        if (error) {
            return fallo(error);
        }

        if (resultado.affectedRows === 1) {
            return res.status(200).send({
                id,
                mensaje: 'Dispositivo eliminado.'
            });
        }

        // Distinguir una baja previa de una modificación concurrente.
        connection.query('SELECT id FROM Devices WHERE id = ?', [id], function(error, filas) {

            if (error) {
                return fallo(error);
            }

            if (!filas.length) {
                return res.status(404).send({
                    mensaje: 'El dispositivo solicitado no existe.'
                });
            }

            return res.status(409).send({
                mensaje: 'El dispositivo cambió. Actualice los datos antes de eliminarlo.'
            });
        });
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

            return res.status(errorTemporal(error) ? 503 : 500).send({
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

            return res.status(errorTemporal(error) ? 503 : 500).send({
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

// El compilador y Express arrancan por separado. Esperar los módulos del
// tablero y una consulta real a MySQL antes de anunciar la disponibilidad.
async function anunciarInicio() {
    const archivos = ['/', '/js/main.js', '/js/tarjeta.js', '/js/device.js', '/js/frameWork.js'];

    try {
        for (const ruta of archivos) {
            const archivo = await fetch('http://127.0.0.1:' + PORT + ruta, {
                method: 'HEAD',
                signal: AbortSignal.timeout(3000)
            });
            if (!archivo.ok || Number(archivo.headers.get('content-length')) <= 0) {
                throw new Error('Falta el archivo ' + ruta);
            }
        }

        const salud = await fetch('http://127.0.0.1:' + PORT + '/health', {
            signal: AbortSignal.timeout(5000)
        });
        if (!salud.ok || (await salud.json()).estado !== 'ok') {
            throw new Error('MySQL aún no está disponible');
        }
    } catch (error) {
        console.log('Esperando a Savia. ' + error.message);
        setTimeout(anunciarInicio, 5000);
        return;
    }

    console.log([
        '==========================================================',
        '  SAVIA  |  Casa del Valle',
        '  FIUBA  |  CEIOT  |  Desarrollo de Aplicaciones Web',
        '  Trabajo final  ·  12.ª cohorte  ·  2026',
        '----------------------------------------------------------',
        '  Docente   Matías Ramos',
        '  Alumno    André Paolo Rojas Chacón',
        '----------------------------------------------------------',
        '  Savia está lista. Abre http://localhost:8000',
        '  Estado del servicio    http://localhost:8000/health',
        '  phpMyAdmin             http://localhost:8001',
        '',
        '  Mantén esta terminal abierta mientras usas Savia.',
        '  Para detener los servicios, presiona Ctrl+C.',
        '=========================================================='
    ].join('\n'));
}

// Iniciar el servidor HTTP.
app.listen(PORT, anunciarInicio);

//=======[ End of file ]=======================================================