import { useEffect, useRef } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ChevronDown,
  Compass,
  Clock,
  Music,
  MessageSquare,
  Sparkles,
  Volume2,
  VolumeX,
  RotateCcw,
  Bookmark,
  Languages,
  Award,
} from 'lucide-react';
import { GadgetItem, PROJECT_NAME, PROJECT_SUBTITLE, ThemeId } from '../data/cosmosData';
import { LocaleCode, STRINGS } from '../data/i18n';
import { GadgetIcon } from './GadgetIcon';

export type NavSectionId = 'overview' | 'vault' | 'chrono' | 'studio' | 'capsule';

interface SidebarProps {
  open: boolean;
  onToggle: () => void;
  activeSection: NavSectionId;
  onNavigate: (id: NavSectionId) => void;
  pinnedGadgets: GadgetItem[];
  onInspectPinned: (gadget: GadgetItem) => void;
  onMovePinned: (id: string, dir: -1 | 1) => void;
  dorayakiCount: number;
  stampsCount: number;
  totalStamps: number;
  onOpenStamps: () => void;
  muted: boolean;
  onToggleMute: () => void;
  theme: ThemeId;
  onChangeTheme: (theme: ThemeId) => void;
  locale: LocaleCode;
  onToggleLocale: () => void;
  onReplayIntro: () => void;
}

