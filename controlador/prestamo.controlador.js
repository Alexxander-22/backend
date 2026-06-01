const express = require('express');
const router = express.Router();
const service = require('../servicios/prestamo.servicios'); 

router.post('/desembolsar-propio', async (req, res) => {
  try {
    const { id_cuenta, valor } = req.body;

    if (!id_cuenta || !valor) {
      return res.status(400).json({ error: 'Datos insuficientes para procesar el desembolso.' });
    }

    const resultado = await service.procesarDesembolsoPropio(id_cuenta, valor);
    
    res.status(200).json({ 
      message: ' Préstamo aprobado y saldo acreditado con éxito.', 
      id_prestamo: resultado.id_prestamo 
    });

  } catch (error) {
    console.error("Error en desembolso propio:", error.message);
    res.status(500).json({ error: error.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const { id_cuenta, valor, interes, plazo, cuota } = req.body;
    if (!id_cuenta || !valor || !cuota) {
      return res.status(400).json({ error: 'Datos de préstamo incompletos.' });
    }
    const id = await service.crearPrestamo(req.body);
    res.status(201).json({ message: 'Préstamo aprobado y registrado.', id });
  } catch (error) {
    res.status(500).json({ error: 'Error al procesar el préstamo.' });
  }
});

router.get('/cuenta/:id_cuenta', async (req, res) => {
  try {
    const prestamos = await service.listarPorCuenta(req.params.id_cuenta);
    res.json(prestamos);
  } catch (error) {
    res.status(500).json({ error: 'Error al consultar préstamos.' });
  }
});

module.exports = router;