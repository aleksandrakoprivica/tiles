'use client';
import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { fits, shrinkToFit, withAvailableTile } from './availability';
import { DEFAULT_CONFIG, KINDS, LIMITS, WOODS, decode, encode, normalise, type Kind, type TableConfig, type WoodTone } from './config';
import { TEXT, type Locale, type Text } from './i18n';
import RoomStage, { START, readPhoto, type RoomPhoto } from './RoomStage';
import StudioStage, { type Insets, type StageApi, type View, type ViewName } from './StudioStage';
import type { Capture } from './Table';
import { TileSwatch, WoodSwatch } from './TileSwatch';
import {
  defaultTileId,
  getTile,
  getTiles,
  setTileCatalog,
  tilesFromPonuda,
  type PonudaTileInput,
  type Tile,
} from './tiles';
import './styles.css';

// Kept for this visit only: every new visitor starts from the basic table.
const STORE = 'tiled-table-5';
const STEPS = ['kind', 'size', 'tile', 'extras', 'room', 'preview', 'send'] as const;
type Step = (typeof STEPS)[number];
const sizeText = (s: Pick<TableConfig, 'length' | 'width' | 'height'>) => `${s.length}\u00a0×\u00a0${s.width}\u00a0×\u00a0${s.height}`;
const FILTERS = {
  all: () => true, gloss: (t: Tile) => t.finish === 'sjaj',
} satisfies Record<string, (t: Tile) => boolean>;
type Filter = keyof typeof FILTERS;

function Slider({ id, label, exact, value, range: [min, max], onChange }: { id: string; label: string; exact: string; value: number; range: readonly [number, number]; onChange: (v: number) => void }) {
  const [text, setText] = useState<string | null>(null);
  const commit = () => { const v = parseFloat((text ?? '').replace(',', '.')); if (Number.isFinite(v)) onChange(Math.min(max, Math.max(min, v))); setText(null); };
  return (
    <div className="tb-slider">
      <label htmlFor={id}>{label}</label>
      <span><input aria-label={`${label}, ${exact}`} inputMode="decimal" value={text ?? value} onChange={(e) => setText(e.target.value)} onBlur={commit} onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()} /> cm</span>
      <input id={id} type="range" min={min} max={max} value={value} onChange={(e) => onChange(+e.target.value)} />
    </div>
  );
}

function Choice<T extends string>({ label, hideLabel, value, options, onChange, icon }: { label: string; hideLabel?: boolean; value: T; options: Record<T, string>; onChange: (v: T) => void; icon?: (v: T) => ReactNode }) {
  return (
    <fieldset className="tb-choice">
      <legend className={hideLabel ? 'tb-sr' : ''}>{label}</legend>
      {(Object.keys(options) as T[]).map((v) => <button type="button" key={v} aria-pressed={v === value} onClick={() => onChange(v)}>{icon?.(v)}{options[v]}</button>)}
    </fieldset>
  );
}

function Extra({ t, title, note, on, toggle, children }: { t: Text; title: string; note: string; on: boolean; toggle: (on: boolean) => void; children: ReactNode }) {
  return (
    <div className="tb-extra">
      <div><h3>{title}</h3><p className="tb-note">{note}</p></div>
      <button type="button" className="tb-ghost" aria-expanded={on} aria-label={`${on ? t.extras.remove : t.extras.add}: ${title}`} onClick={() => toggle(!on)}>{on ? t.extras.remove : t.extras.add}</button>
      {on && <div className="tb-extra-body">{children}</div>}
    </div>
  );
}

export type Inquiry = { name: string; contact: string; note: string; link: string; summary: string; config: TableConfig; email: string; phone: string };

export type TableLandingProps = {
  /** Comes from the site, together with the header and the language switch. */
  locale?: Locale;
  /** Live tiles from the same source as /ponuda. */
  tiles: PonudaTileInput[];
  /** Folder with the detail pictures. */
  assets?: string;
  /** Sends the inquiry, for example to your API. Resolve false when it failed. */
  onInquiry?: (inquiry: Inquiry) => Promise<boolean>;
  /** Used when there is no onInquiry: opens the visitor's mail app. With neither, the inquiry can be copied. */
  inquiryEmail?: string;
  /** Build the shareable address from a table code. Default: this page with ?table=code */
  shareUrl?: (code: string) => string;
  /** Replace the default file download. Resolve false when nothing was saved. */
  saveImage?: (blob: Blob, filename: string) => Promise<boolean>;
};

