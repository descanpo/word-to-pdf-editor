export interface KeyboardShortcut {
  key: string;
  ctrl?: boolean;
  shift?: boolean;
  alt?: boolean;
  meta?: boolean;
  action: () => void;
  description: string;
}

export class KeyboardShortcutManager {
  private shortcuts: Map<string, KeyboardShortcut> = new Map();
  private enabled: boolean = true;

  register(shortcut: KeyboardShortcut): void {
    const key = this.getKeyString(shortcut);
    this.shortcuts.set(key, shortcut);
  }

  unregister(key: string): void {
    this.shortcuts.delete(key);
  }

  handleKeyDown(event: KeyboardEvent): boolean {
    if (!this.enabled) return false;

    const key = this.getKeyStringFromEvent(event);
    const shortcut = this.shortcuts.get(key);

    if (shortcut) {
      event.preventDefault();
      event.stopPropagation();
      shortcut.action();
      return true;
    }

    return false;
  }

  private getKeyString(shortcut: KeyboardShortcut): string {
    const parts: string[] = [];
    if (shortcut.ctrl) parts.push('ctrl');
    if (shortcut.shift) parts.push('shift');
    if (shortcut.alt) parts.push('alt');
    if (shortcut.meta) parts.push('meta');
    parts.push(shortcut.key.toLowerCase());
    return parts.join('+');
  }

  private getKeyStringFromEvent(event: KeyboardEvent): string {
    const parts: string[] = [];
    if (event.ctrlKey) parts.push('ctrl');
    if (event.shiftKey) parts.push('shift');
    if (event.altKey) parts.push('alt');
    if (event.metaKey) parts.push('meta');
    parts.push(event.key.toLowerCase());
    return parts.join('+');
  }

  enable(): void {
    this.enabled = true;
  }

  disable(): void {
    this.enabled = false;
  }

  getAllShortcuts(): KeyboardShortcut[] {
    return Array.from(this.shortcuts.values());
  }

  getShortcutDescription(key: string): string | undefined {
    return this.shortcuts.get(key)?.description;
  }
}

// Common keyboard shortcuts
export const COMMON_SHORTCUTS: Omit<KeyboardShortcut, 'action'>[] = [
  { key: 'z', ctrl: true, description: 'Undo' },
  { key: 'y', ctrl: true, description: 'Redo' },
  { key: 'z', ctrl: true, shift: true, description: 'Redo' },
  { key: 's', ctrl: true, description: 'Save' },
  { key: 'o', ctrl: true, description: 'Open' },
  { key: 'n', ctrl: true, description: 'New' },
  { key: 'f', ctrl: true, description: 'Find' },
  { key: 'h', ctrl: true, description: 'Replace' },
  { key: 'b', ctrl: true, description: 'Bold' },
  { key: 'i', ctrl: true, description: 'Italic' },
  { key: 'u', ctrl: true, description: 'Underline' },
  { key: '?', ctrl: true, description: 'Keyboard Shortcuts' },
];

