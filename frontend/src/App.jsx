import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

import Header from './components/Header';
import TablaPosiciones from './components/TablaPosiciones';
import Calendario from './components/Calendario';
import Login from './components/Login';
import Equipos from './components/Equipos';         
import ListadoEquipos from './components/ListadoEquipos'; 
import CrearEquipo from './components/CrearEquipo';
import DetalleEquipo from './components/DetalleEquipo';
import EditarEquipo from './components/EditarEquipo';

import banner from './assets/liga.svg';
import './App.css';

function App() {
  const [logeado, setLogeado] = useState(false);
  const [actualizarTabla, setActualizarTabla] = useState(0);
  const dispararActualizacionPosiciones = () => {
    setActualizarTabla(prev => prev + 1);
  };

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      setLogeado(true);
    }
  }, []);

  const manejarCerrarSesion = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('nombreUsuario');
    setLogeado(false);
  };

  return (
    <Router>
      <div className="App">
        <Header
          isLogeado={logeado}
          alHacerClickLogout={manejarCerrarSesion}
        />

        <div>
          <Routes>
            <Route path="/torneo-de-basquet" element={
              <>
                <div className='banner'>
                  <img src={banner} alt="banner" />
                </div>
                <div className='Body'>
                  <ListadoEquipos />
                  <div id="clasificacion">
                    <TablaPosiciones key={actualizarTabla}/>
                  </div>
                  <div id="calendario">
                    <Calendario 
                      isLogeado={logeado}
                      onActualizarResultado={dispararActualizacionPosiciones}
                    />
                  </div>
                </div>
              </>
            } />

            <Route path="/torneo-de-basquet/equipos" element={
              <Equipos isLoggedIn={logeado} />
            } />

            <Route path="/torneo-de-basquet/equipos/crear" element={
              <CrearEquipo isLoggedIn={logeado} />
            } />

            <Route path="/torneo-de-basquet/equipos/:id" element={
              <DetalleEquipo isLoggedIn={logeado}/>
            } />

            <Route path="/torneo-de-basquet/equipos/:id/editar" element={
              <EditarEquipo isLoggedIn={logeado} />
            } />

            <Route path="/torneo-de-basquet/login" element={
              <Login alLoguearse={() => setLogeado(true)} />
            } />

            <Route path="*" element={<Navigate to="/torneo-de-basquet" />} />
          </Routes>
        </div>
      </div>
    </Router>
  );
}

export default App;