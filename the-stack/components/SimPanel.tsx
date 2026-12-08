'use client';

import { useEffect, useReducer, useRef, useState } from 'react';
// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-ignore — plain-JS module shared with the design prototypes
import { SIMS, setPalette } from '@/lib/sims';

type Ctrl =
  | { k: 'label'; t: string }
  | { k: 'btn'; t: string; on: () => void; act?: boolean; danger?: boolean }
  | { k: 'range'; t: string; min: number; max: number; step: number; v: number; on: (e: { target: { value: string } }) => void; out: string }
  | { k: 'text'; t: string; v: string; on: (e: { target: { value: string } }) => void }
  | { k: 'select'; t: string; v: number; opts: { v: number; t: string }[]; on: (e: { target: { value: string } }) => void };

type Sim = {
  initSim: () => Record<string, unknown>;
  step: (S: Record<string, unknown>, t: number) => void;
  draw: (c: CanvasRenderingContext2D, t: number, S: Record<string, unknown>) => void;
  onCanvas: (S: Record<string, unknown>, x: number, y: number) => boolean;
  onHover: ((S: Record<string, unknown>, x: number | null, y: number | null) => boolean) | null;
  onDrag: ((S: Record<string, unknown>, x: number, y: number, first: boolean) => boolean) | null;
  controls: (S: Record<string, unknown>, self: { bump: () => void }) => Ctrl[][];
  hint: string;
  H: (S: Record<string, unknown>) => number;
};

const TITLES: Record<number, string> = {
  0: 'Walk the quest map',
  7: 'Training a tiny net',
  6: 'Routing around failures',
  5: 'Type an expression',
  4: 'Pipeline under pressure',
  3: 'Drive the FSM',
  2: 'Ripple vs lookahead',
  1: 'Bias the MOSFET',
};

