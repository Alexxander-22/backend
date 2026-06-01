const express = require('express');
const router = express.Router();

const cuentahabienteServicio = require('../servicios/cuentahabiente.servicios');
const db = require('../db');

router.post('/', async (req, res) => {
    try {
        const {
            nombre,
            id_tipodocumento,
            documento,
            direccion,
            telefono,
            id_ciudad,
            clave,
            numero_cuenta,
            saldo,
            id_sucursal,
            id_tipocuenta,
            sobregiro
        } = req.body;

        if (
            !nombre ||
            !documento ||
            !numero_cuenta ||
            saldo === undefined ||
            !id_sucursal ||
            !id_tipocuenta
        ) {
            return res.status(400).send("Faltan datos obligatorios.");
        }

        let sobregiroFinal = sobregiro;
        if (id_tipocuenta == 2) {
            sobregiroFinal = 0;
        }

        const id_cuentahabiente = await cuentahabienteServicio.registrarCuentahabiente({
            nombre,
            id_tipodocumento,
            documento,
            direccion,
            telefono,
            id_ciudad,
            clave
        });

        const cuentaCreada = await cuentahabienteServicio.crearCuentaBancaria(
            id_cuentahabiente,
            numero_cuenta,
            saldo,
            id_sucursal,
            id_tipocuenta,
            sobregiroFinal
        );

        res.status(201).json({
            message: "Cuenta creada correctamente",
            numero_cuenta: cuentaCreada
        });

    } catch (error) {
        console.error("ERROR CREANDO CUENTA:", error);
        res.status(500).send(error.message);
    }
});

router.get('/cuentas', async (req, res) => {
    try {
        const sql = `
        SELECT
            c.id_cuenta,
            c.numero,
            c.saldo,
            c.fecha_apertura,
            c.estado,
            ch.nombre AS nombre_cliente,
            ch.documento,
            tc.tipo_cuenta AS tipo_cuenta -- Columna inyectada para Blazor
        FROM cuenta c
        INNER JOIN titular t 
            ON c.id_cuenta = t.id_cuenta
        INNER JOIN cuentahabiente ch 
            ON t.id_cuentahabiente = ch.id_cuentahabiente
        INNER JOIN tipo_cuenta tc 
            ON c.id_tipocuenta = tc.id_tipocuenta --  Relación con tipo_cuenta (Ahorros/Corriente)
        ORDER BY c.id_cuenta DESC
        `; 
        const [cuentas] = await db.query(sql);
        res.json(cuentas);

    } catch (error) {
        console.error("ERROR LISTANDO CUENTAS:", error);
        res.status(500).send(error.message);
    }
});

router.put('/cancelar/:id', async (req, res) => {
    try {
        const { id } = req.params;
        await cuentahabienteServicio.cancelarCuenta(id);
        res.json({
            message: "Cuenta cancelada correctamente"
        });
    } catch (error) {
        console.error("ERROR CANCELANDO CUENTA:", error);
        res.status(500).send(error.message);
    }
});

router.put('/reactivar/:id', async (req, res) => {
    try {
        const { id } = req.params;
        await cuentahabienteServicio.reactivarCuenta(id);
        res.json({
            message: "Cuenta reactivada correctamente"
        });
    } catch (error) {
        console.error("ERROR REACTIVANDO CUENTA:", error);
        res.status(500).send(error.message);
    }
});

module.exports = router;