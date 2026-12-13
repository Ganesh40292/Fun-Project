import { FormEvent, useEffect, useRef, useState } from 'react';
import { Check, ChevronLeft, ChevronRight, Plus, RotateCw, X } from 'lucide-react';
import type { MemoryFlashcard } from '../data/upgradesData';
import { sfx } from '../audio/soundfx';

interface MemoryBreadDeckProps {
  open: boolean;
  onClose: () => void;
  cards: MemoryFlashcard[];
  onAddCard: (card: Omit<MemoryFlashcard, 'id'>) => void;
  onToggleMastered: (id: string) => void;
}

export function MemoryBreadDeck({
  open,
  onClose,
  cards,
  onAddCard,
  onToggleMastered,
}: MemoryBreadDeckProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [adding, setAdding] = useState(false);
  const [front, setFront] = useState('');
  const [back, setBack] = useState('');
  const [tag, setTag] = useState('Custom');

  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    else if (!open && d.open) d.close();
  }, [open]);

  const safeIdx = cards.length > 0 ? index % cards.length : 0;
  const activeCard = cards[safeIdx];
  const masteredCount = cards.filter((c) => c.mastered).length;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!front.trim() || !back.trim()) return;
    onAddCard({ front: front.trim(), back: back.trim(), tag: tag.trim() || 'Study' });
    setFront('');
    setBack('');
    setAdding(false);
    sfx.playGadgetPull();
  };

  return (
    <dialog
      ref={dialogRef}
      className="blueprint-dialog"
      aria-labelledby="memory-bread-title"
      onClose={onClose}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
    >
      <div className="dialog-content">
        <div className="dialog-header">
          <div>
            <h1 id="memory-bread-title">Memory Bread Study Deck</h1>
            <p className="gadget-jp">
              Anki-Pan Flashcards · {masteredCount}/{cards.length} Mastered
            </p>
          </div>
          <form method="dialog">
            <button type="submit" className="icon-close-btn" aria-label="Close study deck">
              <X size={18} />
            </button>
          </form>
        </div>

        {!adding && activeCard && (
          <>
            <button
              type="button"
              className={`flashcard-stage ${flipped ? 'is-flipped' : ''}`}
              onClick={() => {
                setFlipped((f) => !f);
                sfx.playBellDing();
              }}
            >
              <span className="tag-pill">
                {flipped ? 'Answer' : `Card ${safeIdx + 1}/${cards.length} · ${activeCard.tag}`}
              </span>
              <div className="flashcard-body">
                {flipped ? activeCard.back : activeCard.front}
              </div>
              <span className="turntable-hint">
                <RotateCw size={13} aria-hidden="true" /> Click card to flip
              </span>
            </button>

            <div className="flashcard-controls">
              <div className="flashcard-nav">
                <button
                  type="button"
                  className="btn-subtle"
                  onClick={() => {
                    setFlipped(false);
                    setIndex((i) => (i - 1 + cards.length) % cards.length);
                  }}
                >
                  <ChevronLeft size={15} />
                  <span>Prev</span>
                </button>
                <button
                  type="button"
                  className="btn-subtle"
                  onClick={() => {
                    setFlipped(false);
                    setIndex((i) => (i + 1) % cards.length);
                  }}
                >
                  <span>Next</span>
                  <ChevronRight size={15} />
                </button>
              </div>

              <div className="flashcard-nav">
                <button
                  type="button"
                  className={`btn-subtle ${activeCard.mastered ? 'is-mastered' : ''}`}
                  onClick={() => {
                    onToggleMastered(activeCard.id);
                    sfx.playBellDing();
                  }}
                >
                  <Check size={15} />
                  <span>{activeCard.mastered ? 'Mastered' : 'Mark Known'}</span>
                </button>
                <button type="button" className="btn-accent" onClick={() => setAdding(true)}>
                  <Plus size={15} />
                  <span>New Card</span>
                </button>
              </div>
            </div>
          </>
        )}

        {adding && (
          <form className="custom-gadget-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="fc-front">Question / Prompt</label>
              <input
                id="fc-front"
                type="text"
                value={front}
                onChange={(e) => setFront(e.target.value)}
                placeholder="e.g. Where does Passing Hoop work?"
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="fc-back">Answer</label>
              <textarea
                id="fc-back"
                rows={2}
                value={back}
                onChange={(e) => setBack(e.target.value)}
                placeholder="On any solid wall up to 3 meters thick."
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="fc-tag">Tag</label>
              <input
                id="fc-tag"
                type="text"
                value={tag}
                onChange={(e) => setTag(e.target.value)}
                maxLength={18}
              />
            </div>
            <div className="dialog-actions">
              <button type="button" className="btn-subtle" onClick={() => setAdding(false)}>
                Cancel
              </button>
              <button type="submit" className="btn-accent">
                Save Card
              </button>
            </div>
          </form>
        )}
      </div>
    </dialog>
  );
}
