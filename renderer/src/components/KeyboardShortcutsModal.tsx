import { useEffect } from 'react';
import { FiX } from 'react-icons/fi';
import { COMMON_SHORTCUTS } from '../utils/keyboardShortcuts';
import './KeyboardShortcutsModal.css';

interface KeyboardShortcutsModalProps {
  isOpen: boolean;
  onClose: () => void;
  customShortcuts?: Array<{ key: string; ctrl?: boolean; shift?: boolean; alt?: boolean; description: string }>;
}

function KeyboardShortcutsModal({ isOpen, onClose, customShortcuts = [] }: KeyboardShortcutsModalProps) {
  useEffect(() => {
    if (isOpen) {
      const handleEscape = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          onClose();
        }
      };
      document.addEventListener('keydown', handleEscape);
      return () => document.removeEventListener('keydown', handleEscape);
    }
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const formatKey = (shortcut: { key: string; ctrl?: boolean; shift?: boolean; alt?: boolean }): string => {
    const parts: string[] = [];
    if (shortcut.ctrl) parts.push('Ctrl');
    if (shortcut.shift) parts.push('Shift');
    if (shortcut.alt) parts.push('Alt');
    parts.push(shortcut.key.toUpperCase());
    return parts.join(' + ');
  };

  const allShortcuts = [...COMMON_SHORTCUTS, ...customShortcuts];

  return (
    <div className="keyboard-shortcuts-modal-overlay" onClick={onClose}>
      <div className="keyboard-shortcuts-modal" onClick={(e) => e.stopPropagation()}>
        <div className="keyboard-shortcuts-modal-header">
          <h2>Klavye Kısayolları</h2>
          <button className="keyboard-shortcuts-modal-close" onClick={onClose}>
            <FiX />
          </button>
        </div>
        <div className="keyboard-shortcuts-modal-content">
          <div className="keyboard-shortcuts-list">
            {allShortcuts.map((shortcut, index) => (
              <div key={index} className="keyboard-shortcut-item">
                <div className="keyboard-shortcut-description">{shortcut.description}</div>
                <div className="keyboard-shortcut-keys">
                  {formatKey(shortcut).split(' + ').map((key, i, arr) => (
                    <span key={i} className="keyboard-shortcut-key">
                      {key}
                      {i < arr.length - 1 && <span className="keyboard-shortcut-separator">+</span>}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default KeyboardShortcutsModal;

