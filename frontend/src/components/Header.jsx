import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import logo from '../assets/Logo.svg';

const Header = ({ isLogeado, alHacerClickLogout }) => {
  const [menuAbierto, setMenuAbierto] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const manejarScrollSeccion = (idSeccion) => {
    setMenuAbierto(false);
    if (location.pathname === '/torneo-de-basquet') {
      const elemento = document.getElementById(idSeccion);
      if (elemento) {
        elemento.scrollIntoView({ behavior: 'smooth' });
      }
    } else {
      navigate('/torneo-de-basquet');
      setTimeout(() => {
        const elemento = document.getElementById(idSeccion);
        if (elemento) elemento.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    }
  };

  return (
    <header className="main-header">
      <Link to="/torneo-de-basquet" className="header-logo" onClick={() => setMenuAbierto(false)}>
        <img src={logo} alt="Logo Liga de Básquet" />
        <span className="nameliga">La liga nacional</span>
      </Link>

      <div className='secciones'>
        <a href="#clasificacion" onClick={(e) => { e.preventDefault(); manejarScrollSeccion('clasificacion'); }}>Clasificación</a>
        <a href="#calendario" onClick={(e) => { e.preventDefault(); manejarScrollSeccion('calendario'); }}>Partidos</a>
        <Link to="/torneo-de-basquet/equipos">Equipos</Link>
        
        {isLogeado ? (
          <div className="usuario-header-container">
            <a className="btn-nav-login" onClick={() => { alHacerClickLogout(); navigate('/torneo-de-basquet'); }}>
              Cerrar Sesión
            </a>
          </div>
        ) : (
          <Link to="/torneo-de-basquet/login" className="btn-nav-login">
            Iniciar Sesión
          </Link>
        )}
      </div>

      <button className="hamburger-btn" onClick={() => setMenuAbierto(!menuAbierto)} aria-label="Menu">
        <div className={`bar ${menuAbierto ? 'open' : ''}`}></div>
        <div className={`bar ${menuAbierto ? 'open' : ''}`}></div>
        <div className={`bar ${menuAbierto ? 'open' : ''}`}></div>
      </button>

      {menuAbierto && <div className="sidebar-overlay" onClick={() => setMenuAbierto(false)}></div>}
      <div className={`sidebar-mobile ${menuAbierto ? 'active' : ''}`}>
        <a href="#clasificacion" onClick={(e) => { e.preventDefault(); manejarScrollSeccion('clasificacion'); }}>Clasificación</a>
        <a href="#calendario" onClick={(e) => { e.preventDefault(); manejarScrollSeccion('calendario'); }}>Partidos</a>
        <Link to="/torneo-de-basquet/equipos" onClick={() => setMenuAbierto(false)}>Equipos</Link>
        
        {isLogeado ? (
          <a className="btn-nav-login-mobile" onClick={() => { alHacerClickLogout(); setMenuAbierto(false); navigate('/torneo-de-basquet'); }}>
            Cerrar Sesión
          </a>
        ) : (
          <Link to="/torneo-de-basquet/login" className="btn-nav-login-mobile" onClick={() => setMenuAbierto(false)}>
            Iniciar Sesión
          </Link>
        )}
      </div>
    </header>
  );
};

export default Header;