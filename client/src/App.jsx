import React from 'react';
import { useApp } from './context/AppContext';
import LoginScreen from './components/LoginScreen';
import MapCanvas from './components/MapCanvas';
import Toolbar from './components/Toolbar';
import PolygonList from './components/PolygonList';
import NotesPanel from './components/NotesPanel';

function App() {
  const { user, selectedPolygon } = useApp();

  if (!user) {
    return <LoginScreen />;
  }

  return (
    <div className="h-screen flex flex-col bg-[#f5f5f7]">
      <Toolbar />
      <div className="flex-1 flex overflow-hidden">
        <div className="flex-1 overflow-auto p-6">
          <MapCanvas />
        </div>
        <div className="w-80 border-l border-[#d2d2d7]/50 bg-white/80 backdrop-blur-xl flex flex-col">
          <PolygonList />
          {selectedPolygon && <NotesPanel />}
        </div>
      </div>
    </div>
  );
}

export default App;
