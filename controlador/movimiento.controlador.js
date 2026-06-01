const express = require('express');
const router = express.Router();

const movimientoServicio =
    require('../servicios/movimiento.servicios');


router.post('/', async (req, res) => {

    try {

        const {
            id_cuenta,
            id_sucursal,
            fecha,
            valor,
            id_tipomovimiento,
            descripcion
        } = req.body;

        if (!id_cuenta || !valor || !id_tipomovimiento) {

            return res.status(400).json({
                error:
                    "Faltan datos obligatorios para registrar el movimiento."
            });
        }

        const nuevoId =
            await movimientoServicio.registrarMovimiento({

                id_cuenta,
                id_sucursal,
                fecha,
                valor,
                id_tipomovimiento,
                descripcion
            });

        res.status(201).json({
            message: "Movimiento registrado con éxito.",
            id_movimiento: nuevoId
        });

    } catch (error) {

        console.error("Error al registrar movimiento:", error);

        res.status(500).json({
            error: error.message
        });
    }
});

router.get('/', async (req, res) => {

    try {

        const historial =
            await movimientoServicio.listarMovimientos();

        res.json(historial);

    } catch (error) {

        console.error("Error al listar movimientos:", error);

        res.status(500).json({
            error: error.message
        });
    }
});

router.get('/cuenta/:id_cuenta', async (req, res) => {

    try {

        const { id_cuenta } = req.params;

        const movimientosCuenta =
            await movimientoServicio.obtenerPorCuenta(id_cuenta);

        res.json(movimientosCuenta);

    } catch (error) {

        console.error("Error obteniendo movimientos:", error);

        res.status(500).json({
            error: error.message
        });
    }
});

router.post('/transferir', async (req, res) => {

    try {

        const {
            id_cuenta_origen,
            numero_cuenta_destino,
            valor,
            descripcion,
            id_sucursal
        } = req.body;

        if (
            !id_cuenta_origen ||
            !numero_cuenta_destino ||
            !valor
        ) {

            return res.status(400).send(
                "Faltan datos para la transferencia."
            );
        }

        if (valor <= 0) {

            return res.status(400).send(
                "El valor debe ser mayor a cero."
            );
        }

        const resultado =
            await movimientoServicio.transferirDinero({

                id_cuenta_origen,
                numero_cuenta_destino,
                valor,
                descripcion,
                id_sucursal
            });

        let mensaje =
            "Transferencia realizada correctamente.";

        if (resultado.usoSobregiro) {

            mensaje +=
                " Se utilizó sobregiro.";
        }

        res.status(200).json({
            message: mensaje,
            usoSobregiro: resultado.usoSobregiro
        });

    } catch (error) {

        console.error("ERROR EN TRANSFERENCIA:", error);

        res.status(500).send(error.message);
    }
});

module.exports = router;