const defaultShare = (code: string) => `${location.origin}${location.pathname}?table=${code}`;
async function defaultSave(blob: Blob, filename: string) {
  const file = new File([blob], filename, { type: blob.type });
  // On phones the share sheet is the way to the photo gallery.
  if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file] }); return true; } catch (e) { if ((e as Error).name === 'AbortError') return true; }
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = filename; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10000);
  return true;
}

export default function TableLanding({ locale = 'sr', tiles, assets = '/table', onInquiry, inquiryEmail, shareUrl = defaultShare, saveImage = defaultSave }: TableLandingProps) {
  const catalog = useMemo(() => tilesFromPonuda(tiles), [tiles]);
  setTileCatalog(catalog);
  const t = TEXT[locale];
  // `wish` is what the customer chose; `c` is what can be made, so the tile may differ until the size allows it.
  const [wish, setWish] = useState<TableConfig>(() =>
    normalise({ ...DEFAULT_CONFIG, tileId: defaultTileId() })
  );
  const c = useMemo(() => withAvailableTile(wish), [wish, catalog]);
  const [step, setStep] = useState<Step>('kind');
  const [small, setSmall] = useState<Tile | null>(null);
  const [form, setForm] = useState({ name: '', email: '', phone: '', note: '' });
  const TILES = catalog;
  const SORTED = TILES;
  const [sending, setSending] = useState(false);
  const panel = useRef<HTMLDivElement>(null), heading = useRef<HTMLHeadingElement>(null);
  const [ready, setReady] = useState(false);
  const [past, setPast] = useState<TableConfig[]>([]);
  const lastPush = useRef(0);
  const [view, setView] = useState<View>({ name: '3d', key: 0 });
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState<Filter>('all');
  const [query, setQuery] = useState('');
  const [all, setAll] = useState(false);
  const [photo, setPhoto] = useState<RoomPhoto | null>(null);
  const [room, setRoom] = useState(false);
  /** The table in the customer's room, valid only for the design it was made with. */
  const [shot, setShot] = useState<{ url: string; code: string } | null>(null);
  const [place, setPlace] = useState(START);
  const [locked, setLocked] = useState(false);
  const [status, setStatus] = useState('');
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const capture = useRef<Capture | null>(null);
  const setCapture = useCallback((f: Capture | null) => { capture.current = f; }, []);
  const [insets, setInsets] = useState<Insets>({ top: 20, right: 20, bottom: 80, left: 20 });
  const [move, setMove] = useState(false);
  const [hint, setHint] = useState(true);
  const api = useRef<StageApi | null>(null);
  const setApi = useCallback((a: StageApi | null) => { api.current = a; }, []);
  const touched = useCallback(() => setHint(false), []);
  const title = useRef<HTMLDivElement>(null), bar = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLElement>(null), build = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const fromLink = () => decode(params.get('table')) ?? decode(location.hash);
    let start = fromLink();
    if (!start) try { const s = sessionStorage.getItem(STORE); if (s) start = normalise(JSON.parse(s)); } catch { /* storage is optional */ }
    const requestedTile = params.get('tile');
    if (requestedTile && getTiles().some((tile) => tile.id === requestedTile)) {
      start = normalise({ ...(start ?? DEFAULT_CONFIG), tileId: requestedTile });
    }
    // The link and the saved design exist only in the browser, so they are read once after mounting.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (start) setWish(start);
    else setWish(normalise({ ...DEFAULT_CONFIG, tileId: defaultTileId() }));
    setReady(true);
    const onHash = () => { const n = fromLink(); if (n) { setWish(n); setView((v) => ({ name: '3d', key: v.key + 1 })); } };
    addEventListener('hashchange', onHash);
    return () => removeEventListener('hashchange', onHash);
  }, []);
  useEffect(() => { if (ready) try { sessionStorage.setItem(STORE, JSON.stringify(wish)); } catch { /* storage is optional */ } }, [wish, ready]);

  // Measure what covers the 3D view, so the whole table always fits in the free part.
  useEffect(() => {
    const measure = () => {
      const s = stage.current!.getBoundingClientRect(), phone = matchMedia('(max-width: 900px)').matches;
      setInsets(phone
        ? { top: 16, right: 22, bottom: bar.current!.offsetHeight + 18, left: 22 }
        : { top: Math.min(title.current!.offsetHeight + 24, s.height * 0.36), right: 76, bottom: bar.current!.offsetHeight + 20, left: 76 });
    };
    const ro = new ResizeObserver(measure);
    [stage.current!, title.current!, bar.current!].forEach((el) => ro.observe(el));
    return () => ro.disconnect();
  }, []);
  // The wheel scrolls the page; zoom with a pinch, Ctrl and the wheel, or the buttons.
  useEffect(() => {
    const el = stage.current!, keep = (e: WheelEvent) => { if (!e.ctrlKey && !e.metaKey) e.stopPropagation(); };
    el.addEventListener('wheel', keep, { capture: true, passive: true });
    return () => el.removeEventListener('wheel', keep, { capture: true });
  }, []);

  const look = (name: ViewName) => setView((v) => ({ name, key: v.key + 1 }));
  const say = (m: string) => { setStatus(m); clearTimeout(timer.current); timer.current = setTimeout(() => setStatus(''), 5000); };
  const set = (patch: Partial<TableConfig>, then?: ViewName) => {
    const now = Date.now();
    if (now - lastPush.current > 600) setPast((p) => [...p.slice(-49), wish]); // one drag is one step
    lastPush.current = now;
    setWish(normalise({ ...wish, ...patch }));
    if (then) look(then);
  };
  const undo = () => { const p = past[past.length - 1]; if (p) { setWish(p); setPast(past.slice(0, -1)); lastPush.current = 0; look('3d'); } };
  const go = (to: Step) => {
    setStep(to); setHint(false); setSmall(null); setOpen(false); look('3d');
    panel.current?.scrollTo(0, 0);
    // On phones the 3D view is sticky, so bring the start of the step right under it.
    if (matchMedia('(max-width: 900px)').matches) build.current?.querySelector('.tb-options')?.scrollIntoView();
    requestAnimationFrame(() => heading.current?.focus({ preventScroll: true }));
  };

  const live = useDeferredValue(c);
  const tile = getTile(c.tileId);
  const url = ready ? shareUrl(encode(c)) : '';
  const copy = async () => { try { await navigator.clipboard.writeText(url); say(t.share.copied); } catch { say(t.share.manual); } };
  const save = async (make: () => HTMLCanvasElement) => {
    const cv = make();
    const blob = await new Promise<Blob | null>((ok) => cv.toBlob(ok, 'image/jpeg', 0.92));
    const done = blob && await saveImage(blob, `${locale === 'sr' ? 'moj-sto' : 'my-table'}.jpg`).catch(() => false);
    say(done ? t.share.saved : t.share.failed);
  };
  const studioPicture = () => {
    const shot = capture.current!(1800), cv = document.createElement('canvas');
    cv.width = shot.width; cv.height = shot.height;
    const x = cv.getContext('2d')!, g = x.createLinearGradient(0, 0, 0, cv.height);
    g.addColorStop(0, '#d8cdbf'); g.addColorStop(1, '#bfb09e');
    x.fillStyle = g; x.fillRect(0, 0, cv.width, cv.height); x.drawImage(shot, 0, 0);
    return cv;
  };
  const addPhoto = async (file?: File) => {
    if (!file) return;
    try {
      const p = await readPhoto(file);
      if (photo) URL.revokeObjectURL(photo.url);
      setPhoto(p); setShot(null); setPlace({ ...START, turn: c.mirror ? 25 : -25 }); setLocked(false); setRoom(true); setStatus('');
    } catch { say(t.photo.bad); }
  };
  const dropPhoto = () => { if (photo) URL.revokeObjectURL(photo.url); setPhoto(null); setShot(null); setLocked(false); };
  const closeRoom = (picture?: HTMLCanvasElement) => {
    setRoom(false);
    if (!picture) return;
    setShot({ url: picture.toDataURL('image/jpeg', 0.9), code: encode(c) });
    if (step === 'room') go('preview');
  };
  const roomShot = shot && photo && shot.code === encode(c) ? shot.url : null;
  const photoInput = (id: string, cls: string, label: string, camera = false) => (
    <label className={cls}>{label}<input id={id} type="file" accept="image/*" {...(camera && { capture: 'environment' as const })} onChange={(e) => { addPhoto(e.target.files?.[0]); e.target.value = ''; }} /></label>
  );

  const q = query.trim().toLowerCase();
  const available = SORTED.filter((x) => fits(x, c)), tooSmall = SORTED.filter((x) => !fits(x, c));
  const found = available.filter((x) => FILTERS[filter](x) && x.name.toLowerCase().includes(q));
  const shown = all || q ? found : found.slice(0, 9);
  if (!all && !q && !shown.includes(tile) && FILTERS[filter](tile)) shown[shown.length - 1] = tile;
  const exact = t.size.exact, at = STEPS.indexOf(step);
  const extrasText = [
    c.drawer !== 'none' && `${t.drawer.title} ${t.drawer.options[c.drawer].toLowerCase()}`,
    c.wood !== 'none' && `${t.wood.title} ${t.wood.options[c.wood].toLowerCase()}, ${t.wood.tones[c.woodTone].toLowerCase()}`,
    c.base === 'plinth' ? `${t.base.cokla}, ${(c.plinthFinish === 'wood' ? t.wood.tones[c.woodTone] : t.base.tile).toLowerCase()}` : t.base.options[c.base],
  ].filter(Boolean).join('; ');
  const ask = async (e: React.FormEvent) => {
    e.preventDefault();
    const name = form.name.trim(), email = form.email.trim(), phone = form.phone.trim(), note = form.note.trim();
    if (!name || !email) { say(t.share.missing); document.getElementById(name ? 'ask-email' : 'ask-name')?.focus(); return; }
    const contact = phone ? `${email} · ${phone}` : email;
    const summary = `${t.kind.options[c.kind][0]}, ${sizeText(c)} cm, ${tile.name} ${tile.size.join(' × ')}. ${extrasText}.`;
    const body = [summary, url, '', `${t.share.name}: ${name}`, `${t.share.email}: ${email}`, ...(phone ? [`${t.share.phone}: ${phone}`] : []), ...(note ? [note] : [])].join('\n');
    if (onInquiry) {
      setSending(true);
      const ok = await onInquiry({ name, contact, note, link: url, summary, config: c, email, phone }).catch(() => false);
      setSending(false); say(ok ? t.share.sent : t.share.notSent);
    } else if (inquiryEmail) location.assign(`mailto:${inquiryEmail}?subject=${encodeURIComponent(t.share.mail)}&body=${encodeURIComponent(body)}`);
    else try { await navigator.clipboard.writeText(body); say(t.share.askCopied); } catch { say(t.share.notSent); }
  };
  const tones = <Choice<WoodTone> label={t.wood.tone} value={c.woodTone} options={t.wood.tones} onChange={(woodTone) => set({ woodTone })} icon={(w) => <WoodSwatch tone={w} key={WOODS[w].base} />} />;

  return (
    <div className="tb">
      <div className="tb-build" ref={build} data-step={step}>
        <div className="tb-title" ref={title} data-close={view.name === 'edge' || view.name === 'base' || undefined}><h1>{t.title}</h1><p>{t.lead}</p><p className="tb-touch">{t.tools.touch}</p></div>
        <section className="tb-stage" ref={stage} aria-label={t.preview}>
          <div className={move ? 'tb-canvas is-move' : 'tb-canvas'}>{ready && <StudioStage c={live} frame={c} view={view} open={open && c.drawer !== 'none'} insets={insets} move={move} onCapture={setCapture} onApi={setApi} onTouch={touched} />}</div>
          <div className="tb-tools" role="group" aria-label={t.viewLabel}>
            <button type="button" aria-label={t.tools.in} title={t.tools.in} onClick={() => api.current?.zoom(0.8)}><Icon d="M12 5v14M5 12h14" /></button>
            <button type="button" aria-label={t.tools.out} title={t.tools.out} onClick={() => api.current?.zoom(1.25)}><Icon d="M5 12h14" /></button>
            <button type="button" aria-label={t.tools.move} title={t.tools.move} aria-pressed={move} onClick={() => setMove(!move)}><Icon d="M12 3v18M3 12h18M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3" /></button>
            <button type="button" className="tb-fit" aria-label={t.tools.fit} title={t.tools.fit} onClick={() => { setMove(false); look(view.name === 'edge' || view.name === 'base' ? '3d' : view.name); }}><Icon d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" /></button>
          </div>
          {hint && ready && <p className="tb-hint">{t.tools.mouse}</p>}
          <div className="tb-bar" ref={bar}>
            <div className="tb-views" role="group" aria-label={t.viewLabel}>
              {(Object.keys(t.views) as (keyof typeof t.views)[]).map((v) => <button type="button" key={v} aria-pressed={v === view.name} onClick={() => look(v)}>{t.views[v]}</button>)}
            </div>
            {c.drawer !== 'none' && <button type="button" className="tb-ghost" onClick={() => { if (!open) look('drawer'); setOpen(!open); }}>{open ? t.drawer.close : t.drawer.open}</button>}
          </div>
        </section>

        <section className="tb-options" aria-label={t.stepsLabel}>
          <ol className="tb-steps">
            {STEPS.map((x, i) => <li key={x}><button type="button" aria-current={x === step ? 'step' : undefined} data-done={i < at || undefined} onClick={() => go(x)}><i>{i + 1}</i><span>{t.steps[x]}</span></button></li>)}
          </ol>
          <div className="tb-panel" ref={panel}>
            {step === 'kind' && <>
              <h2 ref={heading} tabIndex={-1}>{t.kind.title}<span>{t.kind.lead}</span></h2>
              <div className="tb-kinds">
                {(Object.keys(KINDS) as Kind[]).map((k) => (
                  <button type="button" key={k} aria-pressed={k === c.kind} onClick={() => { if (k !== c.kind) set({ kind: k, ...KINDS[k], platformHeight: Math.round(KINDS[k].height * 0.52) }, '3d'); }}>
                    <KindArt kind={k} /><span><b>{t.kind.options[k][0]}</b>{t.kind.options[k][1]}</span>
                  </button>
                ))}
              </div>
            </>}

            {step === 'size' && <>
              <h2 ref={heading} tabIndex={-1}>{t.size.title}<span>{t.kind.options[c.kind][0]}. {t.size.from}</span></h2>
              <Slider id="length" label={t.size.length} exact={exact} value={c.length} range={LIMITS.length} onChange={(length) => set({ length })} />
              <Slider id="width" label={t.size.width} exact={exact} value={c.width} range={LIMITS.width} onChange={(width) => set({ width })} />
              <Slider id="height" label={t.size.height} exact={exact} value={c.height} range={LIMITS.height} onChange={(height) => set({ height })} />
              <div className="tb-count" role="status">
                <b>{t.size.count(available.length, TILES.length)}</b>
                <div aria-hidden><span style={{ width: `${(available.length / TILES.length) * 100}%` }} /></div>
                {c.tileId !== wish.tileId ? <p>{t.size.swapped(getTile(wish.tileId).name, tile.name)}</p> : <p>{t.size.one}</p>}
              </div>
            </>}

            {step === 'tile' && <>
              <h2 ref={heading} tabIndex={-1}>{t.tile.title}<span>{t.tile.ok(available.length, sizeText(c))}</span></h2>
              <Choice label={t.tile.title} hideLabel value={filter} onChange={(f) => { setFilter(f); setAll(false); }} options={{ all: t.tile.all, gloss: t.tile.gloss }} />
              {(all || q) && <input id="tile-search" type="search" className="tb-search" placeholder={t.tile.search} aria-label={t.tile.search} value={query} onChange={(e) => setQuery(e.target.value)} />}
              <div className="tb-tiles">
                {shown.map((x) => <button type="button" key={x.id} aria-pressed={x.id === c.tileId} onClick={() => { set({ tileId: x.id }); setSmall(null); }}><TileSwatch tile={x} /><b>{x.name}</b><small>{x.size.join(' × ')}, {t.tile[x.finish]}</small></button>)}
              </div>
              {!shown.length && <p>{t.tile.none}</p>}
              {(found.length > 9 || all) && !q && <button type="button" className="tb-ghost" onClick={() => setAll(!all)}>{all ? t.tile.less : t.tile.more(found.length)}</button>}
              {!tile.image && t.tile.placeholder ? <p className="tb-note">{t.tile.placeholder}</p> : null}
              {tooSmall.length > 0 && (
                <details className="tb-off">
                  <summary>{t.tile.off(tooSmall.length)}</summary>
                  <p className="tb-note">{t.tile.offLead}</p>
                  {small && !fits(small, c) && (
                    <div className="tb-adapt" role="status"><p>{t.tile.upTo(`${small.name} ${small.size.join(' × ')}`, `${Math.max(...small.size)} × ${Math.min(...small.size)} × ${Math.min(...small.size)}`)}</p>
                      <button type="button" className="tb-primary" onClick={() => { set({ ...shrinkToFit(small, c), tileId: small.id }, '3d'); setSmall(null); }}>{t.tile.adapt(sizeText(shrinkToFit(small, c)))}</button></div>
                  )}
                  <div className="tb-tiles">{tooSmall.map((x) => <button type="button" key={x.id} aria-pressed={small?.id === x.id} onClick={() => setSmall(x)}><TileSwatch tile={x} /><b>{x.name}</b><small>{x.size.join(' × ')}</small></button>)}</div>
                </details>
              )}
              <div className="tb-wish">
                <h3>{t.tile.wish.title}</h3>
                <p>{t.tile.wish.body}</p>
                <div className="tb-actions">
                  <button type="button" className="tb-primary" onClick={() => { if (!form.note.trim()) setForm({ ...form, note: t.tile.wish.note }); go('send'); }}>{t.tile.wish.send}</button>
                  <a className="tb-ghost" href="https://ig.me/m/madeoftiles" target="_blank" rel="noopener noreferrer">{t.tile.wish.photo}</a>
                </div>
              </div>
            </>}

            {step === 'extras' && <>
              <h2 ref={heading} tabIndex={-1}>{t.extras.title}<span>{t.extras.lead}</span></h2>
            <Extra t={t} title={t.drawer.title} note={t.drawer.lead} on={c.drawer !== 'none'}
              toggle={(on) => { set({ drawer: on ? 'long' : 'none' }, on ? 'drawer' : '3d'); setOpen(on); }}>
              {c.drawer !== 'none' && <>
                <Choice label={t.drawer.title} hideLabel value={c.drawer} options={t.drawer.options} onChange={(drawer) => { set({ drawer }, 'drawer'); setOpen(true); }} />
                <p className="tb-note">{t.drawer.note[c.drawer]}</p>
              </>}
            </Extra>

            <Extra t={t} title={t.wood.title} note={t.wood.note} on={c.wood !== 'none'}
              toggle={(on) => set(on ? { wood: 'corner', base: c.base === 'plinth' ? 'legs' : c.base } : { wood: 'none' }, '3d')}>
              {c.wood !== 'none' && <>
                <Choice label={t.wood.title} hideLabel value={c.wood} options={t.wood.options} onChange={(wood) => set({ wood }, '3d')} />
                {c.wood !== 'front' && <Choice label={t.wood.place} value={c.mirror ? 'left' : 'right'} options={{ right: t.wood.right, left: t.wood.left }} onChange={(v) => set({ mirror: v === 'left' }, '3d')} />}
                {tones}
                <Slider id="platform-height" label={t.wood.height} exact={exact} value={c.platformHeight} range={[LIMITS.platformHeight[0], Math.min(60, c.height - 5)]} onChange={(platformHeight) => set({ platformHeight })} />
                <Slider id="platform-depth" label={t.wood.depth} exact={exact} value={c.platformDepth} range={LIMITS.platformDepth} onChange={(platformDepth) => set({ platformDepth })} />
              </>}
            </Extra>

            <Extra t={t} title={t.base.cokla} note={t.base.note} on={c.base === 'plinth'}
              toggle={(on) => set(on ? { base: 'plinth', wood: 'none' } : { base: 'legs' }, 'low')}>
              <Choice label={t.base.plinth} value={c.plinthFinish} options={{ tile: t.base.tile, wood: t.base.wood }} onChange={(plinthFinish) => set({ plinthFinish }, 'low')} />
              {c.plinthFinish === 'wood' && tones}
            </Extra>
            <p className="tb-note">{t.extras.clash}</p>
          {c.base !== 'plinth' && (
            <div className="tb-sub">
              <h3>{t.base.title}</h3>
              <Choice label={t.base.title} hideLabel value={c.base} options={t.base.options} onChange={(base) => set({ base }, 'low')} />
              <p className="tb-note">{t.base.hidden[c.base]}</p>
            </div>
          )}

            </>}

            {step === 'room' && <>
              <h2 ref={heading} tabIndex={-1}>{t.shoot.title}<span>{t.shoot.lead}</span></h2>
              {photo ? (
                <div className="tb-myroom">
                  <img src={roomShot ?? photo.url} alt={t.shoot.done} />
                  <div className="tb-actions">
                    <button type="button" className="tb-primary" onClick={() => setRoom(true)}>{t.shoot.adjust}</button>
                    {photoInput('photo-other', 'tb-ghost', t.room.change)}
                    <button type="button" className="tb-link" onClick={dropPhoto}>{t.shoot.remove}</button>
                  </div>
                </div>
              ) : (
                <div className="tb-shoot">
                  {photoInput('photo-camera', 'tb-primary tb-camera', t.shoot.camera, true)}
                  {photoInput('photo-step', 'tb-primary tb-gallery', t.shoot.gallery)}
                  <p className="tb-note">{t.shoot.privacy}</p>
                </div>
              )}
              <div className="tb-tips">
                <h3>{t.shoot.how}</h3>
                <HowToShoot label={t.shoot.drawing} distance={t.shoot.distance} />
                <ol>{t.shoot.tips.map(([head, body]) => <li key={head}><b>{head}</b>{body}</li>)}</ol>
              </div>
            </>}

            {step === 'preview' && <>
              <h2 ref={heading} tabIndex={-1}>{t.review.title}<span>{t.review.lead}</span></h2>
              <dl className="tb-review">
                <div><dt>{t.steps.kind}</dt><dd>{t.kind.options[c.kind][0]}</dd><button type="button" aria-label={`${t.edit}: ${t.steps.kind}`} onClick={() => go('kind')}>{t.edit}</button></div>
                <div><dt>{t.steps.size}</dt><dd>{sizeText(c)} cm</dd><button type="button" aria-label={`${t.edit}: ${t.steps.size}`} onClick={() => go('size')}>{t.edit}</button></div>
                <div><dt>{t.steps.tile}</dt><dd>{tile.name}, {t.tile[tile.finish]}</dd><button type="button" aria-label={`${t.edit}: ${t.steps.tile}`} onClick={() => go('tile')}>{t.edit}</button></div>
                <div><dt>{t.steps.extras}</dt><dd>{extrasText}</dd><button type="button" aria-label={`${t.edit}: ${t.steps.extras}`} onClick={() => go('extras')}>{t.edit}</button></div>
              </dl>
              {photo ? (
                <div className="tb-myroom">
                  <img src={roomShot ?? photo.url} alt={t.shoot.done} />
                  <div className="tb-actions"><button type="button" className="tb-primary" onClick={() => setRoom(true)}>{t.shoot.adjust}</button></div>
                </div>
              ) : (
                <div className="tb-callout"><figure role="img" aria-label={t.photo.art}><LivingRoom /><img src={`${assets}/table.webp`} alt="" /></figure><h3>{t.photo.title}</h3>
                  <button type="button" className="tb-primary" onClick={() => go('room')}>{t.photo.add}</button></div>
              )}
              <div className="tb-close"><h3>{t.review.closer}</h3>
                {/* Only what this table really has. */}
                {t.details.items.filter((d) => d.view === 'edge' || (d.view === 'drawer' ? c.drawer !== 'none' : c.base !== 'plinth')).map((d) => (
                  <article key={d.img}><img src={`${assets}/${d.img}.webp`} alt="" loading="lazy" /><div><h4>{d.title}</h4><p>{d.body}</p>
                    <button type="button" className="tb-link" onClick={() => { setOpen(d.view === 'drawer'); look(d.view as ViewName); }}>{d.cta}</button></div></article>
                ))}
              </div>
              <button type="button" className="tb-ghost" onClick={() => save(studioPicture)}>{t.share.save}</button>
            </>}

            {step === 'send' && <>
              <h2 ref={heading} tabIndex={-1}>{t.share.title}<span>{t.share.lead}</span></h2>
              <p className="tb-sum"><b>{t.kind.options[c.kind][0]}</b>{sizeText(c)} cm, {tile.name}. {extrasText}.</p>
              <form className="tb-form" onSubmit={ask} noValidate>
                <label htmlFor="ask-name">{t.share.name}</label><input id="ask-name" autoComplete="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                <label htmlFor="ask-email">{t.share.email}</label><input id="ask-email" type="email" autoComplete="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                <label htmlFor="ask-phone">{t.share.phone}</label><input id="ask-phone" type="tel" autoComplete="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                <label htmlFor="ask-note">{t.share.note}</label><textarea id="ask-note" rows={3} value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} />
                <button type="submit" className="tb-primary" disabled={sending}>{onInquiry || inquiryEmail ? t.share.send : t.share.copyAsk}</button>
              </form>
              <div className="tb-form"><h3>{t.share.family}</h3>
                <label htmlFor="share-link">{t.share.link}</label><input id="share-link" readOnly value={url} onFocus={(e) => e.target.select()} />
                <div className="tb-actions"><button type="button" className="tb-ghost" onClick={copy}>{t.share.copy}</button><button type="button" className="tb-ghost" onClick={() => save(studioPicture)}>{t.share.save}</button></div>
              </div>
            </>}
          </div>
          <div className="tb-nav">
            {at > 0 ? <button type="button" className="tb-ghost" onClick={() => go(STEPS[at - 1])}>{t.back}</button> : <button type="button" className="tb-ghost" onClick={() => { setOpen(false); set(DEFAULT_CONFIG, '3d'); }}>{t.reset}</button>}
            {past.length > 0 && step !== 'send' && <button type="button" className="tb-undo" aria-label={t.undo} title={t.undo} onClick={undo}><Icon d="M9 14L4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3" /></button>}
            {at < STEPS.length - 1 && <button type="button" className="tb-primary" onClick={() => go(STEPS[at + 1])}>{t.next}: {t.steps[STEPS[at + 1]]}</button>}
          </div>
        </section>
      </div>

      {!room && <div className="tb-toast" role="status">{status}</div>}
      {room && photo && <RoomStage c={live} photo={photo} place={place} locked={locked} text={t} status={status} onPlace={setPlace} onLock={setLocked} onTile={(tileId) => set({ tileId })}
        onSave={save} onShare={copy} onPhoto={addPhoto} onClose={closeRoom} />}
    </div>
  );
}

