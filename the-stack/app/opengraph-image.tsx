import { ImageResponse } from 'next/og';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

// Link preview (og:image / twitter:image), drawn at build time in the Pixel Quest "Ink" style.
// The pixel fonts live in app/og-fonts (SIL Open Font License, see the OFL-*.txt files there).

// Required for `output: "export"` — tells Next to materialize the PNG at build time
// rather than treating this as a runtime-dynamic route.
export const dynamic = 'force-static';
export const alt = 'Eric Chen — From 45nm CMOS cells to production APIs';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

const INK = '#111111';
const RED = '#d62718';
const PAPER = '#ffffff';
const GRID = '#e9e9e5';
const MID = '#6f6f6f';

const LAYERS = [
  ['L7', 'APP'],
  ['L6', 'NET'],
  ['L5', 'COMPILER'],
  ['L4', 'ARCH'],
  ['L3', 'RTL'],
  ['L2', 'CIRCUIT'],
  ['L1', 'PHYSICS'],
];

export default async function OG() {
  const dir = join(process.cwd(), 'app', 'og-fonts');
  const [pixel, dot] = await Promise.all([
    readFile(join(dir, 'PressStart2P.woff')),
    readFile(join(dir, 'DotGothic16.woff')),
  ]);

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          background: PAPER,
          backgroundImage: `linear-gradient(${GRID} 2px, transparent 2px), linear-gradient(90deg, ${GRID} 2px, transparent 2px)`,
          backgroundSize: '32px 32px',
          padding: '48px 56px',
          gap: 32,
          fontFamily: 'DotGothic16',
          color: INK,
        }}
      >
        {/* title screen card */}
        <div
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            background: PAPER,
            border: `6px solid ${INK}`,
            boxShadow: `12px 12px 0 ${INK}`,
            padding: '40px 44px 36px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, fontFamily: 'PressStart2P', fontSize: 20, color: RED }}>
            <div style={{ width: 14, height: 14, background: RED }} />
            NEW GAME - 2027 SEASON
          </div>
          <div style={{ display: 'flex', fontFamily: 'PressStart2P', fontSize: 72, marginTop: 34 }}>ERIC CHEN</div>
          <div style={{ display: 'flex', fontSize: 31, marginTop: 30 }}>From 45nm CMOS cells to production APIs.</div>
          <div style={{ display: 'flex', fontSize: 24, marginTop: 14, color: MID }}>USC Viterbi · B.S. CECS · M.S. ECE · Los Angeles</div>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 14,
              marginTop: 'auto',
              border: `3px dashed ${INK}`,
              padding: '14px 18px',
              fontSize: 25,
            }}
          >
            <div style={{ width: 14, height: 14, background: RED }} />
            Incoming CPU Physical Design intern · joining Intel full-time in 2027
          </div>
        </div>

        {/* stack menu */}
        <div style={{ width: 290, display: 'flex', flexDirection: 'column' }}>
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              background: PAPER,
              border: `6px solid ${INK}`,
              boxShadow: `12px 12px 0 ${INK}`,
              padding: '24px 26px',
              gap: 17,
              fontFamily: 'PressStart2P',
              fontSize: 18,
            }}
          >
            <div style={{ display: 'flex', fontSize: 14, color: MID }}>THE STACK</div>
            {LAYERS.map(([id, name], i) => (
              <div key={id} style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <div style={{ width: 12, height: 12, background: i === 0 ? RED : 'transparent' }} />
                <div style={{ display: 'flex', color: i === 0 ? RED : INK }}>{id}</div>
                <div style={{ display: 'flex', fontSize: 14, color: i === 0 ? RED : MID }}>{name}</div>
              </div>
            ))}
          </div>
          <div
            style={{
              display: 'flex',
              marginTop: 'auto',
              background: INK,
              color: PAPER,
              padding: '14px 18px',
              fontSize: 22,
            }}
          >
            ericchen8231.github.io
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: 'PressStart2P', data: pixel, style: 'normal', weight: 400 },
        { name: 'DotGothic16', data: dot, style: 'normal', weight: 400 },
      ],
    }
  );
}
