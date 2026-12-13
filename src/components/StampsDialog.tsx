import { useEffect, useRef } from 'react';
import { Award, CheckCircle2, Lock, X } from 'lucide-react';
import { WORKSHOP_STAMPS } from '../utils/workshopHelpers';

interface StampsDialogProps {
  open: boolean;
  onClose: () => void;
  unlockedIds: string[];
}

export function StampsDialog({ open, onClose, unlockedIds }: StampsDialogProps) {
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
      aria-labelledby="stamps-title"
      onClose={onClose}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
    >
      <div className="dialog-content">
        <div className="dialog-header">
          <div className="dialog-title-wrap">
            <div className="gadget-badge-icon">
              <Award size={22} aria-hidden="true" />
            </div>
            <div>
              <h1 id="stamps-title">Workshop Stamp Collection</h1>
              <p className="gadget-jp">
                {unlockedIds.length} / {WORKSHOP_STAMPS.length} Stamps Earned
              </p>
            </div>
          </div>
          <form method="dialog">
            <button type="submit" className="icon-close-btn" aria-label="Close stamps">
              <X size={18} />
            </button>
          </form>
        </div>

        <div className="stamps-grid">
          {WORKSHOP_STAMPS.map((stamp) => {
            const unlocked = unlockedIds.includes(stamp.id);
            return (
              <div
                key={stamp.id}
                className={`stamp-card ${unlocked ? 'is-unlocked' : 'is-locked'}`}
              >
                <div className="stamp-seal">
                  {unlocked ? <CheckCircle2 size={16} /> : <Lock size={15} />}
                  <span>{stamp.badgeText}</span>
                </div>
                <strong>{stamp.title}</strong>
                <p>{stamp.subtitle}</p>
              </div>
            );
          })}
        </div>
      </div>
    </dialog>
  );
}
