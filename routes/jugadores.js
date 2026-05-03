const express = require('express');
const router = express.Router();
const db = require('../db/db');

// Crear jugadores
router.post('/', async (req, res) => {
  const { nombre, apellido, categoria, id_equipo } = req.body;

  if (!nombre || !apellido || !categoria || !id_equipo) {
    return res.status(400).send('Faltan datos obligatorios');
  }
  try {
    const sql = 'INSERT INTO jugadores (nombre, apellido, categoria, id_equipo) VALUES (?, ?, ?, ?)';

    db.query(sql, [nombre, apellido, categoria, id_equipo], (err, result) => {
        if (err) {
            console.error(err);
            return res.status(500).send('Error al crear jugador');
        }
        res.send('Jugador creado');
    });

  } catch (error) {
    console.error(error);
    res.status(500).send('Error en el servidor');
  }
});

module.exports = router;