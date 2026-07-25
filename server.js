const express = require('express');
const cors = require('cors');
const app = express();
const usuariosRoutes = require('./routes/usuarios');
const equiposRoutes = require('./routes/equipos');
const entrenadoresRoutes = require('./routes/entrenadores');
const jugadoresRoutes = require('./routes/jugadores');
const partidosRoutes = require('./routes/partidos');
const clasificacionRoutes = require('./routes/clasificacion');

app.use(cors());
app.use(express.json());
app.use(express.static('public'));

app.use('/usuarios', usuariosRoutes);
app.use('/equipos', equiposRoutes);
app.use('/entrenadores', entrenadoresRoutes);
app.use('/jugadores', jugadoresRoutes);
app.use('/partidos', partidosRoutes);
app.use('/clasificacion', clasificacionRoutes);

app.listen(3001, () => {
  console.log('Servidor en http://localhost:3001');
});