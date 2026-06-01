const db = require('../db');

const registrarMovimiento = async (m) => {

    let sucursalFinal = m.id_sucursal;

    if (!sucursalFinal || sucursalFinal === 0) {

        const [cuenta] = await db.query(
            `
            SELECT id_sucursal
            FROM cuenta
            WHERE id_cuenta = ?
            `,
            [m.id_cuenta]
        );

        sucursalFinal =
            cuenta.length > 0
                ? cuenta[0].id_sucursal
                : 1;
    }

    const usarFechaManual =
        m.fecha ? '?' : 'CURDATE()';

    const sql = `
    INSERT INTO movimiento
    (
        id_cuenta,
        id_sucursal,
        fecha,
        valor,
        id_tipomovimiento,
        descripcion
    )
    VALUES (?, ?, ${usarFechaManual}, ?, ?, ?)
    `;

    const params = [];

    params.push(m.id_cuenta);
    params.push(sucursalFinal);

    if (m.fecha) {
        params.push(m.fecha);
    }

    params.push(m.valor);
    params.push(m.id_tipomovimiento);
    params.push(m.descripcion);

    const [result] = await db.query(sql, params);

    return result.insertId;
};

const listarMovimientos = async () => {

    const sql = `
    SELECT
        m.*,
        tm.tipo_movimiento,
        s.sucursal AS nombre_sucursal
    FROM movimiento m
    INNER JOIN tipo_movimiento tm
        ON m.id_tipomovimiento = tm.id_tipomovimiento
    LEFT JOIN sucursal s
        ON m.id_sucursal = s.id_sucursal
    ORDER BY m.fecha DESC, m.id_movimiento DESC
    `;

    const [rows] = await db.query(sql);

    return rows;
};

const obtenerPorCuenta = async (id_cuenta) => {

    const sql = `
    SELECT
        m.id_movimiento,
        m.id_cuenta,
        m.id_sucursal,
        s.sucursal AS nombre_sucursal,
        m.fecha,
        m.valor,
        m.id_tipomovimiento,
        m.descripcion,
        CASE
            WHEN m.id_tipomovimiento = 1
            AND m.descripcion LIKE 'Transferencia recibida de cuenta:%'
            THEN REPLACE(
                m.descripcion,
                'Transferencia recibida de cuenta: ',
                ''
            )
            ELSE 'N/A'
        END AS cuenta_origen
    FROM movimiento m
    LEFT JOIN sucursal s
        ON m.id_sucursal = s.id_sucursal
    WHERE m.id_cuenta = ?
    ORDER BY m.fecha DESC, m.id_movimiento DESC
    `;

    const [rows] = await db.query(sql, [id_cuenta]);

    return rows;
};

const transferirDinero = async ({

    id_cuenta_origen,
    numero_cuenta_destino,
    valor,
    descripcion,
    id_sucursal

}) => {

    const connection = await db.getConnection();

    try {

        await connection.beginTransaction();

        const [origenRows] = await connection.query(
            `
            SELECT *
            FROM cuenta
            WHERE id_cuenta = ?
            `,
            [id_cuenta_origen]
        );

        if (origenRows.length === 0) {
            throw new Error("La cuenta origen no existe.");
        }

        const cuentaOrigen = origenRows[0];

        if (cuentaOrigen.estado !== 'ACTIVA') {
            throw new Error("La cuenta origen está cancelada.");
        }

        const [destinoRows] = await connection.query(
            `
            SELECT *
            FROM cuenta
            WHERE numero = ?
            `,
            [numero_cuenta_destino]
        );

        if (destinoRows.length === 0) {
            throw new Error("La cuenta destino no existe.");
        }

        const cuentaDestino = destinoRows[0];

        if (cuentaDestino.estado !== 'ACTIVA') {
            throw new Error("La cuenta destino está cancelada.");
        }

        if (cuentaOrigen.numero == cuentaDestino.numero) {
            throw new Error("No puedes transferir a la misma cuenta.");
        }

        const saldoActual =
            parseFloat(cuentaOrigen.saldo);

        const sobregiroDisponible =
            parseFloat(cuentaOrigen.sobregiro || 0);

        const saldoDisponible =
            saldoActual + sobregiroDisponible;

        if (saldoDisponible < parseFloat(valor)) {
            throw new Error("Saldo insuficiente.");
        }

        let usoSobregiro = false;

        if (parseFloat(valor) > saldoActual) {
            usoSobregiro = true;
        }

        await connection.query(
            `
            UPDATE cuenta
            SET saldo = saldo - ?
            WHERE id_cuenta = ?
            `,
            [valor, id_cuenta_origen]
        );

        await connection.query(
            `
            UPDATE cuenta
            SET saldo = saldo + ?
            WHERE id_cuenta = ?
            `,
            [valor, cuentaDestino.id_cuenta]
        );

        let descripcionSalida =
            `Transferencia enviada a cuenta: ${cuentaDestino.numero}`;

        if (usoSobregiro) {

            descripcionSalida +=
                " | UTILIZANDO SOBREGIRO";
        }

        await connection.query(
            `
            INSERT INTO movimiento
            (
                id_cuenta,
                id_sucursal,
                fecha,
                valor,
                id_tipomovimiento,
                descripcion
            )
            VALUES (?, ?, CURDATE(), ?, ?, ?)
            `,
            [
                id_cuenta_origen,
                id_sucursal || cuentaOrigen.id_sucursal,
                valor,
                2,
                descripcionSalida
            ]
        );

        await connection.query(
            `
            INSERT INTO movimiento
            (
                id_cuenta,
                id_sucursal,
                fecha,
                valor,
                id_tipomovimiento,
                descripcion
            )
            VALUES (?, ?, CURDATE(), ?, ?, ?)
            `,
            [
                cuentaDestino.id_cuenta,
                id_sucursal || cuentaDestino.id_sucursal,
                valor,
                1,
                `Transferencia recibida de cuenta: ${cuentaOrigen.numero}`
            ]
        );

        await connection.commit();

        return {
            usoSobregiro
        };

    } catch (error) {

        await connection.rollback();

        throw error;

    } finally {

        connection.release();
    }
};

module.exports = {
    registrarMovimiento,
    listarMovimientos,
    obtenerPorCuenta,
    transferirDinero
};