import { MouseEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Archive,
  Command,
  Keyboard,
  Languages,
  Maximize2,
  RotateCcw,
  Shuffle,
  Sparkles,
} from 'lucide-react';
import { sfx } from './audio/soundfx';
import {
  CapsuleNote,
  GADGETS,
  GadgetItem,
  PROJECT_NAME,
  PROJECT_SUBTITLE,
  STARTER_CAPSULES,
  ThemeId,
} from './data/cosmosData';
import {
  DestinationId,
  FlightLogEntry,
  IntroQualityId,
  MemoryFlashcard,
  STARTER_FLASHCARDS,
} from './data/upgradesData';
import { LocaleCode, STRINGS } from './data/i18n';
import {
  WORKSHOP_STAMPS,
  computeUnlockedStamps,
  getDailyFortune,
  validateBackupPayload,
} from './utils/workshopHelpers';
import { CosmicIntro3D, CosmicIntroHandle } from './components/CosmicIntro3D';
import { StarfieldCanvas } from './components/StarfieldCanvas';
import { NavSectionId, Sidebar } from './components/Sidebar';
import { GadgetVault } from './components/GadgetVault';
import { ChronoAtlas } from './components/ChronoAtlas';
import { MelodyStudio } from './components/MelodyStudio';
import { TimeCapsule } from './components/TimeCapsule';
import { CommandPalette } from './components/CommandPalette';
import { ShortcutsDialog } from './components/ShortcutsDialog';
import { StampsDialog } from './components/StampsDialog';
import { ToastNotice, ToastStack } from './components/ToastStack';
import { GadgetIcon } from './components/GadgetIcon';
import { DoraemonMini3D } from './components/DoraemonMini3D';

