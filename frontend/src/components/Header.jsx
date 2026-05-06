import logo from '../assets/Logo.svg';

const Header = () => {
  return (
    <header className="main-header">
      <div className="header-logo">
        <img src={logo} alt="Logo Liga de Básquet" />
        <span className="nameliga">La liga nacional</span>
      </div>

      <div className='secciones'>
        <a href="#">Clasificación</a>
        <a href="#">Calendario</a>
        <a href="#">Equipos</a>
        <a href="#">Iniciar Sesión</a>
      </div>
    </header>
  );
};

export default Header;