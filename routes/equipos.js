const express = require('express');
const router = express.Router();
const db = require('../db/db');
const { verificarToken } = require('../middlewares/auth');

router.post('/', verificarToken, async (req, res) => {
  const { nombre, localidad, imagen_url, entrenador, jugadores } = req.body;

  if (!nombre || !localidad) {
    return res.status(400).json({ error: 'Faltan datos obligatorios' });
  }

  db.beginTransaction((err) => {
    if (err) {
      console.error("Error al iniciar transacción:", err);
      return res.status(500).json({ error: 'Error interno en el servidor de base de datos' });
    }

    const sqlEquipo = 'INSERT INTO equipos (nombre, localidad, imagen_url) VALUES (?, ?, ?)';
    db.query(sqlEquipo, [nombre, localidad, imagen_url], (err, resultEquipo) => {
      if (err) {
        return db.rollback(() => {
          console.error("Error al insertar equipo:", err);
          res.status(500).json({ error: 'Error al intentar dar de alta el equipo' });
        });
      }

      const idEquipo = resultEquipo.insertId;

      if (entrenador && entrenador.nombre && entrenador.apellido) {
        const sqlEntrenador = 'INSERT INTO entrenadores (nombre, apellido, id_equipo) VALUES (?, ?, ?)';
        db.query(sqlEntrenador, [entrenador.nombre, entrenador.apellido, idEquipo], (err) => {
          if (err) {
            return db.rollback(() => {
              console.error("Error al agregar entrenador:", err);
              res.status(500).json({ error: 'Error al asignar el entrenador al equipo' });
            });
          }
          insertarJugadores(idEquipo, jugadores, res);
        });
      } else {
        insertarJugadores(idEquipo, jugadores, res);
      }
    });
  });
});

function insertarJugadores(idEquipo, jugadores, res) {
  if (!jugadores || jugadores.length === 0) {
    return db.commit((err) => {
      if (err) {
        return db.rollback(() => res.status(500).json({ error: 'Error al guardar cambios' }));
      }
      return res.status(201).json({ mensaje: 'Equipo registrado con éxito' });
    });
  }

  const sqlJugadores = 'INSERT INTO jugadores (nombre, apellido, categoria, id_equipo) VALUES ?';
  const valoresJugadores = jugadores.map(j => [j.nombre, j.apellido, j.categoria, idEquipo]);

  db.query(sqlJugadores, [valoresJugadores], (err) => {
    if (err) {
      return db.rollback(() => {
        console.error("Error al agregar jugadores:", err);
        res.status(500).json({ error: 'Error al cargar jugadores' });
      });
    }

    db.commit((err) => {
      if (err) {
        return db.rollback(() => res.status(500).json({ error: 'Error al consolidar la información en la base de datos' }));
      }
      res.status(201).json({ mensaje: 'Equipo, entrenador y plantel de jugadores registrados con éxito' });
    });
  });
}

router.get('/', (req, res) => {
    const sql = `
        SELECT
            e.id,
            e.nombre AS equipo_nombre,
            e.localidad,
            ent.id AS entrenador_id,
            ent.nombre AS entrenador_nombre,
            ent.apellido AS entrenador_apellido,
            e.imagen_url AS imagen
        FROM equipos e
        LEFT JOIN entrenadores ent ON e.id = ent.id_equipo
    `;
    db.query(sql, (err, results) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ error: 'Error al obtener equipos' });
        }
        res.json(results);
    });
});

