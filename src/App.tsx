import './App.css';
import Login from '@/components/Login/Login';
import Home from '@/components/Home/Home';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import WaterSort from '@/components/WaterSort/WaterSort';
import Crawl from '@/components/Crawl/Crawl';
import PokerHome from '@/components/Poker/PokerHome';
import MineSweeper from './components/MineSweeper/MineSweeper';
import Web3D from '@/components/Web3D/Web3D';
import PokerGame from '@/components/Poker/PokerGame';

function App() {
  return (
    <div className="appContainer">
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<Home />}>
            <Route index element={<Crawl />} />
            <Route path="/watersort" element={<WaterSort />} />
            <Route path="/crawl" element={<Crawl />} />
            <Route path="/minesweeper" element={<MineSweeper />} />
            <Route path="/pokerhome" element={<PokerHome />} />
            <Route path="/pokergame" element={<PokerGame />} />
            <Route path="/web3d" element={<Web3D />} />
          </Route>
          {/* <Route path='/register'element={<Register/>}/> */}
        </Routes>
      </Router>
    </div>
  );
}

export default App;
