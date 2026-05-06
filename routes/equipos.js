const express = require('express');
const router = express.Router();
const db = require('../db/db');

// Crear equipo
router.post('/', async (req, res) => {
  const { nombre, localidad, imagen_url } = req.body;

  if (!nombre || !localidad) {
    return res.status(400).send('Faltan datos obligatorios');
  }
  try {
    const sql = 'INSERT INTO equipos (nombre, localidad, imagen_url) VALUES (?, ?, ?)';

    db.query(sql, [nombre, localidad, imagen_url], (err, result) => {
        if (err) {
            console.error(err);
            return res.status(500).send('Error al crear equipo');
        }
        res.send('Equipo creado');
    });

  } catch (error) {
    console.error(error);
    res.status(500).send('Error en el servidor');
  }
});

// Listar equipos
router.get('/', (req, res) => {
    const sql = `
        SELECT
            e.id,
            e.nombre AS equipo_nombre,
            e.localidad,
            ent.nombre AS entrenador_nombre,
            ent.apellido AS entrenador_apellido,
            e.imagen_url AS imagen
        FROM equipos e
        LEFT JOIN entrenadores ent ON e.id = ent.id_equipo
    `;
    db.query(sql, (err, results) => {
        if (err) {
            console.error(err);
            return res.status(500).send('Error al obtener los equipos');
        }
        res.json(results);
    });
});

//Modificar equipo
router.put('/edit/:id', (req, res) => {
    const {id} = req.params;
    const {nombre, localidad} = req.body;

    if (!nombre && !localidad){
        return res.status(400).send('Completa la información que queres modificar')
    }

    const sql = `
        UPDATE equipos
        SET nombre = COALESCE (?, nombre),
            localidad = COALESCE (?, localidad)
        WHERE id = ?
    `;

    db.query (sql, [nombre || null, localidad || null, id], (err, result) => {
        if (err){
            console.error(err);
            return res.status(500).send('Error al actualizar equipo');
        }

        if (result.affectedRows === 0){
            return res.status(404).send('Equipo no encontrado');
        }

        res.send('Equipo actualizado con éxito');
    })

});

// Eliminar equipo
router.delete('/delete/:id', (req, res) => {
    const { id } = req.params;

    const sql = 'DELETE FROM equipos WHERE id = ?';

    db.query(sql, [id], (err, result) => {
        if (err) {
            // Error común: intentar borrar un equipo que tiene jugadores o entrenador
            if (err.code === 'ER_ROW_IS_REFERENCED_2') {
                return res.status(400).send('No se puede eliminar: el equipo tiene jugadores o un entrenador asignado.');
            }
            console.error(err);
            return res.status(500).send('Error al eliminar el equipo');
        }

        if (result.affectedRows === 0) {
            return res.status(404).send('Equipo no encontrado');
        }

        res.send('Equipo eliminado correctamente');
    });
});

module.exports = router;