import { useState } from 'react';
import { Clock, Compass, History, List, Navigation, Trash2 } from 'lucide-react';
import { ERAS, EraStop } from '../data/cosmosData';
import type { FlightLogEntry } from '../data/upgradesData';
import { LocaleCode, STRINGS } from '../data/i18n';
import { sfx } from '../audio/soundfx';

interface ChronoAtlasProps {
  flightLog: FlightLogEntry[];
  onLogJump: (entry: FlightLogEntry, tint: string, speed: number) => void;
  onClearLog: () => void;
  locale: LocaleCode;
}

const ERA_TINTS: Record<string, { tint: string; speed: number }> = {
  'nerima-1970': { tint: '#fbbf24', speed: 0.75 },
  'hill-1989': { tint: '#38bdf8', speed: 0.9 },
  'obs-2026': { tint: '#818cf8', speed: 1.0 },
  'matsushiba-2112': { tint: '#2dd4bf', speed: 1.35 },
  'nebula-2198': { tint: '#f472b6', speed: 1.6 },
};

const ORBIT_COORDS: { x: number; y: number }[] = [
  { x: 64, y: 122 },
  { x: 162, y: 68 },
  { x: 280, y: 108 },
  { x: 398, y: 54 },
  { x: 512, y: 98 },
];

