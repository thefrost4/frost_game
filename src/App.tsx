import './App.css';
// import Login from '@/components/Login/Login';
import Home from '@/components/Home/Home';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import { Suspense, lazy } from 'react';
// import WaterSort from '@/components/WaterSort/WaterSort';
// import Crawl from '@/components/Crawl/Crawl';
// import PokerHome from '@/components/Poker/PokerHome';
// import MineSweeper from './components/MineSweeper/MineSweeper';
// import Web3D from '@/components/Web3D/Web3D';
// import PokerGame from '@/components/Poker/PokerGame';
const PokerGame = lazy(() => import('@/components/Poker/PokerGame'));
const Login = lazy(() => import('@/components/Login/Login'));
// const Home = lazy(() => import('@/components/Home/Home'));
const WaterSort = lazy(() => import('@/components/WaterSort/WaterSort'));
const Crawl = lazy(() => import('@/components/Crawl/Crawl'));
const PokerHome = lazy(() => import('@/components/Poker/PokerHome'));
const MineSweeper = lazy(() => import('./components/MineSweeper/MineSweeper'));
const Web3D = lazy(() => import('@/components/Web3D/Web3D'));
import Loading from '@/components/Loading/Loading';

function App() {
  return (
    <div className="appContainer">
      <Suspense fallback={<Loading></Loading>}>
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
      </Suspense>
    </div>
  );
}

export default App;
