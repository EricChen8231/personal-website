# Eric Chen — Personal Portfolio

**Live:** [ericchen8231.github.io/personal-website](https://ericchen8231.github.io/personal-website/)

A portfolio that walks down the computing stack, from **L7** (applications) to **L1** (transistor physics). Each layer has a section card with my work at that level, plus a small pixel-art simulation you can play with. It's built with Next.js as a static export and deployed to GitHub Pages.

![Hero: title screen and menu](docs/hero.png)

## Design: Pixel Quest (Ink)

A retro RPG look in black, white and one signal red, with light and dark themes.

- **Type:** Press Start 2P for headings and labels, DotGothic16 for body text, JetBrains Mono for code and tech stacks.
- **Shapes:** 4px borders, solid offset block shadows, dashed dividers, and a 16px pixel grid behind everything.
- **Hero:** a title screen with a game menu (Resume / Email / LinkedIn / GitHub). The footer is a "save file" of all seven layers.
- **Terminal panel:** on the right, it logs each layer as you scroll. Type `help` for commands: `whoami`, `ls`, `cat about|skills|contact`, `open resume|github`, `goto L<n>`, `theme`, `clear`.
- **Theming:** all colors are CSS variables in `the-stack/app/globals.css` (`:root` for light, `html.dark` for dark).

## Interactive simulations

![L2 ripple-carry adder at gate level](docs/sim-l2.png)

| Layer | Simulation | Things to try |
|---|---|---|
| **Quest log** | A pixel world map of my jobs and education, from USC to Intel full-time. Each stop is cleared, active or upcoming by today's date, and the hero stands where today falls. | Click a stop to read it, walk the road with PREV / NEXT, jump back with YOU ARE HERE |
| **L7** Application | A tiny neural net classifies a **16×16 image**, pooled to 8×8 → 6 → 6 → 3 softmax. It trains with backprop one image at a time on shifted, resized and noisy copies of a cat, dog and bird, plus scribbles labelled "none of these", and reports accuracy on 24 test copies it never trains on. Label smoothing and weight decay keep its confidence honest. | Watch it train one image at a time (each copy goes forward, the red ticks mark the target, the error flows back); speed it up to FAST or TURBO; pick an animal, clear or draw on the image to pause training and test it; raise the learning rate until training goes unstable; click neurons or pool cells to knock them out |
| **L6** Network | Seven routers R1–R7 with shortest-path (BFS) routing. Every delivered packet sends an **ACK** back. | Send a packet from any router to any other, take routers down mid-flight to force a reroute, hover or tap a packet for its ID, type, hop, TTL and age |
| **L5** Compilation | A mini compiler: lexer → precedence-climbing parser → RISC-V-style assembly with register reuse. | Type any expression with `+ - * /` and parentheses, toggle constant folding |
| **L4** Architecture | A pipeline with dependency stalls, cache misses, branch mispredicts (wrong-path instructions get squashed) and in-order commit. | Inject ADD / MUL / LD / BR, turn the branch predictor off and watch IPC drop |
| **L3** RTL | An FSM (IDLE → FETCH → EXEC → WB) plus an 8-bit counter, drawn as live waveforms. | Toggle RST and VALID, inject a glitch, overclock past ~104 MHz to see negative slack corrupt Q |
| **L2** Circuit | Ripple-carry vs carry-lookahead adders: a block-level race, plus **gate-level views** where every XOR / AND / OR and wire lights up one gate delay at a time. | Flip input bits, switch between 4-bit and 8-bit, compare 9 gate delays (ripple) with 4 (lookahead) |
| **L1** Physics | A square-law NMOS transistor (Vth = 0.45 V) with a live Id–Vds curve family. | Drag Vgs and Vds through cutoff, linear and saturation, watch the channel pinch off, turn on SWEEP |

The simulations draw at 320×200 (L2's lookahead view is 320×290) and are scaled up with `image-rendering: pixelated`. Each one only runs while it's on screen. They follow the light/dark theme, start paused when the visitor prefers reduced motion, and stack under their card on phones.

### How they're built

- **`the-stack/lib/sims.js`:** all seven simulations in plain JavaScript. Each layer exposes:
  - `initSim()`: create its state
  - `step(S, t)`: advance one 100 ms tick
  - `draw(ctx, t, S)`: paint the canvas
  - `controls(S, self)`: describe the buttons, sliders, text boxes and dropdowns
  - optional `onCanvas`, `onHover` and `onDrag`: handle mouse input on the canvas
  - `H(S)`: the canvas height, which can depend on state
- **`the-stack/components/SimPanel.tsx`:** the React wrapper. It runs the animation loop, maps clicks into canvas coordinates, renders the controls from `controls()`, and reads the palette and pixel font from CSS variables via `setPalette()`.
- **`the-stack/app/page.tsx`:** places one `<SimPanel layer={n} />` in each layer section.
- **Gate views (L2):** wires are drawn pin-to-pin. A dot marks a junction, and lines that cross without a dot are not connected. The lookahead view is a sum-of-products array: each row ANDs the signals it has dots on, and an OR gate combines the rows into each carry.

## Project layout

```
the-stack/
  app/
    page.tsx            sections, cards, footer
    layout.tsx          fonts (next/font) and metadata
    globals.css         Pixel Quest theme and layout
    opengraph-image.tsx social preview image
  components/
    StackClient.tsx     hero background canvas, terminal, layer nav, scroll effects
    SimPanel.tsx        interactive simulation panel
  lib/
    sims.js             the seven simulations
    animations.ts       hero background scene
  data/content.ts       layer list and terminal scroll logs
  tests/                Playwright tests
  public/resume.pdf
```

## Local development

```bash
cd the-stack
npm install
npm run dev        # http://localhost:3000/personal-website
```

Or run the same commands from the repo root: `npm install --prefix the-stack`, then `npm run dev`.

## Tests

```bash
cd the-stack
npx playwright install chromium
npm test                                                     # all browsers in playwright.config.ts
npx playwright test --project=chromium --project=mobile-chrome
```

The tests cover the hero, the sections, links, accessibility, mobile layout, the L2 card adder and every simulation's controls (`tests/sims.spec.ts`). The test runner starts the dev server automatically.

## Deploy

Push to `main`. The GitHub Actions workflow (`.github/workflows/deploy.yml`) builds `the-stack/` and publishes `the-stack/out` to GitHub Pages. The static export uses `output: "export"` and `basePath: "/personal-website"` (see `the-stack/next.config.ts`).
