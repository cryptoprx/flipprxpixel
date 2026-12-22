import { BIOMES, BiomePalette } from './constants';
import { BiomeId } from './types';

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  return [c, ctx];
}

export interface BiomeTiles {
  ground: HTMLCanvasElement;
  brick: HTMLCanvasElement;
  pipe_top_l: HTMLCanvasElement;
  pipe_top_r: HTMLCanvasElement;
  pipe_body_l: HTMLCanvasElement;
  pipe_body_r: HTMLCanvasElement;
  cloud: HTMLCanvasElement;
  bush: [HTMLCanvasElement, HTMLCanvasElement, HTMLCanvasElement];
}

export interface SharedTiles {
  used: HTMLCanvasElement;
  question: [HTMLCanvasElement, HTMLCanvasElement, HTMLCanvasElement];
  moving: HTMLCanvasElement;
  crumble: HTMLCanvasElement;
  crumble_cracked: HTMLCanvasElement;
  bounce_idle: HTMLCanvasElement;
  bounce_active: HTMLCanvasElement;
  spike: HTMLCanvasElement;
  gate: HTMLCanvasElement;
  coins: HTMLCanvasElement[];
  bearBot: {
    left: [HTMLCanvasElement, HTMLCanvasElement];
    right: [HTMLCanvasElement, HTMLCanvasElement];
  };
  heartFull: HTMLCanvasElement;
  heartEmpty: HTMLCanvasElement;
}

export interface TileAtlas {
  biomes: Record<BiomeId, BiomeTiles>;
  shared: SharedTiles;
}

let cachedAtlas: TileAtlas | null = null;

