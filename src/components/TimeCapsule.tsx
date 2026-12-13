import { ChangeEvent, FormEvent, useRef, useState } from 'react';
import { Download, Send, Trash2, Upload } from 'lucide-react';
import { CapsuleNote, ThemeId } from '../data/cosmosData';
import { LocaleCode, STRINGS } from '../data/i18n';
import { sfx } from '../audio/soundfx';

interface TimeCapsuleProps {
  notes: CapsuleNote[];
  onAddNote: (note: Omit<CapsuleNote, 'id' | 'isUser'>) => void;
  onDeleteNote: (id: string) => void;
  onExportBackup: () => void;
  onImportBackup: (jsonText: string) => void;
  onPngExported: () => void;
  theme: ThemeId;
  locale: LocaleCode;
  onToast: (msg: string) => void;
}

const POSTCARD_PALETTES: Record<
  ThemeId,
  { stops: [string, string, string]; accent: string; stripeA: string; stripeB: string }
> = {
  midnight: {
    stops: ['#040916', '#0b1e44', '#182c5c'],
    accent: '#38bdf8',
    stripeA: '#0ea5e9',
    stripeB: '#f43f5e',
  },
  twilight: {
    stops: ['#120b24', '#2d1847', '#4b1f54'],
    accent: '#f472b6',
    stripeA: '#ec4899',
    stripeB: '#fbbf24',
  },
  cerulean: {
    stops: ['#092044', '#124285', '#1d62b5'],
    accent: '#7dd3fc',
    stripeA: '#38bdf8',
    stripeB: '#fde047',
  },
};