const STORAGE_KEYS = {
  theme: 'hoshizora22_theme',
  locale: 'hoshizora22_locale',
  pins: 'hoshizora22_pinned',
  dorayaki: 'hoshizora22_dorayaki',
  capsules: 'hoshizora22_capsules',
  customGadgets: 'hoshizora22_custom_gadgets',
  flashcards: 'hoshizora22_flashcards',
  flightLog: 'hoshizora22_flight_log',
  introDest: 'hoshizora22_intro_dest',
  introQuality: 'hoshizora22_intro_quality',
  pngCount: 'hoshizora22_png_exports',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeStorage<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

export function App() {
  const introRef = useRef<CosmicIntroHandle | null>(null);

  const [introVisible, setIntroVisible] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 960 : true
  );
  const [activeSection, setActiveSection] = useState<NavSectionId>('overview');
  const [commandOpen, setCommandOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [stampsOpen, setStampsOpen] = useState(false);
  const [exportedPngCount, setExportedPngCount] = useState<number>(() =>
    readStorage<number>(STORAGE_KEYS.pngCount, 0)
  );

  const [theme, setTheme] = useState<ThemeId>(() =>
    readStorage<ThemeId>(STORAGE_KEYS.theme, 'midnight')
  );
  const [locale, setLocale] = useState<LocaleCode>(() =>
    readStorage<LocaleCode>(STORAGE_KEYS.locale, 'en')
  );
  const [muted, setMuted] = useState(false);

  const [introDestination, setIntroDestination] = useState<DestinationId>(() =>
    readStorage<DestinationId>(STORAGE_KEYS.introDest, 'starlight')
  );
  const [introQuality, setIntroQuality] = useState<IntroQualityId>(() =>
    readStorage<IntroQualityId>(STORAGE_KEYS.introQuality, 'cinema')
  );
  const [warpSpeed, setWarpSpeed] = useState<number>(1);

  const [pinnedIds, setPinnedIds] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_KEYS.pins, ['anywhere-door', 'take-copter'])
  );
  const [dorayakiCount, setDorayakiCount] = useState<number>(() =>
    readStorage<number>(STORAGE_KEYS.dorayaki, 4)
  );
  const [capsules, setCapsules] = useState<CapsuleNote[]>(() =>
    readStorage<CapsuleNote[]>(STORAGE_KEYS.capsules, STARTER_CAPSULES)
  );
  const [customGadgets, setCustomGadgets] = useState<GadgetItem[]>(() =>
    readStorage<GadgetItem[]>(STORAGE_KEYS.customGadgets, [])
  );
  const [flashcards, setFlashcards] = useState<MemoryFlashcard[]>(() =>
    readStorage<MemoryFlashcard[]>(STORAGE_KEYS.flashcards, STARTER_FLASHCARDS)
  );
  const [flightLog, setFlightLog] = useState<FlightLogEntry[]>(() =>
    readStorage<FlightLogEntry[]>(STORAGE_KEYS.flightLog, [])
  );

  const [eraTint, setEraTint] = useState('#38bdf8');
  const [starSpeed, setStarSpeed] = useState(1);
  const [spaceToggleTick, setSpaceToggleTick] = useState(0);
  const [toasts, setToasts] = useState<ToastNotice[]>([]);

  const allGadgets = useMemo(() => [...GADGETS, ...customGadgets], [customGadgets]);
  const [quickGadget, setQuickGadget] = useState<GadgetItem>(GADGETS[0]);
  const [externalInspect, setExternalInspect] = useState<GadgetItem | null>(null);

  const dailyFortune = useMemo(() => getDailyFortune(allGadgets), [allGadgets]);
  const copy = STRINGS[locale];

  const pushToast = useCallback((message: string) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-2), { id, message }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3400);
  }, []);

  // Responsive sidebar matchMedia sync
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 960px)');
    const handleBreakpoint = (e: MediaQueryListEvent) => {
      setSidebarOpen(e.matches);
    };
    mq.addEventListener('change', handleBreakpoint);
    return () => mq.removeEventListener('change', handleBreakpoint);
  }, []);

  // Background scroll lock during 3D intro
  useEffect(() => {
    document.body.classList.toggle('intro-active', introVisible);
    return () => document.body.classList.remove('intro-active');
  }, [introVisible]);

  // Persist user preferences & data
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    writeStorage(STORAGE_KEYS.theme, theme);
  }, [theme]);

  useEffect(() => writeStorage(STORAGE_KEYS.locale, locale), [locale]);
  useEffect(() => writeStorage(STORAGE_KEYS.introDest, introDestination), [introDestination]);
  useEffect(() => writeStorage(STORAGE_KEYS.introQuality, introQuality), [introQuality]);
  useEffect(() => writeStorage(STORAGE_KEYS.pins, pinnedIds), [pinnedIds]);
  useEffect(() => writeStorage(STORAGE_KEYS.dorayaki, dorayakiCount), [dorayakiCount]);
  useEffect(() => writeStorage(STORAGE_KEYS.capsules, capsules), [capsules]);
  useEffect(() => writeStorage(STORAGE_KEYS.customGadgets, customGadgets), [customGadgets]);
  useEffect(() => writeStorage(STORAGE_KEYS.flashcards, flashcards), [flashcards]);
  useEffect(() => writeStorage(STORAGE_KEYS.flightLog, flightLog), [flightLog]);
  useEffect(() => writeStorage(STORAGE_KEYS.pngCount, exportedPngCount), [exportedPngCount]);

  const pinnedGadgets = useMemo(
    () =>
      pinnedIds
        .map((id) => allGadgets.find((g) => g.id === id))
        .filter((g): g is GadgetItem => Boolean(g)),
    [allGadgets, pinnedIds]
  );

  const unlockedStamps = useMemo(
    () =>
      computeUnlockedStamps({
        flightCount: flightLog.length,
        pinnedCount: pinnedIds.length,
        dorayakiCount,
        customGadgetCount: customGadgets.length,
        masteredCards: flashcards.filter((f) => f.mastered).length,
        exportedPngCount,
      }),
    [
      flightLog.length,
      pinnedIds.length,
      dorayakiCount,
      customGadgets.length,
      flashcards,
      exportedPngCount,
    ]
  );

  const navigateTo = useCallback((id: NavSectionId) => {
    setActiveSection(id);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    if (window.innerWidth < 960) {
      setSidebarOpen(false);
    }
  }, []);

  const handleReplayIntro = useCallback(() => {
    setIntroVisible(true);
    introRef.current?.replay();
  }, []);

  const handleLaunchWallpaper = useCallback(() => {
    setIntroVisible(true);
    introRef.current?.launchWallpaper();
  }, []);

  const handleOpenDeskDrawer = useCallback(() => {
    setIntroVisible(true);
    introRef.current?.replayFromVortex();
  }, []);

  const handleMovePinned = useCallback((id: string, dir: -1 | 1) => {
    setPinnedIds((prev) => {
      const idx = prev.indexOf(id);
      const nextIdx = idx + dir;
      if (idx === -1 || nextIdx < 0 || nextIdx >= prev.length) return prev;
      const copyList = [...prev];
      const [moved] = copyList.splice(idx, 1);
      copyList.splice(nextIdx, 0, moved);
      return copyList;
    });
    sfx.playBellDing();
  }, []);

  const handleTiltMove = useCallback((e: MouseEvent<HTMLElement>) => {
    if (window.matchMedia('(pointer: coarse)').matches) return;
    const el = e.currentTarget;
    const rect = el.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2;
    el.style.setProperty('--tilt-ry', `${(nx * 2.6).toFixed(2)}deg`);
    el.style.setProperty('--tilt-rx', `${(-ny * 2.2).toFixed(2)}deg`);
  }, []);

  const handleTiltReset = useCallback((e: MouseEvent<HTMLElement>) => {
    e.currentTarget.style.setProperty('--tilt-ry', '0deg');
    e.currentTarget.style.setProperty('--tilt-rx', '0deg');
  }, []);

  const handleTogglePin = useCallback(
    (id: string) => {
      setPinnedIds((prev) => {
        if (prev.includes(id)) {
          pushToast('Removed gadget from Pocket Belt.');
          return prev.filter((item) => item !== id);
        }
        if (prev.length >= 3) {
          pushToast('Pocket Belt is full (max 3 gadgets).');
          return prev;
        }
        pushToast('Pinned gadget to Pocket Belt!');
        return [...prev, id];
      });
    },
    [pushToast]
  );

  const handleApplyPreset = useCallback(
    (ids: string[], label: string) => {
      setPinnedIds(ids.slice(0, 3));
      pushToast(`Equipped "${label}" preset loadout.`);
    },
    [pushToast]
  );

  const handleToggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      sfx.setMuted(next);
      pushToast(next ? 'Audio muted.' : 'Audio enabled.');
      return next;
    });
  }, [pushToast]);

  const handleToggleLocale = useCallback(() => {
    setLocale((l) => {
      const next = l === 'en' ? 'jp' : 'en';
      pushToast(next === 'jp' ? '日本語表示に切り替えました。' : 'Switched to English labels.');
      return next;
    });
  }, [pushToast]);

  const handlePullRandomGadget = useCallback(() => {
    const pool = allGadgets.filter((g) => g.id !== quickGadget.id);
    const pick = pool[Math.floor(Math.random() * pool.length)] ?? allGadgets[0];
    setQuickGadget(pick);
    sfx.playGadgetPull();
  }, [allGadgets, quickGadget.id]);

  const handleAddNote = useCallback(
    (note: Omit<CapsuleNote, 'id' | 'isUser'>) => {
      const entry: CapsuleNote = {
        ...note,
        id: `user-${Date.now()}`,
        isUser: true,
      };
      setCapsules((prev) => [entry, ...prev]);
      pushToast('Traveler postcard sealed in Time Capsule.');
    },
    [pushToast]
  );

  const handleDeleteNote = useCallback((id: string) => {
    setCapsules((prev) => prev.filter((n) => n.id !== id));
  }, []);

  const handleInspectGadget = useCallback(
    (gadget: GadgetItem) => {
      setExternalInspect(gadget);
      navigateTo('vault');
    },
    [navigateTo]
  );

  const handleFeedDorayaki = useCallback((amount = 1) => {
    setDorayakiCount((c) => c + amount);
  }, []);

  const handleExportBackup = useCallback(() => {
    const payload = {
      version: 1,
      exportedAt: new Date().toISOString(),
      theme,
      locale,
      pinnedIds,
      dorayakiCount,
      capsules,
      customGadgets,
      flashcards,
      flightLog,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `hoshizora22-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    pushToast('Exported HOSHIZORA 22 workshop backup (.json).');
  }, [
    theme,
    locale,
    pinnedIds,
    dorayakiCount,
    capsules,
    customGadgets,
    flashcards,
    flightLog,
    pushToast,
  ]);

  const handleImportBackup = useCallback(
    (jsonText: string) => {
      const data = validateBackupPayload(jsonText);
      if (!data) {
        pushToast('Invalid backup file — expected HOSHIZORA 22 JSON.');
        return;
      }
      if (typeof data.dorayakiCount === 'number') setDorayakiCount(data.dorayakiCount);
      if (data.pinnedIds) setPinnedIds(data.pinnedIds);
      if (data.capsules) setCapsules(data.capsules);
      if (data.customGadgets) setCustomGadgets(data.customGadgets);
      if (data.flashcards) setFlashcards(data.flashcards);
      if (data.flightLog) setFlightLog(data.flightLog);
      if (data.theme) setTheme(data.theme);
      if (data.locale) setLocale(data.locale);
      sfx.playArrivalFanfare();
      pushToast('Workshop save restored cleanly!');
    },
    [pushToast]
  );

  // Global keyboard shortcuts
  useEffect(() => {
    const sections: NavSectionId[] = ['overview', 'vault', 'chrono', 'studio', 'capsule'];

    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isInput =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.tagName === 'SELECT';

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen((o) => !o);
        return;
      }

      if (introVisible || isInput) return;

      if (e.key === '[') {
        e.preventDefault();
        setSidebarOpen((o) => !o);
      } else if (e.key === '?') {
        e.preventDefault();
        setShortcutsOpen((o) => !o);
      } else if (e.key.toLowerCase() === 'm') {
        e.preventDefault();
        handleToggleMute();
      } else if (e.key === ' ' && target?.tagName !== 'BUTTON') {
        e.preventDefault();
        setSpaceToggleTick((t) => t + 1);
      } else if (['1', '2', '3', '4', '5'].includes(e.key)) {
        const sec = sections[Number(e.key) - 1];
        if (sec) navigateTo(sec);
      } else if (e.key === 'Escape' && sidebarOpen && window.innerWidth < 960) {
        setSidebarOpen(false);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [introVisible, sidebarOpen, handleToggleMute, navigateTo]);

  // Track active section on scroll
  useEffect(() => {
    if (introVisible) return;
    const sectionIds: NavSectionId[] = ['overview', 'vault', 'chrono', 'studio', 'capsule'];
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id as NavSectionId);
          }
        }
      },
      { rootMargin: '-32% 0px -55% 0px', threshold: 0.05 }
    );

    for (const id of sectionIds) {
      const node = document.getElementById(id);
      if (node) observer.observe(node);
    }
    return () => observer.disconnect();
  }, [introVisible]);

  return (
    <>
      <CosmicIntro3D
        ref={introRef}
        visible={introVisible}
        onEnterSite={() => setIntroVisible(false)}
        destination={introDestination}
        onChangeDestination={setIntroDestination}
        quality={introQuality}
        onChangeQuality={setIntroQuality}
        warpSpeed={warpSpeed}
        onChangeWarpSpeed={setWarpSpeed}
      />

      <div
        className={`app-shell ${!introVisible ? 'is-visible' : ''} ${
          sidebarOpen ? 'sidebar-expanded' : 'sidebar-collapsed'
        }`}
      >
        <StarfieldCanvas active={!introVisible} speedScale={starSpeed} eraTint={eraTint} />

        <Sidebar
          open={sidebarOpen}
          onToggle={() => setSidebarOpen((o) => !o)}
          activeSection={activeSection}
          onNavigate={navigateTo}
          pinnedGadgets={pinnedGadgets}
          onInspectPinned={handleInspectGadget}
          onMovePinned={handleMovePinned}
          dorayakiCount={dorayakiCount}
          stampsCount={unlockedStamps.length}
          totalStamps={WORKSHOP_STAMPS.length}
          onOpenStamps={() => setStampsOpen(true)}
          muted={muted}
          onToggleMute={handleToggleMute}
          theme={theme}
          onChangeTheme={setTheme}
          locale={locale}
          onToggleLocale={handleToggleLocale}
          onReplayIntro={handleReplayIntro}
        />

        <main className="app-main" id="main-content">
          <header className="top-utility-bar">
            <div className="utility-meta">
              <span className="status-dot" aria-hidden="true" />
              <span>
                <strong>{PROJECT_NAME}</strong> · {PROJECT_SUBTITLE}
              </span>
            </div>

            <div className="utility-actions">
              <button
                type="button"
                className="cmd-trigger-btn"
                onClick={handleToggleLocale}
                title="Switch EN / 日本語"
              >
                <Languages size={14} aria-hidden="true" />
                <span>{locale === 'en' ? 'EN' : '日本語'}</span>
              </button>

              <button
                type="button"
                className="cmd-trigger-btn"
                onClick={() => setShortcutsOpen(true)}
                title="Keyboard shortcuts (?)"
                aria-label="Keyboard shortcuts"
              >
                <Keyboard size={14} aria-hidden="true" />
              </button>

              <button
                type="button"
                className="cmd-trigger-btn"
                onClick={() => setCommandOpen(true)}
              >
                <Command size={14} aria-hidden="true" />
                <span>{copy.labels.quickJump}</span>
                <kbd className="kbd-hint">Ctrl+K</kbd>
              </button>

              <button
                type="button"
                className="cmd-trigger-btn"
                onClick={handleLaunchWallpaper}
                title="Open 3D Live Wallpaper mode"
              >
                <Maximize2 size={14} aria-hidden="true" />
                <span>Wallpaper</span>
              </button>

              <button type="button" className="btn-subtle" onClick={handleReplayIntro}>
                <RotateCcw size={14} aria-hidden="true" />
                <span>{copy.labels.replay3d}</span>
              </button>
            </div>
          </header>

          <div className="content-container">
            {/* Overview Hero + Live 3D Mascot + Quick Pocket Pull & Daily Fortune */}
            <section id="overview" className="workshop-section">
              <div className="hero-grid">
                <article
                  className="hero-editorial-card tilt-surface"
                  onMouseMove={handleTiltMove}
                  onMouseLeave={handleTiltReset}
                >
                  <div>
                    <span className="section-kicker">{copy.sections.overviewKicker}</span>
                    <h1 className="hero-title">{copy.sections.overviewTitle}</h1>
                    <p className="hero-lead">{copy.sections.overviewLead}</p>
                  </div>

                  <div className="hero-cta-row">
                    <button
                      type="button"
                      className="btn-accent"
                      onClick={() => navigateTo('vault')}
                    >
                      <Sparkles size={15} aria-hidden="true" />
                      <span>{copy.labels.openArchive}</span>
                    </button>
                    <button
                      type="button"
                      className="btn-subtle"
                      onClick={() => navigateTo('chrono')}
                    >
                      <span>{copy.labels.plotRoute}</span>
                    </button>
                  </div>

                  {/* Interactive 3D Companion & Daily Pocket Fortune */}
                  <div className="overview-companion-row">
                    <DoraemonMini3D dorayakiCount={dorayakiCount} />

                    <div className="fortune-mini-card">
                      <span className="tag-pill">{copy.labels.dailyFortune}</span>
                      <strong>{dailyFortune.gadget?.name ?? 'Anywhere Door'}</strong>
                      <p>{dailyFortune.prompt}</p>
                    </div>
                  </div>

                  <div className="hero-metrics">
                    <div className="hero-metric-cell">
                      <strong>{allGadgets.length} Gadgets</strong>
                      <span>3D blueprints &amp; specs</span>
                    </div>
                    <div className="hero-metric-cell">
                      <strong>{pinnedIds.length} / 3 Pinned</strong>
                      <span>Equipped on Pocket Belt</span>
                    </div>
                    <div className="hero-metric-cell">
                      <strong>{flightLog.length} Jumps</strong>
                      <span>Chrono Atlas warps logged</span>
                    </div>
                  </div>
                </article>

                <aside
                  className="pocket-pull-card tilt-surface"
                  aria-label="Quick 4D Pocket Pull"
                  onMouseMove={handleTiltMove}
                  onMouseLeave={handleTiltReset}
                >
                  <div className="pocket-pull-header">
                    <div>
                      <span className="section-kicker">Pocket Draw</span>
                      <h3>Quick Gadget Pull</h3>
                    </div>
                    <span className="tag-pill">{quickGadget.tag}</span>
                  </div>

                  <div className="pocket-preview-box">
                    <div className="gadget-badge-icon large">
                      <GadgetIcon iconId={quickGadget.iconId} size={34} />
                    </div>
                    <div>
                      <h4>{quickGadget.name}</h4>
                      <div className="gadget-jp">{quickGadget.japanese}</div>
                    </div>
                    <p>{quickGadget.summary}</p>
                  </div>

                  <div className="pocket-pull-actions">
                    <button
                      type="button"
                      className="btn-subtle"
                      onClick={handlePullRandomGadget}
                    >
                      <Shuffle size={15} aria-hidden="true" />
                      <span>{copy.labels.pullAnother}</span>
                    </button>
                    <button
                      type="button"
                      className="btn-accent"
                      onClick={() => handleInspectGadget(quickGadget)}
                    >
                      <span>{copy.labels.inspectSpec}</span>
                    </button>
                  </div>
                </aside>
              </div>
            </section>

            <GadgetVault
              gadgets={allGadgets}
              pinnedIds={pinnedIds}
              onTogglePin={handleTogglePin}
              onApplyPreset={handleApplyPreset}
              onAddCustomGadget={(item) => setCustomGadgets((prev) => [item, ...prev])}
              flashcards={flashcards}
              onAddFlashcard={(card) =>
                setFlashcards((prev) => [{ ...card, id: `fc-${Date.now()}` }, ...prev])
              }
              onToggleMastered={(id) =>
                setFlashcards((prev) =>
                  prev.map((c) => (c.id === id ? { ...c, mastered: !c.mastered } : c))
                )
              }
              externalInspect={externalInspect}
              onClearExternalInspect={() => setExternalInspect(null)}
              locale={locale}
              onToast={pushToast}
            />

            <ChronoAtlas
              flightLog={flightLog}
              onLogJump={(entry, tint, speed) => {
                setFlightLog((prev) => [entry, ...prev].slice(0, 12));
                setEraTint(tint);
                setStarSpeed(speed);
                pushToast(`Jumped to ${entry.year} · ${entry.title}`);
              }}
              onClearLog={() => {
                setFlightLog([]);
                setEraTint('#38bdf8');
                setStarSpeed(1);
                pushToast('Flight log cleared.');
              }}
              locale={locale}
            />

            <MelodyStudio
              dorayakiCount={dorayakiCount}
              onFeedDorayaki={handleFeedDorayaki}
              locale={locale}
              onToast={pushToast}
              spaceToggleTick={spaceToggleTick}
            />

            <TimeCapsule
              notes={capsules}
              onAddNote={handleAddNote}
              onDeleteNote={handleDeleteNote}
              onExportBackup={handleExportBackup}
              onImportBackup={handleImportBackup}
              onPngExported={() => setExportedPngCount((c) => c + 1)}
              theme={theme}
              locale={locale}
              onToast={pushToast}
            />
          </div>

          <footer className="workshop-footer">
            <span>
              {PROJECT_NAME} · {PROJECT_SUBTITLE}
            </span>
            <div className="footer-right-group">
              <span>Press [ for sidebar · Ctrl+K Quick Jump · ? Shortcuts</span>
              <button
                type="button"
                className="desk-drawer-btn"
                onClick={handleOpenDeskDrawer}
                title="Secret Desk Drawer Hatch (Jump straight into 3D Time Tunnel)"
              >
                <Archive size={13} aria-hidden="true" />
                <span>Desk Drawer</span>
              </button>
            </div>
          </footer>
        </main>
      </div>

      <CommandPalette
        open={commandOpen}
        onClose={() => setCommandOpen(false)}
        onNavigate={navigateTo}
        onToggleSidebar={() => setSidebarOpen((o) => !o)}
        onReplayIntro={handleReplayIntro}
        onPullRandomGadget={() => {
          handlePullRandomGadget();
          navigateTo('overview');
        }}
        onToggleLocale={handleToggleLocale}
        onOpenShortcuts={() => setShortcutsOpen(true)}
        onExportBackup={handleExportBackup}
      />

      <ShortcutsDialog open={shortcutsOpen} onClose={() => setShortcutsOpen(false)} />
      <StampsDialog
        open={stampsOpen}
        onClose={() => setStampsOpen(false)}
        unlockedIds={unlockedStamps}
      />

      <ToastStack
        toasts={toasts}
        onDismiss={(id) => setToasts((prev) => prev.filter((item) => item.id !== id))}
      />
    </>
  );
}

export default App;