function buildBiomeTiles(b: BiomePalette): BiomeTiles {
  // 1. Cyber-Grid Street Deck Ground (16x16) — neon top curb + dark riveted deck
  const [ground, gCtx] = makeCanvas(16, 16);
  gCtx.fillStyle = '#000000';
  gCtx.fillRect(0, 0, 16, 16);
  // Dark deck body
  gCtx.fillStyle = b.groundBase;
  gCtx.fillRect(1, 5, 14, 10);
  gCtx.fillStyle = b.groundMid;
  gCtx.fillRect(1, 5, 14, 7);
  // Neon street-curb top rail
  gCtx.fillStyle = b.groundTop;
  gCtx.fillRect(1, 1, 14, 3);
  gCtx.fillStyle = b.groundHighlight;
  gCtx.fillRect(1, 1, 14, 1);
  // Recessed dark groove under curb
  gCtx.fillStyle = '#000000';
  gCtx.fillRect(1, 4, 14, 1);
  // Industrial street panel seam, rivets & subtle accent LED strip
  gCtx.fillStyle = b.groundBase;
  gCtx.fillRect(8, 5, 1, 10);
  gCtx.fillRect(1, 11, 14, 1);
  gCtx.fillStyle = b.groundTop;
  gCtx.fillRect(3, 7, 3, 1);
  gCtx.fillRect(11, 7, 2, 1);
  gCtx.fillStyle = b.groundHighlight;
  gCtx.fillRect(3, 13, 1, 1);
  gCtx.fillRect(12, 13, 1, 1);

  // 2. Armored Tech-Crate Brick (16x16) — smashable industrial data crate
  const [brick, brCtx] = makeCanvas(16, 16);
  brCtx.fillStyle = '#000000';
  brCtx.fillRect(0, 0, 16, 16);
  brCtx.fillStyle = b.brickBase;
  brCtx.fillRect(1, 1, 14, 14);
  brCtx.fillStyle = b.brickFace;
  brCtx.fillRect(2, 2, 12, 12);
  // Neon tech top bevel + inner frame
  brCtx.fillStyle = b.brickHighlight;
  brCtx.fillRect(2, 2, 12, 1);
  brCtx.fillRect(2, 2, 1, 12);
  brCtx.fillStyle = b.brickMortar;
  brCtx.fillRect(3, 4, 10, 8);
  brCtx.fillStyle = b.brickFace;
  brCtx.fillRect(4, 5, 8, 6);
  // Diagonal crate reinforcement stripes + corner bolts
  brCtx.fillStyle = b.brickBase;
  brCtx.fillRect(5, 6, 2, 2);
  brCtx.fillRect(7, 7, 2, 2);
  brCtx.fillRect(9, 8, 2, 2);
  brCtx.fillStyle = b.brickHighlight;
  brCtx.fillRect(2, 2, 2, 2);
  brCtx.fillRect(12, 2, 2, 2);
  brCtx.fillRect(2, 12, 2, 2);
  brCtx.fillRect(12, 12, 2, 2);

  // 3. GIANT TRADING CANDLESTICK PILLAR TOP (Left & Right 16x16 -> flush at y=0 so feet never float!)
  const [pipe_top_l, ptl] = makeCanvas(16, 16);
  ptl.fillStyle = '#000000';
  ptl.fillRect(1, 0, 15, 16);
  // Luminous candlestick glass body flush to top edge
  ptl.fillStyle = b.pipeMid;
  ptl.fillRect(2, 1, 14, 15);
  // Crisp flat top rim highlight & left glass sheen
  ptl.fillStyle = b.pipeLight;
  ptl.fillRect(2, 1, 14, 2);
  ptl.fillRect(3, 1, 3, 15);
  ptl.fillStyle = '#FFFFFF';
  ptl.fillRect(4, 2, 1, 13);
  // Left half of centered upward Bull Chevron (▲) across center seam
  ptl.fillStyle = b.wickGlow;
  ptl.fillRect(15, 6, 1, 1);
  ptl.fillRect(14, 7, 2, 1);
  ptl.fillRect(13, 8, 3, 1);
  ptl.fillRect(14, 9, 2, 2);
  // Subtle chart tick notch
  ptl.fillStyle = b.pipeDark;
  ptl.fillRect(2, 13, 4, 1);

  const [pipe_top_r, ptr] = makeCanvas(16, 16);
  ptr.fillStyle = '#000000';
  ptr.fillRect(0, 0, 15, 16);
  ptr.fillStyle = b.pipeMid;
  ptr.fillRect(0, 1, 14, 15);
  ptr.fillStyle = b.pipeLight;
  ptr.fillRect(0, 1, 13, 2);
  // Right cylindrical depth shadow
  ptr.fillStyle = b.pipeDark;
  ptr.fillRect(9, 2, 5, 14);
  // Right half of centered upward Bull Chevron (▲) across center seam
  ptr.fillStyle = b.wickGlow;
  ptr.fillRect(0, 6, 1, 1);
  ptr.fillRect(0, 7, 2, 1);
  ptr.fillRect(0, 8, 3, 1);
  ptr.fillRect(0, 9, 2, 2);
  // Subtle chart tick notch
  ptr.fillStyle = '#000000';
  ptr.fillRect(10, 13, 4, 1);

  // 4. GIANT CANDLESTICK PILLAR SHAFT (Left & Right 16x16 -> 30px translucent column)
  const [pipe_body_l, pbl] = makeCanvas(16, 16);
  pbl.fillStyle = '#000000';
  pbl.fillRect(1, 0, 15, 16);
  pbl.fillStyle = b.pipeMid;
  pbl.fillRect(2, 0, 14, 16);
  pbl.fillStyle = b.pipeLight;
  pbl.fillRect(3, 0, 3, 16);
  pbl.fillRect(8, 0, 1, 16);
  pbl.fillStyle = '#FFFFFF';
  pbl.fillRect(4, 2, 1, 12);
  // Horizontal chart scale tick notches
  pbl.fillStyle = b.pipeDark;
  pbl.fillRect(2, 4, 3, 1);
  pbl.fillRect(2, 12, 4, 1);

  const [pipe_body_r, pbr] = makeCanvas(16, 16);
  pbr.fillStyle = '#000000';
  pbr.fillRect(0, 0, 15, 16);
  pbr.fillStyle = b.pipeMid;
  pbr.fillRect(0, 0, 14, 16);
  pbr.fillStyle = b.pipeDark;
  pbr.fillRect(9, 0, 5, 16);
  pbr.fillStyle = b.pipeLight;
  pbr.fillRect(1, 0, 1, 16);
  // Horizontal chart scale tick notches
  pbr.fillStyle = '#000000';
  pbr.fillRect(11, 4, 3, 1);
  pbr.fillRect(10, 12, 4, 1);

  // 5. Sleek Flat-Base Synth Cloud / Sky-Bank (28x16)
  const [cloud, cCtx] = makeCanvas(28, 16);
  cCtx.fillStyle = '#000000';
  cCtx.fillRect(4, 7, 20, 6);
  cCtx.fillRect(8, 3, 12, 5);
  cCtx.fillRect(1, 9, 26, 4);
  cCtx.fillStyle = b.cloudMain;
  cCtx.fillRect(5, 8, 18, 4);
  cCtx.fillRect(9, 4, 10, 5);
  cCtx.fillRect(2, 10, 24, 2);
  cCtx.fillStyle = b.cloudHighlight;
  cCtx.fillRect(9, 4, 8, 2);
  cCtx.fillRect(5, 8, 7, 1);
  cCtx.fillStyle = b.cloudShadow;
  cCtx.fillRect(2, 11, 24, 1);

  // 6. Foreground Urban Street Props (3 variants, 20x46 — replaces Mario round bushes!)
  const bushes = [0, 1, 2].map((variant) => {
    const [bs, bsCtx] = makeCanvas(20, 46);
    if (variant === 0) {
      // Variant 0: Neon Mini Chart Billboard Signpost
      bsCtx.fillStyle = '#000000';
      bsCtx.fillRect(8, 12, 4, 34); // Support pole
      bsCtx.fillRect(1, 2, 18, 12); // Sign housing
      bsCtx.fillStyle = b.bushDark;
      bsCtx.fillRect(9, 13, 2, 33);
      bsCtx.fillStyle = b.bushMain;
      bsCtx.fillRect(2, 3, 16, 10);
      bsCtx.fillStyle = b.bushHighlight;
      bsCtx.fillRect(2, 3, 16, 1); // Top neon rail
      // Tiny glowing rising chart bars inside billboard!
      bsCtx.fillStyle = '#4ADE80';
      bsCtx.fillRect(4, 9, 2, 3);
      bsCtx.fillRect(7, 7, 2, 5);
      bsCtx.fillRect(10, 8, 2, 4);
      bsCtx.fillStyle = '#FDE047';
      bsCtx.fillRect(13, 5, 3, 7);
    } else if (variant === 1) {
      // Variant 1: Glowing Cyber Street Bollard / Energy Pylon
      bsCtx.fillStyle = '#000000';
      bsCtx.fillRect(5, 4, 10, 42);
      bsCtx.fillStyle = b.bushMain;
      bsCtx.fillRect(6, 5, 8, 41);
      bsCtx.fillStyle = b.bushDark;
      bsCtx.fillRect(11, 5, 3, 41);
      // Glowing vertical energy strip + top beacon cap
      bsCtx.fillStyle = b.bushHighlight;
      bsCtx.fillRect(7, 6, 4, 2);
      bsCtx.fillRect(8, 10, 2, 6);
      bsCtx.fillRect(8, 18, 2, 4);
      bsCtx.fillStyle = '#FFFFFF';
      bsCtx.fillRect(8, 6, 2, 1);
    } else {
      // Variant 2: Street Server Cabinet / Grid Terminal Box
      bsCtx.fillStyle = '#000000';
      bsCtx.fillRect(2, 7, 16, 39);
      bsCtx.fillStyle = b.bushMain;
      bsCtx.fillRect(3, 8, 14, 38);
      bsCtx.fillStyle = b.bushDark;
      bsCtx.fillRect(13, 8, 4, 38);
      // Cooling vents + blinking LED indicators
      bsCtx.fillStyle = '#000000';
      bsCtx.fillRect(5, 13, 7, 1);
      bsCtx.fillRect(5, 15, 7, 1);
      bsCtx.fillRect(5, 17, 7, 1);
      bsCtx.fillStyle = b.bushHighlight;
      bsCtx.fillRect(4, 9, 12, 2);
      bsCtx.fillStyle = '#FDE047';
      bsCtx.fillRect(5, 10, 2, 1);
      bsCtx.fillStyle = '#4ADE80';
      bsCtx.fillRect(9, 10, 2, 1);
    }
    return bs;
  }) as [HTMLCanvasElement, HTMLCanvasElement, HTMLCanvasElement];

  return { ground, brick, pipe_top_l, pipe_top_r, pipe_body_l, pipe_body_r, cloud, bush: bushes };
}

