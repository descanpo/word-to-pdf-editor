import { useState } from 'react';
import { FiSun, FiMoon } from 'react-icons/fi';
import './styles/index.css';
import './App.css';
import Converter from './components/Converter';
import Editor from './components/Editor';
import { ThemeProvider, useTheme } from './contexts/ThemeContext';
import ToastContainer, { useToast } from './components/ToastContainer';

type Tab = 'converter' | 'editor';

function AppContent() {
  const [activeTab, setActiveTab] = useState<Tab>('converter');
  const { theme, toggleTheme } = useTheme();
  const { toasts, showToast, removeToast } = useToast();

  return (
    <div className="app">
      <header className="app-header animate-slide-down">
        <h1>Word PDF Editor</h1>
        <div className="header-actions">
          <nav className="tabs">
            <button
              className={activeTab === 'converter' ? 'active' : ''}
              onClick={() => setActiveTab('converter')}
            >
              Dönüştürücü
            </button>
            <button
              className={activeTab === 'editor' ? 'active' : ''}
              onClick={() => setActiveTab('editor')}
            >
              Düzenleyici
            </button>
          </nav>
          <button className="theme-toggle" onClick={toggleTheme} title="Tema Değiştir">
            {theme === 'light' ? <FiMoon /> : <FiSun />}
          </button>
        </div>
      </header>
      <main className="app-main">
        {activeTab === 'converter' && <Converter />}
        {activeTab === 'editor' && <Editor />}
      </main>
      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </div>
  );
}

function App() {
  return (
    <ThemeProvider>
      <AppContent />
    </ThemeProvider>
  );
}

export default App;

