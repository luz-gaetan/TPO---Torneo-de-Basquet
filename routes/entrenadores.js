const express = require('express');
const router = express.Router();
const db = require('../db/db');
const { verificarToken } = require('../middlewares/auth');

// Crear entrenador -> PROTEGIDO
router.post('/', verificarToken, async (req, res) => {
  const { nombre, apellido, id_equipo } = req.body;

  if (!nombre || !apellido || !id_equipo) {
    return res.status(400).send('Faltan datos obligatorios');
  }
  try {
    const sql = 'INSERT INTO entrenadores (nombre, apellido, id_equipo) VALUES (?, ?, ?)';

    db.query(sql, [nombre, apellido, id_equipo], (err, result) => {
        if (err) {
            console.error(err);
            return res.status(500).send('Error al crear entrenador');
        }
        res.send('Entrenador creado');
    });

  } catch (error) {
    console.error(error);
    res.status(500).send('Error en el servidor');
  }
});

// Listar entrenadores con su equipo
router.get('/', (req, res) => {
    const sql = `
        SELECT 
            ent.id, 
            ent.nombre, 
            ent.apellido, 
            e.nombre AS equipo_nombre
        FROM entrenadores ent
        LEFT JOIN equipos e ON ent.id_equipo = e.id
    `;
    db.query(sql, (err, results) => {
        if (err) {
            console.error(err);
            return res.status(500).send('Error al obtener entrenadores');
        }
        res.json(results);
    });
});

// Modificar entrenador
router.put('/edit/:id', verificarToken, (req, res) => {
    const {id} = req.params;
    const {nombre, apellido, id_equipo} = req.body;

    if (!nombre && !apellido && !id_equipo){
        return res.status(400).send('Completa la información que queres modificar')
    }

    const sql = `
        UPDATE entrenadores
        SET nombre = COALESCE (?, nombre),
            apellido = COALESCE (?, apellido),
            id_equipo = COALESCE (?, id_equipo)
        WHERE id = ?
    `;

    db.query (sql, [nombre || null, apellido || null, id_equipo || null, id], (err, result) => {
        if (err){
            console.error(err);
            return res.status(500).send('Error al actualizar entrenador');
        }

        if (result.affectedRows === 0){
            return res.status(404).send('Entrenador no encontrado');
        }

        res.send('Entrenador actualizado con éxito');
    })

});

// Eliminar entrenador
router.delete('/delete/:id', verificarToken, (req, res) => {
    const { id } = req.params;

    const sql = 'DELETE FROM entrenadores WHERE id = ?';

    db.query(sql, [id], (err, result) => {
        if (err) {
            console.error(err);
            return res.status(500).send('Error al eliminar entrenador');
        }

        if (result.affectedRows === 0) {
            return res.status(404).send('Entrenador no encontrado');
        }

        res.send('Entrenador eliminado con éxito');
    });
});

module.exports = router;