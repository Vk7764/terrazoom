import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import {
  ZoomIn,
  ZoomOut,
  Compass,
  Sparkles,
  Play,
  Pause,
  RotateCcw,
  Code2,
  Copy,
  Check,
  Volume2,
  VolumeX,
  Eye,
  EyeOff,
  MapPin,
  Trees,
  Waves,
  Mountain,
} from 'lucide-react';

/**
 * ============================================================================
 * TERRAZOOM STUDIO — INTERACTIVE SCENIC WORLD & NATURE MICRO-DIVE EXPLORER
 * ============================================================================
 * Studio-Ghibli & Alto's-Odyssey inspired living nature panorama & infinite
 * zero-blur logarithmic micro-zoom explorer (1x -> 100,000,000x).
 *
 * Features:
 *  - 8 richly illustrated procedural scenic worlds with atmospheric haze,
 *    volumetric sunbeams, multi-tier waterfalls, shimmering rivers, swaying
 *    forests, blooming wildflowers, and animated wildlife.
 *  - Click-anywhere spatial pan + logarithmic dive (+1.15 orders of magnitude),
 *    drag-to-pan, mouse-wheel continuous zoom, and right-click zoom out.
 *  - Multi-region ecological branching (Waterfall/River, Wildflower Meadow,
 *    Ancient Canopy Grove, Alpine Ridge & Sunbeams) across 8 scale layers.
 *  - Native Web Audio API soothing harmonic scale chimes on 10x transitions.
 *  - Clean, full-bleed UI (90%+ unobstructed viewport) + Export <TerraZoom /> JSX.
 */

const STORAGE_KEY = 'terrazoom_studio_prefs_v1';

/**
 * 8 Powers-of-Ten Scale Tiers (1x Panorama -> 100,000,000x Quantum Spark Field)
 */
const SCALE_TIERS = [
  { index: 0, magLabel: '1x', unit: '100 m', name: 'Full Scenic Panorama' },
  { index: 1, magLabel: '10x', unit: '10 m', name: 'Close-Up Habitat Grove' },
  { index: 2, magLabel: '100x', unit: '1 mm', name: 'Dewdrop & Blossom Macro' },
  { index: 3, magLabel: '1,000x', unit: '100 µm', name: 'Microscopic Pollen & Diatoms' },
  { index: 4, magLabel: '10,000x', unit: '10 µm', name: 'Living Plant & Water Cell' },
  { index: 5, magLabel: '100,000x', unit: '10 nm', name: 'Molecular & DNA Helix Realm' },
  { index: 6, magLabel: '10,000,000x', unit: '1 nm', name: 'Atomic Electron Orbitals' },
  { index: 7, magLabel: '100,000,000x', unit: '100 fm', name: 'Quantum Photon & Spark Field' },
];

/**
 * 8 Distinct Living Scenic Worlds
 */
const SCENIC_WORLDS = [
  {
    id: 'emerald-valley',
    name: 'Emerald Waterfall Valley',
    shortName: 'Emerald Valley',
    palette: {
      skyTop: '#1E6091',
      skyMid: '#52B69A',
      skyHorizon: '#D9ED92',
      sunColor: '#FFF3B0',
      sunGlow: 'rgba(255, 243, 176, 0.35)',
      mountainFar: '#4A7C8C',
      mountainMid: '#2D6A4F',
      mountainNear: '#1B4332',
      snowCap: '#F8FAFC',
      meadowBack: '#52B788',
      meadowFront: '#2D6A4F',
      waterMain: '#38BDF8',
      waterDeep: '#0284C7',
      waterFoam: '#F0F9FF',
      foliageDark: '#143627',
      foliageLight: '#40916C',
      blossomA: '#F43F5E',
      blossomB: '#FACC15',
      faunaColor: '#D97706',
      birdColor: '#38BDF8',
      microBgTop: '#06281E',
      microBgBottom: '#0B4635',
      quantumGlow: '#34D399',
    },
    motif: 'valley',
  },
  {
    id: 'sakura-sanctuary',
    name: 'Sakura Mountain Sanctuary',
    shortName: 'Sakura Sanctuary',
    palette: {
      skyTop: '#3B429F',
      skyMid: '#F4978E',
      skyHorizon: '#FBC4AB',
      sunColor: '#FFF1E6',
      sunGlow: 'rgba(255, 214, 224, 0.42)',
      mountainFar: '#6D597A',
      mountainMid: '#4A4E69',
      mountainNear: '#22223B',
      snowCap: '#FFF5F7',
      meadowBack: '#84A98C',
      meadowFront: '#52796F',
      waterMain: '#60A5FA',
      waterDeep: '#2563EB',
      waterFoam: '#EFF6FF',
      foliageDark: '#BE185D',
      foliageLight: '#F9A8D4',
      blossomA: '#F472B6',
      blossomB: '#FFE4E6',
      faunaColor: '#F97316',
      birdColor: '#F472B6',
      microBgTop: '#2B0D22',
      microBgBottom: '#4A153B',
      quantumGlow: '#F472B6',
    },
    motif: 'sakura',
  },
  {
    id: 'twilight-jungle',
    name: 'Twilight Bioluminescent Jungle',
    shortName: 'Bioluminescent Jungle',
    palette: {
      skyTop: '#090D24',
      skyMid: '#1D2B53',
      skyHorizon: '#1B4965',
      sunColor: '#E0F2FE',
      sunGlow: 'rgba(56, 189, 248, 0.35)',
      mountainFar: '#1E293B',
      mountainMid: '#132A3E',
      mountainNear: '#0B1D2A',
      snowCap: '#67E8F9',
      meadowBack: '#0F3D3E',
      meadowFront: '#08292B',
      waterMain: '#22D3EE',
      waterDeep: '#0891B2',
      waterFoam: '#CFFAFE',
      foliageDark: '#064E3B',
      foliageLight: '#10B981',
      blossomA: '#22D3EE',
      blossomB: '#E879F9',
      faunaColor: '#38BDF8',
      birdColor: '#A78BFA',
      microBgTop: '#04091A',
      microBgBottom: '#0B1E38',
      quantumGlow: '#22D3EE',
    },
    motif: 'jungle',
  },
  {
    id: 'alpine-glacier',
    name: 'Alpine Glacier & Crystal Falls',
    shortName: 'Alpine Glacier',
    palette: {
      skyTop: '#0C4A6E',
      skyMid: '#38BDF8',
      skyHorizon: '#E0F2FE',
      sunColor: '#FFFFFF',
      sunGlow: 'rgba(224, 242, 254, 0.45)',
      mountainFar: '#64748B',
      mountainMid: '#475569',
      mountainNear: '#334155',
      snowCap: '#FFFFFF',
      meadowBack: '#94A3B8',
      meadowFront: '#64748B',
      waterMain: '#67E8F9',
      waterDeep: '#0284C7',
      waterFoam: '#FFFFFF',
      foliageDark: '#0F292E',
      foliageLight: '#1E4E56',
      blossomA: '#38BDF8',
      blossomB: '#E0F2FE',
      faunaColor: '#F8FAFC',
      birdColor: '#92400E',
      microBgTop: '#071E33',
      microBgBottom: '#0E3A5E',
      quantumGlow: '#7DD3FC',
    },
    motif: 'glacier',
  },
  {
    id: 'golden-savannah',
    name: 'Golden Savannah & Oasis River',
    shortName: 'Golden Savannah',
    palette: {
      skyTop: '#7C2D12',
      skyMid: '#EA580C',
      skyHorizon: '#FDE047',
      sunColor: '#FEF9C3',
      sunGlow: 'rgba(253, 224, 71, 0.45)',
      mountainFar: '#9A3412',
      mountainMid: '#78350F',
      mountainNear: '#451A03',
      snowCap: '#FDBA74',
      meadowBack: '#D97706',
      meadowFront: '#B45309',
      waterMain: '#38BDF8',
      waterDeep: '#0369A1',
      waterFoam: '#FEF3C7',
      foliageDark: '#365314',
      foliageLight: '#65A30D',
      blossomA: '#FACC15',
      blossomB: '#FB923C',
      faunaColor: '#F59E0B',
      birdColor: '#FEF08A',
      microBgTop: '#291204',
      microBgBottom: '#4D2308',
      quantumGlow: '#FBBF24',
    },
    motif: 'savannah',
  },
  {
    id: 'autumn-canyon',
    name: 'Autumn Maple Canyon',
    shortName: 'Autumn Canyon',
    palette: {
      skyTop: '#1E3A8A',
      skyMid: '#F59E0B',
      skyHorizon: '#FDE68A',
      sunColor: '#FFFBEB',
      sunGlow: 'rgba(253, 230, 138, 0.42)',
      mountainFar: '#9A3412',
      mountainMid: '#B91C1C',
      mountainNear: '#7F1D1D',
      snowCap: '#FDBA74',
      meadowBack: '#D97706',
      meadowFront: '#92400E',
      waterMain: '#38BDF8',
      waterDeep: '#1D4ED8',
      waterFoam: '#FEF3C7',
      foliageDark: '#991B1B',
      foliageLight: '#F97316',
      blossomA: '#EF4444',
      blossomB: '#FACC15',
      faunaColor: '#EA580C',
      birdColor: '#FDE68A',
      microBgTop: '#2B0B09',
      microBgBottom: '#4C1611',
      quantumGlow: '#FB923C',
    },
    motif: 'canyon',
  },
  {
    id: 'tropical-lagoon',
    name: 'Tropical Coral Island Lagoon',
    shortName: 'Coral Lagoon',
    palette: {
      skyTop: '#0369A1',
      skyMid: '#06B6D4',
      skyHorizon: '#A5F3FC',
      sunColor: '#FEF08A',
      sunGlow: 'rgba(254, 240, 138, 0.42)',
      mountainFar: '#0F766E',
      mountainMid: '#047857',
      mountainNear: '#064E3B',
      snowCap: '#6EE7B7',
      meadowBack: '#10B981',
      meadowFront: '#FCD34D',
      waterMain: '#22D3EE',
      waterDeep: '#0284C7',
      waterFoam: '#FFFFFF',
      foliageDark: '#065F46',
      foliageLight: '#34D399',
      blossomA: '#FB7185',
      blossomB: '#FACC15',
      faunaColor: '#F43F5E',
      birdColor: '#FACC15',
      microBgTop: '#04262E',
      microBgBottom: '#084754',
      quantumGlow: '#2DD4BF',
    },
    motif: 'lagoon',
  },
  {
    id: 'sky-archipelago',
    name: 'Floating Sky-Meadow Archipelago',
    shortName: 'Sky Archipelago',
    palette: {
      skyTop: '#1D4ED8',
      skyMid: '#60A5FA',
      skyHorizon: '#F5D0FE',
      sunColor: '#FFFBEB',
      sunGlow: 'rgba(255, 251, 235, 0.48)',
      mountainFar: '#93C5FD',
      mountainMid: '#6366F1',
      mountainNear: '#4338CA',
      snowCap: '#FFFFFF',
      meadowBack: '#4ADE80',
      meadowFront: '#16A34A',
      waterMain: '#7DD3FC',
      waterDeep: '#0284C7',
      waterFoam: '#FFFFFF',
      foliageDark: '#15803D',
      foliageLight: '#86EFAC',
      blossomA: '#E879F9',
      blossomB: '#FDE047',
      faunaColor: '#C084FC',
      birdColor: '#FFFFFF',
      microBgTop: '#11163B',
      microBgBottom: '#1F2966',
      quantumGlow: '#C084FC',
    },
    motif: 'sky',
  },
];

