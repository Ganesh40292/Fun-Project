import { FormEvent, lazy, Suspense, useEffect, useRef, useState } from 'react';
import {
  Bookmark,
  BookOpen,
  GitCompare,
  Plus,
  Search,
  Sparkles,
  Volume2,
  X,
} from 'lucide-react';
import { GadgetCategory, GadgetIconId, GadgetItem } from '../data/cosmosData';
import { LOADOUT_PRESETS, MemoryFlashcard } from '../data/upgradesData';
import { LocaleCode, STRINGS } from '../data/i18n';
import { GadgetIcon } from './GadgetIcon';
import { MemoryBreadDeck } from './MemoryBreadDeck';
import { sfx } from '../audio/soundfx';

const GadgetTurntable3D = lazy(() =>
  import('./GadgetTurntable3D').then((m) => ({ default: m.GadgetTurntable3D }))
);

interface GadgetVaultProps {
  gadgets: GadgetItem[];
  pinnedIds: string[];
  onTogglePin: (id: string) => void;
  onApplyPreset: (ids: string[], label: string) => void;
  onAddCustomGadget: (gadget: GadgetItem) => void;
  flashcards: MemoryFlashcard[];
  onAddFlashcard: (card: Omit<MemoryFlashcard, 'id'>) => void;
  onToggleMastered: (id: string) => void;
  externalInspect: GadgetItem | null;
  onClearExternalInspect: () => void;
  locale: LocaleCode;
  onToast: (msg: string) => void;
}

type FilterTab = 'all' | GadgetCategory | 'pinned';

const TABS: { id: FilterTab; label: string }[] = [
  { id: 'all', label: 'All Gadgets' },
  { id: 'space-time', label: 'Space & Time' },
  { id: 'everyday', label: 'Everyday' },
  { id: 'flight', label: 'Flight & Cosmos' },
  { id: 'pinned', label: 'Pocket Belt' },
];

