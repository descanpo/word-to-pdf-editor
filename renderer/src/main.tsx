import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './styles/index.css';
import { setupMockElectronAPI } from './utils/mockElectronAPI';

// Tarayıcıda test için mock API'leri yükle
if (typeof window !== 'undefined' && !window.electronAPI) {
  setupMockElectronAPI();
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

