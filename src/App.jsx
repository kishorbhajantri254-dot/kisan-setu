import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import Footer from './components/Footer.jsx';
import Landing from './pages/Landing.jsx';
import Prices from './pages/Prices.jsx';
import Trends from './pages/Trends.jsx';
import Arrivals from './pages/Arrivals.jsx';
import MarketInfo from './pages/MarketInfo.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Dashboard from './pages/Dashboard.jsx';

export default function App() {
  const { pathname } = useLocation();
  const hideChrome = pathname === '/login' || pathname === '/register';

  return (
    <div className="min-h-screen flex flex-col bg-cream text-soil">
      {!hideChrome && <Navbar />}
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/prices" element={<Prices />} />
          <Route path="/trends" element={<Trends />} />
          <Route path="/arrivals" element={<Arrivals />} />
          <Route path="/market-info" element={<MarketInfo />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      {!hideChrome && <Footer />}
    </div>
  );
}
