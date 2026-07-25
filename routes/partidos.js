const express = require('express');
const router = express.Router();
const db = require('../db/db');
const { verificarToken } = require('../middlewares/auth');

// Crear partido
router.post('/', verificarToken, async (req, res) => {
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
            p.puntos_local,
            p.puntos_visitante,
            p.equipo_local_id,
            p.equipo_visitante_id,
            el.nombre AS equipo_local,
            el.imagen_url AS imagen_local,
            ev.nombre AS equipo_visitante,
            ev.imagen_url AS imagen_visitante
        FROM partidos p
        INNER JOIN equipos el ON p.equipo_local_id = el.id
        INNER JOIN equipos ev ON p.equipo_visitante_id = ev.id
        ORDER BY p.fecha ASC, p.horario ASC
    `;
    db.query(sql, (err, results) => {
        if (err) {
            console.error(err);
            return res.status(500).send('Error al obtener partidos');
        }
        res.json(results);
    });
});

// Eliminar partido
router.delete('/delete/:id', verificarToken, (req, res) => {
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
router.patch('/resultado/:id', verificarToken, (req, res) => {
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
            return res.status(500).send('Error al cargar resultado');
        }

        if (result.affectedRows === 0) {
            return res.status(404).send('Partido no encontrado');
        }

        res.send('Resultado cargado con éxito');
    });
});

module.exports = router;