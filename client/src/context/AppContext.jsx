import React, { createContext, useContext, useState, useCallback } from 'react';
import { useApi } from '../hooks/useApi';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [user, setUser] = useState(null);
  const [polygons, setPolygons] = useState([]);
  const [selectedPolygonId, setSelectedPolygonId] = useState(null);
  const [mode, setMode] = useState('select'); // 'select' | 'draw'
  const [currentColor, setCurrentColor] = useState('#3b82f6');
  const [pixelsPerFoot, setPixelsPerFoot] = useState(5.994);
  const [loading, setLoading] = useState(false);

  const api = useApi();

  const login = useCallback(async (name) => {
    setLoading(true);
    try {
      const data = await api.post('/api/login', { name });
      setUser(data.user);
      // Load polygons and settings after login
      const [polygonsData, settings] = await Promise.all([
        api.get('/api/polygons'),
        api.get('/api/settings')
      ]);
      setPolygons(polygonsData);
      if (settings.pixels_per_foot) {
        setPixelsPerFoot(parseFloat(settings.pixels_per_foot));
      }
      return data.user;
    } finally {
      setLoading(false);
    }
  }, [api]);

  const logout = useCallback(() => {
    setUser(null);
    setPolygons([]);
    setSelectedPolygonId(null);
  }, []);

  const createPolygon = useCallback(async (name, points, color) => {
    const polygon = await api.post('/api/polygons', {
      name,
      points,
      color,
      userId: user?.id
    });
    setPolygons(prev => [polygon, ...prev]);
    return polygon;
  }, [api, user]);

  const updatePolygon = useCallback(async (id, updates) => {
    const polygon = await api.put(`/api/polygons/${id}`, updates);
    setPolygons(prev => prev.map(p => p.id === id ? polygon : p));
    return polygon;
  }, [api]);

  const deletePolygon = useCallback(async (id) => {
    await api.delete(`/api/polygons/${id}`);
    setPolygons(prev => prev.filter(p => p.id !== id));
    if (selectedPolygonId === id) {
      setSelectedPolygonId(null);
    }
  }, [api, selectedPolygonId]);

  const addNote = useCallback(async (polygonId, content) => {
    const note = await api.post(`/api/polygons/${polygonId}/notes`, {
      content,
      userId: user?.id
    });
    setPolygons(prev => prev.map(p => {
      if (p.id === polygonId) {
        return { ...p, notes: [...(p.notes || []), note] };
      }
      return p;
    }));
    return note;
  }, [api, user]);

  const updateNote = useCallback(async (noteId, polygonId, content) => {
    const note = await api.put(`/api/notes/${noteId}`, { content });
    setPolygons(prev => prev.map(p => {
      if (p.id === polygonId) {
        return { ...p, notes: p.notes.map(n => n.id === noteId ? note : n) };
      }
      return p;
    }));
    return note;
  }, [api]);

  const deleteNote = useCallback(async (noteId, polygonId) => {
    await api.delete(`/api/notes/${noteId}`);
    setPolygons(prev => prev.map(p => {
      if (p.id === polygonId) {
        return { ...p, notes: p.notes.filter(n => n.id !== noteId) };
      }
      return p;
    }));
  }, [api]);

  const selectedPolygon = polygons.find(p => p.id === selectedPolygonId) || null;

  // Calculate polygon area in square feet
  const calculateArea = useCallback((points) => {
    if (!points || points.length < 3) return 0;

    // Shoelace formula for polygon area
    let pixelArea = 0;
    const n = points.length;
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      pixelArea += points[i].x * points[j].y;
      pixelArea -= points[j].x * points[i].y;
    }
    pixelArea = Math.abs(pixelArea) / 2;

    // Convert to square feet
    return pixelArea / (pixelsPerFoot * pixelsPerFoot);
  }, [pixelsPerFoot]);

  const value = {
    user,
    login,
    logout,
    polygons,
    selectedPolygon,
    selectedPolygonId,
    setSelectedPolygonId,
    mode,
    setMode,
    currentColor,
    setCurrentColor,
    createPolygon,
    updatePolygon,
    deletePolygon,
    addNote,
    updateNote,
    deleteNote,
    calculateArea,
    pixelsPerFoot,
    loading
  };

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
}