function downloadPostcardPng(note: CapsuleNote, theme: ThemeId): Promise<void> {
  const canvas = document.createElement('canvas');
  canvas.width = 720;
  canvas.height = 420;
  const ctx = canvas.getContext('2d');
  if (!ctx) return Promise.resolve();

  const pal = POSTCARD_PALETTES[theme];
  const grad = ctx.createLinearGradient(0, 0, 720, 420);
  grad.addColorStop(0, pal.stops[0]);
  grad.addColorStop(0.55, pal.stops[1]);
  grad.addColorStop(1, pal.stops[2]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 720, 420);

  // Subtle stars
  for (let i = 0; i < 65; i++) {
    const sx = (i * 137) % 720;
    const sy = (i * 79) % 420;
    ctx.fillStyle = i % 5 === 0 ? '#fde68a' : '#bae6fd';
    ctx.globalAlpha = 0.25 + (i % 4) * 0.16;
    ctx.beginPath();
    ctx.arc(sx, sy, (i % 3) + 0.8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Classic anime airmail top/bottom border stripes
  let stripeIdx = 0;
  for (let x = 22; x < 680; x += 28, stripeIdx += 1) {
    ctx.fillStyle = stripeIdx % 2 === 0 ? pal.stripeA : pal.stripeB;
    ctx.fillRect(x, 12, 16, 4);
    ctx.fillRect(x, 404, 16, 4);
  }

  // Frame
  ctx.strokeStyle = 'rgba(241, 247, 255, 0.36)';
  ctx.lineWidth = 2;
  ctx.strokeRect(22, 22, 676, 376);

  // Golden Stamp Badge
  ctx.fillStyle = 'rgba(251, 191, 36, 0.18)';
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(632, 82, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#fde68a';
  ctx.font = 'bold 12px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('22ND C', 632, 79);
  ctx.fillText('POST', 632, 95);

  ctx.textAlign = 'left';
  ctx.fillStyle = pal.accent;
  ctx.font = '700 13px sans-serif';
  ctx.fillText(`HOSHIZORA 22 · ${theme.toUpperCase()} EDITION`, 48, 66);

  ctx.fillStyle = '#f8fafc';
  ctx.font = '700 24px sans-serif';
  ctx.fillText(`${note.author} · ${note.era}`, 48, 108);

  ctx.fillStyle = '#fde68a';
  ctx.font = '600 14px sans-serif';
  ctx.fillText(`Carried Gadget: ${note.gadget}`, 48, 138);

  // Word wrap message
  ctx.fillStyle = '#e2e8f0';
  ctx.font = '500 20px sans-serif';
  const words = note.message.split(/\s+/);
  let line = '';
  let y = 200;
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > 610) {
      ctx.fillText(line, 48, y);
      line = w;
      y += 32;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, 48, y);

  ctx.fillStyle = pal.accent;
  ctx.font = '500 13px sans-serif';
  ctx.fillText(
    `Every door opens to a wider sky · Sealed ${new Date().toLocaleDateString()}`,
    48,
    368
  );

  const link = document.createElement('a');
  link.download = `hoshizora22-${note.author.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
  return Promise.resolve();
}

export function TimeCapsule({
  notes,
  onAddNote,
  onDeleteNote,
  onExportBackup,
  onImportBackup,
  onPngExported,
  theme,
  locale,
  onToast,
}: TimeCapsuleProps) {
  const copy = STRINGS[locale].sections;
  const [author, setAuthor] = useState('');
  const [era, setEra] = useState('2026 Earth');
  const [gadget, setGadget] = useState('Anywhere Door');
  const [message, setMessage] = useState('');
  const [filterEra, setFilterEra] = useState('all');
  const [status, setStatus] = useState('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleanAuthor = author.trim();
    const cleanMessage = message.trim();
    if (!cleanAuthor || !cleanMessage) {
      setStatus('Please enter your name and a note before sending.');
      return;
    }
    onAddNote({
      author: cleanAuthor,
      era,
      gadget,
      message: cleanMessage,
    });
    setAuthor('');
    setMessage('');
    setStatus('Postcard sealed in your local Time Capsule.');
    sfx.playGadgetPull();
  };

  const handleImportFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      onImportBackup(text);
    } catch {
      onToast('Could not read the selected JSON backup file.');
    }
    e.target.value = '';
  };

  const visibleNotes =
    filterEra === 'all' ? notes : notes.filter((n) => n.era === filterEra);

  return (
    <section id="capsule" className="workshop-section">
      <div className="section-head section-head-row">
        <div>
          <span className="section-kicker">{copy.capsuleKicker}</span>
          <h2 className="section-heading">{copy.capsuleTitle}</h2>
          <p className="section-copy">{copy.capsuleCopy}</p>
        </div>

        <div className="vault-action-cluster">
          <button type="button" className="btn-subtle" onClick={onExportBackup}>
            <Download size={14} />
            <span>Export JSON Save</span>
          </button>
          <button
            type="button"
            className="btn-subtle"
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload size={14} />
            <span>Import JSON</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={(e) => void handleImportFile(e)}
            hidden
          />
        </div>
      </div>

      <div className="capsule-layout">
        <form className="studio-card capsule-form" onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label htmlFor="capsule-author">Traveler Name</label>
            <input
              id="capsule-author"
              type="text"
              maxLength={36}
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              placeholder="e.g. Dekisugi"
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="capsule-era">Origin Era</label>
              <select id="capsule-era" value={era} onChange={(e) => setEra(e.target.value)}>
                <option value="2026 Earth">2026 Earth</option>
                <option value="1970 Nerima">1970 Nerima</option>
                <option value="1989 Sunset Hill">1989 Sunset Hill</option>
                <option value="2112 Neo-Tokyo">2112 Neo-Tokyo</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="capsule-gadget">Carried Gadget</label>
              <select
                id="capsule-gadget"
                value={gadget}
                onChange={(e) => setGadget(e.target.value)}
              >
                <option value="Anywhere Door">Anywhere Door</option>
                <option value="Take-Copter">Take-Copter</option>
                <option value="Time Machine">Time Machine</option>
                <option value="Memory Bread">Memory Bread</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="capsule-msg">Postcard Note</label>
            <textarea
              id="capsule-msg"
              rows={3}
              maxLength={180}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Write something for future travelers..."
              required
            />
          </div>

          <div className="capsule-form-foot">
            <span className="studio-sub" role="status">
              {status}
            </span>
            <button type="submit" className="btn-accent">
              <Send size={14} />
              <span>Seal Postcard</span>
            </button>
          </div>
        </form>

        <div className="capsule-feed-wrap">
          <div className="capsule-filter-bar">
            {['all', '1970 Nerima', '1989 Sunset Hill', '2026 Earth', '2112 Neo-Tokyo'].map(
              (tag) => (
                <button
                  key={tag}
                  type="button"
                  className={`preset-pill ${filterEra === tag ? 'is-active' : ''}`}
                  onClick={() => setFilterEra(tag)}
                >
                  {tag === 'all' ? 'All Eras' : tag}
                </button>
              )
            )}
          </div>

          <div className="capsule-feed" aria-live="polite">
            {visibleNotes.map((note) => (
              <article key={note.id} className="postcard-item">
                <div className="postcard-meta">
                  <strong>
                    {note.author} · {note.era}
                  </strong>
                  <div className="postcard-right">
                    <span className="tag-pill">{note.gadget}</span>
                    <button
                      type="button"
                      className="pin-btn"
                      onClick={() => {
                        void downloadPostcardPng(note, theme);
                        onPngExported();
                        onToast(`Exported PNG postcard for ${note.author}!`);
                      }}
                      title="Save collectible PNG postcard"
                    >
                      <Download size={12} />
                      <span>PNG</span>
                    </button>
                    {note.isUser && (
                      <button
                        type="button"
                        className="icon-close-btn small"
                        onClick={() => onDeleteNote(note.id)}
                        aria-label={`Delete note by ${note.author}`}
                      >
                        <Trash2 size={13} />
                      </button>
                    )}
                  </div>
                </div>
                <p>{note.message}</p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