export function Sidebar({
  open,
  onToggle,
  activeSection,
  onNavigate,
  pinnedGadgets,
  onInspectPinned,
  onMovePinned,
  dorayakiCount,
  stampsCount,
  totalStamps,
  onOpenStamps,
  muted,
  onToggleMute,
  theme,
  onChangeTheme,
  locale,
  onToggleLocale,
  onReplayIntro,
}: SidebarProps) {
  const asideRef = useRef<HTMLElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const reopenBtnRef = useRef<HTMLButtonElement | null>(null);
  const wasOpenRef = useRef(open);
  const t = STRINGS[locale];

  const navItems: { id: NavSectionId; label: string; icon: typeof Sparkles }[] = [
    { id: 'overview', label: t.nav.overview, icon: Sparkles },
    { id: 'vault', label: t.nav.vault, icon: Compass },
    { id: 'chrono', label: t.nav.chrono, icon: Clock },
    { id: 'studio', label: t.nav.studio, icon: Music },
    { id: 'capsule', label: t.nav.capsule, icon: MessageSquare },
  ];

  useEffect(() => {
    if (asideRef.current) {
      asideRef.current.inert = !open;
    }
    if (wasOpenRef.current !== open) {
      wasOpenRef.current = open;
      window.requestAnimationFrame(() => {
        if (open) {
          closeBtnRef.current?.focus();
        } else {
          reopenBtnRef.current?.focus();
        }
      });
    }
  }, [open]);

  return (
    <>
      {!open && (
        <button
          ref={reopenBtnRef}
          type="button"
          className="sidebar-reopen-arrow"
          onClick={onToggle}
          aria-label="Open sidebar"
          title="Open sidebar ([)"
        >
          <ChevronRight size={18} />
          <span className="reopen-label">Menu</span>
        </button>
      )}

      {open && (
        <div
          className="sidebar-backdrop"
          onClick={onToggle}
          aria-hidden="true"
        />
      )}

      <aside
        ref={asideRef}
        id="app-sidebar"
        className={`app-sidebar ${open ? 'is-open' : 'is-closed'}`}
        aria-label="Workshop navigation"
        aria-hidden={!open}
      >
        <div className="sidebar-inner">
          <div className="sidebar-header">
            <a
              href="#overview"
              className="sidebar-brand"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('overview');
              }}
            >
              <span className="bell-badge" aria-hidden="true" />
              <div>
                <div className="brand-title">{PROJECT_NAME}</div>
                <div className="brand-sub">{PROJECT_SUBTITLE}</div>
              </div>
            </a>

            <button
              ref={closeBtnRef}
              type="button"
              className="sidebar-arrow-btn"
              onClick={onToggle}
              aria-label="Close sidebar"
              title="Close sidebar ([)"
              tabIndex={open ? 0 : -1}
            >
              <ChevronLeft size={18} />
            </button>
          </div>

          <nav className="sidebar-nav" aria-label="Primary sections">
            {navItems.map(({ id, label, icon: Icon }) => {
              const active = activeSection === id;
              return (
                <button
                  key={id}
                  type="button"
                  className={`sidebar-link ${active ? 'is-active' : ''}`}
                  aria-current={active ? 'page' : undefined}
                  onClick={() => onNavigate(id)}
                  tabIndex={open ? 0 : -1}
                >
                  <Icon size={17} aria-hidden="true" />
                  <span>{label}</span>
                </button>
              );
            })}
          </nav>

          {/* Equipped 4D Pocket Belt */}
          <div className="sidebar-block">
            <div className="sidebar-block-head">
              <Bookmark size={14} aria-hidden="true" />
              <span>
                {t.labels.pocketLoadout} ({pinnedGadgets.length}/3)
              </span>
            </div>
            {pinnedGadgets.length === 0 ? (
              <p className="sidebar-muted">Pin up to 3 gadgets from the 4D Pocket Archive.</p>
            ) : (
              <div className="pinned-list">
                {pinnedGadgets.map((g, idx) => (
                  <div key={g.id} className="pinned-row-item">
                    <button
                      type="button"
                      className="pinned-chip"
                      onClick={() => onInspectPinned(g)}
                      tabIndex={open ? 0 : -1}
                    >
                      <GadgetIcon iconId={g.iconId} size={18} />
                      <span>{g.name}</span>
                    </button>
                    <div className="pinned-reorder-btns">
                      <button
                        type="button"
                        className="reorder-btn"
                        aria-label={`Move ${g.name} up`}
                        disabled={idx === 0}
                        onClick={() => onMovePinned(g.id, -1)}
                        tabIndex={open ? 0 : -1}
                      >
                        <ChevronUp size={13} />
                      </button>
                      <button
                        type="button"
                        className="reorder-btn"
                        aria-label={`Move ${g.name} down`}
                        disabled={idx === pinnedGadgets.length - 1}
                        onClick={() => onMovePinned(g.id, 1)}
                        tabIndex={open ? 0 : -1}
                      >
                        <ChevronDown size={13} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Theme Switcher & Quick Controls */}
          <div className="sidebar-footer">
            <div className="sidebar-stat-row">
              <span className="sidebar-muted">{t.labels.dorayakiReserve}</span>
              <strong className="gold-text">{dorayakiCount}</strong>
            </div>

            <button
              type="button"
              className="btn-subtle full-width"
              onClick={onOpenStamps}
              tabIndex={open ? 0 : -1}
            >
              <Award size={14} />
              <span>
                Workshop Stamps ({stampsCount}/{totalStamps})
              </span>
            </button>

            <div className="theme-dot-row" role="group" aria-label="Atmosphere theme">
              {(
                [
                  { id: 'midnight', label: 'Midnight' },
                  { id: 'twilight', label: 'Sakura' },
                  { id: 'cerulean', label: 'Clear Sky' },
                ] as { id: ThemeId; label: string }[]
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`theme-pill ${theme === item.id ? 'is-active' : ''}`}
                  aria-pressed={theme === item.id}
                  onClick={() => onChangeTheme(item.id)}
                  tabIndex={open ? 0 : -1}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              className="btn-subtle full-width"
              onClick={onToggleLocale}
              tabIndex={open ? 0 : -1}
            >
              <Languages size={14} />
              <span>Language: {locale === 'en' ? 'English' : '日本語 (JP)'}</span>
            </button>

            <div className="sidebar-actions">
              <button
                type="button"
                className="btn-subtle"
                onClick={onToggleMute}
                tabIndex={open ? 0 : -1}
              >
                {muted ? <VolumeX size={15} /> : <Volume2 size={15} />}
                <span>{muted ? t.labels.muted : t.labels.soundOn}</span>
              </button>

              <button
                type="button"
                className="btn-accent"
                onClick={onReplayIntro}
                tabIndex={open ? 0 : -1}
              >
                <RotateCcw size={15} />
                <span>Replay Intro</span>
              </button>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
