const express = require('express');
const cors = require('cors');
const app = express();

app.use(cors());
app.use(express.json());

const sucursalServicio = require('./servicios/sucursal.servicios');

const cuentahabienteRoutes = require('./controlador/cuentahabiente.controlador');
const sucursalRoutes = require('./controlador/sucursal.controlador');
const movimientoRoutes = require('./controlador/movimiento.controlador');
const prestamoRoutes = require('./controlador/prestamo.controlador');

app.post('/api/sucursal/ciudades', async (req, res) => {
  try {
    console.log("[SERVER.JS] Petición de Ciudad Atrapada! ->", req.body);
    
    let nombreFinal = req.body.ciudad || req.body.Ciudad || req.body.nombreCiudad;
    if (!nombreFinal) {
      return res.status(400).json({ error: 'El nombre de la ciudad es requerido.' });
    }

    console.log("Guardando en MySQL de forma directa:", nombreFinal);
    const id = await sucursalServicio.registrarCiudad(nombreFinal);
    
    console.log("¡Ciudad guardada con éxito en la Base de Datos! ID:", id);
    return res.status(201).json({ message: 'Ciudad registrada directamente.', id });
  } catch (error) {
    console.error('Error crítico en ruta directa server.js:', error);
    return res.status(500).json({ error: error.message });
  }
});

app.delete('/api/sucursal/:id', async (req, res) => {
  try {
    const { id } = req.params;
    console.log(`Petición para eliminar sucursal con ID: ${id}`);
    
    await sucursalServicio.eliminarSucursal(id); 
    
    console.log(`Sucursal ${id} eliminada con éxito.`);
    return res.status(200).json({ message: 'Sucursal eliminada correctamente.' });
  } catch (error) {
    console.error('Error al eliminar sucursal en server.js:', error);
    return res.status(500).json({ error: error.message });
  }
});

app.use('/api/cuentahabiente', cuentahabienteRoutes);
app.use('/api/sucursal', sucursalRoutes);
app.use('/api/movimiento', movimientoRoutes);
app.use('/api/prestamos', prestamoRoutes);

const PORT = process.env.PORT || 3000;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`SERVIDOR CORRIENDO DESDE SERVER.JS en puerto ${PORT}`);
});