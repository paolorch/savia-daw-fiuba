const connection = require('./mysql-connector');

// Consultar la escala de funcionamiento del tipo seleccionado.
function buscarTipo(id, callback) {

    const sql = `
        SELECT id, name, control, min_value, max_value, step_value, unit
        FROM DeviceTypes
        WHERE id = ?
    `;

    connection.query(sql, [id], function(error, respuesta) {

        if (error) {
            return callback(error, null);
        }

        callback(null, respuesta[0] || null);
    });
}

// Comprobar la existencia del ambiente seleccionado.
function buscarAmbiente(id, callback) {

    const sql = `
        SELECT id, name
        FROM Rooms
        WHERE id = ?
    `;

    connection.query(sql, [id], function(error, respuesta) {

        if (error) {
            return callback(error, null);
        }

        callback(null, respuesta[0] || null);
    });
}

module.exports = {
    buscarTipo,
    buscarAmbiente
};