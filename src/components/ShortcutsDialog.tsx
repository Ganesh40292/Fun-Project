import { useEffect, useRef } from 'react';
import { Keyboard, X } from 'lucide-react';

interface ShortcutsDialogProps {
  open: boolean;
  onClose: () => void;
}

const SHORTCUTS: { keys: string; desc: string }[] = [
  { keys: '[', desc: 'Toggle collapsible sidebar panel' },
  { keys: 'Ctrl + K', desc: 'Open Quick Jump command palette' },
  { keys: '1 – 5', desc: 'Jump directly to workshop sections' },
  { keys: 'Space', desc: 'Play or stop the Melody Sequencer' },
  { keys: 'M', desc: 'Mute or unmute Web Audio synthesizer' },
  { keys: '?', desc: 'Show or hide this shortcuts cheat-sheet' },
  { keys: 'Esc', desc: 'Close active dialogs or mobile drawer' },
];

export function ShortcutsDialog({ open, onClose }: ShortcutsDialogProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);

  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    else if (!open && d.open) d.close();
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      className="blueprint-dialog"
      aria-labelledby="shortcuts-title"
      onClose={onClose}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
    >
      <div className="dialog-content">
        <div className="dialog-header">
          <div className="dialog-title-wrap">
            <div className="gadget-badge-icon">
              <Keyboard size={22} aria-hidden="true" />
            </div>
            <div>
              <h1 id="shortcuts-title">Keyboard Shortcuts</h1>
              <p className="gadget-jp">PC &amp; Keyboard Navigation</p>
            </div>
          </div>
          <form method="dialog">
            <button type="submit" className="icon-close-btn" aria-label="Close shortcuts">
              <X size={18} />
            </button>
          </form>
        </div>

        <dl className="shortcut-grid">
          {SHORTCUTS.map((s) => (
            <div key={s.keys} className="shortcut-row">
              <dt>
                <kbd className="kbd-pill">{s.keys}</kbd>
              </dt>
              <dd>{s.desc}</dd>
            </div>
          ))}
        </dl>
      </div>
    </dialog>
  );
}
