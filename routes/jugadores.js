const express = require('express');
const router = express.Router();
const db = require('../db/db');
const { verificarToken } = require('../middlewares/auth');

// Crear jugador
router.post('/', verificarToken, async (req, res) => {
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

// Listar jugadores
router.get('/', (req, res) => {
    const sql = `
        SELECT
            j.id,
            j.nombre AS nombre_jugador,
            j.apellido AS apellido_jugador,
            j.categoria AS categoria_jugador,
            eq.nombre AS nombre_equipo
        FROM jugadores j
        INNER JOIN equipos eq ON j.id_equipo = eq.id
    `;
    db.query(sql, (err, results) => {
        if (err) {
            console.error(err);
            return res.status(500).send('Error al obtener los jugadores');
        }
        res.json(results);
    });
});

// Modificar jugador
router.put('/edit/:id', verificarToken, (req, res) => {
    const {id} = req.params;
    const {nombre, apellido, categoria, id_equipo} = req.body;

    const sql = `
        UPDATE jugadores
        SET nombre = COALESCE (?, nombre),
            apellido = COALESCE (?, apellido),
            categoria = COALESCE (?, categoria),
            id_equipo = COALESCE (?, id_equipo)
        WHERE id = ?
    `;

    db.query (sql, [nombre || null, apellido || null, categoria || null, id_equipo || null, id], (err, result) => {
        if (err){
            console.error(err);
            return res.status(500).send('Error al actualizar jugador');
        }

        if (result.affectedRows === 0){
            return res.status(404).send('Jugador no encontrado');
        }

        res.send('Jugador actualizado con éxito');
    })

});

// Eliminar jugador
router.delete('/delete/:id', verificarToken, (req, res) => {
    const { id } = req.params;

    const sql = 'DELETE FROM jugadores WHERE id = ?';

    db.query(sql, [id], (err, result) => {
        if (err) {
            console.error(err);
            return res.status(500).send('Error al eliminar jugador');
        }

        if (result.affectedRows === 0) {
            return res.status(404).send('Jugador no encontrado');
        }

        res.send('Jugador eliminado con éxito');
    });
});

module.exports = router;