/**
 * Classify which ecosystem feature lies under normalized world coordinates (wx, wy)
 */
function classifyWorldRegion(wx, wy) {
  if (wy < -0.05) {
    return 'mountain';
  }
  const riverX = -0.14 + (wy + 0.05) * 0.34 + Math.sin((wy + 0.05) * 7.5) * 0.045;
  if (Math.abs(wx - riverX) < 0.13) {
    return 'waterfall';
  }
  if (wx >= 0.04 && wy >= 0.07) {
    return 'meadow';
  }
  return 'forest';
}

const REGION_HUD_INFO = {
  waterfall: {
    label: 'Waterfall Cascade & River',
    subLayer1: 'Cascading River Rapids & Moss Boulders',
    subLayer2: 'Crystal Water Droplet & Foam Lens',
  },
  meadow: {
    label: 'Wildflower Meadow',
    subLayer1: 'Blooming Meadow & Butterflies',
    subLayer2: 'Morning Dewdrop & Golden Pollen Petal',
  },
  mountain: {
    label: 'Alpine Ridge & Sunbeams',
    subLayer1: 'Sunlit Cliff Ledge & Alpine Flora',
    subLayer2: 'Prismatic Mineral & Frost Crystal',
  },
  forest: {
    label: 'Ancient Canopy Grove',
    subLayer1: 'Sun-Dappled Ferns & Canopy Grove',
    subLayer2: 'Translucent Leaf Veins & Stomata Dew',
  },
};

/**
 * ============================================================================
 * PAINTERLY STUDIO-GHIBLI / ALTO'S-ODYSSEY MACRO PANORAMA RENDERER (LAYER 0)
 * ============================================================================
 */
