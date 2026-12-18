// Historial de operaciones realizadas desde la API de Savia.
const pool = require('./mysql-connector');
const { promisify } = require('util');
let preparada = false;

// También se ejecuta en instalaciones que ya tienen datos en MySQL.
async function preparar() {
    if (preparada) return;
    await promisify(pool.query.bind(pool))(`
        CREATE TABLE IF NOT EXISTS DeviceActivity (
            id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
            fecha DATETIME NOT NULL,
            accion VARCHAR(24) NOT NULL,
            dispositivo INT NOT NULL,
            anterior TEXT,
            actual TEXT
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    `);
    preparada = true;
}

// Usar la misma conexión para el dispositivo y su historial.
// Las copias conservan el nombre y los valores incluso después de eliminarlo.
async function registrar(accion, id, sql, valores) {
    await preparar();
    const db = await promisify(pool.getConnection.bind(pool))();
    const consultar = promisify(db.query.bind(db));
    const lectura = 'SELECT id, name, description, type, state, room_id, version FROM Devices WHERE id = ? FOR UPDATE';
    try {
        await consultar('START TRANSACTION');
        const antes = id ? (await consultar(lectura, [id]))[0] : null;
        const resultado = await consultar(sql, valores);

        // Una versión vencida o un ID inexistente no generan actividad.
        if (resultado.affectedRows === 1) {
            const equipo = id || resultado.insertId;
            const despues = accion === 'Eliminación' ? null : (await consultar(lectura, [equipo]))[0];
            await consultar(`
                INSERT INTO DeviceActivity (fecha, accion, dispositivo, anterior, actual)
                VALUES (UTC_TIMESTAMP(), ?, ?, ?, ?)
            `, [accion, equipo, antes ? JSON.stringify(antes) : null, despues ? JSON.stringify(despues) : null]);
        }
        await consultar('COMMIT');
        return resultado;
    } catch (error) {
        await consultar('ROLLBACK');
        throw error;
    } finally {
        db.release();
    }
}

// Adaptar el resultado al estilo de callbacks de las rutas existentes.
function guardar(accion, id, sql, valores, responder) {
    registrar(accion, id, sql, valores).then(resultado => responder(null, resultado), responder);
}

async function listar(antes) {
    await preparar();
    const filas = await promisify(pool.query.bind(pool))(`
        SELECT id, accion, dispositivo, TIMESTAMPDIFF(SECOND, '1970-01-01 00:00:00', fecha) AS segundos,
               anterior, actual
        FROM DeviceActivity WHERE id < ? ORDER BY id DESC LIMIT 21
    `, [antes]);
    return {
        hayMas: filas.length > 20,
        registros: filas.slice(0, 20).map(fila => ({
            id: fila.id,
            accion: fila.accion,
            dispositivo: fila.dispositivo,
            fecha: fila.segundos * 1000,
            anterior: JSON.parse(fila.anterior),
            actual: JSON.parse(fila.actual)
        }))
    };
}

// La preferencia pertenece al navegador. Tomar el nombre real desde MySQL
// en la misma sentencia que registra la acción, sin cambiar la versión.
async function favorito(id, marcado) {
    await preparar();
    const accion = marcado ? 'Favorito agregado' : 'Favorito quitado';
    const resultado = await promisify(pool.query.bind(pool))(`
        INSERT INTO DeviceActivity (fecha, accion, dispositivo, anterior, actual)
        SELECT UTC_TIMESTAMP(), ?, id, NULL, JSON_OBJECT('id', id, 'name', name)
        FROM Devices WHERE id = ?
    `, [accion, id]);
    return resultado.affectedRows === 1;
}

module.exports = { guardar, listar, favorito };