export function ChronoAtlas({
  flightLog,
  onLogJump,
  onClearLog,
  locale,
}: ChronoAtlasProps) {
  const copy = STRINGS[locale].sections;
  const [selectedEra, setSelectedEra] = useState<EraStop>(ERAS[2]);
  const [jumping, setJumping] = useState(false);
  const [viewMode, setViewMode] = useState<'timeline' | 'map'>('timeline');

  const deltaFromNow = selectedEra.year - 2026;
  const deltaText =
    deltaFromNow === 0
      ? 'Present Anchor'
      : deltaFromNow > 0
        ? `+${deltaFromNow} Years Ahead`
        : `${Math.abs(deltaFromNow)} Years Ago`;

  const triggerJump = () => {
    setJumping(true);
    sfx.playWarpWhoosh();
    sfx.playEraChord(selectedEra.id);
    const amb = ERA_TINTS[selectedEra.id] ?? { tint: '#38bdf8', speed: 1 };
    onLogJump(
      {
        id: `jump-${Date.now()}`,
        eraId: selectedEra.id,
        year: selectedEra.year,
        title: selectedEra.title,
        deltaYears: deltaFromNow,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
      amb.tint,
      amb.speed
    );
    window.setTimeout(() => setJumping(false), 900);
  };

  const totalYearsTraveled = flightLog.reduce((sum, item) => sum + Math.abs(item.deltaYears), 0);

  return (
    <section id="chrono" className="workshop-section">
      <div className="section-head section-head-row">
        <div>
          <span className="section-kicker">{copy.chronoKicker}</span>
          <h2 className="section-heading">{copy.chronoTitle}</h2>
          <p className="section-copy">{copy.chronoCopy}</p>
        </div>

        <div className="vault-action-cluster" role="group" aria-label="Atlas view mode">
          <button
            type="button"
            className={`btn-subtle ${viewMode === 'timeline' ? 'is-selected-pill' : ''}`}
            aria-pressed={viewMode === 'timeline'}
            onClick={() => setViewMode('timeline')}
          >
            <List size={15} />
            <span>Timeline</span>
          </button>
          <button
            type="button"
            className={`btn-subtle ${viewMode === 'map' ? 'is-selected-pill' : ''}`}
            aria-pressed={viewMode === 'map'}
            onClick={() => setViewMode('map')}
          >
            <Compass size={15} />
            <span>Orbital Map</span>
          </button>
        </div>
      </div>

      {viewMode === 'timeline' ? (
        <div className="chrono-track" role="group" aria-label="Era timeline nodes">
          {ERAS.map((era, idx) => {
            const active = era.id === selectedEra.id;
            return (
              <button
                key={era.id}
                type="button"
                className={`chrono-node ${active ? 'is-active' : ''}`}
                aria-pressed={active}
                onClick={() => {
                  setSelectedEra(era);
                  sfx.playBellDing();
                }}
              >
                <span className="chrono-step">0{idx + 1}</span>
                <span className="chrono-year">{era.year}</span>
                <span className="chrono-name">{era.title}</span>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="orbital-map-card" aria-label="Orbital star-chart">
          <svg viewBox="0 0 576 176" className="orbital-svg" role="img" aria-label="Five eras constellation map">
            <path
              d="M 64 122 Q 112 72, 162 68 T 280 108 T 398 54 T 512 98"
              fill="none"
              stroke="rgba(56, 189, 248, 0.35)"
              strokeWidth="2.5"
              strokeDasharray="6 4"
            />
            {ERAS.map((era, idx) => {
              const pt = ORBIT_COORDS[idx];
              const active = era.id === selectedEra.id;
              return (
                <g
                  key={era.id}
                  className="orbital-node"
                  onClick={() => {
                    setSelectedEra(era);
                    sfx.playBellDing();
                  }}
                >
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={active ? 18 : 12}
                    fill={active ? 'rgba(251, 191, 36, 0.2)' : 'rgba(56, 189, 248, 0.14)'}
                  />
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={active ? 8 : 5.5}
                    fill={active ? '#fbbf24' : '#38bdf8'}
                  />
                  <text
                    x={pt.x}
                    y={pt.y - 18}
                    textAnchor="middle"
                    fill="#f8fafc"
                    fontSize="12"
                    fontWeight="700"
                  >
                    {era.year}
                  </text>
                  <text
                    x={pt.x}
                    y={pt.y + 26}
                    textAnchor="middle"
                    fill="#9fb7d6"
                    fontSize="10"
                  >
                    {era.title}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      )}

      <div className="chrono-split">
        <div className={`chrono-stage ${jumping ? 'is-warping' : ''}`}>
          <div className="chrono-stage-meta">
            <span className="coords-badge">
              <Clock size={14} aria-hidden="true" />
              <span>{selectedEra.coords}</span>
            </span>
            <span className="delta-pill">{deltaText}</span>
          </div>

          <div className="chrono-stage-body">
            <h3>
              {selectedEra.year} — {selectedEra.title}
            </h3>
            <p className="chrono-location">
              {selectedEra.location} · Sky Palette: <strong>{selectedEra.skyTone}</strong>
            </p>
            <p className="chrono-desc">{selectedEra.description}</p>
            <blockquote className="chrono-memory">{selectedEra.memory}</blockquote>
          </div>

          <div className="chrono-stage-actions">
            <button type="button" className="btn-accent" onClick={triggerJump}>
              <Navigation size={15} />
              <span>{jumping ? 'Engaging Vortex...' : 'Jump & Sync Starfield'}</span>
            </button>
          </div>
        </div>

        {/* Time Travel Flight Log */}
        <aside className="studio-card flight-log-card" aria-label="Time travel flight log">
          <div className="studio-card-head">
            <div>
              <h3>
                <History size={15} style={{ verticalAlign: '-2px', marginRight: 6 }} />
                Flight Log
              </h3>
              <p className="studio-sub">
                {flightLog.length} jumps · {totalYearsTraveled} cumulative years
              </p>
            </div>
            {flightLog.length > 0 && (
              <button
                type="button"
                className="icon-close-btn small"
                onClick={onClearLog}
                title="Clear flight log"
                aria-label="Clear flight log"
              >
                <Trash2 size={13} />
              </button>
            )}
          </div>

          {flightLog.length === 0 ? (
            <p className="sidebar-muted">
              Select any era and click “Jump &amp; Sync Starfield” to log your first time warp.
            </p>
          ) : (
            <ul className="flight-log-list">
              {flightLog.slice(0, 6).map((entry) => (
                <li key={entry.id} className="flight-log-row">
                  <div>
                    <strong>
                      {entry.year} · {entry.title}
                    </strong>
                    <span>{entry.timestamp}</span>
                  </div>
                  <span className="tag-pill">
                    {entry.deltaYears >= 0 ? `+${entry.deltaYears}y` : `${entry.deltaYears}y`}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </aside>
      </div>
    </section>
  );
}
