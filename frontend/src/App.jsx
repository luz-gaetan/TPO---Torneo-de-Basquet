import Header from './components/Header';
import ListadoEquipos from './components/ListadoEquipos';
import TablaPosiciones from './components/TablaPosiciones';
import Calendario from './components/Calendario';

import banner from './assets/liga.svg';

import './App.css';

function App() {
  return (
    <div className="App">
      <Header />
      <div className='banner'>
        <img src={banner} alt="banner" />
      </div>
      <div className='Body'>
        <ListadoEquipos />
        <TablaPosiciones />
        <Calendario />
      </div>
    </div>
  );
}

export default App;