function renderMacroPanorama(ctx, W, H, world, t) {
  const p = world.palette;

  // 1. Atmospheric Sky Gradient
  const skyGrad = ctx.createLinearGradient(0, 0, 0, H * 0.78);
  skyGrad.addColorStop(0, p.skyTop);
  skyGrad.addColorStop(0.55, p.skyMid);
  skyGrad.addColorStop(1, p.skyHorizon);
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, W, H);

  // Twinkling stars in Twilight Jungle or Sky Archipelago
  if (world.motif === 'jungle' || world.motif === 'sky') {
    for (let s = 0; s < 32; s++) {
      const sx = ((s * 173.3) % 1000) * 0.001 * W;
      const sy = ((s * 97.7) % 1000) * 0.00045 * H;
      const alpha = 0.35 + 0.45 * Math.sin(t * 2.2 + s);
      ctx.fillStyle = `rgba(255, 255, 255, ${alpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(sx, sy, s % 3 === 0 ? 1.8 : 1.1, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // 2. Celestial Sun / Moon & Volumetric Sunbeams (God-Rays)
  const sunX = W * 0.72;
  const sunY = H * 0.21;
  const sunR = Math.min(W, H) * 0.068;

  const halo = ctx.createRadialGradient(sunX, sunY, sunR * 0.2, sunX, sunY, sunR * 5.2);
  halo.addColorStop(0, p.sunColor);
  halo.addColorStop(0.28, p.sunGlow);
  halo.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(sunX, sunY, sunR * 5.2, 0, Math.PI * 2);
  ctx.fill();

  // Soft diagonal volumetric sunbeams
  ctx.save();
  for (let ray = 0; ray < 4; ray++) {
    const spread = (ray - 1.5) * 0.16 + Math.sin(t * 0.35 + ray) * 0.02;
    const beamGrad = ctx.createLinearGradient(sunX, sunY, sunX - W * 0.45, H * 0.75);
    beamGrad.addColorStop(0, 'rgba(255, 255, 255, 0.12)');
    beamGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = beamGrad;
    ctx.beginPath();
    ctx.moveTo(sunX, sunY);
    ctx.lineTo(sunX - W * (0.28 + spread), H * 0.78);
    ctx.lineTo(sunX - W * (0.14 + spread), H * 0.78);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Sun / Moon disc
  ctx.fillStyle = p.sunColor;
  ctx.beginPath();
  ctx.arc(sunX, sunY, sunR, 0, Math.PI * 2);
  ctx.fill();

  // 3. Drifting Ghibli-style Layered Cumulus Clouds
  const drawCloud = (cx, cy, scale, opacity) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);
    ctx.fillStyle = `rgba(255, 255, 255, ${opacity})`;
    ctx.beginPath();
    ctx.arc(0, 0, 28, 0, Math.PI * 2);
    ctx.arc(24, -6, 34, 0, Math.PI * 2);
    ctx.arc(54, 2, 26, 0, Math.PI * 2);
    ctx.arc(-24, 6, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  const cloud1X = ((W * 0.22 + t * 11) % (W + 240)) - 120;
  const cloud2X = ((W * 0.64 + t * 7.5) % (W + 260)) - 130;
  const cloud3X = ((W * 0.88 + t * 9.2) % (W + 220)) - 110;
  drawCloud(cloud1X, H * 0.16, 1.15, 0.68);
  drawCloud(cloud2X, H * 0.25, 0.85, 0.52);
  drawCloud(cloud3X, H * 0.13, 0.72, 0.45);

  // 4. Distant Mountain Range + Atmospheric Haze Band
  ctx.fillStyle = p.mountainFar;
  ctx.beginPath();
  ctx.moveTo(0, H * 0.58);
  ctx.lineTo(0, H * 0.41);
  ctx.lineTo(W * 0.16, H * 0.29);
  ctx.lineTo(W * 0.34, H * 0.39);
  ctx.lineTo(W * 0.54, H * 0.24);
  ctx.lineTo(W * 0.74, H * 0.37);
  ctx.lineTo(W * 0.9, H * 0.27);
  ctx.lineTo(W, H * 0.36);
  ctx.lineTo(W, H * 0.58);
  ctx.closePath();
  ctx.fill();

  // Snow / sunlit caps on main distant peaks
  ctx.fillStyle = p.snowCap;
  ctx.globalAlpha = 0.72;
  ctx.beginPath();
  ctx.moveTo(W * 0.54, H * 0.24);
  ctx.lineTo(W * 0.485, H * 0.285);
  ctx.lineTo(W * 0.52, H * 0.278);
  ctx.lineTo(W * 0.54, H * 0.292);
  ctx.lineTo(W * 0.565, H * 0.276);
  ctx.lineTo(W * 0.595, H * 0.285);
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = 1.0;

  // Soft valley mist band between distant & mid-ground cliffs
  const mistGrad = ctx.createLinearGradient(0, H * 0.34, 0, H * 0.52);
  mistGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
  mistGrad.addColorStop(0.55, 'rgba(255, 255, 255, 0.28)');
  mistGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = mistGrad;
  ctx.fillRect(0, H * 0.34, W, H * 0.18);

  // 5. Mid-Ground Cliff & Ridge Silhouettes (with waterfall cliff notch at x ~ 0.36 * W)
  ctx.fillStyle = p.mountainMid;
  ctx.beginPath();
  ctx.moveTo(0, H * 0.65);
  ctx.lineTo(0, H * 0.44);
  ctx.quadraticCurveTo(W * 0.18, H * 0.36, W * 0.31, H * 0.45);
  ctx.lineTo(W * 0.41, H * 0.45);
  ctx.quadraticCurveTo(W * 0.64, H * 0.35, W * 0.84, H * 0.43);
  ctx.lineTo(W, H * 0.39);
  ctx.lineTo(W, H * 0.65);
  ctx.closePath();
  ctx.fill();

  // Floating Sky-Islands in Sky Archipelago motif
  if (world.motif === 'sky') {
    const drawFloatingIsle = (ix, iy, iw, ih) => {
      const bob = Math.sin(t * 1.4 + ix) * 6;
      ctx.save();
      ctx.translate(ix, iy + bob);
      ctx.fillStyle = p.mountainNear;
      ctx.beginPath();
      ctx.moveTo(-iw * 0.5, 0);
      ctx.lineTo(iw * 0.5, 0);
      ctx.lineTo(0, ih);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = p.meadowBack;
      ctx.beginPath();
      ctx.ellipse(0, 0, iw * 0.52, ih * 0.24, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };
    drawFloatingIsle(W * 0.18, H * 0.26, 110, 56);
    drawFloatingIsle(W * 0.84, H * 0.22, 95, 48);
  }

  // 6. Rolling Valley Meadow Base (Back & Front Hills)
  ctx.fillStyle = p.meadowBack;
  ctx.beginPath();
  ctx.moveTo(0, H);
  ctx.lineTo(0, H * 0.52);
  ctx.bezierCurveTo(W * 0.28, H * 0.46, W * 0.65, H * 0.56, W, H * 0.49);
  ctx.lineTo(W, H);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = p.meadowFront;
  ctx.beginPath();
  ctx.moveTo(0, H);
  ctx.lineTo(0, H * 0.66);
  ctx.bezierCurveTo(W * 0.32, H * 0.61, W * 0.68, H * 0.72, W, H * 0.63);
  ctx.lineTo(W, H);
  ctx.closePath();
  ctx.fill();

  // 7. Cascading Multi-Tier Waterfall & Winding Sparkling River
  const wfTopX = W * 0.36;
  const wfTopY = H * 0.45;
  const wfBotY = H * 0.62;
  const wfWidth = W * 0.055;

  const wfGrad = ctx.createLinearGradient(wfTopX, wfTopY, wfTopX, wfBotY);
  wfGrad.addColorStop(0, p.waterFoam);
  wfGrad.addColorStop(0.45, p.waterMain);
  wfGrad.addColorStop(1, p.waterFoam);
  ctx.fillStyle = wfGrad;
  ctx.beginPath();
  ctx.moveTo(wfTopX - wfWidth * 0.45, wfTopY);
  ctx.lineTo(wfTopX + wfWidth * 0.45, wfTopY);
  ctx.lineTo(wfTopX + wfWidth * 0.65, wfBotY);
  ctx.lineTo(wfTopX - wfWidth * 0.65, wfBotY);
  ctx.closePath();
  ctx.fill();

  // Animated vertical falling water streaks
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
  ctx.lineWidth = 2;
  for (let s = -2; s <= 2; s++) {
    const sx = wfTopX + s * (wfWidth * 0.18);
    const offset = ((t * 95 + Math.abs(s) * 23) % 34);
    ctx.beginPath();
    ctx.moveTo(sx, wfTopY + offset * 0.4);
    ctx.lineTo(sx, wfBotY - 6);
    ctx.stroke();
  }

  // Winding River from waterfall plunge pool down to foreground
  const riverGrad = ctx.createLinearGradient(wfTopX, wfBotY, W * 0.54, H);
  riverGrad.addColorStop(0, p.waterMain);
  riverGrad.addColorStop(1, p.waterDeep);
  ctx.fillStyle = riverGrad;
  ctx.beginPath();
  ctx.moveTo(wfTopX - wfWidth * 0.7, wfBotY);
  ctx.bezierCurveTo(W * 0.33, H * 0.74, W * 0.46, H * 0.84, W * 0.45, H);
  ctx.lineTo(W * 0.63, H);
  ctx.bezierCurveTo(W * 0.58, H * 0.83, W * 0.43, H * 0.73, wfTopX + wfWidth * 0.7, wfBotY);
  ctx.closePath();
  ctx.fill();

  // Waterfall plunge pool mist & foam rings
  for (let f = 0; f < 5; f++) {
    const pulse = ((t * 0.9 + f * 0.2) % 1);
    const rx = wfWidth * (0.5 + pulse * 0.85);
    const ry = 6 + pulse * 8;
    ctx.strokeStyle = `rgba(255, 255, 255, ${(1 - pulse) * 0.65})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(wfTopX, wfBotY + 2, rx, ry, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Shimmering river ripples
  for (let r = 0; r < 6; r++) {
    const prog = ((r / 6 + t * 0.08) % 1);
    const ry = wfBotY + 18 + prog * (H - wfBotY - 26);
    const rx = wfTopX + prog * (W * 0.18) + Math.sin(prog * 7 + t * 2) * 10;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(rx - 12 - prog * 14, ry);
    ctx.lineTo(rx + 12 + prog * 14, ry);
    ctx.stroke();
  }

  // Swimming River Fish / Koi silhouettes
  [0.28, 0.64].forEach((offset, idx) => {
    const pFish = (t * 0.14 + offset) % 1;
    const fy = wfBotY + 35 + pFish * (H - wfBotY - 55);
    const fx = wfTopX + pFish * (W * 0.18) + (idx === 0 ? -10 : 12);
    ctx.save();
    ctx.translate(fx, fy);
    ctx.rotate(0.45 + Math.sin(t * 6 + idx) * 0.12);
    ctx.fillStyle = world.motif === 'sakura' ? '#FB7185' : '#FDE047';
    ctx.beginPath();
    ctx.ellipse(0, 0, 8, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });

  // Torii Bridge in Sakura Sanctuary
  if (world.motif === 'sakura') {
    const bx = W * 0.46;
    const by = H * 0.77;
    ctx.strokeStyle = '#DC2626';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(bx, by + 18, 42, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
  }

  // 8. Layered Swaying Forest Canopy Trees (Left & Right Flanks)
  const drawStylizedTree = (tx, ty, scale, seed) => {
    const sway = Math.sin(t * 1.6 + seed) * 0.045;
    ctx.save();
    ctx.translate(tx, ty);
    ctx.rotate(sway);
    ctx.scale(scale, scale);

    ctx.fillStyle = '#3E2723';
    ctx.fillRect(-4, -36, 8, 38);

    if (world.motif === 'savannah') {
      ctx.fillStyle = p.foliageDark;
      ctx.beginPath();
      ctx.ellipse(0, -42, 42, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = p.foliageLight;
      ctx.beginPath();
      ctx.ellipse(0, -46, 36, 10, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (world.motif === 'lagoon') {
      for (let f = 0; f < 5; f++) {
        const ang = -2.5 + f * 0.55;
        ctx.fillStyle = f % 2 === 0 ? p.foliageDark : p.foliageLight;
        ctx.beginPath();
        ctx.ellipse(Math.cos(ang) * 20, -36 + Math.sin(ang) * 12, 24, 6, ang * 0.6, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (world.motif === 'sakura' || world.motif === 'canyon' || world.motif === 'sky') {
      ctx.fillStyle = p.foliageDark;
      ctx.beginPath();
      ctx.arc(-14, -36, 20, 0, Math.PI * 2);
      ctx.arc(14, -36, 20, 0, Math.PI * 2);
      ctx.arc(0, -50, 24, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = p.foliageLight;
      ctx.beginPath();
      ctx.arc(-10, -40, 15, 0, Math.PI * 2);
      ctx.arc(10, -40, 15, 0, Math.PI * 2);
      ctx.arc(0, -54, 18, 0, Math.PI * 2);
      ctx.fill();
    } else {
      [0, -16, -32].forEach((yOff, tier) => {
        const w = 26 - tier * 5;
        ctx.fillStyle = tier === 2 ? p.foliageLight : p.foliageDark;
        ctx.beginPath();
        ctx.moveTo(0, yOff - 28);
        ctx.lineTo(-w, yOff);
        ctx.lineTo(w, yOff);
        ctx.closePath();
        ctx.fill();
      });
    }
    ctx.restore();
  };

  const treeCoords = [
    [0.07, 0.64, 1.15, 0.2],
    [0.14, 0.68, 1.35, 1.1],
    [0.22, 0.62, 0.95, 2.3],
    [0.27, 0.72, 1.25, 0.7],
    [0.64, 0.61, 1.0, 1.9],
    [0.73, 0.66, 1.3, 2.8],
    [0.83, 0.63, 1.1, 0.5],
    [0.92, 0.7, 1.4, 1.6],
  ];
  treeCoords.forEach(([fx, fy, sc, sd]) => drawStylizedTree(W * fx, H * fy, sc, sd));

  // Glowing Giant Mushrooms in Twilight Jungle
  if (world.motif === 'jungle') {
    [
      [W * 0.2, H * 0.78, 1.1],
      [W * 0.81, H * 0.81, 0.95],
    ].forEach(([mx, my, ms], idx) => {
      ctx.save();
      ctx.translate(mx, my);
      ctx.scale(ms, ms);
      ctx.fillStyle = '#E0F2FE';
      ctx.fillRect(-4, -22, 8, 22);
      ctx.fillStyle = idx === 0 ? '#22D3EE' : '#E879F9';
      ctx.beginPath();
      ctx.arc(0, -22, 18, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    });
  }

  // 9. Blooming Wildflower Meadow, Floating Golden Pollen & Wildlife
  for (let fl = 0; fl < 38; fl++) {
    const fx = W * (0.56 + ((fl * 43) % 42) * 0.01);
    const fy = H * (0.68 + ((fl * 29) % 30) * 0.01);
    const sway = Math.sin(t * 2.4 + fl) * 2.5;
    ctx.strokeStyle = '#15803D';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(fx, fy);
    ctx.lineTo(fx + sway, fy - 9);
    ctx.stroke();

    ctx.fillStyle = fl % 2 === 0 ? p.blossomA : p.blossomB;
    ctx.beginPath();
    ctx.arc(fx + sway, fy - 10, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Animated Grazing Wildlife Silhouette (Deer / Fox / Giraffe / Hare)
  const animalX = W * 0.76 + Math.sin(t * 0.35) * 14;
  const animalY = H * 0.74;
  const headNod = Math.sin(t * 1.8) * 3;
  ctx.save();
  ctx.translate(animalX, animalY);
  ctx.fillStyle = p.faunaColor;
  ctx.beginPath();
  ctx.ellipse(0, 0, 14, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-9, 4, 3, 12);
  ctx.fillRect(6, 4, 3, 12);
  const neckH = world.motif === 'savannah' ? 24 : 12;
  ctx.fillRect(9, -neckH + headNod * 0.5, 4, neckH);
  ctx.beginPath();
  ctx.arc(13, -neckH + headNod, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Soaring Birds in the Sky
  for (let b = 0; b < 5; b++) {
    const bx = ((W * (0.28 + b * 0.05) + t * (22 + b * 3)) % (W + 120)) - 60;
    const by = H * (0.19 + (b % 3) * 0.04) + Math.sin(t * 3 + b) * 6;
    const wing = Math.sin(t * 7 + b * 1.4) * 5;
    ctx.strokeStyle = p.birdColor;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(bx - 8, by - wing);
    ctx.quadraticCurveTo(bx - 3, by - 3, bx, by);
    ctx.quadraticCurveTo(bx + 3, by - 3, bx + 8, by - wing);
    ctx.stroke();
  }

  // Fluttering Butterflies & Golden Pollen over Meadow
  for (let bf = 0; bf < 7; bf++) {
    const bfx = W * (0.62 + bf * 0.048) + Math.sin(t * 1.9 + bf * 2) * 16;
    const bfy = H * (0.66 + (bf % 3) * 0.07) + Math.cos(t * 2.5 + bf) * 10;
    const flap = Math.abs(Math.cos(t * 11 + bf)) * 5 + 1.5;
    ctx.fillStyle = bf % 2 === 0 ? p.blossomB : p.blossomA;
    ctx.beginPath();
    ctx.ellipse(bfx - 2, bfy, flap, 3, -0.3, 0, Math.PI * 2);
    ctx.ellipse(bfx + 2, bfy, flap, 3, 0.3, 0, Math.PI * 2);
    ctx.fill();
  }
}

/**
 * ============================================================================
 * ZERO-BLUR PROCEDURAL MICRO-SCALE LAYER RENDERERS (LAYERS 1 THROUGH 7)
 * ============================================================================
 */
function renderMicroLayer(ctx, W, H, world, layerIdx, region, t) {
  const p = world.palette;
  const R = Math.min(W, H) * 0.42;

  const bg = ctx.createRadialGradient(0, 0, R * 0.05, 0, 0, Math.max(W, H) * 0.85);
  bg.addColorStop(0, p.microBgBottom);
  bg.addColorStop(1, p.microBgTop);
  ctx.fillStyle = bg;
  ctx.fillRect(-W, -H, W * 2, H * 2);

  // Soft ambient bokeh particles
  for (let i = 0; i < 16; i++) {
    const ang = i * 1.7 + t * 0.15;
    const dist = R * (0.25 + (i % 5) * 0.22);
    ctx.fillStyle = i % 2 === 0 ? p.quantumGlow + '26' : 'rgba(255, 255, 255, 0.10)';
    ctx.beginPath();
    ctx.arc(Math.cos(ang) * dist, Math.sin(ang) * dist, 4 + (i % 4) * 3, 0, Math.PI * 2);
    ctx.fill();
  }

  // LAYER 1 (10x): CLOSE-UP HABITAT GROVE
  if (layerIdx === 1) {
    if (region === 'waterfall') {
      const streamGrad = ctx.createLinearGradient(0, -R, 0, R);
      streamGrad.addColorStop(0, p.waterMain);
      streamGrad.addColorStop(1, p.waterDeep);
      ctx.fillStyle = streamGrad;
      ctx.beginPath();
      ctx.roundRect(-R * 0.75, -R * 0.85, R * 1.5, R * 1.7, 48);
      ctx.fill();

      ctx.strokeStyle = p.waterFoam;
      ctx.lineWidth = 4;
      for (let s = -3; s <= 3; s++) {
        const yOff = ((t * 140 + Math.abs(s) * 45) % (R * 1.4)) - R * 0.7;
        ctx.beginPath();
        ctx.moveTo(s * 38, yOff);
        ctx.quadraticCurveTo(s * 38 + 14, yOff + 32, s * 38, yOff + 64);
        ctx.stroke();
      }

      [
        [-R * 0.58, -R * 0.18, 56],
        [R * 0.6, R * 0.22, 64],
      ].forEach(([bx, by, br]) => {
        ctx.fillStyle = p.mountainMid;
        ctx.beginPath();
        ctx.arc(bx, by, br, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = p.foliageLight;
        ctx.beginPath();
        ctx.arc(bx, by - br * 0.25, br * 0.82, Math.PI, 0);
        ctx.fill();
      });

      const jumpY = Math.sin(t * 2.8) * 18;
      ctx.save();
      ctx.translate(0, jumpY);
      ctx.rotate(-0.35 + Math.cos(t * 2.8) * 0.2);
      ctx.fillStyle = p.blossomA;
      ctx.beginPath();
      ctx.ellipse(0, 0, 44, 18, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(22, -4, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return;
    }

    if (region === 'mountain') {
      ctx.fillStyle = p.mountainMid;
      ctx.beginPath();
      ctx.moveTo(-R, R * 0.8);
      ctx.lineTo(-R * 0.2, -R * 0.25);
      ctx.lineTo(R * 0.35, -R * 0.12);
      ctx.lineTo(R, R * 0.8);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = p.snowCap;
      ctx.beginPath();
      ctx.moveTo(-R * 0.2, -R * 0.25);
      ctx.lineTo(-R * 0.44, R * 0.08);
      ctx.lineTo(R * 0.08, R * 0.04);
      ctx.closePath();
      ctx.fill();

      const flap = Math.sin(t * 5) * 14;
      ctx.strokeStyle = p.sunColor;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(-54, -R * 0.32 - flap);
      ctx.quadraticCurveTo(-18, -R * 0.42, 0, -R * 0.32);
      ctx.quadraticCurveTo(18, -R * 0.42, 54, -R * 0.32 - flap);
      ctx.stroke();
      return;
    }

    for (let f = -2; f <= 2; f++) {
      const sway = Math.sin(t * 2 + f) * 0.1;
      ctx.save();
      ctx.translate(f * 46, R * 0.55);
      ctx.rotate(f * 0.22 + sway);
      ctx.fillStyle = f % 2 === 0 ? p.foliageLight : p.foliageDark;
      ctx.beginPath();
      ctx.ellipse(0, -R * 0.45, 22, R * 0.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    for (let pet = 0; pet < 6; pet++) {
      const a = (pet / 6) * Math.PI * 2 + t * 0.2;
      ctx.fillStyle = p.blossomA;
      ctx.beginPath();
      ctx.ellipse(Math.cos(a) * 44, Math.sin(a) * 44, 34, 20, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = p.blossomB;
    ctx.beginPath();
    ctx.arc(0, 0, 26, 0, Math.PI * 2);
    ctx.fill();
    return;
  }

  // LAYER 2 (100x): DEWDROP, PETAL & CRYSTAL SURFACE
  if (layerIdx === 2) {
    if (region === 'mountain') {
      ctx.save();
      ctx.rotate(Math.sin(t * 0.8) * 0.08);
      ctx.fillStyle = p.waterMain + 'AA';
      ctx.beginPath();
      ctx.moveTo(0, -R * 0.65);
      ctx.lineTo(R * 0.42, -R * 0.15);
      ctx.lineTo(R * 0.32, R * 0.55);
      ctx.lineTo(-R * 0.32, R * 0.55);
      ctx.lineTo(-R * 0.42, -R * 0.15);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = 'rgba(255, 255, 255, 0.38)';
      ctx.beginPath();
      ctx.moveTo(0, -R * 0.65);
      ctx.lineTo(R * 0.18, 0);
      ctx.lineTo(0, R * 0.55);
      ctx.lineTo(-R * 0.18, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      return;
    }

    ctx.fillStyle = region === 'waterfall' ? p.waterDeep : p.foliageDark;
    ctx.beginPath();
    ctx.ellipse(0, 0, R * 0.85, R * 0.62, -0.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = p.foliageLight;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-R * 0.75, R * 0.15);
    ctx.quadraticCurveTo(0, -R * 0.05, R * 0.75, -R * 0.15);
    ctx.stroke();

    const dropR = R * 0.36;
    const dropGrad = ctx.createRadialGradient(
      -dropR * 0.3,
      -dropR * 0.3,
      dropR * 0.08,
      0,
      0,
      dropR
    );
    dropGrad.addColorStop(0, 'rgba(255, 255, 255, 0.92)');
    dropGrad.addColorStop(0.35, p.waterMain + 'AA');
    dropGrad.addColorStop(1, p.waterDeep + 'CC');
    ctx.fillStyle = dropGrad;
    ctx.beginPath();
    ctx.arc(0, 0, dropR, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
    ctx.beginPath();
    ctx.ellipse(-dropR * 0.34, -dropR * 0.34, dropR * 0.24, dropR * 0.13, -0.6, 0, Math.PI * 2);
    ctx.fill();
    return;
  }

  // LAYER 3 (1,000x): MICROSCOPIC POLLEN & DIATOM ALGAE WORLD
  if (layerIdx === 3) {
    ctx.save();
    ctx.rotate(t * 0.25);
    const spikes = 12;
    for (let s = 0; s < spikes; s++) {
      const a = (s / spikes) * Math.PI * 2;
      ctx.fillStyle = s % 2 === 0 ? p.blossomB : p.quantumGlow;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a - 0.14) * R * 0.36, Math.sin(a - 0.14) * R * 0.36);
      ctx.lineTo(Math.cos(a) * R * 0.58, Math.sin(a) * R * 0.58);
      ctx.lineTo(Math.cos(a + 0.14) * R * 0.36, Math.sin(a + 0.14) * R * 0.36);
      ctx.closePath();
      ctx.fill();
    }
    const coreGrad = ctx.createRadialGradient(0, 0, 10, 0, 0, R * 0.4);
    coreGrad.addColorStop(0, p.sunColor);
    coreGrad.addColorStop(1, p.blossomB);
    ctx.fillStyle = coreGrad;
    ctx.beginPath();
    ctx.arc(0, 0, R * 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  // LAYER 4 (10,000x): LIVING PLANT & WATER CELL INTERIOR
  if (layerIdx === 4) {
    ctx.strokeStyle = p.quantumGlow;
    ctx.lineWidth = 8;
    ctx.fillStyle = p.foliageDark + '88';
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const x = Math.cos(a) * R * 0.68;
      const y = Math.sin(a) * R * 0.68;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = p.blossomA;
    ctx.beginPath();
    ctx.arc(-18, -12, R * 0.2, 0, Math.PI * 2);
    ctx.fill();

    for (let c = 0; c < 5; c++) {
      const a = (c / 5) * Math.PI * 2 + t * 0.45;
      const cx = Math.cos(a) * R * 0.38;
      const cy = Math.sin(a) * R * 0.38;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(a + Math.PI / 2);
      ctx.fillStyle = p.quantumGlow;
      ctx.beginPath();
      ctx.ellipse(0, 0, 28, 15, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    return;
  }

  // LAYER 5 (100,000x): MOLECULAR & BIOLUMINESCENT DNA HELIX REALM
  if (layerIdx === 5) {
    const rungs = 11;
    const span = R * 1.25;
    for (let i = -rungs; i <= rungs; i++) {
      const frac = i / rungs;
      const y = frac * (span * 0.5);
      const phase = frac * Math.PI * 2.1 + t * 1.7;
      const x1 = Math.sin(phase) * R * 0.36;
      const x2 = -x1;
      const depth = Math.cos(phase);

      ctx.strokeStyle = i % 2 === 0 ? p.quantumGlow : p.blossomB;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(x1, y);
      ctx.lineTo(x2, y);
      ctx.stroke();

      ctx.fillStyle = p.waterMain;
      ctx.beginPath();
      ctx.arc(x1, y, 10 + depth * 3, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = p.blossomA;
      ctx.beginPath();
      ctx.arc(x2, y, 10 - depth * 3, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }

  // LAYER 6 (10,000,000x): ATOMIC ELECTRON ORBITALS
  if (layerIdx === 6) {
    [0, Math.PI / 3, -Math.PI / 3].forEach((ang, idx) => {
      ctx.save();
      ctx.rotate(ang + t * 0.2 * (idx % 2 === 0 ? 1 : -1));
      ctx.strokeStyle = idx === 0 ? p.quantumGlow : idx === 1 ? p.waterMain : p.blossomB;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.ellipse(0, 0, R * 0.66, R * 0.22, 0, 0, Math.PI * 2);
      ctx.stroke();

      const ea = t * 2.5 + idx * 2.1;
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(Math.cos(ea) * R * 0.66, Math.sin(ea) * R * 0.22, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    const nucGlow = ctx.createRadialGradient(0, 0, 4, 0, 0, 46);
    nucGlow.addColorStop(0, '#FFFFFF');
    nucGlow.addColorStop(0.5, p.blossomA);
    nucGlow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = nucGlow;
    ctx.beginPath();
    ctx.arc(0, 0, 46, 0, Math.PI * 2);
    ctx.fill();
    return;
  }

  // LAYER 7 (100,000,000x): QUANTUM PHOTON & NATURE SPARK FIELD
  for (let ring = 1; ring <= 4; ring++) {
    const rad = R * (0.18 * ring) + Math.sin(t * 3 - ring) * 8;
    ctx.strokeStyle = ring % 2 === 0 ? p.quantumGlow + '88' : p.blossomB + '66';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, rad, 0, Math.PI * 2);
    ctx.stroke();
  }

  for (let q = 0; q < 9; q++) {
    const a = (q / 9) * Math.PI * 2 + t * 1.1;
    const dist = R * (0.22 + (q % 3) * 0.18) + Math.sin(t * 3.5 + q) * 10;
    const qx = Math.cos(a) * dist;
    const qy = Math.sin(a) * dist;
    const spark = ctx.createRadialGradient(qx, qy, 2, qx, qy, 22);
    spark.addColorStop(0, '#FFFFFF');
    spark.addColorStop(0.45, q % 2 === 0 ? p.quantumGlow : p.blossomB);
    spark.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = spark;
    ctx.beginPath();
    ctx.arc(qx, qy, 22, 0, Math.PI * 2);
    ctx.fill();
  }
}

/**
 * Load saved preferences from localStorage safely
 */
function loadSavedPrefs() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export default function App() {
  const saved = useMemo(() => loadSavedPrefs(), []);

  // Persisted User Settings
  const [worldId, setWorldId] = useState(
    saved?.worldId && SCENIC_WORLDS.some((w) => w.id === saved.worldId)
      ? saved.worldId
      : SCENIC_WORLDS[0].id
  );
  const [soundEnabled, setSoundEnabled] = useState(
    typeof saved?.soundEnabled === 'boolean' ? saved.soundEnabled : true
  );

  // Interactive Camera & HUD State
  const [zoomExp, setZoomExp] = useState(0.0); // 0.0 (1x) -> 7.99 (100,000,000x)
  const [isAutoDiving, setIsAutoDiving] = useState(false);
  const [hudVisible, setHudVisible] = useState(true);
  const [activeRegion, setActiveRegion] = useState('waterfall');
  const [hoverReticle, setHoverReticle] = useState(null);

  // Export Modal State
  const [exportOpen, setExportOpen] = useState(false);
  const [exportTab, setExportTab] = useState('jsx');
  const [copied, setCopied] = useState(false);

  // Refs for 60fps Canvas Camera Engine, Drag Interaction & Web Audio
  const canvasRef = useRef(null);
  const audioCtxRef = useRef(null);
  const camRef = useRef({
    targetX: 0,
    targetY: 0,
    zoomExp: 0.0,
    currX: 0,
    currY: 0,
    currZoom: 0.0,
    autoDir: 1,
    lastLayer: 0,
    lastUiTs: 0,
    isDragging: false,
    dragMoved: false,
    dragStartX: 0,
    dragStartY: 0,
    dragBaseTargetX: 0,
    dragBaseTargetY: 0,
  });

  const activeWorld = useMemo(
    () => SCENIC_WORLDS.find((w) => w.id === worldId) || SCENIC_WORLDS[0],
    [worldId]
  );

  const reactiveRef = useRef({ activeWorld, soundEnabled, isAutoDiving, activeRegion });
  useEffect(() => {
    reactiveRef.current = { activeWorld, soundEnabled, isAutoDiving, activeRegion };
  }, [activeWorld, soundEnabled, isAutoDiving, activeRegion]);

  // Persist active world and sound setting in localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          worldId,
          soundEnabled,
        })
      );
    } catch {
      // Ignore storage errors
    }
  }, [worldId, soundEnabled]);

  /**
   * Native Web Audio API Soothing Harmonic Chime Synthesizer on 10x Layer Crossings
   */
  const playAmbientChime = useCallback((layerIdx, direction = 1) => {
    if (!reactiveRef.current.soundEnabled) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      if (!audioCtxRef.current) {
        audioCtxRef.current = new AudioCtx();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
      if (ctx.state !== 'running') return;

      const notes = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 659.25, 783.99];
      const base = notes[Math.min(7, Math.max(0, layerIdx))];
      const now = ctx.currentTime;

      [1, 1.5].forEach((ratio, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        const fStart = direction >= 0 ? base * ratio * 0.98 : base * ratio * 1.02;
        const fEnd = base * ratio;

        osc.frequency.setValueAtTime(fStart, now + idx * 0.05);
        osc.frequency.exponentialRampToValueAtTime(fEnd, now + idx * 0.05 + 0.25);

        gain.gain.setValueAtTime(0.0001, now + idx * 0.05);
        gain.gain.exponentialRampToValueAtTime(idx === 0 ? 0.036 : 0.016, now + idx * 0.05 + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.05 + 0.55);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.05);
        osc.stop(now + idx * 0.05 + 0.58);
      });
    } catch {
      // Fail silently
    }
  }, []);

  /**
   * Clamp camera normalized coordinates so the 1x panorama always covers 100% of viewport
   */
  const clampCameraPan = (x, y, zExp) => {
    const mag = Math.pow(10, Math.max(0, zExp));
    const maxPan = Math.max(0, 0.5 - 0.5 / mag);
    return {
      x: Math.max(-maxPan, Math.min(maxPan, x)),
      y: Math.max(-maxPan, Math.min(maxPan, y)),
    };
  };

  /**
   * Zoom relative to a specific screen point (px, py)
   */
  const zoomAtScreenPoint = useCallback((deltaExp, px, py) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const cam = camRef.current;
    const dx = (px - rect.width / 2) / rect.width;
    const dy = (py - rect.height / 2) / rect.height;

    const oldMag = Math.pow(10, cam.zoomExp);
    const worldX = cam.targetX + dx / oldMag;
    const worldY = cam.targetY + dy / oldMag;

    if (deltaExp > 0 && cam.zoomExp < 1.35) {
      const detected = classifyWorldRegion(worldX, worldY);
      setActiveRegion(detected);
    }

    const nextZoom = Math.min(7.99, Math.max(0.0, cam.zoomExp + deltaExp));
    const nextMag = Math.pow(10, nextZoom);
    const rawTargetX = worldX - dx / nextMag;
    const rawTargetY = worldY - dy / nextMag;
    const clamped = clampCameraPan(rawTargetX, rawTargetY, nextZoom);

    cam.zoomExp = nextZoom;
    cam.targetX = clamped.x;
    cam.targetY = clamped.y;
  }, []);

  /**
   * Canvas Pointer Down / Move / Up / ContextMenu / Wheel Handlers
   */
  const handlePointerDown = useCallback((e) => {
    if (e.button !== 0) return;
    const cam = camRef.current;
    cam.isDragging = true;
    cam.dragMoved = false;
    cam.dragStartX = e.clientX;
    cam.dragStartY = e.clientY;
    cam.dragBaseTargetX = cam.targetX;
    cam.dragBaseTargetY = cam.targetY;
  }, []);

  const handlePointerMove = useCallback((e) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    const cam = camRef.current;

    if (cam.isDragging) {
      const movePxX = e.clientX - cam.dragStartX;
      const movePxY = e.clientY - cam.dragStartY;
      if (Math.hypot(movePxX, movePxY) > 6) {
        cam.dragMoved = true;
        setIsAutoDiving(false);
        const mag = Math.pow(10, cam.zoomExp);
        const rawX = cam.dragBaseTargetX - movePxX / (rect.width * mag);
        const rawY = cam.dragBaseTargetY - movePxY / (rect.height * mag);
        const clamped = clampCameraPan(rawX, rawY, cam.zoomExp);
        cam.targetX = clamped.x;
        cam.targetY = clamped.y;
      }
    }

    const dx = (px - rect.width / 2) / rect.width;
    const dy = (py - rect.height / 2) / rect.height;
    const mag = Math.pow(10, cam.currZoom);
    const worldX = cam.currX + dx / mag;
    const worldY = cam.currY + dy / mag;
    const region =
      cam.currZoom < 1.35 ? classifyWorldRegion(worldX, worldY) : reactiveRef.current.activeRegion;

    setHoverReticle({ x: px, y: py, region });
  }, []);

  const handlePointerUp = useCallback(
    (e) => {
      if (e.button !== 0) return;
      const cam = camRef.current;
      const wasDrag = cam.dragMoved;
      cam.isDragging = false;
      cam.dragMoved = false;

      if (!wasDrag) {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const rect = canvas.getBoundingClientRect();
        setIsAutoDiving(false);
        zoomAtScreenPoint(1.15, e.clientX - rect.left, e.clientY - rect.top);
      }
    },
    [zoomAtScreenPoint]
  );

  const handlePointerLeave = useCallback(() => {
    camRef.current.isDragging = false;
    setHoverReticle(null);
  }, []);

  const handleContextMenu = useCallback(
    (e) => {
      e.preventDefault();
      const canvas = canvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      setIsAutoDiving(false);
      zoomAtScreenPoint(-1.15, e.clientX - rect.left, e.clientY - rect.top);
    },
    [zoomAtScreenPoint]
  );

  const handleWheel = useCallback(
    (e) => {
      e.preventDefault();
      const canvas = canvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      setIsAutoDiving(false);
      const delta = -e.deltaY * 0.0016;
      zoomAtScreenPoint(delta, e.clientX - rect.left, e.clientY - rect.top);
    },
    [zoomAtScreenPoint]
  );

  const handleSliderChange = useCallback((e) => {
    const val = parseFloat(e.target.value);
    setIsAutoDiving(false);
    const cam = camRef.current;
    const clamped = clampCameraPan(cam.targetX, cam.targetY, val);
    cam.zoomExp = val;
    cam.currZoom = val;
    cam.targetX = clamped.x;
    cam.targetY = clamped.y;
    setZoomExp(val);
  }, []);

  const handleResetView = useCallback(() => {
    setIsAutoDiving(false);
    const cam = camRef.current;
    cam.zoomExp = 0.0;
    cam.targetX = 0;
    cam.targetY = 0;
  }, []);

  // Close Export modal on Escape key
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && exportOpen) {
        setExportOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [exportOpen]);

  /**
   * ==========================================================================
   * 60FPS HIGH-DPI LOGARITHMIC SCENIC ZOOM CANVAS ENGINE
   * ==========================================================================
   */
  useEffect(() => {
    let rafId = null;
    let lastTs = performance.now();

    const renderLoop = (now) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;
      const t = now / 1000;

      const cam = camRef.current;
      const { activeWorld: world, isAutoDiving: autoDive, activeRegion: region } =
        reactiveRef.current;

      // Auto-Dive Cinematic Tour smooth progression
      if (autoDive) {
        cam.zoomExp += cam.autoDir * dt * 0.58;
        if (cam.zoomExp >= 7.95) {
          cam.zoomExp = 7.95;
          cam.autoDir = -1;
        } else if (cam.zoomExp <= 0.01) {
          cam.zoomExp = 0.01;
          cam.autoDir = 1;
        }
        const targetFocusX = region === 'meadow' ? 0.16 : -0.11;
        const targetFocusY = region === 'meadow' ? 0.18 : 0.06;
        const clamped = clampCameraPan(targetFocusX, targetFocusY, cam.zoomExp);
        cam.targetX = clamped.x;
        cam.targetY = clamped.y;
      }

      // Smooth spring/lerp interpolation for camera position & zoom
      const ease = 1 - Math.exp(-dt * 9.0);
      cam.currZoom += (cam.zoomExp - cam.currZoom) * ease;
      cam.currX += (cam.targetX - cam.currX) * ease;
      cam.currY += (cam.targetY - cam.currY) * ease;

      // Trigger gentle harmonic chime on 10x layer crossings
      const currLayer = Math.min(7, Math.max(0, Math.floor(cam.currZoom)));
      if (currLayer !== cam.lastLayer) {
        const dir = currLayer > cam.lastLayer ? 1 : -1;
        cam.lastLayer = currLayer;
        playAmbientChime(currLayer, dir);
      }

      // Throttled React HUD state update (~25fps)
      if (now - cam.lastUiTs > 40) {
        cam.lastUiTs = now;
        setZoomExp(cam.currZoom);
      }

      const canvas = canvasRef.current;
      if (canvas) {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const rect = canvas.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          const targetW = Math.round(rect.width * dpr);
          const targetH = Math.round(rect.height * dpr);
          if (canvas.width !== targetW || canvas.height !== targetH) {
            canvas.width = targetW;
            canvas.height = targetH;
          }

          const ctx = canvas.getContext('2d');
          ctx.save();
          ctx.scale(dpr, dpr);

          const W = rect.width;
          const H = rect.height;
          const fraction = cam.currZoom - currLayer;

          const renderLayerPass = (layerIndex, scaleFactor, alpha) => {
            if (layerIndex < 0 || layerIndex > 7 || alpha <= 0.01) return;
            ctx.save();
            ctx.globalAlpha = alpha;

            if (layerIndex === 0) {
              ctx.translate(W / 2, H / 2);
              ctx.scale(scaleFactor, scaleFactor);
              ctx.translate(-W / 2 - cam.currX * W, -H / 2 - cam.currY * H);
              renderMacroPanorama(ctx, W, H, world, t);
            } else {
              ctx.translate(W / 2, H / 2);
              ctx.scale(scaleFactor, scaleFactor);
              renderMicroLayer(ctx, W, H, world, layerIndex, region, t);
            }
            ctx.restore();
          };

          const outerScale = Math.pow(10, fraction);
          const outerAlpha = fraction > 0.68 ? Math.max(0, 1 - (fraction - 0.68) / 0.32) : 1.0;
          renderLayerPass(currLayer, outerScale, outerAlpha);

          if (currLayer < 7 && fraction > 0.04) {
            const innerScale = Math.pow(10, fraction - 1);
            const innerAlpha = Math.min(1, (fraction - 0.04) / 0.52);
            renderLayerPass(currLayer + 1, innerScale, innerAlpha);
          }

          ctx.restore();
        }
      }

      rafId = window.requestAnimationFrame(renderLoop);
    };

    rafId = window.requestAnimationFrame(renderLoop);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [playAmbientChime]);

  // Derived Telemetry Readouts
  const currentLayerIdx = Math.min(7, Math.max(0, Math.floor(zoomExp)));
  const currentTier = SCALE_TIERS[currentLayerIdx];
  const exactMag = Math.round(Math.pow(10, zoomExp));
  const regionMeta = REGION_HUD_INFO[activeRegion] || REGION_HUD_INFO.waterfall;

  const activeLayerDisplayName =
    currentLayerIdx === 0
      ? currentTier.name
      : currentLayerIdx === 1
      ? regionMeta.subLayer1
      : currentLayerIdx === 2
      ? regionMeta.subLayer2
      : currentTier.name;

  /**
   * Generate Copy-Ready Code / JSON for Export Modal
   */
  const exportCodeContent = useMemo(() => {
    if (exportTab === 'json') {
      return JSON.stringify(
        {
          studio: 'TerraZoom Studio v1.0',
          activeWorldId: activeWorld.id,
          activeWorldName: activeWorld.name,
          scaleTiers: SCALE_TIERS,
          worlds: SCENIC_WORLDS.map((w) => ({
            id: w.id,
            name: w.name,
            motif: w.motif,
            palette: w.palette,
          })),
        },
        null,
        2
      );
    }

    return `import React, { useState, useEffect, useRef } from 'react';

/**
 * <TerraZoom /> — Self-Contained Logarithmic Scenic Nature Zoom Canvas
 * Configured for "${activeWorld.name}"
 */
const PALETTE = ${JSON.stringify(activeWorld.palette, null, 2)};

export function TerraZoom() {
  const [zoomExp, setZoomExp] = useState(0);
  const canvasRef = useRef(null);
  const camRef = useRef({ targetZoom: 0, currZoom: 0, targetX: 0, targetY: 0, currX: 0, currY: 0 });

  useEffect(() => {
    let rafId;
    const render = (now) => {
      const t = now / 1000;
      const cam = camRef.current;
      cam.currZoom += (cam.targetZoom - cam.currZoom) * 0.14;
      cam.currX += (cam.targetX - cam.currX) * 0.14;
      cam.currY += (cam.targetY - cam.currY) * 0.14;
      setZoomExp(cam.currZoom);

      const canvas = canvasRef.current;
      if (canvas) {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const rect = canvas.getBoundingClientRect();
        canvas.width = Math.round(rect.width * dpr);
        canvas.height = Math.round(rect.height * dpr);
        const ctx = canvas.getContext('2d');
        ctx.scale(dpr, dpr);

        const W = rect.width;
        const H = rect.height;
        const mag = Math.pow(10, cam.currZoom);
        ctx.translate(W / 2, H / 2);
        ctx.scale(mag, mag);
        ctx.translate(-W / 2 - cam.currX * W, -H / 2 - cam.currY * H);

        const sky = ctx.createLinearGradient(0, 0, 0, H * 0.78);
        sky.addColorStop(0, PALETTE.skyTop);
        sky.addColorStop(0.55, PALETTE.skyMid);
        sky.addColorStop(1, PALETTE.skyHorizon);
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, W, H);

        ctx.fillStyle = PALETTE.mountainFar;
        ctx.beginPath();
        ctx.moveTo(0, H * 0.6);
        ctx.lineTo(W * 0.5, H * 0.24);
        ctx.lineTo(W, H * 0.6);
        ctx.fill();

        ctx.fillStyle = PALETTE.meadowBack;
        ctx.fillRect(0, H * 0.55, W, H * 0.45);

        ctx.fillStyle = PALETTE.waterMain;
        ctx.fillRect(W * 0.34, H * 0.45, W * 0.06, H * 0.55);

        ctx.fillStyle = PALETTE.sunColor;
        ctx.beginPath();
        ctx.arc(W * 0.72, H * 0.22 + Math.sin(t) * 3, 28, 0, Math.PI * 2);
        ctx.fill();
      }
      rafId = requestAnimationFrame(render);
    };
    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const handleClick = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const dx = (e.clientX - rect.left - rect.width / 2) / rect.width;
    const dy = (e.clientY - rect.top - rect.height / 2) / rect.height;
    const cam = camRef.current;
    const oldMag = Math.pow(10, cam.targetZoom);
    const wx = cam.targetX + dx / oldMag;
    const wy = cam.targetY + dy / oldMag;
    const nextZoom = Math.min(7.99, cam.targetZoom + 1.15);
    const nextMag = Math.pow(10, nextZoom);
    const maxPan = Math.max(0, 0.5 - 0.5 / nextMag);
    cam.targetZoom = nextZoom;
    cam.targetX = Math.max(-maxPan, Math.min(maxPan, wx - dx / nextMag));
    cam.targetY = Math.max(-maxPan, Math.min(maxPan, wy - dy / nextMag));
  };

  return (
    <div className="relative w-full h-[520px] rounded-2xl overflow-hidden bg-slate-950">
      <canvas
        ref={canvasRef}
        onClick={handleClick}
        onContextMenu={(e) => { e.preventDefault(); camRef.current.targetZoom = Math.max(0, camRef.current.targetZoom - 1.15); }}
        className="w-full h-full block cursor-zoom-in"
      />
      <div className="absolute bottom-4 left-4 px-3 py-1.5 rounded-full bg-slate-950/75 text-white text-xs font-mono tabular-nums">
        {Math.round(Math.pow(10, zoomExp)).toLocaleString()}x
      </div>
    </div>
  );
}`;
  }, [exportTab, activeWorld]);

  const handleCopyExport = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(exportCodeContent);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = exportCodeContent;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [exportCodeContent]);

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-slate-950 text-slate-100 select-none">
      {/* =====================================================================
          FULL-BLEED INTERACTIVE 60FPS SCENIC ZOOM CANVAS (90%+ UNOBSTRUCTED)
         ===================================================================== */}
      <canvas
        ref={canvasRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerLeave}
        onContextMenu={handleContextMenu}
        onWheel={handleWheel}
        className="w-full h-full block cursor-crosshair touch-none"
        aria-label="TerraZoom Interactive Scenic World Canvas"
      />

      {/* =====================================================================
          SUBTLE INTERACTIVE POINTER TARGETING RETICLE
         ===================================================================== */}
      {hudVisible && hoverReticle && (
        <div
          className="pointer-events-none fixed z-20 -translate-x-1/2 -translate-y-1/2 transition-opacity duration-150"
          style={{ left: hoverReticle.x, top: hoverReticle.y }}
        >
          <div className="flex flex-col items-center">
            <div className="w-11 h-11 rounded-full border border-white/70 bg-white/5 shadow-[0_0_16px_rgba(255,255,255,0.28)] flex items-center justify-center">
              <div className="w-1.5 h-1.5 rounded-full bg-white" />
            </div>
            <div className="mt-1.5 px-2.5 py-0.5 rounded-full bg-slate-950/78 backdrop-blur-md border border-white/15 text-[10.5px] font-medium text-white whitespace-nowrap shadow-lg flex items-center gap-1">
              {hoverReticle.region === 'waterfall' && (
                <Waves className="w-3 h-3 text-sky-300 shrink-0" />
              )}
              {hoverReticle.region === 'meadow' && (
                <Sparkles className="w-3 h-3 text-amber-300 shrink-0" />
              )}
              {hoverReticle.region === 'mountain' && (
                <Mountain className="w-3 h-3 text-cyan-200 shrink-0" />
              )}
              {hoverReticle.region === 'forest' && (
                <Trees className="w-3 h-3 text-emerald-300 shrink-0" />
              )}
              <span>
                {(REGION_HUD_INFO[hoverReticle.region] || REGION_HUD_INFO.waterfall).label} • Click
                to Dive
              </span>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          SLEEK MINIMAL TOP BAR (8 SCENIC WORLD PILLS + HUD + SOUND + EXPORT)
         ===================================================================== */}
      {hudVisible ? (
        <header className="fixed top-3 left-3 right-3 z-30 flex items-center justify-between gap-2 pointer-events-none">
          {/* World Selector Pills Strip */}
          <div className="pointer-events-auto flex items-center gap-1.5 px-2 py-1.5 rounded-2xl bg-slate-950/68 backdrop-blur-xl border border-white/12 shadow-xl overflow-x-auto max-w-[calc(100vw-210px)] sm:max-w-[calc(100vw-260px)]">
            <div className="px-2 flex items-center gap-1.5 text-xs font-bold text-white shrink-0">
              <Compass className="w-4 h-4 text-emerald-300" />
              <span className="hidden md:inline">TerraZoom</span>
            </div>

            <div className="h-4 w-px bg-white/15 shrink-0" />

            {SCENIC_WORLDS.map((w) => {
              const selected = w.id === worldId;
              return (
                <button
                  key={w.id}
                  type="button"
                  onClick={() => {
                    setWorldId(w.id);
                    playAmbientChime(currentLayerIdx, 1);
                  }}
                  className={`px-2.5 py-1 rounded-xl text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap transition-all cursor-pointer ${
                    selected
                      ? 'bg-white text-slate-950 shadow-sm'
                      : 'text-slate-200/90 hover:bg-white/10'
                  }`}
                >
                  <span
                    className="w-2 h-2 rounded-full shrink-0 border border-black/30"
                    style={{ backgroundColor: w.palette.meadowBack }}
                  />
                  <span>{w.name}</span>
                </button>
              );
            })}
          </div>

          {/* Right Utility Controls: HUD Hide, Sound Toggle, Export JSX */}
          <div className="pointer-events-auto flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setHudVisible(false)}
              title="Hide HUD for Pure Fullscreen Exploration"
              className="p-2 rounded-xl bg-slate-950/68 hover:bg-slate-900/85 backdrop-blur-xl border border-white/12 text-slate-200 transition-all cursor-pointer shadow-lg"
              aria-label="Hide HUD"
            >
              <EyeOff className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => {
                const next = !soundEnabled;
                setSoundEnabled(next);
                if (next) {
                  setTimeout(() => playAmbientChime(currentLayerIdx, 1), 30);
                }
              }}
              title={soundEnabled ? 'Mute Ambient Chimes' : 'Enable Ambient Chimes'}
              className={`p-2 rounded-xl backdrop-blur-xl border transition-all cursor-pointer shadow-lg ${
                soundEnabled
                  ? 'bg-emerald-500/25 border-emerald-400/40 text-emerald-200'
                  : 'bg-slate-950/68 border-white/12 text-slate-400'
              }`}
              aria-label="Toggle Sound"
            >
              {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={() => {
                setCopied(false);
                setExportOpen(true);
              }}
              className="px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 bg-white/95 hover:bg-white text-slate-950 shadow-lg transition-all cursor-pointer"
            >
              <Code2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Export &lt;TerraZoom /&gt; JSX</span>
              <span className="sm:hidden">JSX</span>
            </button>
          </div>
        </header>
      ) : (
        /* Minimal floating restore button when HUD is hidden */
        <button
          type="button"
          onClick={() => setHudVisible(true)}
          title="Show HUD Overlays"
          className="fixed top-3.5 right-3.5 z-30 px-3 py-2 rounded-full bg-slate-950/65 hover:bg-slate-900/85 backdrop-blur-md border border-white/15 text-xs font-semibold text-white flex items-center gap-1.5 shadow-lg cursor-pointer"
        >
          <Eye className="w-3.5 h-3.5 text-emerald-300" />
          <span>Show HUD</span>
        </button>
      )}

      {/* =====================================================================
          TOP-LEFT MINIMAL WORLD & MAGNIFICATION PILL
         ===================================================================== */}
      {hudVisible && (
        <div className="fixed top-16 left-3 z-20 pointer-events-none">
          <div className="px-3.5 py-2 rounded-2xl bg-slate-950/65 backdrop-blur-xl border border-white/12 shadow-xl flex flex-col gap-0.5">
            <div className="flex items-center gap-2 text-xs font-bold text-white">
              <MapPin className="w-3.5 h-3.5 text-amber-300 shrink-0" />
              <span>{activeWorld.name}</span>
              <span className="px-2 py-0.5 rounded-full bg-white/15 text-amber-200 font-mono text-[11px] font-extrabold tabular-nums">
                {exactMag.toLocaleString()}x
              </span>
            </div>
            <div className="text-[11px] text-slate-300 flex items-center gap-2 pl-5">
              <span>{activeLayerDisplayName}</span>
              <span className="text-slate-400 font-mono text-[10px] tabular-nums">
                ({currentTier.unit})
              </span>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          COMPACT FLOATING BOTTOM ZOOM DOCK
         ===================================================================== */}
      {hudVisible && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-30 w-[94%] max-w-2xl">
          <div className="px-3.5 py-2 rounded-full bg-slate-950/72 backdrop-blur-xl border border-white/15 shadow-2xl flex items-center gap-2.5">
            {/* - Zoom Out Button */}
            <button
              type="button"
              onClick={() => {
                setIsAutoDiving(false);
                const canvas = canvasRef.current;
                if (canvas) {
                  const r = canvas.getBoundingClientRect();
                  zoomAtScreenPoint(-1.0, r.width / 2, r.height / 2);
                }
              }}
              disabled={zoomExp <= 0.01}
              title="Zoom Out 10x"
              className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 disabled:opacity-35 text-white transition-all cursor-pointer shrink-0"
              aria-label="Zoom Out"
            >
              <ZoomOut className="w-4 h-4" />
            </button>

            {/* Smooth Zoom Scrubber Bar */}
            <div className="flex-1 flex items-center gap-2.5 min-w-0">
              <span className="text-[10.5px] font-mono text-slate-300 tabular-nums shrink-0">
                1x
              </span>
              <input
                type="range"
                min={0}
                max={7.99}
                step={0.01}
                value={zoomExp}
                onChange={handleSliderChange}
                aria-label="Magnification Scrubber"
                className="w-full accent-amber-300 cursor-pointer"
              />
              <span className="hidden sm:inline text-[10.5px] font-mono text-slate-300 tabular-nums shrink-0">
                100M×
              </span>
            </div>

            {/* + Zoom In Button */}
            <button
              type="button"
              onClick={() => {
                setIsAutoDiving(false);
                const canvas = canvasRef.current;
                if (canvas) {
                  const r = canvas.getBoundingClientRect();
                  zoomAtScreenPoint(1.0, r.width / 2, r.height / 2);
                }
              }}
              disabled={zoomExp >= 7.98}
              title="Zoom In 10x"
              className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 disabled:opacity-35 text-white transition-all cursor-pointer shrink-0"
              aria-label="Zoom In"
            >
              <ZoomIn className="w-4 h-4" />
            </button>

            <div className="h-4 w-px bg-white/15 shrink-0" />

            {/* Auto-Dive Tour Toggle */}
            <button
              type="button"
              onClick={() => setIsAutoDiving((v) => !v)}
              className={`px-2.5 py-1 rounded-full text-xs font-bold flex items-center gap-1 transition-all cursor-pointer shrink-0 ${
                isAutoDiving
                  ? 'bg-amber-300 text-slate-950'
                  : 'bg-white/10 hover:bg-white/20 text-amber-200'
              }`}
            >
              {isAutoDiving ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
              <span className="hidden sm:inline">
                {isAutoDiving ? 'Pause' : 'Auto-Dive Tour'}
              </span>
            </button>

            {/* Reset 1x Button */}
            <button
              type="button"
              onClick={handleResetView}
              title="Reset to 1x Panorama"
              className="px-2.5 py-1 rounded-full bg-white/10 hover:bg-white/20 text-xs font-semibold text-white flex items-center gap-1 transition-all cursor-pointer shrink-0"
            >
              <RotateCcw className="w-3 h-3" />
              <span className="hidden md:inline">Reset 1x</span>
            </button>

            {/* Hide HUD Eye Toggle */}
            <button
              type="button"
              onClick={() => setHudVisible(false)}
              title="Hide HUD Overlays"
              className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-slate-200 transition-all cursor-pointer shrink-0"
              aria-label="Hide HUD Overlays"
            >
              <EyeOff className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* =====================================================================
          EXPORT <TERRAZOOM /> JSX & WORLD CONFIGURATION MODAL
         ===================================================================== */}
      {exportOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setExportOpen(false)}
        >
          <div
            className="w-full max-w-3xl rounded-2xl bg-slate-900 border border-white/15 shadow-2xl overflow-hidden flex flex-col max-h-[88vh]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="px-5 py-3.5 border-b border-white/10 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-emerald-500/15 border border-emerald-400/30 text-emerald-300">
                  <Code2 className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm sm:text-base font-bold text-white">
                    Export &lt;TerraZoom /&gt; Component &amp; Scenic World Schema
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    {activeWorld.name} · 8 Powers-of-Ten Micro-Dive Tiers (1x → 100,000,000x)
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setExportOpen(false)}
                className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-white/10 text-xs font-semibold text-slate-200 cursor-pointer"
              >
                Close
              </button>
            </div>

            {/* Modal Tabs & Copy Button */}
            <div className="px-5 py-2.5 border-b border-white/10 bg-slate-950/60 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center p-1 rounded-xl bg-slate-900 border border-white/10">
                <button
                  type="button"
                  onClick={() => {
                    setExportTab('jsx');
                    setCopied(false);
                  }}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    exportTab === 'jsx'
                      ? 'bg-emerald-400 text-slate-950'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  React &lt;TerraZoom /&gt; Canvas JSX
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setExportTab('json');
                    setCopied(false);
                  }}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    exportTab === 'json'
                      ? 'bg-emerald-400 text-slate-950'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  8-World Scenic Palette &amp; Scale JSON
                </button>
              </div>

              <button
                type="button"
                onClick={handleCopyExport}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                  copied
                    ? 'bg-emerald-400 text-slate-950'
                    : 'bg-white text-slate-950 hover:bg-slate-200'
                }`}
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied!' : 'Copy Code'}</span>
              </button>
            </div>

            {/* Code Preview Pane */}
            <div className="p-4 overflow-auto flex-1 bg-[#060911] text-slate-200">
              <pre className="text-xs font-mono leading-relaxed whitespace-pre overflow-x-auto">
                <code>{exportCodeContent}</code>
              </pre>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}