function buildSharedTiles(): SharedTiles {
  // Used FLIP Drop Crate (locked dark tech box with dim green status dot)
  const [used, uCtx] = makeCanvas(16, 16);
  uCtx.fillStyle = '#000000';
  uCtx.fillRect(0, 0, 16, 16);
  uCtx.fillStyle = '#1E293B';
  uCtx.fillRect(1, 1, 14, 14);
  uCtx.fillStyle = '#334155';
  uCtx.fillRect(2, 2, 12, 12);
  uCtx.fillStyle = '#475569';
  uCtx.fillRect(2, 2, 12, 1);
  uCtx.fillStyle = '#0F172A';
  uCtx.fillRect(4, 4, 8, 8);
  uCtx.fillStyle = '#22C55E';
  uCtx.fillRect(7, 7, 2, 2);

  // 3 Shimmer Frames of FLIP AIRDROP CRATE ('F' Tech Box — replaces Mario '?' block!)
  const question = [0, 1, 2].map((shimmer) => {
    const [q, qCtx] = makeCanvas(16, 16);
    qCtx.fillStyle = '#000000';
    qCtx.fillRect(0, 0, 16, 16);
    // Glowing emerald-gold armored frame
    const frameCol = shimmer === 0 ? '#FACC15' : shimmer === 1 ? '#4ADE80' : '#FDE047';
    qCtx.fillStyle = frameCol;
    qCtx.fillRect(1, 1, 14, 14);
    // Dark cyber core screen
    qCtx.fillStyle = '#0F172A';
    qCtx.fillRect(3, 3, 10, 10);
    // Inner scanline glow
    qCtx.fillStyle = shimmer === 1 ? '#14532D' : '#1E293B';
    qCtx.fillRect(3, 4, 10, 2);
    qCtx.fillRect(3, 8, 10, 2);
    // Corner armor brackets
    qCtx.fillStyle = '#000000';
    qCtx.fillRect(1, 1, 2, 2);
    qCtx.fillRect(13, 1, 2, 2);
    qCtx.fillRect(1, 13, 2, 2);
    qCtx.fillRect(13, 13, 2, 2);
    qCtx.fillStyle = '#FEF9C3';
    qCtx.fillRect(2, 2, 1, 1);
    qCtx.fillRect(13, 2, 1, 1);
    // Crisp glowing FLIP 'F' emblem in center!
    qCtx.fillStyle = shimmer === 1 ? '#4ADE80' : '#FDE047';
    qCtx.fillRect(5, 4, 6, 2);
    qCtx.fillRect(5, 4, 2, 8);
    qCtx.fillRect(5, 7, 5, 2);
    qCtx.fillStyle = '#FFFFFF';
    qCtx.fillRect(5, 4, 4, 1);
    qCtx.fillRect(5, 7, 3, 1);
    return q;
  }) as [HTMLCanvasElement, HTMLCanvasElement, HTMLCanvasElement];

  // Bull-Rail Hover Drone Platform (16x8)
  const [moving, mCtx] = makeCanvas(16, 8);
  mCtx.fillStyle = '#000000';
  mCtx.fillRect(0, 0, 16, 8);
  mCtx.fillStyle = '#1E293B';
  mCtx.fillRect(1, 1, 14, 6);
  mCtx.fillStyle = '#22C55E';
  mCtx.fillRect(1, 1, 14, 2);
  mCtx.fillStyle = '#86EFAC';
  mCtx.fillRect(2, 1, 12, 1);
  mCtx.fillStyle = '#FACC15';
  mCtx.fillRect(6, 4, 4, 1);
  mCtx.fillStyle = '#38BDF8';
  mCtx.fillRect(3, 5, 3, 2);
  mCtx.fillRect(10, 5, 3, 2);

  // Glitch-Hazard Crumble Block (16x16) & cracked state
  const [crumble, crCtx] = makeCanvas(16, 16);
  crCtx.fillStyle = '#000000';
  crCtx.fillRect(0, 0, 16, 16);
  crCtx.fillStyle = '#451A03';
  crCtx.fillRect(1, 1, 14, 14);
  crCtx.fillStyle = '#D97706';
  crCtx.fillRect(2, 2, 12, 12);
  // Hazard caution stripes
  crCtx.fillStyle = '#1C1917';
  crCtx.fillRect(2, 2, 3, 3);
  crCtx.fillRect(5, 5, 3, 3);
  crCtx.fillRect(8, 8, 3, 3);
  crCtx.fillRect(11, 11, 3, 3);
  crCtx.fillRect(10, 2, 4, 3);
  crCtx.fillStyle = '#FDE047';
  crCtx.fillRect(2, 2, 12, 1);

  const [crumble_cracked, ccCtx] = makeCanvas(16, 16);
  ccCtx.drawImage(crumble, 0, 0);
  ccCtx.fillStyle = '#000000';
  ccCtx.fillRect(3, 2, 2, 5);
  ccCtx.fillRect(5, 7, 3, 4);
  ccCtx.fillRect(8, 11, 2, 4);
  ccCtx.fillRect(11, 3, 2, 6);
  ccCtx.fillStyle = '#EF4444';
  ccCtx.fillRect(6, 8, 2, 2);

  // Pump-Pad Booster idle & active (16x16)
  const [bounce_idle, biCtx] = makeCanvas(16, 16);
  biCtx.fillStyle = '#000000';
  biCtx.fillRect(0, 4, 16, 5);
  biCtx.fillRect(1, 12, 14, 4);
  biCtx.fillStyle = '#0F172A';
  biCtx.fillRect(2, 13, 12, 2);
  biCtx.fillStyle = '#16A34A';
  biCtx.fillRect(1, 5, 14, 3);
  biCtx.fillStyle = '#4ADE80';
  biCtx.fillRect(2, 5, 12, 1);
  // Golden upward Pump Chevron
  biCtx.fillStyle = '#FDE047';
  biCtx.fillRect(7, 5, 2, 1);
  biCtx.fillRect(6, 6, 4, 1);
  // Hydraulic struts
  biCtx.fillStyle = '#38BDF8';
  biCtx.fillRect(3, 9, 2, 3);
  biCtx.fillRect(11, 9, 2, 3);
  biCtx.fillStyle = '#94A3B8';
  biCtx.fillRect(6, 9, 4, 3);

  const [bounce_active, baCtx] = makeCanvas(16, 16);
  baCtx.fillStyle = '#000000';
  baCtx.fillRect(0, 1, 16, 5);
  baCtx.fillRect(1, 12, 14, 4);
  baCtx.fillStyle = '#22D3EE';
  baCtx.fillRect(1, 2, 14, 3);
  baCtx.fillStyle = '#FFFFFF';
  baCtx.fillRect(2, 2, 12, 1);
  baCtx.fillStyle = '#4ADE80';
  baCtx.fillRect(3, 6, 10, 6);
  baCtx.fillStyle = '#FEF08A';
  baCtx.fillRect(6, 6, 4, 6);
  baCtx.fillStyle = '#334155';
  baCtx.fillRect(2, 13, 12, 2);

  // Spike hazard (16x10 — laser-edged red-candle spikes!)
  const [spike, spCtx] = makeCanvas(16, 10);
  for (const ox of [0, 8]) {
    spCtx.fillStyle = '#000000';
    spCtx.fillRect(ox + 3, 0, 2, 2);
    spCtx.fillRect(ox + 2, 2, 4, 3);
    spCtx.fillRect(ox + 1, 5, 6, 3);
    spCtx.fillRect(ox, 8, 8, 2);
    spCtx.fillStyle = '#E2E8F0';
    spCtx.fillRect(ox + 3, 2, 2, 6);
    spCtx.fillRect(ox + 2, 5, 2, 4);
    spCtx.fillRect(ox + 1, 8, 6, 1);
    spCtx.fillStyle = '#64748B';
    spCtx.fillRect(ox + 4, 5, 2, 4);
    // Glowing crimson tip
    spCtx.fillStyle = '#EF4444';
    spCtx.fillRect(ox + 3, 1, 2, 2);
  }

  // Boss Arena Laser-Lock Gate tile (16x16)
  const [gate, gtCtx] = makeCanvas(16, 16);
  gtCtx.fillStyle = '#000000';
  gtCtx.fillRect(0, 0, 16, 16);
  gtCtx.fillStyle = '#1E293B';
  gtCtx.fillRect(1, 1, 14, 14);
  gtCtx.fillStyle = '#EF4444';
  gtCtx.fillRect(2, 2, 12, 2);
  gtCtx.fillRect(2, 12, 12, 2);
  gtCtx.fillStyle = '#94A3B8';
  gtCtx.fillRect(3, 5, 2, 6);
  gtCtx.fillRect(7, 5, 2, 6);
  gtCtx.fillRect(11, 5, 2, 6);

  // 8 Spinning Octagonal FLIP Tokens (8x8 each — emerald-gold hex/octagon with 'F' crest!)
  const coins = Array.from({ length: 8 }, (_, spinFrame) => {
    const [cn, ctx] = makeCanvas(8, 8);
    ctx.fillStyle = '#000000';
    if (spinFrame < 2 || spinFrame > 5) {
      // Full octagonal silhouette
      ctx.fillRect(2, 0, 4, 8);
      ctx.fillRect(1, 1, 6, 6);
      ctx.fillRect(0, 2, 8, 4);
      // Emerald outer ring
      ctx.fillStyle = '#16A34A';
      ctx.fillRect(2, 1, 4, 6);
      ctx.fillRect(1, 2, 6, 4);
      // Gold FLIP coin core
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(2, 2, 4, 4);
      // Crisp miniature 'F' pixel highlight
      ctx.fillStyle = '#FEF9C3';
      ctx.fillRect(3, 2, 3, 1);
      ctx.fillRect(3, 2, 1, 4);
      ctx.fillRect(3, 4, 2, 1);
    } else if (spinFrame === 2 || spinFrame === 5) {
      ctx.fillRect(2, 0, 4, 8);
      ctx.fillRect(1, 1, 6, 6);
      ctx.fillStyle = '#22C55E';
      ctx.fillRect(2, 1, 4, 6);
      ctx.fillStyle = '#FDE047';
      ctx.fillRect(3, 2, 2, 4);
    } else {
      ctx.fillRect(3, 0, 2, 8);
      ctx.fillRect(2, 1, 4, 6);
      ctx.fillStyle = '#4ADE80';
      ctx.fillRect(3, 1, 2, 6);
      ctx.fillStyle = '#FEF9C3';
      ctx.fillRect(3, 2, 1, 4);
    }
    return cn;
  });

  // Pre-Baked FUD Bear-Bot Sprites (14x15 each -> 1 drawImage call per Bear-Bot!)
  const makeBearFrame = (facingRight: boolean, walkCycle: number): HTMLCanvasElement => {
    const [b, bCtx] = makeCanvas(14, 15);
    const ox = 1; // Maps enemy ex -> ox=1, ey -> oy=2
    const oy = 2;
    // 1px black pixel outline + round bear ears at top corners
    bCtx.fillStyle = '#000000';
    bCtx.fillRect(ox, oy - 2, 4, 3);
    bCtx.fillRect(ox + 8, oy - 2, 4, 3);
    bCtx.fillRect(ox - 1, oy, 14, 12);
    bCtx.fillRect(ox, oy + 12, 12, 1);

    // Ear inner highlight
    bCtx.fillStyle = '#991B1B';
    bCtx.fillRect(ox + 1, oy - 1, 2, 2);
    bCtx.fillRect(ox + 9, oy - 1, 2, 2);

    // Crimson Bear-Bot Armored Hood
    bCtx.fillStyle = '#7F1D1D';
    bCtx.fillRect(ox, oy, 12, 10);
    bCtx.fillStyle = '#DC2626';
    bCtx.fillRect(ox + 1, oy, 10, 3);
    bCtx.fillStyle = '#FCA5A5';
    bCtx.fillRect(ox + 2, oy, 4, 1);

    // Dark metallic visor & glowing angry red scanner eyes!
    bCtx.fillStyle = '#0F172A';
    bCtx.fillRect(ox + 1, oy + 3, 10, 4);
    const eyeShift = facingRight ? 1 : 0;
    bCtx.fillStyle = '#EF4444';
    bCtx.fillRect(ox + 2 + eyeShift, oy + 4, 3, 2);
    bCtx.fillRect(ox + 7 + eyeShift, oy + 4, 3, 2);
    bCtx.fillStyle = '#FEF08A';
    bCtx.fillRect(ox + 3 + eyeShift, oy + 4, 1, 1);
    bCtx.fillRect(ox + 8 + eyeShift, oy + 4, 1, 1);

    // Steel bear snout + menacing pixel fangs
    bCtx.fillStyle = '#94A3B8';
    bCtx.fillRect(ox + 3, oy + 7, 6, 3);
    bCtx.fillStyle = '#000000';
    bCtx.fillRect(ox + 4, oy + 8, 4, 1);
    bCtx.fillStyle = '#FFFFFF';
    bCtx.fillRect(ox + 4, oy + 9, 1, 1);
    bCtx.fillRect(ox + 7, oy + 9, 1, 1);

    // Alternating armored stomping boots
    bCtx.fillStyle = '#1E293B';
    if (walkCycle === 0) {
      bCtx.fillRect(ox + 1, oy + 10, 4, 2);
      bCtx.fillRect(ox + 8, oy + 10, 3, 2);
    } else {
      bCtx.fillRect(ox + 2, oy + 10, 3, 2);
      bCtx.fillRect(ox + 7, oy + 10, 4, 2);
    }
    bCtx.fillStyle = '#EF4444';
    bCtx.fillRect(ox + (walkCycle === 0 ? 1 : 8), oy + 11, 2, 1);
    return b;
  };
  const bearBot = {
    left: [makeBearFrame(false, 0), makeBearFrame(false, 1)] as [HTMLCanvasElement, HTMLCanvasElement],
    right: [makeBearFrame(true, 0), makeBearFrame(true, 1)] as [HTMLCanvasElement, HTMLCanvasElement],
  };

  // Hearts (9x8)
  const [heartFull, hf] = makeCanvas(9, 8);
  const [heartEmpty, he] = makeCanvas(9, 8);
  const heartRows = [
    '.OO.OO.',
    'ORRORRO',
    'ORWRRRO',
    'ORRRRRO',
    '.ORRRRO',
    '..ORRO.',
    '...OO..',
  ];
  heartRows.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      const ch = row[x];
      if (ch === '.') continue;
      hf.fillStyle = ch === 'O' ? '#000000' : ch === 'W' ? '#FFFFFF' : '#EF4444';
      hf.fillRect(x, y, 1, 1);
      he.fillStyle = ch === 'O' ? '#000000' : '#3F3F46';
      he.fillRect(x, y, 1, 1);
    }
  });

  return {
    used,
    question,
    moving,
    crumble,
    crumble_cracked,
    bounce_idle,
    bounce_active,
    spike,
    gate,
    coins,
    bearBot,
    heartFull,
    heartEmpty,
  };
}

