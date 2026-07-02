import { BrowserRouter, Routes, Route } from "react-router-dom";

import { Layout } from "./components/layout/Layout";

import Dashboard from "./pages/Dashboard";
import Analytics from "./pages/Analytics";
import Alerts from "./pages/Alerts";
import Vehicle from "./pages/Vehicle";
import Settings from "./pages/Settings";

import LiveTraffic from "./pages/LiveTraffic";
import ThreatDetection from "./pages/ThreatDetection";
import DetectorModels from "./pages/DetectorModels";
import NetworkTopology from "./pages/NetworkTopology";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>

          {/* Dashboard */}
          <Route index element={<Dashboard />} />

          {/* Analytics */}
          <Route path="analytics" element={<Analytics />} />

          {/* Alerts */}
          <Route path="alerts" element={<Alerts />} />

          {/* Vehicle */}
          <Route path="vehicle" element={<Vehicle />} />

          {/* Live Traffic */}
          <Route path="traffic" element={<LiveTraffic />} />

          {/* Threat Detection */}
          <Route path="threats" element={<ThreatDetection />} />

          {/* Detector Models */}
          <Route path="models" element={<DetectorModels />} />

          {/* Network Topology */}
          <Route path="network" element={<NetworkTopology />} />

          {/* Settings */}
          <Route path="settings" element={<Settings />} />

        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;