/** Interactive pixel simulation shown beside each layer card. */
export default function SimPanel({ layer }: { layer: number }) {
  const sim = (SIMS as Record<number, Sim>)[layer];
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const stateRef = useRef<Record<string, unknown> | null>(null);
  if (!stateRef.current) stateRef.current = sim.initSim();
  const [, bump] = useReducer((n: number) => n + 1, 0);
  const [playing, setPlaying] = useState(true);
  const playingRef = useRef(true);
  const drag = useRef({ down: false, first: true, painted: 0 });
  playingRef.current = playing;

  useEffect(() => {
    const canvas = canvasRef.current, wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    const ctx = canvas.getContext('2d')!;
    ctx.imageSmoothingEnabled = false;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) setPlaying(false);
    let visible = false, raf = 0, last = 0, t = 0, needsDraw = true;
    const S = stateRef.current!;

    const paint = () => {
      const root = document.documentElement;
      const font = getComputedStyle(root).getPropertyValue('--font-pixel').trim();
      setPalette(root.classList.contains('dark'), font ? font : undefined);
      sim.draw(ctx, t, S);
    };
    const loop = (ts: number) => {
      raf = requestAnimationFrame(loop);
      if (!visible || document.hidden) return;
      if (playingRef.current && ts - last > 100) { last = ts; t++; sim.step(S, t); needsDraw = true; }
      if (needsDraw || playingRef.current) { paint(); needsDraw = false; }
    };
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; needsDraw = true; }, { rootMargin: '120px' });
    io.observe(wrap);
    // Redraw when the theme toggles, even while paused.
    const mo = new MutationObserver(() => { needsDraw = true; });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    // Paused sims still repaint after any control change.
    (wrap as HTMLDivElement & { __redraw?: () => void }).__redraw = () => { needsDraw = true; };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); io.disconnect(); mo.disconnect(); };
  }, [sim]);

  const S = stateRef.current!;
  const self = {
    bump: () => {
      (wrapRef.current as (HTMLDivElement & { __redraw?: () => void }) | null)?.__redraw?.();
      bump();
    },
  };
  const rows = sim.controls(S, self);
  const H = sim.H(S);

  const onCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    // A drag that already painted should not also toggle the pixel under the cursor.
    if (drag.current.painted > 0) { drag.current.painted = 0; return; }
    const r = e.currentTarget.getBoundingClientRect();
    if (sim.onCanvas(S, (e.clientX - r.left) * 320 / r.width, (e.clientY - r.top) * sim.H(S) / r.height)) self.bump();
  };

  const onCanvasDown = () => { drag.current = { down: true, first: true, painted: 0 }; };
  const onCanvasUp = () => { drag.current.down = false; };
  const onCanvasMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    if (sim.onDrag && drag.current.down && (e.buttons & 1)) {
      const first = drag.current.first; drag.current.first = false;
      if (sim.onDrag(S, (e.clientX - r.left) * 320 / r.width, (e.clientY - r.top) * sim.H(S) / r.height, first)) {
        drag.current.painted++; self.bump();
      }
      return;
    }
    if (!sim.onHover) return;
    if (sim.onHover(S, (e.clientX - r.left) * 320 / r.width, (e.clientY - r.top) * sim.H(S) / r.height))
      (wrapRef.current as (HTMLDivElement & { __redraw?: () => void }) | null)?.__redraw?.();
  };
  const onCanvasLeave = () => {
    drag.current.down = false;
    if (sim.onHover && sim.onHover(S, null, null))
      (wrapRef.current as (HTMLDivElement & { __redraw?: () => void }) | null)?.__redraw?.();
  };

  return (
    <div className="sim" ref={wrapRef} data-sim={layer}>
      <div className="sim-head">
        <span className="sim-title">Play: {TITLES[layer]}</span>
        <button type="button" className="sim-btn sim-pause" onClick={() => { setPlaying(p => !p); self.bump(); }}
          aria-pressed={!playing}>
          {playing ? '❚❚ PAUSE' : '▶ PLAY'}
        </button>
      </div>
      <div className="sim-screen">
        <canvas ref={canvasRef} width={320} height={H} onClick={onCanvasClick}
          style={{ aspectRatio: `320 / ${H}` }}
          onMouseMove={onCanvasMove} onMouseLeave={onCanvasLeave}
          onMouseDown={onCanvasDown} onMouseUp={onCanvasUp}
          role="img" aria-label={`${TITLES[layer]} simulation`} />
      </div>
      <div className="sim-controls">
        {rows.map((row, ri) => (
          <div className="sim-row" key={ri}>
            {row.map((c, ci) => {
              if (c.k === 'label') return <span className="sim-label" key={ci}>{c.t}</span>;
              if (c.k === 'btn') return (
                <button type="button" key={ci} onClick={c.on} aria-pressed={c.act ? true : undefined}
                  className={`sim-btn${c.act ? (c.danger ? ' danger' : ' on') : ''}`}>{c.t}</button>
              );
              if (c.k === 'range') return (
                <label className="sim-range" key={ci}>
                  <span className="sim-label">{c.t}</span>
                  <input type="range" min={c.min} max={c.max} step={c.step} value={c.v}
                    onChange={e => c.on({ target: { value: e.target.value } })} />
                  <span className="sim-out">{c.out}</span>
                </label>
              );
              if (c.k === 'select') return (
                <label className="sim-select" key={ci}>
                  <span className="sim-label">{c.t}</span>
                  <select value={c.v} onChange={e => c.on({ target: { value: e.target.value } })}>
                    {c.opts.map(o => <option key={o.v} value={o.v}>{o.t}</option>)}
                  </select>
                </label>
              );
              return (
                <label className="sim-text" key={ci}>
                  <span className="sim-label">{c.t}</span>
                  <input type="text" value={c.v} spellCheck={false}
                    onChange={e => c.on({ target: { value: e.target.value } })} />
                </label>
              );
            })}
          </div>
        ))}
      </div>
      <p className="sim-hint">{sim.hint}</p>
    </div>
  );
}