const Icon = ({ d }: { d: string }) => <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={d} /></svg>;

/** Side view: how to stand and where to point the phone. */
function HowToShoot({ label, distance }: { label: string; distance: string }) {
  return (
    <svg viewBox="0 0 360 190" role="img" aria-label={label}>
      <rect width="360" height="190" rx="12" fill="#e6d9c8" /><path d="M0 158h360v20a12 12 0 0 1-12 12H12a12 12 0 0 1-12-12z" fill="#b39573" />
      <path d="M88 46L330 82V158H176z" fill="#fff" opacity=".5" />
      <path d="M270 158v-46q0-12 12-12h50q12 0 12 12v46z" fill="#8c7a6b" /><path d="M262 126h22v32h-22z" fill="#a89584" />
      <path d="M190 134h56v24h-56z" fill="none" stroke="#a8492a" strokeWidth="2.5" strokeDasharray="6 5" />
      <circle cx="50" cy="42" r="13" fill="#4a3224" /><path d="M38 60h22q7 0 7 8v40h-7v50H52v-42h-4v42H38v-50h-5V67q0-7 5-7z" fill="#4a3224" />
      <path d="M58 72L82 54" stroke="#4a3224" strokeWidth="8" strokeLinecap="round" /><rect x="81" y="36" width="6" height="22" rx="2" fill="#a8492a" transform="rotate(12 84 47)" />
      <path d="M52 176H216M58 171l-6 5 6 5M210 171l6 5-6 5" fill="none" stroke="#271c15" strokeWidth="1.6" /><rect x="104" y="167" width="60" height="18" rx="9" fill="#fff" /><text x="134" y="180.5" textAnchor="middle" fontSize="12.5" fontWeight="600" fill="#271c15">{distance}</text>
    </svg>
  );
}

