const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const db = require('../db/db');
const jwt = require('jsonwebtoken');
const { CLAVE_SECRETA } = require('../middlewares/auth');

// Crear usuario
router.post('/', async (req, res) => {
  const { nombre, apellido, usuario, password } = req.body;

  try {
    const hashedPassword = await bcrypt.hash(password, 10);

    const sql = 'INSERT INTO usuarios (nombre, apellido, usuario, password) VALUES (?, ?, ?, ?)';

    db.query(sql, [nombre, apellido, usuario, hashedPassword], (err, result) => {
      if (err) {
        console.error(err);
        return res.status(500).json({ error: 'Error al crear usuario' });
      }

      res.status(201).json({ mensaje: 'Usuario creado con éxito' });
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error en el servidor' });
  }
});

// Login
router.post('/login', async (req, res) => {
    const { usuario, password } = req.body;

    if (!usuario || !password) {
        return res.status(400).json({ error: 'Usuario y contraseña requeridos.' });
    }

    try {
        const sql = 'SELECT * FROM usuarios WHERE usuario = ?';
        db.query(sql, [usuario], async (err, results) => {
            if (err) {
                console.error(err);
                return res.status(500).json({ error: 'Error en el servidor' });
            }

            if (results.length === 0) {
                return res.status(401).json({ error: 'Usuario o contraseña incorrectos.' });
            }

            const user = results[0];
            const match = await bcrypt.compare(password, user.password);

            if (match) {
                const token = jwt.sign(
                    { id: user.id, usuario: user.usuario },
                    CLAVE_SECRETA,
                    { expiresIn: '24h' }
                );

                return res.status(200).json({
                    mensaje: 'Login exitoso',
                    token: token,
                    user: { id: user.id, nombre: user.nombre, usuario: user.usuario }
                });
            } else {
                return res.status(401).json({ error: 'Usuario o contraseña incorrectos.' });
            }
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Error al procesar el login.' });
    }
});

module.exports = router;