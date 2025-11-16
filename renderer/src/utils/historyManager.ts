export interface HistoryState {
  id: string;
  timestamp: number;
  data: any;
}

export class HistoryManager {
  private history: HistoryState[] = [];
  private currentIndex: number = -1;
  private maxHistorySize: number = 50;

  constructor(maxSize: number = 50) {
    this.maxHistorySize = maxSize;
  }

  push(state: any): void {
    // Remove any states after current index (when undoing and then making new changes)
    if (this.currentIndex < this.history.length - 1) {
      this.history = this.history.slice(0, this.currentIndex + 1);
    }

    const newState: HistoryState = {
      id: Math.random().toString(36).substring(7),
      timestamp: Date.now(),
      data: JSON.parse(JSON.stringify(state)), // Deep clone
    };

    this.history.push(newState);
    this.currentIndex = this.history.length - 1;

    // Limit history size
    if (this.history.length > this.maxHistorySize) {
      this.history.shift();
      this.currentIndex--;
    }
  }

  undo(): any | null {
    if (this.canUndo()) {
      this.currentIndex--;
      return this.history[this.currentIndex]?.data || null;
    }
    return null;
  }

  redo(): any | null {
    if (this.canRedo()) {
      this.currentIndex++;
      return this.history[this.currentIndex]?.data || null;
    }
    return null;
  }

  canUndo(): boolean {
    return this.currentIndex > 0;
  }

  canRedo(): boolean {
    return this.currentIndex < this.history.length - 1;
  }

  getCurrentState(): any | null {
    if (this.currentIndex >= 0 && this.currentIndex < this.history.length) {
      return this.history[this.currentIndex]?.data || null;
    }
    return null;
  }

  clear(): void {
    this.history = [];
    this.currentIndex = -1;
  }

  getHistoryLength(): number {
    return this.history.length;
  }

  getCurrentIndex(): number {
    return this.currentIndex;
  }
}