export function getTileAtlas(): TileAtlas {
  if (cachedAtlas) return cachedAtlas;
  cachedAtlas = {
    biomes: {
      day: buildBiomeTiles(BIOMES.day),
      sunset: buildBiomeTiles(BIOMES.sunset),
      night: buildBiomeTiles(BIOMES.night),
      volcano: buildBiomeTiles(BIOMES.volcano),
    },
    shared: buildSharedTiles(),
  };
  return cachedAtlas;
}

// Crisp 4x5 Pixel Bitmap Font for Canvas HUD, Banners, Boss Nameplates & Score Popups!
const FONT_4X5: Record<string, number[]> = {
  A: [0b0110, 0b1001, 0b1111, 0b1001, 0b1001],
  B: [0b1110, 0b1001, 0b1110, 0b1001, 0b1110],
  C: [0b0111, 0b1000, 0b1000, 0b1000, 0b0111],
  D: [0b1110, 0b1001, 0b1001, 0b1001, 0b1110],
  E: [0b1111, 0b1000, 0b1110, 0b1000, 0b1111],
  F: [0b1111, 0b1000, 0b1110, 0b1000, 0b1000],
  G: [0b0111, 0b1000, 0b1011, 0b1001, 0b0111],
  H: [0b1001, 0b1001, 0b1111, 0b1001, 0b1001],
  I: [0b1110, 0b0100, 0b0100, 0b0100, 0b1110],
  J: [0b0011, 0b0001, 0b0001, 0b1001, 0b0110],
  K: [0b1001, 0b1010, 0b1100, 0b1010, 0b1001],
  L: [0b1000, 0b1000, 0b1000, 0b1000, 0b1111],
  M: [0b1001, 0b1111, 0b1111, 0b1001, 0b1001],
  N: [0b1001, 0b1101, 0b1011, 0b1001, 0b1001],
  O: [0b0110, 0b1001, 0b1001, 0b1001, 0b0110],
  P: [0b1110, 0b1001, 0b1110, 0b1000, 0b1000],
  Q: [0b0110, 0b1001, 0b1001, 0b0110, 0b0011],
  R: [0b1110, 0b1001, 0b1110, 0b1010, 0b1001],
  S: [0b0111, 0b1000, 0b0110, 0b0001, 0b1110],
  T: [0b1110, 0b0100, 0b0100, 0b0100, 0b0100],
  U: [0b1001, 0b1001, 0b1001, 0b1001, 0b0110],
  V: [0b1001, 0b1001, 0b1001, 0b0110, 0b0110],
  W: [0b1001, 0b1001, 0b1111, 0b1111, 0b1001],
  X: [0b1001, 0b0110, 0b0110, 0b1001, 0b1001],
  Y: [0b1001, 0b1001, 0b0110, 0b0100, 0b0100],
  Z: [0b1111, 0b0010, 0b0100, 0b1000, 0b1111],
  '0': [0b0110, 0b1011, 0b1001, 0b1101, 0b0110],
  '1': [0b0100, 0b1100, 0b0100, 0b0100, 0b1110],
  '2': [0b1110, 0b0001, 0b0110, 0b1000, 0b1111],
  '3': [0b1110, 0b0001, 0b0110, 0b0001, 0b1110],
  '4': [0b1001, 0b1001, 0b1111, 0b0001, 0b0001],
  '5': [0b1111, 0b1000, 0b1110, 0b0001, 0b1110],
  '6': [0b0111, 0b1000, 0b1110, 0b1001, 0b0110],
  '7': [0b1111, 0b0001, 0b0010, 0b0100, 0b0100],
  '8': [0b0110, 0b1001, 0b0110, 0b1001, 0b0110],
  '9': [0b0110, 0b1001, 0b0111, 0b0001, 0b1110],
  '!': [0b0100, 0b0100, 0b0100, 0b0000, 0b0100],
  ':': [0b0000, 0b0100, 0b0000, 0b0100, 0b0000],
  '/': [0b0001, 0b0010, 0b0100, 0b1000, 0b0000],
  '+': [0b0000, 0b0100, 0b1110, 0b0100, 0b0000],
  '-': [0b0000, 0b0000, 0b1110, 0b0000, 0b0000],
  '.': [0b0000, 0b0000, 0b0000, 0b0000, 0b0100],
  '%': [0b1001, 0b0010, 0b0100, 0b1001, 0b0000],
  '?': [0b0110, 0b0001, 0b0110, 0b0000, 0b0100],
  "'": [0b0100, 0b0100, 0b0000, 0b0000, 0b0000],
  '>': [0b1000, 0b0100, 0b0010, 0b0100, 0b1000],
  ' ': [0, 0, 0, 0, 0],
};

