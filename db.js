const mysql = require('mysql2/promise');

const mysqlPool = mysql.createPool({
    host: 'ballast.proxy.rlwy.net',
    port: 14970,
    user: 'root',
    password: 'kTXxcbTGjUxYhokGKISMSfnlkrIoYAoV',
    database: 'railway',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

mysqlPool.getConnection()
    .then(connection => {
        console.log('Conectado a la base de datos Railway (MySQL Pool)');
        connection.release(); 
    })
    .catch(err => {
        console.error('Error conectando a la base de datos:', err.message);
    });

module.exports = mysqlPool;