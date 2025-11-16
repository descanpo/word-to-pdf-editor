import { useState } from 'react';
import { FiChevronLeft, FiChevronRight, FiFileText, FiImage, FiLayers } from 'react-icons/fi';
import './Sidebar.css';

interface SidebarProps {
  children?: React.ReactNode;
  title?: string;
  defaultOpen?: boolean;
  position?: 'left' | 'right';
}

function Sidebar({ children, title, defaultOpen = true, position = 'left' }: SidebarProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div className={`sidebar sidebar-${position} ${isOpen ? 'open' : 'closed'}`}>
      <button
        className="sidebar-toggle"
        onClick={() => setIsOpen(!isOpen)}
        aria-label={isOpen ? 'Close sidebar' : 'Open sidebar'}
      >
        {position === 'left' ? (
          isOpen ? <FiChevronLeft /> : <FiChevronRight />
        ) : (
          isOpen ? <FiChevronRight /> : <FiChevronLeft />
        )}
      </button>
      {isOpen && (
        <div className="sidebar-content">
          {title && <h3 className="sidebar-title">{title}</h3>}
          {children}
        </div>
      )}
    </div>
  );
}

export default Sidebar;

