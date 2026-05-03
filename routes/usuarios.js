const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const db = require('../db/db');

// Crear usuario
router.post('/', async (req, res) => {
  const { nombre, apellido, usuario, password } = req.body;

  try {
    // 1. hashear password
    const hashedPassword = await bcrypt.hash(password, 10);

    // 2. guardar en DB
    const sql = 'INSERT INTO usuarios (nombre, apellido, usuario, password) VALUES (?, ?, ?, ?)';

    db.query(sql, [nombre, apellido, usuario, hashedPassword], (err, result) => {
      if (err) {
        console.error(err);
        return res.status(500).send('Error al crear usuario');
      }

      res.send('Usuario creado');
    });

  } catch (error) {
    console.error(error);
    res.status(500).send('Error en el servidor');
  }
});

// Login


module.exports = router;