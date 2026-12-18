//=======[ Settings, Imports & Data ]==========================================

const mysql = require('mysql');

// Las credenciales se obtienen de la configuración del servicio en Docker Compose.
const connection = mysql.createPool({
    host               : process.env.MYSQL_HOST,
    port               : Number(process.env.MYSQL_PORT),
    user               : process.env.MYSQL_USER,
    password           : process.env.MYSQL_PASSWORD,
    database           : process.env.MYSQL_DATABASE,
    charset            : 'UTF8MB4_UNICODE_CI',

    // Administrar las conexiones disponibles entre solicitudes simultáneas.
    connectionLimit    : 10,
    waitForConnections : true,
    queueLimit         : 0,
    connectTimeout     : 10000
});

//=======[ Main module code ]==================================================

module.exports = connection;

//=======[ End of file ]=======================================================