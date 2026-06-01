const express = require('express');
const router = express.Router();
const service = require('../servicios/sucursal.servicios');

router.get('/ciudades', async (req, res) => {
  try {
    const ciudades = await service.listarCiudades();
    res.json(ciudades);
  } catch (error) {
    console.error('Error al obtener ciudades:', error);
    res.status(500).json({ error: 'Error al obtener la lista de ciudades.' });
  }
});

router.get('/', async (req, res) => {
  try {
    const sucursales = await service.listarSucursales();
    res.json(sucursales); 
  } catch (error) {
    console.error('Error al obtener sucursales:', error);
    res.status(500).json({ error: 'Error interno al consultar sucursales.' });
  }
});

router.post('/', async (req, res) => {
  try {
    const id = await service.registrarSucursal(req.body);
    res.status(201).json({ message: 'Sucursal registrada exitosamente.', id });
  } catch (error) {
    console.error('Error al registrar sucursal:', error);
    res.status(500).json({ error: 'Error al guardar la sucursal.' });
  }
});
router.put('/desactivar/:id', async (req, res) => {
  try {

    await service.desactivarSucursal(req.params.id);

    res.json({
      message: 'Sucursal desactivada correctamente'
    });

  } catch (error) {

    console.error('Error al desactivar sucursal:', error);

    res.status(500).json({
      error: 'Error al desactivar sucursal'
    });
  }
});
module.exports = router;