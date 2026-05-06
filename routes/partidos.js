const express = require('express');
const router = express.Router();
const db = require('../db/db');

// Crear partido
router.post('/', async (req, res) => {
  const { equipo_local_id, equipo_visitante_id, fecha, horario, lugar } = req.body;

  if (!equipo_local_id || !equipo_visitante_id || !fecha || !horario || !lugar) {
    return res.status(400).send('Faltan datos obligatorios');
  }

  if (equipo_local_id === equipo_visitante_id){
    return res.status(500).send('Los equipos deben ser distintos');
  }
  try {
    const sql = 'INSERT INTO partidos (equipo_local_id, equipo_visitante_id, fecha, horario, lugar) VALUES (?, ?, ?, ?, ?)';

    db.query(sql, [equipo_local_id, equipo_visitante_id, fecha, horario, lugar], (err, result) => {
        if (err) {
            console.error(err);
            return res.status(500).send('Error al cargar partido');
        }
        res.send('Partido cargado');
    });

  } catch (error) {
    console.error(error);
    res.status(500).send('Error en el servidor');
  }
});

// Listar partidos
router.get('/', (req, res) => {
    const sql = `
        SELECT
            p.id,
            p.fecha,
            p.horario,
            p.lugar,
            el.nombre AS equipo_local,
            ev.nombre AS equipo_visitante,
            p.puntos_local,
            p.puntos_visitante
        FROM partidos p
        INNER JOIN equipos el ON p.equipo_local_id = el.id
        INNER JOIN equipos ev ON p.equipo_visitante_id = ev.id
        ORDER BY p.fecha ASC, p.horario ASC
    `;
    db.query(sql, (err, results) => {
        if (err) {
            console.error(err);
            return res.status(500).send('Error al listar partidos');
        }

        if (results.length === 0){
            return res.status(200).json([]);
        }

        res.json(results);
    });
});

// Modificar partido
router.put('/edit/:id', (req, res) => {
    const {id} = req.params;
    const {equipo_local_id, equipo_visitante_id, fecha, horario, lugar} = req.body;
    
    if (equipo_local_id && equipo_visitante_id && equipo_local_id === equipo_visitante_id){
        return res.status(400).send('Los equipos deben ser distintos');
    }

    const sql = `
        UPDATE partidos
        SET equipo_local_id = COALESCE (?, equipo_local_id),
            equipo_visitante_id = COALESCE (?, equipo_visitante_id),
            fecha = COALESCE (?, fecha),
            horario = COALESCE (?, horario),
            lugar = COALESCE (?, lugar)
        WHERE id = ?
    `;

    db.query (sql, [equipo_local_id || null, equipo_visitante_id || null, fecha || null, horario || null, lugar || null, id], (err, result) => {
        if (err){
            console.error(err);
            return res.status(500).send('Error al actualizar el partido');
        }

        if (result.affectedRows === 0){
            return res.status(404).send('Partio no encontrado');
        }

        res.send('Partido actualizado con éxito');
    })

});

// Eliminar partido
router.delete('/delete/:id', (req, res) => {
    const { id } = req.params;

    const sql = 'DELETE FROM partidos WHERE id = ?';

    db.query(sql, [id], (err, result) => {
        if (err) {
            return res.status(500).send('Error al eliminar partido');
        }

        if (result.affectedRows === 0) {
            return res.status(404).send('Partido no encontrado');
        }

        res.send('Partido eliminado correctamente');
    });
});

// Cargar o Editar resultado de un partido
router.patch('/resultado/:id', (req, res) => {
    const { id } = req.params;
    const { puntos_local, puntos_visitante } = req.body;

    if (puntos_local === undefined || puntos_visitante === undefined) {
        return res.status(400).send('Es necesario ingresar ambos puntajes.');
    }

    if (puntos_local < 0 || puntos_visitante < 0) {
        return res.status(400).send('Los puntos no pueden ser negativos.');
    }

    const sql = `
        UPDATE partidos 
        SET puntos_local = ?, 
            puntos_visitante = ? 
        WHERE id = ?
    `;

    db.query(sql, [puntos_local, puntos_visitante, id], (err, result) => {
        if (err) {
            console.error(err);
            return res.status(500).send('Error al registrar el resultado.');
        }

        if (result.affectedRows === 0) {
            return res.status(404).send('Partido no encontrado.');
        }

        res.send('Resultado actualizado con éxito.');
    });
});

module.exports = router;