router.put('/edit/:id', verificarToken, (req, res) => {
    const { id } = req.params;
    const { nombre, localidad, imagen_url, entrenador, jugadores } = req.body;

    if (!nombre && !localidad) {
        return res.status(400).json({ error: 'Completa la información que querés modificar' });
    }

    db.beginTransaction((err) => {
        if (err) return res.status(500).json({ error: 'Error al iniciar transacción' });

        const sqlEquipo = `
            UPDATE equipos
            SET nombre = COALESCE(?, nombre),
                localidad = COALESCE(?, localidad),
                imagen_url = COALESCE(?, imagen_url)
            WHERE id = ?
        `;
        db.query(sqlEquipo, [nombre || null, localidad || null, imagen_url || null, id], (err) => {
            if (err) {
                return db.rollback(() => res.status(500).json({ error: 'Error al actualizar equipo' }));
            }

            const procesarEntrenador = (callback) => {
                if (entrenador && (entrenador.nombre || entrenador.apellido)) {
                    const sqlEntrenador = `
                        INSERT INTO entrenadores (id, nombre, apellido, id_equipo)
                        VALUES (?, ?, ?, ?)
                        ON DUPLICATE KEY UPDATE nombre = VALUES(nombre), apellido = VALUES(apellido)
                    `;
                    db.query(sqlEntrenador, [entrenador.id || null, entrenador.nombre, entrenador.apellido, id], (err) => {
                        if (err) return db.rollback(() => res.status(500).json({ error: 'Error al actualizar el entrenador' }));
                        callback();
                    });
                } else {
                    callback();
                }
            };

            procesarEntrenador(() => {
                if (jugadores && Array.isArray(jugadores)) {
                    
                    const sqlBorrarJugadores = 'DELETE FROM jugadores WHERE id_equipo = ?';
                    db.query(sqlBorrarJugadores, [id], (err) => {
                        if (err) {
                            return db.rollback(() => res.status(500).json({ error: 'Error al limpiar plantel anterior' }));
                        }

                        if (jugadores.length === 0) {
                            db.commit((err) => {
                                if (err) return db.rollback(() => res.status(500).json({ error: 'Error al confirmar cambios' }));
                                return res.json({ mensaje: 'Equipo actualizado con éxito (plantel vacío)' });
                            });
                        } else {
                            const sqlInsertarMasivo = 'INSERT INTO jugadores (nombre, apellido, categoria, id_equipo) VALUES ?';
                            const valoresJugadores = jugadores.map(j => [j.nombre, j.apellido, j.categoria, id]);

                            db.query(sqlInsertarMasivo, [valoresJugadores], (err) => {
                                if (err) {
                                    return db.rollback(() => {
                                        return db.rollback(() => res.status(500).json({ error: 'Error al insertar los nuevos jugadores' }));
                                    });
                                }
                                
                                db.commit((err) => {
                                    if (err) return db.rollback(() => res.status(500).json({ error: 'Error al confirmar cambios' }));
                                    res.json({ mensaje: 'Equipo, entrenador y plantel actualizados con éxito' });
                                });
                            });
                        }
                    });
                } else {
                    db.commit((err) => {
                        if (err) return db.rollback(() => res.status(500).json({ error: 'Error al confirmar cambios' }));
                        res.json({ mensaje: 'Equipo y entrenador actualizados con éxito' });
                    });
                }
            });
        });
    });
});

router.delete('/delete/:id', verificarToken, (req, res) => {
    const { id } = req.params;

    db.beginTransaction((err) => {
        if (err) return res.status(500).json({ error: 'Error al iniciar transacción de eliminación' });

        const sqlJugadores = 'DELETE FROM jugadores WHERE id_equipo = ?';
        db.query(sqlJugadores, [id], (err) => {
            if (err) {
                return db.rollback(() => res.status(500).json({ error: 'Error al limpiar los jugadores del equipo' }));
            }

            const sqlEntrenador = 'DELETE FROM entrenadores WHERE id_equipo = ?';
            db.query(sqlEntrenador, [id], (err) => {
                if (err) {
                    return db.rollback(() => res.status(500).json({ error: 'Error al limpiar el entrenador del equipo' }));
                }

                const sqlEquipo = 'DELETE FROM equipos WHERE id = ?';
                db.query(sqlEquipo, [id], (err, result) => {
                    if (err) {
                        return db.rollback(() => res.status(500).json({ error: 'Error al eliminar el registro del equipo' }));
                    }

                    if (result.affectedRows === 0) {
                        return db.rollback(() => res.status(404).json({ error: 'Equipo no encontrado' }));
                    }

                    db.commit((err) => {
                        if (err) return db.rollback(() => res.status(500).json({ error: 'Error al confirmar la eliminación' }));
                        res.json({ mensaje: 'Equipo, entrenador y plantel eliminados correctamente de forma sincronizada' });
                    });
                });
            });
        });
    });
});

module.exports = router;