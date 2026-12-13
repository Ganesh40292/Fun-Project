import { useEffect, useRef, useState } from 'react';
import {
  BookmarkPlus,
  Link2,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Square,
  Timer,
  Waves,
} from 'lucide-react';
import { MELODY_NOTES, MELODY_PRESETS } from '../data/cosmosData';
import type { SynthVoiceId } from '../data/upgradesData';
import { LocaleCode, STRINGS } from '../data/i18n';
import { decodeMelodyPattern, encodeMelodyPattern } from '../utils/workshopHelpers';
import { sfx } from '../audio/soundfx';

interface MelodyStudioProps {
  dorayakiCount: number;
  onFeedDorayaki: (amount?: number) => void;
  locale: LocaleCode;
  onToast: (msg: string) => void;
  spaceToggleTick: number;
}

interface SavedPattern {
  id: string;
  name: string;
  steps: number;
  grid: boolean[][];
}

const cloneToSteps = (source: boolean[][], steps: number): boolean[][] =>
  MELODY_NOTES.map((_, r) =>
    Array.from({ length: steps }, (__, c) => Boolean(source[r]?.[c % (source[r]?.length || 8)]))
  );

export function MelodyStudio({
  dorayakiCount,
  onFeedDorayaki,
  locale,
  onToast,
  spaceToggleTick,
}: MelodyStudioProps) {
  const copy = STRINGS[locale].sections;
  const [stepCount, setStepCount] = useState<8 | 16>(8);
  const [grid, setGrid] = useState<boolean[][]>(() => {
    if (typeof window !== 'undefined' && window.location.hash.startsWith('#melody=')) {
      const parsed = decodeMelodyPattern(window.location.hash, MELODY_NOTES.length);
      if (parsed) return parsed;
    }
    return cloneToSteps(MELODY_PRESETS['Aozora Chime'], 8);
  });
  const [voice, setVoice] = useState<SynthVoiceId>('musicbox');
  const [ambienceOn, setAmbienceOn] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentStep, setCurrentStep] = useState<number>(-1);
  const [bpm, setBpm] = useState(118);

  const [savedPatterns, setSavedPatterns] = useState<SavedPattern[]>(() => {
    try {
      const raw = window.localStorage.getItem('hoshizora22_patterns');
      return raw ? (JSON.parse(raw) as SavedPattern[]) : [];
    } catch {
      return [];
    }
  });

  // Focus / Tea Break timer state
  const [timerPresetSec, setTimerPresetSec] = useState(300);
  const [timerLeft, setTimerLeft] = useState(300);
  const [timerRunning, setTimerRunning] = useState(false);

  const gridRef = useRef(grid);
  gridRef.current = grid;
  const voiceRef = useRef(voice);
  voiceRef.current = voice;
  const stepsRef = useRef(stepCount);
  stepsRef.current = stepCount;
  const specCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const lastSpaceTickRef = useRef(spaceToggleTick);

  useEffect(() => {
    if (spaceToggleTick !== lastSpaceTickRef.current) {
      lastSpaceTickRef.current = spaceToggleTick;
      setIsPlaying((p) => !p);
    }
  }, [spaceToggleTick]);

  useEffect(() => {
    try {
      window.localStorage.setItem('hoshizora22_patterns', JSON.stringify(savedPatterns));
    } catch {
      // Ignore storage error
    }
  }, [savedPatterns]);

  useEffect(() => {
    sfx.setAmbienceEnabled(ambienceOn);
    return () => {
      sfx.setAmbienceEnabled(false);
    };
  }, [ambienceOn]);

  useEffect(() => {
    if (!isPlaying) {
      setCurrentStep(-1);
      return;
    }
    let step = 0;
    const tickMs = (60 / bpm / 2) * 1000;

    const triggerStep = () => {
      const total = stepsRef.current;
      const cur = step % total;
      setCurrentStep(cur);
      gridRef.current.forEach((row, rowIdx) => {
        if (row[cur]) {
          sfx.playMusicBoxNote(MELODY_NOTES[rowIdx].freq, voiceRef.current);
        }
      });
      step += 1;
    };

    triggerStep();
    const id = window.setInterval(triggerStep, tickMs);
    return () => window.clearInterval(id);
  }, [isPlaying, bpm]);

  // Live audio spectrum canvas
  useEffect(() => {
    const canvas = specCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    const bars = 20;
    const draw = () => {
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      const analyser = sfx.getAnalyser();
      let data: Uint8Array<ArrayBuffer> | null = null;
      if (analyser) {
        data = new Uint8Array(analyser.frequencyBinCount);
        analyser.getByteFrequencyData(data);
      }

      const barW = w / bars;
      for (let i = 0; i < bars; i++) {
        const val = data ? data[i % data.length] / 255 : 0;
        const barH = Math.max(4, val * (h - 6));
        ctx.fillStyle = val > 0.45 ? '#fbbf24' : '#38bdf8';
        ctx.globalAlpha = 0.3 + val * 0.7;
        ctx.fillRect(i * barW + 2, h - barH, Math.max(3, barW - 4), barH);
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, []);

  // Focus Break countdown
  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setTimerLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          sfx.playArrivalFanfare();
          onFeedDorayaki(2);
          onToast('Tea break complete! +2 Dorayaki earned.');
          return timerPresetSec;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning, timerPresetSec, onFeedDorayaki, onToast]);

  const handleChangeSteps = (nextSteps: 8 | 16) => {
    setStepCount(nextSteps);
    setGrid((prev) => cloneToSteps(prev, nextSteps));
  };

  const toggleCell = (r: number, c: number) => {
    setGrid((prev) => {
      const next = prev.map((row) => [...row]);
      const active = !next[r][c];
      next[r][c] = active;
      if (active) {
        sfx.playMusicBoxNote(MELODY_NOTES[r].freq, voice);
      }
      return next;
    });
  };

  const clearGrid = () => {
    setIsPlaying(false);
    setGrid(Array.from({ length: MELODY_NOTES.length }, () => Array(stepCount).fill(false)));
  };

  const handleSaveSlot = () => {
    const slot: SavedPattern = {
      id: `pat-${Date.now()}`,
      name: `Mix #${savedPatterns.length + 1} (${stepCount}st)`,
      steps: stepCount,
      grid: grid.map((r) => [...r]),
    };
    setSavedPatterns((prev) => [slot, ...prev].slice(0, 4));
    sfx.playBellDing();
    onToast(`Saved "${slot.name}" locally.`);
  };

  const handleCopyShareLink = async () => {
    const encoded = encodeMelodyPattern(grid);
    window.history.replaceState(null, '', `#melody=${encoded}`);
    try {
      await navigator.clipboard.writeText(window.location.href);
      onToast('Melody share URL copied to clipboard!');
    } catch {
      onToast('Melody pattern encoded in URL hash.');
    }
  };

  const formatClock = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const progressPct = Math.min(100, ((dorayakiCount % 10) || 10) * 10);
  const moodLine =
    dorayakiCount < 5
      ? 'Warming up for a twilight sky patrol.'
      : dorayakiCount < 10
        ? 'Cheerful and energized — golden bell shining bright!'
        : 'Full Dorayaki bliss! Ready for 22nd-century voyages.';

  return (
    <section id="studio" className="workshop-section">
      <div className="section-head">
        <span className="section-kicker">{copy.studioKicker}</span>
        <h2 className="section-heading">{copy.studioTitle}</h2>
        <p className="section-copy">{copy.studioCopy}</p>
      </div>

      <div className="studio-grid">
        {/* Multi-Voice 8/16 Step Sequencer + Spectrum Visualizer */}
        <div className="studio-card">
          <div className="studio-card-head">
            <div>
              <h3>Pentatonic Bell Sequencer</h3>
              <p className="studio-sub">Switch voices, toggle 8/16 steps, or press Space to play.</p>
            </div>

            <div className="sequencer-controls">
              <button
                type="button"
                className="btn-accent"
                onClick={() => setIsPlaying((p) => !p)}
              >
                {isPlaying ? <Square size={14} /> : <Play size={14} />}
                <span>{isPlaying ? 'Stop' : 'Play'}</span>
              </button>

              <button type="button" className="btn-subtle" onClick={clearGrid} title="Clear melody">
                <RotateCcw size={14} />
                <span>Clear</span>
              </button>
            </div>
          </div>

          {/* Voices & Length & Ambience */}
          <div className="synth-bar">
            <div className="gate-pill-group" role="group" aria-label="Synth voice">
              {(
                [
                  { id: 'musicbox', label: 'Music Box' },
                  { id: 'bell', label: 'Bell' },
                  { id: 'marimba', label: 'Marimba' },
                  { id: 'pad', label: 'Cosmic Pad' },
                ] as { id: SynthVoiceId; label: string }[]
              ).map((v) => (
                <button
                  key={v.id}
                  type="button"
                  className={`preset-pill ${voice === v.id ? 'is-active' : ''}`}
                  aria-pressed={voice === v.id}
                  onClick={() => setVoice(v.id)}
                >
                  {v.label}
                </button>
              ))}
            </div>

            <div className="synth-toggles">
              <button
                type="button"
                className={`preset-pill ${stepCount === 8 ? 'is-active' : ''}`}
                onClick={() => handleChangeSteps(8)}
              >
                8 Beats
              </button>
              <button
                type="button"
                className={`preset-pill ${stepCount === 16 ? 'is-active' : ''}`}
                onClick={() => handleChangeSteps(16)}
              >
                16 Beats
              </button>
              <button
                type="button"
                className={`preset-pill ${ambienceOn ? 'is-active' : ''}`}
                aria-pressed={ambienceOn}
                onClick={() => setAmbienceOn((a) => !a)}
              >
                <Waves size={12} style={{ verticalAlign: '-1px', marginRight: 4 }} />
                Starlight Pad
              </button>
            </div>
          </div>

          <div className="preset-row">
            {Object.keys(MELODY_PRESETS).map((presetName) => (
              <button
                key={presetName}
                type="button"
                className="preset-pill"
                onClick={() => setGrid(cloneToSteps(MELODY_PRESETS[presetName], stepCount))}
              >
                {presetName}
              </button>
            ))}

            {savedPatterns.map((pat) => (
              <button
                key={pat.id}
                type="button"
                className="preset-pill is-saved-slot"
                onClick={() => {
                  setStepCount(pat.steps === 16 ? 16 : 8);
                  setGrid(pat.grid);
                }}
              >
                {pat.name}
              </button>
            ))}

            <label className="bpm-control">
              <span>{bpm} BPM</span>
              <input
                type="range"
                min={80}
                max={160}
                value={bpm}
                onChange={(e) => setBpm(Number(e.target.value))}
                aria-label="Tempo BPM"
              />
            </label>
          </div>

          <div
            className={`sequencer-grid ${stepCount === 16 ? 'is-16' : ''}`}
            role="grid"
            aria-label="Music box sequencer grid"
          >
            {MELODY_NOTES.map((note, rIdx) => (
              <div
                key={note.label}
                className={`seq-row ${stepCount === 16 ? 'is-16' : ''}`}
                role="row"
              >
                <span className="seq-note-label">{note.label}</span>
                {grid[rIdx].map((active, cIdx) => {
                  const isNow = currentStep === cIdx;
                  return (
                    <button
                      key={`${rIdx}-${cIdx}`}
                      type="button"
                      role="gridcell"
                      aria-label={`${note.label} step ${cIdx + 1}`}
                      aria-pressed={active}
                      className={`seq-cell ${active ? 'is-on' : ''} ${isNow ? 'is-step' : ''}`}
                      onClick={() => toggleCell(rIdx, cIdx)}
                    />
                  );
                })}
              </div>
            ))}
          </div>

          <div className="spectrum-bar-row">
            <canvas
              ref={specCanvasRef}
              width={320}
              height={34}
              className="spectrum-canvas"
              aria-label="Live audio spectrum visualizer"
            />
            <div className="sequencer-controls">
              <button type="button" className="btn-subtle" onClick={handleSaveSlot}>
                <BookmarkPlus size={14} />
                <span>Save Slot</span>
              </button>
              <button
                type="button"
                className="btn-subtle"
                onClick={() => void handleCopyShareLink()}
              >
                <Link2 size={14} />
                <span>Share Link</span>
              </button>
            </div>
          </div>
        </div>

        {/* Dorayaki Counter + Focus Break Timer */}
        <div className="studio-card dorayaki-card">
          <div>
            <h3>Dorayaki Snack Bar</h3>
            <p className="studio-sub">{moodLine}</p>
          </div>

          <div className="dorayaki-visual" aria-hidden="true">
            <div className="dorayaki-bun top" />
            <div className="dorayaki-filling" />
            <div className="dorayaki-bun bottom" />
          </div>

          <div className="meter-block">
            <div className="meter-labels">
              <span>Energy Reserve</span>
              <strong className="gold-text">{dorayakiCount} Dorayaki</strong>
            </div>
            <div className="meter-track" aria-hidden="true">
              <div className="meter-fill" style={{ width: `${progressPct}%` }} />
            </div>
          </div>

          <button
            type="button"
            className="btn-accent full-width"
            onClick={() => {
              onFeedDorayaki(1);
              sfx.playBellDing();
            }}
          >
            <Sparkles size={15} />
            <span>Share Dorayaki (+1)</span>
          </button>

          {/* Focus / Tea Break Timer */}
          <div className="break-timer-box">
            <div className="meter-labels">
              <span>
                <Timer size={14} style={{ verticalAlign: '-2px', marginRight: 5 }} />
                Tea Break Timer
              </span>
              <strong className="timer-readout">{formatClock(timerLeft)}</strong>
            </div>

            <div className="preset-row">
              {[
                { sec: 10, label: '10s Demo' },
                { sec: 300, label: '5m' },
                { sec: 900, label: '15m' },
                { sec: 1500, label: '25m' },
              ].map((opt) => (
                <button
                  key={opt.sec}
                  type="button"
                  className={`preset-pill ${timerPresetSec === opt.sec ? 'is-active' : ''}`}
                  onClick={() => {
                    setTimerRunning(false);
                    setTimerPresetSec(opt.sec);
                    setTimerLeft(opt.sec);
                  }}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <div className="pocket-pull-actions">
              <button
                type="button"
                className="btn-subtle"
                onClick={() => setTimerRunning((r) => !r)}
              >
                {timerRunning ? <Pause size={14} /> : <Play size={14} />}
                <span>{timerRunning ? 'Pause' : 'Start Focus'}</span>
              </button>
              <button
                type="button"
                className="btn-subtle"
                onClick={() => {
                  setTimerRunning(false);
                  setTimerLeft(timerPresetSec);
                }}
              >
                <span>Reset</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
