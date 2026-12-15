import React from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { SimulationProvider } from './context/SimulationContext';
import { Layout } from './components/Layout';
import { MissionControl } from './pages/MissionControl';
import { CommandControl } from './pages/CommandControl';
import { SatelliteHealth } from './pages/SatelliteHealth';
import { CommunicationCentre } from './pages/CommunicationCentre';
import { SarIntelligence } from './pages/SarIntelligence';
import { CybersecurityCentre } from './pages/CybersecurityCentre';
import { GeospatialForecasting } from './pages/GeospatialForecasting';
import { ResearchAnalytics } from './pages/ResearchAnalytics';

export function App() {
  return (
    <SimulationProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<MissionControl />} />
            <Route path="/command" element={<CommandControl />} />
            <Route path="/health" element={<SatelliteHealth />} />
            <Route path="/comms" element={<CommunicationCentre />} />
            <Route path="/sar" element={<SarIntelligence />} />
            <Route path="/security" element={<CybersecurityCentre />} />
            <Route path="/forecast" element={<GeospatialForecasting />} />
            <Route path="/analytics" element={<ResearchAnalytics />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </SimulationProvider>
  );
}

export default App;