export function measurePixelText(text: string, scale = 1): number {
  if (!text.length) return 0;
  return (text.length * 5 - 1) * scale;
}

export function drawPixelText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  color: string,
  scale = 1,
  align: 'left' | 'center' | 'right' = 'left',
  shadow = true
) {
  const upper = text.toUpperCase();
  const totalW = measurePixelText(upper, scale);
  let startX = Math.floor(x);
  if (align === 'center') startX = Math.floor(x - totalW / 2);
  else if (align === 'right') startX = Math.floor(x - totalW);
  const startY = Math.floor(y);

  const renderPass = (ox: number, oy: number, fill: string) => {
    ctx.fillStyle = fill;
    let cx = startX + ox;
    for (let i = 0; i < upper.length; i++) {
      const glyph = FONT_4X5[upper[i]] || FONT_4X5[' '];
      for (let r = 0; r < 5; r++) {
        const rowBits = glyph[r];
        if (!rowBits) continue;
        for (let c = 0; c < 4; c++) {
          if (rowBits & (1 << (3 - c))) {
            ctx.fillRect(cx + c * scale, startY + oy + r * scale, scale, scale);
          }
        }
      }
      cx += 5 * scale;
    }
  };

  if (shadow) {
    renderPass(scale, scale, '#000000');
  }
  renderPass(0, 0, color);
}
