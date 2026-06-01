const db = require('../db'); 

const listarCiudades = async () => {
    const [rows] = await db.query('SELECT id_ciudad, ciudad FROM ciudad ORDER BY ciudad ASC');
    return rows;
};

const listarSucursales = async () => {
    const sql = `
        SELECT s.*, c.ciudad
        FROM sucursal s
        INNER JOIN ciudad c ON s.id_ciudad = c.id_ciudad
        WHERE s.activo = 1
        ORDER BY s.id_sucursal DESC
    `;

    const [rows] = await db.query(sql);

    return rows.map(s => ({
        ...s,
        activo: s.activo === 1
    }));
};

const registrarSucursal = async (s) => {
    const sql = `
        INSERT INTO sucursal
        (
            sucursal,
            id_ciudad,
            id_tiposucursal,
            direccion,
            telefono,
            horario,
            activo
        )
        VALUES (?, ?, ?, ?, ?, ?, 1)
    `;

    const [result] = await db.query(sql, [
        s.sucursal,
        s.id_ciudad,
        s.id_tiposucursal,
        s.direccion,
        s.telefono,
        s.horario
    ]);

    return result.insertId;
};

const registrarCiudad = async (nombreCiudad) => {
    const sql = `INSERT INTO ciudad (ciudad) VALUES (?)`;
    const [result] = await db.query(sql, [nombreCiudad]);
    return result.insertId;
};

const eliminarSucursal = async (id) => {
    const sql = `DELETE FROM sucursal WHERE id_sucursal = ?`;
    const [result] = await db.query(sql, [id]);
    return result;
};
const desactivarSucursal = async (id) => {
    const sql = `
        UPDATE sucursal
        SET activo = 0
        WHERE id_sucursal = ?
    `;

    const [result] = await db.query(sql, [id]);
    return result;
};
module.exports = {
    listarCiudades,
    listarSucursales,
    registrarSucursal,
    registrarCiudad,
    eliminarSucursal,
    desactivarSucursal
};