const express = require('express');
const router = express.Router();
const db = require('../db/db');

// La tabla de posiciones calculada
router.get('/', (req, res) => {
    const sql = `
        SELECT 
            e.nombre AS equipo,
            e.imagen_url AS imagen,
            COUNT(p.id) AS PJ,
            SUM(CASE 
                WHEN (p.equipo_local_id = e.id AND p.puntos_local > p.puntos_visitante) OR 
                     (p.equipo_visitante_id = e.id AND p.puntos_visitante > p.puntos_local) THEN 3
                WHEN p.puntos_local = p.puntos_visitante THEN 1
                ELSE 0 
            END) AS Puntos,
            SUM(CASE 
                WHEN (p.equipo_local_id = e.id AND p.puntos_local > p.puntos_visitante) OR 
                     (p.equipo_visitante_id = e.id AND p.puntos_visitante > p.puntos_local) THEN 1 
                ELSE 0 
            END) AS PG,
            SUM(CASE WHEN p.puntos_local = p.puntos_visitante THEN 1 ELSE 0 END) AS PE,
            SUM(CASE 
                WHEN (p.equipo_local_id = e.id AND p.puntos_local < p.puntos_visitante) OR 
                     (p.equipo_visitante_id = e.id AND p.puntos_visitante < p.puntos_local) THEN 1 
                ELSE 0 
            END) AS PP,
            SUM(CASE WHEN p.equipo_local_id = e.id THEN p.puntos_local ELSE p.puntos_visitante END) AS TF,
            SUM(CASE WHEN p.equipo_local_id = e.id THEN p.puntos_visitante ELSE p.puntos_local END) AS TC,
            (SUM(CASE WHEN p.equipo_local_id = e.id THEN p.puntos_local ELSE p.puntos_visitante END) - 
             SUM(CASE WHEN p.equipo_local_id = e.id THEN p.puntos_visitante ELSE p.puntos_local END)) AS Diff
        FROM equipos e
        JOIN partidos p ON e.id = p.equipo_local_id OR e.id = p.equipo_visitante_id
        WHERE p.puntos_local IS NOT NULL 
        GROUP BY e.id
        ORDER BY Puntos DESC, Diff DESC, TF DESC;
    `;

    db.query(sql, (err, results) => {
        if (err) {
            console.error(err);
            return res.status(500).send('Error al calcular la tabla de posiciones');
        }
        res.json(results);
    });
});

module.exports = router;