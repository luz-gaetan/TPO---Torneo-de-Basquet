const express = require('express');
const router = express.Router();
const db = require('../db/db');

// Tabla de posiciones calculada  
router.get('/', (req, res) => {
    const sql = `
        SELECT 
            e.nombre AS equipo,
            e.imagen_url AS imagen,
            COUNT(p.id) AS PJ,
            COALESCE(SUM(CASE 
                WHEN (p.equipo_local_id = e.id AND p.puntos_local > p.puntos_visitante) OR 
                     (p.equipo_visitante_id = e.id AND p.puntos_visitante > p.puntos_local) THEN 3
                WHEN p.puntos_local = p.puntos_visitante THEN 1
                ELSE 0 
            END), 0) AS Puntos,
            COALESCE(SUM(CASE 
                WHEN (p.equipo_local_id = e.id AND p.puntos_local > p.puntos_visitante) OR 
                     (p.equipo_visitante_id = e.id AND p.puntos_visitante > p.puntos_local) THEN 1 
                ELSE 0 
            END), 0) AS PG,
            COALESCE(SUM(CASE WHEN p.puntos_local = p.puntos_visitante THEN 1 ELSE 0 END), 0) AS PE,
            COALESCE(SUM(CASE 
                WHEN (p.equipo_local_id = e.id AND p.puntos_local < p.puntos_visitante) OR 
                     (p.equipo_visitante_id = e.id AND p.puntos_visitante < p.puntos_local) THEN 1 
                ELSE 0 
            END), 0) AS PP,
            COALESCE(SUM(CASE WHEN p.equipo_local_id = e.id THEN p.puntos_local ELSE p.puntos_visitante END), 0) AS TF,
            COALESCE(SUM(CASE WHEN p.equipo_local_id = e.id THEN p.puntos_visitante ELSE p.puntos_local END), 0) AS TC,
            COALESCE((SUM(CASE WHEN p.equipo_local_id = e.id THEN p.puntos_local ELSE p.puntos_visitante END) - 
             SUM(CASE WHEN p.equipo_local_id = e.id THEN p.puntos_visitante ELSE p.puntos_local END)), 0) AS Diff
        FROM equipos e
        LEFT JOIN partidos p ON (e.id = p.equipo_local_id OR e.id = p.equipo_visitante_id) 
            AND p.puntos_local IS NOT NULL
        GROUP BY e.id, e.nombre, e.imagen_url
        ORDER BY Puntos DESC, Diff DESC, TF DESC;
    `;

    db.query(sql, (err, results) => {
        if (err) {
            console.error("Error en query de clasificación:", err);
            return res.status(500).json({ 
                error: 'Error al calcular la tabla de posiciones',
                detalle: err.message 
            });
        }
        res.json(results);
    });
});

module.exports = router;