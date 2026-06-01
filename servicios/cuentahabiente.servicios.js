const db = require('../db');

const registrarCuentahabiente = async (cliente) => {

    const sql = `
    INSERT INTO cuentahabiente
    (
        nombre,
        id_tipodocumento,
        documento,
        direccion,
        telefono,
        id_ciudad,
        clave
    )
    VALUES (?,?,?,?,?,?,?)
    `;

    const [result] = await db.query(sql, [
        cliente.nombre,
        cliente.id_tipodocumento,
        cliente.documento,
        cliente.direccion,
        cliente.telefono,
        cliente.id_ciudad,
        cliente.clave
    ]);

    return result.insertId;
};

const crearCuentaBancaria = async (
    id_cuentahabiente,
    numero_cuenta,
    saldo,
    id_sucursal,
    id_tipocuenta,
    sobregiro
) => {

    const connection = await db.getConnection();

    try {

        await connection.beginTransaction();

        const sqlCuenta = `
        INSERT INTO cuenta
        (
            numero,
            fecha_apertura,
            id_tipocuenta,
            id_sucursal,
            saldo,
            sobregiro,
            estado
        )
        VALUES
        (
            ?,
            CURDATE(),
            ?,
            ?,
            ?,
            ?,
            ?
        )
        `;

        const [resultCuenta] = await connection.query(sqlCuenta, [
            numero_cuenta,
            id_tipocuenta,
            id_sucursal,
            saldo,
            sobregiro,
            'ACTIVA'
        ]);

        const id_cuenta = resultCuenta.insertId;

        const sqlTitular = `
        INSERT INTO titular
        (
            id_cuenta,
            id_cuentahabiente
        )
        VALUES (?,?)
        `;

        await connection.query(sqlTitular, [
            id_cuenta,
            id_cuentahabiente
        ]);

        await connection.commit();

        return numero_cuenta;

    } catch (error) {

        await connection.rollback();
        throw error;

    } finally {

        connection.release();
    }
};

const cancelarCuenta = async (id_cuenta) => {

    const sql = `
    UPDATE cuenta
    SET estado = 'CANCELADA'
    WHERE id_cuenta = ?
    `;

    await db.query(sql, [id_cuenta]);
};

const reactivarCuenta = async (id_cuenta) => {

    const sql = `
    UPDATE cuenta
    SET estado = 'ACTIVA'
    WHERE id_cuenta = ?
    `;

    await db.query(sql, [id_cuenta]);
};

module.exports = {
    registrarCuentahabiente,
    crearCuentaBancaria,
    cancelarCuenta,
    reactivarCuenta
};