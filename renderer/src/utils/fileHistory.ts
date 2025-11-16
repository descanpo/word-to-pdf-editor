export interface FileHistoryItem {
  id: string;
  path: string;
  name: string;
  type: 'pdf' | 'word';
  timestamp: number;
  size?: number;
}

const STORAGE_KEY = 'word-pdf-editor-file-history';
const MAX_HISTORY_SIZE = 10;

export function getFileHistory(): FileHistoryItem[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return [];
    return JSON.parse(stored);
  } catch (error) {
    console.error('Error reading file history:', error);
    return [];
  }
}

export function addToFileHistory(item: Omit<FileHistoryItem, 'id' | 'timestamp'>): void {
  try {
    const history = getFileHistory();
    
    // Remove existing item with same path
    const filtered = history.filter(h => h.path !== item.path);
    
    // Add new item at the beginning
    const newItem: FileHistoryItem = {
      ...item,
      id: Math.random().toString(36).substring(7),
      timestamp: Date.now(),
    };
    
    const updated = [newItem, ...filtered].slice(0, MAX_HISTORY_SIZE);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch (error) {
    console.error('Error saving file history:', error);
  }
}

export function removeFromFileHistory(id: string): void {
  try {
    const history = getFileHistory();
    const filtered = history.filter(h => h.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
  } catch (error) {
    console.error('Error removing from file history:', error);
  }
}

export function clearFileHistory(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    console.error('Error clearing file history:', error);
  }
}

export function getRecentFiles(count: number = 5): FileHistoryItem[] {
  const history = getFileHistory();
  return history.slice(0, count);
}

