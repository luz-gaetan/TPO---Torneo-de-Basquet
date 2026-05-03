const express = require('express');
const router = express.Router();
const db = require('../db/db');

// 1. Listar torneo
router.get('/torneo', (req, res) => {
    const sql = `
        SELECT 
            p.id,
            p.fecha,
            p.horario,
            p.lugar,
            el.nombre AS local,
            ev.nombre AS visitante,
            p.puntos_local,
            p.puntos_visitante
        FROM partidos p
        JOIN equipos el ON p.equipo_local_id = el.id
        JOIN equipos ev ON p.equipo_visitante_id = ev.id
        ORDER BY p.fecha ASC, p.horario ASC
    `;
    db.query(sql, (err, results) => {
        if (err) {
            console.error(err);
            return res.status(500).send('Error al obtener el fixture');
        }
        res.json(results);
    });
});

// 2. Crear un partido nuevo
router.post('/partido', (req, res) => {
    const { equipo_local_id, equipo_visitante_id, fecha, horario, lugar } = req.body;

    if (!equipo_local_id || !equipo_visitante_id || !fecha || !horario || !lugar) {
        return res.status(400).send('Todos los campos del encuentro son obligatorios');
    }

    const sql = `INSERT INTO partidos (equipo_local_id, equipo_visitante_id, fecha, horario, lugar) 
                 VALUES (?, ?, ?, ?, ?)`;
    
    db.query(sql, [equipo_local_id, equipo_visitante_id, fecha, horario, lugar], (err, result) => {
        if (err) {
            console.error(err);
            return res.status(500).send('Error al crear el partido');
        }
        res.send('Partido programado exitosamente');
    });
});

// 3. Cargar resultado
router.put('/resultado/:id', (req, res) => {
    const { id } = req.params;
    const { puntos_local, puntos_visitante } = req.body;

    const sql = 'UPDATE partidos SET puntos_local = ?, puntos_visitante = ? WHERE id = ?';
    
    db.query(sql, [puntos_local, puntos_visitante, id], (err, result) => {
        if (err) {
            console.error(err);
            return res.status(500).send('Error al cargar el resultado');
        }
        res.send('Marcador actualizado');
    });
});

module.exports = router;