export function GadgetVault({
  gadgets,
  pinnedIds,
  onTogglePin,
  onApplyPreset,
  onAddCustomGadget,
  flashcards,
  onAddFlashcard,
  onToggleMastered,
  externalInspect,
  onClearExternalInspect,
  locale,
  onToast,
}: GadgetVaultProps) {
  const copy = STRINGS[locale].sections;
  const [activeTab, setActiveTab] = useState<FilterTab>('all');
  const [query, setQuery] = useState('');
  const [inspected, setInspected] = useState<GadgetItem | null>(null);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [compareOpen, setCompareOpen] = useState(false);
  const [creatorOpen, setCreatorOpen] = useState(false);
  const [deckOpen, setDeckOpen] = useState(false);

  // Custom creator form state
  const [cName, setCName] = useState('');
  const [cJapanese, setCJapanese] = useState('');
  const [cCategory, setCCategory] = useState<GadgetCategory>('everyday');
  const [cIcon, setCIcon] = useState<GadgetIconId>('compass');
  const [cPower, setCPower] = useState('100%');
  const [cSummary, setCSummary] = useState('');

  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const compareDialogRef = useRef<HTMLDialogElement | null>(null);
  const creatorDialogRef = useRef<HTMLDialogElement | null>(null);

  useEffect(() => {
    if (externalInspect) {
      setInspected(externalInspect);
      onClearExternalInspect();
    }
  }, [externalInspect, onClearExternalInspect]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (inspected && !dialog.open) dialog.showModal();
  }, [inspected]);

  useEffect(() => {
    const dialog = compareDialogRef.current;
    if (!dialog) return;
    if (compareOpen && !dialog.open) dialog.showModal();
    else if (!compareOpen && dialog.open) dialog.close();
  }, [compareOpen]);

  useEffect(() => {
    const dialog = creatorDialogRef.current;
    if (!dialog) return;
    if (creatorOpen && !dialog.open) dialog.showModal();
    else if (!creatorOpen && dialog.open) dialog.close();
  }, [creatorOpen]);

  const playSound = (kind: GadgetItem['sound']) => {
    if (kind === 'portal') sfx.playPortalChime();
    else if (kind === 'warp') sfx.playWarpWhoosh();
    else if (kind === 'bell') sfx.playBellDing();
    else sfx.playGadgetPull();
  };

  const toggleCompare = (id: string) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((item) => item !== id);
      if (prev.length >= 2) return [prev[1], id];
      return [...prev, id];
    });
  };

  const handleCreateGadget = (e: FormEvent) => {
    e.preventDefault();
    if (!cName.trim() || !cSummary.trim()) return;
    const item: GadgetItem = {
      id: `custom-${Date.now()}`,
      name: cName.trim(),
      japanese: cJapanese.trim() || 'Custom Prototype',
      category: cCategory,
      tag: 'Workshop Lab',
      iconId: cIcon,
      power: cPower.trim() || 'Custom Spec',
      summary: cSummary.trim(),
      blueprintNote: 'Handcrafted inside your Hoshizora 22 local workshop.',
      specs: {
        Origin: 'Hoshizora 22 Lab',
        Category: cCategory,
        Rating: cPower.trim() || 'Standard',
        Storage: '4D Pocket Safe',
      },
      sound: 'gadget',
    };
    onAddCustomGadget(item);
    setCName('');
    setCJapanese('');
    setCSummary('');
    setCreatorOpen(false);
    sfx.playGadgetPull();
    onToast(`Created "${item.name}" in your 4D Pocket!`);
  };

  const filtered = gadgets.filter((g) => {
    const matchesTab =
      activeTab === 'all'
        ? true
        : activeTab === 'pinned'
          ? pinnedIds.includes(g.id)
          : g.category === activeTab;
    const q = query.trim().toLowerCase();
    const matchesSearch =
      !q ||
      g.name.toLowerCase().includes(q) ||
      g.japanese.toLowerCase().includes(q) ||
      g.summary.toLowerCase().includes(q) ||
      g.tag.toLowerCase().includes(q);
    return matchesTab && matchesSearch;
  });

  const compareItems = compareIds
    .map((id) => gadgets.find((g) => g.id === id))
    .filter((g): g is GadgetItem => Boolean(g));

  const closeDialog = () => {
    dialogRef.current?.close();
    setInspected(null);
  };

  return (
    <section id="vault" className="workshop-section">
      <div className="section-head section-head-row">
        <div>
          <span className="section-kicker">{copy.vaultKicker}</span>
          <h2 className="section-heading">{copy.vaultTitle}</h2>
          <p className="section-copy">{copy.vaultCopy}</p>
        </div>

        <div className="vault-action-cluster">
          <button
            type="button"
            className="btn-subtle"
            onClick={() => setDeckOpen(true)}
          >
            <BookOpen size={15} aria-hidden="true" />
            <span>Memory Bread ({flashcards.length})</span>
          </button>

          {compareItems.length === 2 && (
            <button
              type="button"
              className="btn-subtle"
              onClick={() => setCompareOpen(true)}
            >
              <GitCompare size={15} aria-hidden="true" />
              <span>Compare Specs (2)</span>
            </button>
          )}

          <button
            type="button"
            className="btn-accent"
            onClick={() => setCreatorOpen(true)}
          >
            <Plus size={15} aria-hidden="true" />
            <span>New Gadget</span>
          </button>
        </div>
      </div>

      {/* Quick Pocket Belt Loadout Presets */}
      <div className="preset-strip" aria-label="Loadout presets">
        <span className="preset-strip-label">
          <Sparkles size={13} aria-hidden="true" /> Belt Kits:
        </span>
        {LOADOUT_PRESETS.map((p) => (
          <button
            key={p.id}
            type="button"
            className="preset-pill"
            title={p.description}
            onClick={() => {
              onApplyPreset(p.gadgetIds, p.name);
              sfx.playBellDing();
            }}
          >
            {p.name}
          </button>
        ))}
      </div>

      <div className="vault-toolbar">
        <div className="tablist" role="tablist" aria-label="Gadget categories">
          {TABS.map((tab) => {
            const selected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                className="tab-item"
                aria-selected={selected}
                onClick={() => setActiveTab(tab.id)}
              >
                {tab.label}
                {tab.id === 'pinned' ? ` (${pinnedIds.length})` : ''}
              </button>
            );
          })}
        </div>

        <label className="search-field">
          <Search size={15} className="search-icon" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search gadgets..."
            aria-label="Search gadgets"
          />
        </label>
      </div>

      {filtered.length === 0 ? (
        <div className="empty-panel">
          <p>No gadgets match this filter. Try switching categories or clearing your search.</p>
        </div>
      ) : (
        <div className="gadget-grid">
          {filtered.map((gadget) => {
            const isPinned = pinnedIds.includes(gadget.id);
            const isComparing = compareIds.includes(gadget.id);
            const beltFull = !isPinned && pinnedIds.length >= 3;
            return (
              <article key={gadget.id} className="gadget-card">
                <header className="gadget-card-top">
                  <div className="gadget-badge-icon">
                    <GadgetIcon iconId={gadget.iconId} size={26} />
                  </div>
                  <div className="gadget-top-meta">
                    <span className="tag-pill">{gadget.tag}</span>
                    <div className="card-mini-btns">
                      <button
                        type="button"
                        className={`pin-btn ${isComparing ? 'is-pinned' : ''}`}
                        onClick={() => toggleCompare(gadget.id)}
                        aria-pressed={isComparing}
                        title="Select 2 gadgets to compare specs"
                      >
                        <GitCompare size={13} />
                      </button>
                      <button
                        type="button"
                        className={`pin-btn ${isPinned ? 'is-pinned' : ''}`}
                        onClick={() => {
                          onTogglePin(gadget.id);
                          sfx.playBellDing();
                        }}
                        disabled={beltFull}
                        aria-pressed={isPinned}
                        title={
                          isPinned
                            ? 'Remove from Pocket Belt'
                            : beltFull
                              ? 'Pocket Belt full (max 3)'
                              : 'Pin to Pocket Belt'
                        }
                      >
                        <Bookmark size={14} />
                        <span>{isPinned ? 'Pinned' : 'Pin'}</span>
                      </button>
                    </div>
                  </div>
                </header>

                <div>
                  <h3 className="gadget-title">{gadget.name}</h3>
                  <div className="gadget-jp">{gadget.japanese}</div>
                </div>

                <p className="gadget-desc">{gadget.summary}</p>

                <footer className="gadget-card-foot">
                  <span className="gadget-metric">{gadget.power}</span>
                  <button
                    type="button"
                    className="btn-subtle"
                    onClick={() => setInspected(gadget)}
                  >
                    Inspect 3D
                  </button>
                </footer>
              </article>
            );
          })}
        </div>
      )}

      {/* 3D Blueprint Modal Dialog */}
      <dialog
        ref={dialogRef}
        className="blueprint-dialog"
        aria-labelledby="blueprint-title"
        onClose={() => setInspected(null)}
        onClick={(e) => {
          if (e.target === dialogRef.current) closeDialog();
        }}
      >
        {inspected && (
          <div className="dialog-content">
            <div className="dialog-header">
              <div className="dialog-title-wrap">
                <div className="gadget-badge-icon large">
                  <GadgetIcon iconId={inspected.iconId} size={34} />
                </div>
                <div>
                  <h1 id="blueprint-title">{inspected.name}</h1>
                  <p className="gadget-jp">
                    {inspected.japanese} · {inspected.tag}
                  </p>
                </div>
              </div>
              <form method="dialog">
                <button
                  type="submit"
                  className="icon-close-btn"
                  aria-label="Close blueprint"
                  autoFocus
                >
                  <X size={18} />
                </button>
              </form>
            </div>

            <Suspense
              fallback={<div className="turntable-wrap turntable-loading">Loading 3D viewer…</div>}
            >
              <GadgetTurntable3D iconId={inspected.iconId} />
            </Suspense>

            <p className="dialog-summary">{inspected.summary}</p>
            <div className="blueprint-note">{inspected.blueprintNote}</div>

            <dl className="spec-grid">
              {Object.entries(inspected.specs).map(([k, v]) => (
                <div key={k} className="spec-cell">
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>

            <div className="dialog-actions">
              <button
                type="button"
                className="btn-subtle"
                onClick={() => {
                  onTogglePin(inspected.id);
                  sfx.playBellDing();
                }}
                disabled={!pinnedIds.includes(inspected.id) && pinnedIds.length >= 3}
              >
                <Bookmark size={15} />
                <span>
                  {pinnedIds.includes(inspected.id) ? 'Remove from Belt' : 'Pin to Belt'}
                </span>
              </button>
              <button
                type="button"
                className="btn-accent"
                onClick={() => playSound(inspected.sound)}
              >
                <Volume2 size={15} />
                <span>Test Audio</span>
              </button>
            </div>
          </div>
        )}
      </dialog>

      {/* Side-by-Side Spec Compare Dialog */}
      <dialog
        ref={compareDialogRef}
        className="blueprint-dialog"
        aria-labelledby="compare-title"
        onClose={() => setCompareOpen(false)}
        onClick={(e) => {
          if (e.target === compareDialogRef.current) setCompareOpen(false);
        }}
      >
        <div className="dialog-content">
          <div className="dialog-header">
            <h1 id="compare-title">Gadget Spec Comparison</h1>
            <form method="dialog">
              <button type="submit" className="icon-close-btn" aria-label="Close comparison">
                <X size={18} />
              </button>
            </form>
          </div>
          {compareItems.length === 2 && (
            <div className="compare-columns">
              {compareItems.map((item) => (
                <div key={item.id} className="compare-col">
                  <div className="dialog-title-wrap">
                    <GadgetIcon iconId={item.iconId} size={28} />
                    <div>
                      <strong>{item.name}</strong>
                      <div className="gadget-jp">{item.power}</div>
                    </div>
                  </div>
                  <p className="studio-sub">{item.summary}</p>
                  <dl className="compare-specs">
                    {Object.entries(item.specs).map(([k, v]) => (
                      <div key={k} className="spec-cell">
                        <dt>{k}</dt>
                        <dd>{v}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              ))}
            </div>
          )}
        </div>
      </dialog>

      {/* Custom Gadget Creator Dialog */}
      <dialog
        ref={creatorDialogRef}
        className="blueprint-dialog"
        aria-labelledby="creator-title"
        onClose={() => setCreatorOpen(false)}
        onClick={(e) => {
          if (e.target === creatorDialogRef.current) setCreatorOpen(false);
        }}
      >
        <div className="dialog-content">
          <div className="dialog-header">
            <h1 id="creator-title">Invent a 22nd-Century Gadget</h1>
            <form method="dialog">
              <button type="submit" className="icon-close-btn" aria-label="Close creator">
                <X size={18} />
              </button>
            </form>
          </div>

          <form className="custom-gadget-form" onSubmit={handleCreateGadget}>
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="cg-name">Gadget Name</label>
                <input
                  id="cg-name"
                  type="text"
                  value={cName}
                  onChange={(e) => setCName(e.target.value)}
                  placeholder="e.g. Dream Lantern"
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="cg-jp">Japanese / Tagline</label>
                <input
                  id="cg-jp"
                  type="text"
                  value={cJapanese}
                  onChange={(e) => setCJapanese(e.target.value)}
                  placeholder="e.g. Yume-Lantern"
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="cg-cat">Category</label>
                <select
                  id="cg-cat"
                  value={cCategory}
                  onChange={(e) => setCCategory(e.target.value as GadgetCategory)}
                >
                  <option value="space-time">Space &amp; Time</option>
                  <option value="everyday">Everyday</option>
                  <option value="flight">Flight &amp; Cosmos</option>
                </select>
              </div>
              <div className="form-group">
                <label htmlFor="cg-icon">3D Chassis Shape</label>
                <select
                  id="cg-icon"
                  value={cIcon}
                  onChange={(e) => setCIcon(e.target.value as GadgetIconId)}
                >
                  <option value="compass">Compass Brass</option>
                  <option value="door">Portal Frame</option>
                  <option value="copter">Rotor Dome</option>
                  <option value="smalllight">Prism Beam</option>
                  <option value="hoop">Phase Ring</option>
                  <option value="phonebooth">Retro Booth</option>
                </select>
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="cg-power">Metric / Rating</label>
              <input
                id="cg-power"
                type="text"
                value={cPower}
                onChange={(e) => setCPower(e.target.value)}
                placeholder="e.g. 24 Hours"
              />
            </div>

            <div className="form-group">
              <label htmlFor="cg-summary">What does it do?</label>
              <textarea
                id="cg-summary"
                rows={3}
                value={cSummary}
                onChange={(e) => setCSummary(e.target.value)}
                placeholder="Describe its 22nd-century superpower..."
                required
              />
            </div>

            <div className="dialog-actions">
              <button type="submit" className="btn-accent">
                Save to 4D Pocket
              </button>
            </div>
          </form>
        </div>
      </dialog>

      <MemoryBreadDeck
        open={deckOpen}
        onClose={() => setDeckOpen(false)}
        cards={flashcards}
        onAddCard={onAddFlashcard}
        onToggleMastered={onToggleMastered}
      />
    </section>
  );
}
