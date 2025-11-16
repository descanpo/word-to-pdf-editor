import { useState, useEffect } from 'react';
import { FiFile, FiX, FiClock, FiTrash2 } from 'react-icons/fi';
import { getFileHistory, removeFromFileHistory, clearFileHistory, FileHistoryItem } from '../utils/fileHistory';
import './FileHistory.css';

interface FileHistoryProps {
  onSelectFile: (path: string) => void;
  onClose?: () => void;
}

function FileHistory({ onSelectFile, onClose }: FileHistoryProps) {
  const [history, setHistory] = useState<FileHistoryItem[]>([]);

  useEffect(() => {
    setHistory(getFileHistory());
  }, []);

  const handleRemove = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    removeFromFileHistory(id);
    setHistory(getFileHistory());
  };

  const handleClear = () => {
    if (window.confirm('Tüm dosya geçmişini temizlemek istediğinize emin misiniz?')) {
      clearFileHistory();
      setHistory([]);
    }
  };

  const formatDate = (timestamp: number): string => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (days === 0) {
      return 'Bugün';
    } else if (days === 1) {
      return 'Dün';
    } else if (days < 7) {
      return `${days} gün önce`;
    } else {
      return date.toLocaleDateString('tr-TR');
    }
  };

  if (history.length === 0) {
    return (
      <div className="file-history">
        <div className="file-history-header">
          <h3>Son Dosyalar</h3>
          {onClose && (
            <button className="file-history-close" onClick={onClose}>
              <FiX />
            </button>
          )}
        </div>
        <div className="file-history-empty">
          <p>Henüz açılan dosya yok</p>
        </div>
      </div>
    );
  }

  return (
    <div className="file-history">
      <div className="file-history-header">
        <h3>Son Dosyalar</h3>
        <div className="file-history-actions">
          <button className="file-history-clear" onClick={handleClear} title="Tümünü Temizle">
            <FiTrash2 />
          </button>
          {onClose && (
            <button className="file-history-close" onClick={onClose}>
              <FiX />
            </button>
          )}
        </div>
      </div>
      <div className="file-history-list">
        {history.map((item) => (
          <div
            key={item.id}
            className="file-history-item"
            onClick={() => onSelectFile(item.path)}
          >
            <div className="file-history-item-icon">
              <FiFile />
            </div>
            <div className="file-history-item-content">
              <div className="file-history-item-name">{item.name}</div>
              <div className="file-history-item-meta">
                <span className="file-history-item-type">{item.type.toUpperCase()}</span>
                <span className="file-history-item-time">
                  <FiClock /> {formatDate(item.timestamp)}
                </span>
              </div>
            </div>
            <button
              className="file-history-item-remove"
              onClick={(e) => handleRemove(item.id, e)}
              title="Kaldır"
            >
              <FiX />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default FileHistory;

