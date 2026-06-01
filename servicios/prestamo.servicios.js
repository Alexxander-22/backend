const db = require('../db');

const crearPrestamo = async (p) => {

    const sql = `
    INSERT INTO prestamo
    (
        id_cuenta,
        fecha,
        valor,
        interes,
        plazo,
        cuota
    )
    VALUES (?, CURDATE(), ?, ?, ?, ?)
    `;

    const [result] = await db.query(sql, [

        p.id_cuenta,
        p.valor,
        p.interes,
        p.plazo,
        p.cuota
    ]);

    return result.insertId;
};

const listarPorCuenta = async (id_cuenta) => {

    const sql = `
    SELECT *
    FROM prestamo
    WHERE id_cuenta = ?
    ORDER BY id_prestamo DESC
    `;

    const [rows] = await db.query(sql, [id_cuenta]);

    return rows;
};

const procesarDesembolsoPropio = async (
    id_cuenta,
    valor
) => {

    const connection = await db.getConnection();

    try {

        await connection.beginTransaction();

        const [cuentas] = await connection.query(
            `
            SELECT *
            FROM cuenta
            WHERE id_cuenta = ?
            `,
            [id_cuenta]
        );

        if (cuentas.length === 0) {

            throw new Error(
                "La cuenta no existe."
            );
        }

        const cuenta = cuentas[0];

        if (cuenta.estado !== 'ACTIVA') {

            throw new Error(
                "La cuenta está cancelada."
            );
        }

        const interes = 1.8;
        const plazo = 12;

        const interesTotal =
            valor * (interes / 100) * plazo;

        const cuota =
            (valor + interesTotal) / plazo;

        const sqlPrestamo = `
        INSERT INTO prestamo
        (
            id_cuenta,
            fecha,
            valor,
            interes,
            plazo,
            cuota
        )
        VALUES (?, CURDATE(), ?, ?, ?, ?)
        `;

        const [prestamoResult] =
            await connection.query(sqlPrestamo, [

                id_cuenta,
                valor,
                interes,
                plazo,
                cuota
            ]);

        await connection.query(
            `
            UPDATE cuenta
            SET saldo = saldo + ?
            WHERE id_cuenta = ?
            `,
            [valor, id_cuenta]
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
                id_cuenta,
                cuenta.id_sucursal,
                valor,
                1,
                'Desembolso de préstamo aprobado'
            ]
        );

        await connection.commit();

        return {
            id_prestamo:
                prestamoResult.insertId
        };

    } catch (error) {

        await connection.rollback();

        throw error;

    } finally {

        connection.release();
    }
};

module.exports = {
    crearPrestamo,
    listarPorCuenta,
    procesarDesembolsoPropio
};