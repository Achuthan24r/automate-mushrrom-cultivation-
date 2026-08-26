import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import BottomNav from './components/BottomNav';
import InstallModal from './components/InstallModal';

// Pages
import Dashboard from './pages/Dashboard';
import FarmOverview from './pages/FarmOverview';
import Monitoring from './pages/Monitoring';
import History from './pages/History';
import DeviceStatus from './pages/DeviceStatus';
import BluetoothConnect from './pages/BluetoothConnect';
import Alerts from './pages/Alerts';
import Settings from './pages/Settings';
import ArduinoFirmware from './pages/ArduinoFirmware';

function App() {
  return (
    <div className="app-container">
      {/* Desktop Sidebar (hidden on mobile) */}
      <Sidebar />

      {/* Main Content Area */}
      <div className="main-content">
        {/* Top Navbar */}
        <Navbar />

        {/* Routed Pages */}
        <main>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/farm-overview" element={<FarmOverview />} />
            <Route path="/monitoring" element={<Monitoring />} />
            <Route path="/history" element={<History />} />
            <Route path="/hardware-status" element={<DeviceStatus />} />
            <Route path="/bluetooth" element={<BluetoothConnect />} />
            <Route path="/alerts" element={<Alerts />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/firmware" element={<ArduinoFirmware />} />
          </Routes>
        </main>
      </div>

      {/* Mobile Bottom Navigation (hidden on desktop) */}
      <BottomNav />

      {/* Interactive PWA Install Modal */}
      <InstallModal />
    </div>
  );
}

export default App;

