import { useEffect, useRef, useState } from 'react';
import { Search, X } from 'lucide-react';
import { NavSectionId } from './Sidebar';

interface CommandAction {
  id: string;
  label: string;
  hint: string;
  run: () => void;
}

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  onNavigate: (id: NavSectionId) => void;
  onToggleSidebar: () => void;
  onReplayIntro: () => void;
  onPullRandomGadget: () => void;
  onToggleLocale: () => void;
  onOpenShortcuts: () => void;
  onExportBackup: () => void;
}

export function CommandPalette({
  open,
  onClose,
  onNavigate,
  onToggleSidebar,
  onReplayIntro,
  onPullRandomGadget,
  onToggleLocale,
  onOpenShortcuts,
  onExportBackup,
}: CommandPaletteProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const [query, setQuery] = useState('');

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      setQuery('');
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  const actions: CommandAction[] = [
    { id: 'nav-overview', label: 'Jump to Overview', hint: 'Key: 1', run: () => onNavigate('overview') },
    { id: 'nav-vault', label: 'Jump to 4D Pocket Archive', hint: 'Key: 2', run: () => onNavigate('vault') },
    { id: 'nav-chrono', label: 'Jump to Chrono Atlas', hint: 'Key: 3', run: () => onNavigate('chrono') },
    { id: 'nav-studio', label: 'Jump to Melody & Mood', hint: 'Key: 4', run: () => onNavigate('studio') },
    { id: 'nav-capsule', label: 'Jump to Time Capsule', hint: 'Key: 5', run: () => onNavigate('capsule') },
    { id: 'act-sidebar', label: 'Toggle Sidebar Panel', hint: 'Key: [', run: onToggleSidebar },
    { id: 'act-gadget', label: 'Pull Random Gadget from 4D Pocket', hint: 'Surprise', run: onPullRandomGadget },
    { id: 'act-lang', label: 'Switch Language (EN / 日本語)', hint: 'Locale', run: onToggleLocale },
    { id: 'act-keys', label: 'Show Keyboard Shortcuts', hint: 'Key: ?', run: onOpenShortcuts },
    { id: 'act-export', label: 'Export Workshop JSON Backup', hint: 'Backup', run: onExportBackup },
    { id: 'act-replay', label: 'Replay 3D Cosmic Intro', hint: 'WebGL', run: onReplayIntro },
  ];

  const q = query.trim().toLowerCase();
  const visible = actions.filter(
    (a) => !q || a.label.toLowerCase().includes(q) || a.hint.toLowerCase().includes(q)
  );

  return (
    <dialog
      ref={dialogRef}
      className="command-dialog"
      aria-label="Quick command palette"
      onClose={onClose}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
    >
      <div className="command-box">
        <div className="command-input-row">
          <Search size={16} aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search sections or actions..."
            aria-label="Command search"
            autoFocus
          />
          <form method="dialog">
            <button type="submit" className="icon-close-btn small" aria-label="Close palette">
              <X size={15} />
            </button>
          </form>
        </div>

        <div className="command-list">
          {visible.map((act) => (
            <button
              key={act.id}
              type="button"
              className="command-item"
              onClick={() => {
                onClose();
                act.run();
              }}
            >
              <span>{act.label}</span>
              <span className="command-hint">{act.hint}</span>
            </button>
          ))}
        </div>
      </div>
    </dialog>
  );
}