/** A small drawing of the table's real proportions. */
function KindArt({ kind }: { kind: Kind }) {
  const { length: l, width: w, height: h } = KINDS[kind], u = 0.5;
  const at = (x: number, y: number, z: number) => `${(x - z * 0.62) * u},${(x * 0.26 + z * 0.4 - y) * u}`;
  const face = (...p: [number, number, number][]) => p.map((q) => at(...q)).join(' ');
  const x0 = -w * 0.62 * u, x1 = l * u, y0 = -h * u, y1 = (l * 0.26 + w * 0.4) * u;
  return (
    <svg viewBox={`${(x0 + x1) / 2 - 46} ${(y0 + y1) / 2 - 34} 92 68`} aria-hidden>
      <polygon points={face([0, h, 0], [l, h, 0], [l, h, w], [0, h, w])} fill="#e9d9c1" />
      <polygon points={face([0, h, w], [l, h, w], [l, 0, w], [0, 0, w])} fill="#c8ad8b" />
      <polygon points={face([l, h, w], [l, h, 0], [l, 0, 0], [l, 0, w])} fill="#8f7356" />
    </svg>
  );
}

function LivingRoom() {
  return (
    <svg viewBox="0 0 800 600" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <rect width="800" height="600" fill="#d9c9b4" /><path d="M0 395h800v205H0z" fill="#a98a69" /><path d="M0 395h800v9H0z" fill="#f1e7d9" />
      <path d="M60 40h210v250H60z" fill="#f6efe4" /><path d="M72 52h88v226H72zM170 52h88v226h-88z" fill="#b9cfd2" /><path d="M72 190q40-34 88-12v100H72zM170 196q44-30 88 6v76h-88z" fill="#8fa88f" />
      <path d="M22 26h46q-10 190 4 372H18zM262 26h46l4 372h-54q14-190 4-372z" fill="#efe3d1" /><path d="M10 20h312v8H10z" fill="#5b4333" />
      <path d="M352 96h150v112H352z" fill="#5b4333" /><path d="M362 106h130v92H362z" fill="#f1e7d9" /><circle cx="412" cy="152" r="26" fill="#b8694a" /><path d="M362 198q60-52 130-14v14z" fill="#6f7d63" />
      <path d="M706 168l58 0 18 74h-94z" fill="#f4dfb4" /><path d="M732 242h6v176h-6z" fill="#3a2b22" /><ellipse cx="735" cy="420" rx="36" ry="7" fill="#3a2b22" />
      <ellipse cx="420" cy="520" rx="370" ry="70" fill="#d6c6b0" />
      <path d="M330 262q0-26 26-26h300q26 0 26 26v110H330z" fill="#8c7a6b" /><path d="M506 240h3v120h-3z" fill="#77675a" />
      <path d="M322 352h368v66q0 8-8 8H330q-8 0-8-8z" fill="#9c8979" /><path d="M296 312q0-20 21-20t21 20v114h-34q-8 0-8-8zM674 312q0-20 21-20t21 20v106q0 8-8 8h-34z" fill="#a89584" />
      <path d="M352 268l66-8 8 66-66 8z" fill="#b8694a" /><path d="M590 262l66 6-6 66-66-6z" fill="#e9dcc8" />
    </svg>
  );
}
