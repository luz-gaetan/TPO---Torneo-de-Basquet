const express = require('express');
const cors = require('cors');
const usuariosRoutes = require('./routes/usuarios');
const equiposRoutes = require('./routes/equipos');
const entrenadoresRoutes = require('./routes/entrenadores');
const jugadoresRoutes = require('./routes/jugadores');

const app = express();
app.use(cors());
app.use(express.json());

app.use(express.static('public'));

app.use('/usuarios', usuariosRoutes);
app.use('/equipos', equiposRoutes);
app.use('/entrenadores', entrenadoresRoutes);
app.use('/jugadores', jugadoresRoutes);

app.listen(3000, () => {
  console.log('Servidor en http://localhost:3000');
});