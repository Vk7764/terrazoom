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
} from 'lucide-react';

/**
 * ============================================================================
 * TERRAZOOM STUDIO — INTERACTIVE SCENIC WORLD & NATURE MICRO-DIVE EXPLORER
 * ============================================================================
 * Studio-Ghibli & Pixar inspired living scenic nature worlds with zero-blur
 * logarithmic micro-zoom (1x Panorama -> 100,000,000x Quantum Particle Field).
 *
 * Key Capabilities:
 *  - Dedicated `drawLushCartoonTree()` renderer with gnarled tapered trunks,
 *    root flares, bark grain, Y-branches & 14-cluster 3-tone scalloped foliage.
 *  - 5 architecturally distinct scenic worlds (Ghibli Emerald Waterfall Valley,
 *    Sakura Pagoda & Koi Gorge, Tropical Coral Lagoon & Volcano, Autumn
 *    Red-Rock Canyon & Rapids, Bioluminescent Starlight Forest).
 *  - Exact cursor-anchored click-to-dive & wheel-zoom math, drag panning, and
 *    right-click zoom out.
 *  - Landmark-branched micro-layers (10x -> 100,000,000x) dynamically themed
 *    to the clicked terrain zone (Waterfall/River, Forest/Meadow, Mountain/Sky).
 */

const STORAGE_KEY = 'terrazoom_studio_v2_prefs';

const SCALE_TIERS = [
  { index: 0, mag: '1x', unit: '100 m', genericTitle: 'Full Scenic Panorama' },
  { index: 1, mag: '10x', unit: '10 m', genericTitle: 'Close-Up Habitat' },
  { index: 2, mag: '100x', unit: '1 mm', genericTitle: 'Macro Surface & Droplets' },
  { index: 3, mag: '1,000x', unit: '100 µm', genericTitle: 'Microscopic Structures' },
  { index: 4, mag: '10,000x', unit: '10 µm', genericTitle: 'Cellular & Crystal Matrix' },
  { index: 5, mag: '100,000x', unit: '10 nm', genericTitle: 'Molecular & Helix Realm' },
  { index: 6, mag: '10,000,000x', unit: '1 nm', genericTitle: 'Atomic Electron Orbitals' },
  { index: 7, mag: '100,000,000x', unit: '100 fm', genericTitle: 'Quantum Energy Field' },
];

const SCENIC_WORLDS = [
  {
    id: 'ghibli-valley',
    name: 'Ghibli Emerald Waterfall Valley',
    shortName: 'Emerald Valley',
    accent: '#22C55E',
    microTop: '#04261B',
    microBottom: '#0A4733',
    glowColor: '#34D399',
    primaryHue: '#22C55E',
    secondaryHue: '#38BDF8',
    highlightHue: '#FACC15',
  },
  {
    id: 'sakura-pagoda',
    name: 'Sakura Pagoda & Koi Gorge',
    shortName: 'Sakura Pagoda',
    accent: '#F472B6',
    microTop: '#260B1E',
    microBottom: '#4A1539',
    glowColor: '#F472B6',
    primaryHue: '#EC4899',
    secondaryHue: '#60A5FA',
    highlightHue: '#FDE047',
  },
  {
    id: 'tropical-lagoon',
    name: 'Tropical Coral Lagoon & Volcano',
    shortName: 'Coral Lagoon',
    accent: '#06B6D4',
    microTop: '#04242E',
    microBottom: '#084859',
    glowColor: '#22D3EE',
    primaryHue: '#10B981',
    secondaryHue: '#06B6D4',
    highlightHue: '#FB7185',
  },
  {
    id: 'autumn-canyon',
    name: 'Autumn Red-Rock Canyon & Rapids',
    shortName: 'Red-Rock Canyon',
    accent: '#F97316',
    microTop: '#290E07',
    microBottom: '#4F1B0D',
    glowColor: '#FB923C',
    primaryHue: '#EA580C',
    secondaryHue: '#3B82F6',
    highlightHue: '#FACC15',
  },
  {
    id: 'starlight-forest',
    name: 'Bioluminescent Starlight Forest',
    shortName: 'Starlight Forest',
    accent: '#818CF8',
    microTop: '#05081C',
    microBottom: '#111A42',
    glowColor: '#22D3EE',
    primaryHue: '#6366F1',
    secondaryHue: '#22D3EE',
    highlightHue: '#E879F9',
  },
];

/**
 * Classifies normalized world coordinates (wx, wy) in [-0.5, 0.5] x [-0.5, 0.5]
 * into an ecological zone + returns an exact landmark label for the pointer pill.
 */
function inspectWorldLocation(worldId, wx, wy) {
  if (worldId === 'sakura-pagoda') {
    if (wy < -0.06) {
      return {
        zone: 'mountain_sky',
        hoverLabel:
          wx > 0.08 ? 'Cliffside Pagoda & Waterfall' : 'Snow-Capped Mount Fuji Peak',
      };
    }
    if (Math.abs(wx - 0.02) < 0.16 && wy > 0.02) {
      return {
        zone: 'waterfall_river',
        hoverLabel: 'Arched Red Bridge & Koi Stream',
      };
    }
    if (wx < -0.08) {
      return {
        zone: 'forest_canopy',
        hoverLabel: 'Ancient Sakura Blossom Grove',
      };
    }
    return {
      zone: 'wildflower_meadow',
      hoverLabel: 'Sakura Petal Meadow & White Cranes',
    };
  }

  if (worldId === 'tropical-lagoon') {
    if (wy < -0.04) {
      return {
        zone: 'mountain_sky',
        hoverLabel: wx < -0.05 ? 'Emerald Volcanic Peak' : 'Jungle Cliff Waterfall',
      };
    }
    if (wx > -0.14 && wy > 0.06) {
      return {
        zone: 'waterfall_river',
        hoverLabel: 'Crystal Coral Reef & Tropical Fish',
      };
    }
    return {
      zone: 'forest_canopy',
      hoverLabel: 'Coconut Palms, Hibiscus & Toucans',
    };
  }

  if (worldId === 'autumn-canyon') {
    if (wy < -0.04) {
      return {
        zone: 'mountain_sky',
        hoverLabel: wx > 0.05 ? 'Natural Sandstone Arch' : 'Terracotta Canyon Mesas',
      };
    }
    if (Math.abs(wx + 0.03) < 0.15) {
      return {
        zone: 'waterfall_river',
        hoverLabel: 'Cobalt River Rapids & Leaping Salmon',
      };
    }
    if (wx < -0.12) {
      return {
        zone: 'forest_canopy',
        hoverLabel: 'Crimson Maple & Pine Forest',
      };
    }
    return {
      zone: 'wildflower_meadow',
      hoverLabel: 'Golden Canyon Ledge & Red Fox',
    };
  }

  if (worldId === 'starlight-forest') {
    if (wy < -0.08) {
      return {
        zone: 'mountain_sky',
        hoverLabel: 'Aurora Sky & Milky Way Peaks',
      };
    }
    if (Math.abs(wx + 0.12) < 0.13) {
      return {
        zone: 'waterfall_river',
        hoverLabel: 'Bioluminescent Cascade & Pool',
      };
    }
    if (wx > 0.12 && wy > 0.06) {
      return {
        zone: 'wildflower_meadow',
        hoverLabel: 'Giant Glowing Mushrooms & Spirit-Stag',
      };
    }
    return {
      zone: 'forest_canopy',
      hoverLabel: 'Lantern Spirit-Trees & Fireflies',
    };
  }

  // Default: Ghibli Emerald Waterfall Valley
  if (wy < -0.05) {
    return {
      zone: 'mountain_sky',
      hoverLabel: 'Twin Jagged Alpine Peaks',
    };
  }
  const riverCenterX = -0.14 + (wy + 0.05) * 0.36 + Math.sin((wy + 0.05) * 8) * 0.04;
  if (Math.abs(wx - riverCenterX) < 0.13) {
    return {
      zone: 'waterfall_river',
      hoverLabel: wy < 0.14 ? 'Tiered Waterfall & Plunge Pool' : 'Turquoise S-Curve River',
    };
  }
  if (wx >= 0.06 && wy >= 0.07) {
    return {
      zone: 'wildflower_meadow',
      hoverLabel: 'Wildflower Meadow & Spotted Deer',
    };
  }
  return {
    zone: 'forest_canopy',
    hoverLabel: 'Ancient Oak & Willow Canopy',
  };
}

/**
 * Dynamic Layer Title based on active Ecological Zone and Scale Tier
 */
function getZoneLayerTitle(zone, layerIdx) {
  if (layerIdx === 0) return 'Full Scenic Panorama';

  const titlesByZone = {
    waterfall_river: [
      'Full Scenic Panorama',
      'Rushing Foam & Mossy River Boulders',
      'Translucent Water Droplets & Bubbles',
      'Freshwater Diatoms & Micro-Plankton',
      'Aquatic Cell & Prismatic Mineral Crystals',
      'Luminous H₂O Molecular Clusters',
      'Hydrogen–Oxygen Electron Orbitals',
      'Quantum Wave-Particle Ripples',
    ],
    forest_canopy: [
      'Full Scenic Panorama',
      'Detailed Veined Leaves, Blossoms & Butterflies',
      'Morning Dewdrop Lens & Golden Pollen Grains',
      'Leaf Stomata Pores & Emerald Chloroplasts',
      'Living Plant Cell Interior & Cytoplasm',
      'Chlorophyll Magnesium Ring & DNA Helix',
      'Carbon–Magnesium Atomic Electron Shells',
      'Quantum Photon Sparks & Nature Field',
    ],
    wildflower_meadow: [
      'Full Scenic Panorama',
      'Blooming Wildflower Petals & Butterflies',
      'Morning Dewdrop & Golden Pollen Grains',
      'Leaf Stomata & Emerald Chloroplasts',
      'Living Plant Cell Interior',
      'Chlorophyll Ring & Glowing DNA Helix',
      'Carbon–Magnesium Atomic Shells',
      'Quantum Photon Sparks & Energy Field',
    ],
    mountain_sky: [
      'Full Scenic Panorama',
      'Sculpted Cliff Crags, Alpine Pines & Soaring Birds',
      'Shimmering Quartz & Prismatic Crystal Facets',
      'Crystalline Mineral Matrix',
      'Geometric Tetrahedral Crystal Lattice',
      'Silicon–Oxygen Molecular Web',
      'Atomic Nucleus & Harmonic Orbitals',
      'Quantum Cosmic-Nature Energy Field',
    ],
  };

  const list = titlesByZone[zone] || titlesByZone.forest_canopy;
  return list[Math.min(7, Math.max(0, layerIdx))];
}

/**
 * ============================================================================
 * LUSH STUDIO-GHIBLI / PIXAR CARTOON TREE & BOTANICAL CANOPY RENDERER
 * ============================================================================
 * Strictly avoids 3-circle lollipop trees or bare stick triangles. Draws:
 *  - Soft elliptical ground contact shadow
 *  - Gnarled tapered wooden trunk with root flares & bark grain strokes
 *  - Y-shaped upper branches reaching into the canopy
 *  - 14 overlapping scalloped foliage clusters with 3-tier directional shading
 *    (deep shadow underside, rich mid-canopy, warm sunlit crown highlights)
 *  - Botanical accents (weeping willow tendrils, fruits, lantern pods, fronds)
 */
function drawLushCartoonTree(ctx, x, y, scale, t, seed, style = 'oak') {
  const windSway = Math.sin(t * 1.45 + seed * 1.9) * 0.032;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // 1. Soft elliptical ground contact shadow
  ctx.fillStyle = 'rgba(10, 25, 18, 0.28)';
  ctx.beginPath();
  ctx.ellipse(4, 3, 44, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  const palettes = {
    oak: {
      barkDark: '#3E2723',
      barkMid: '#5D4037',
      barkLight: '#795548',
      shadow: '#14532D',
      mid: '#16A34A',
      sun: '#4ADE80',
      tip: '#A3E635',
      accent: '#FACC15',
    },
    willow: {
      barkDark: '#372822',
      barkMid: '#4E3B31',
      barkLight: '#6D5346',
      shadow: '#064E3B',
      mid: '#0D9488',
      sun: '#34D399',
      tip: '#A7F3D0',
      accent: '#6EE7B7',
    },
    sakura: {
      barkDark: '#291D24',
      barkMid: '#44303B',
      barkLight: '#634756',
      shadow: '#9D174D',
      mid: '#EC4899',
      sun: '#F9A8D4',
      tip: '#FCE7F3',
      accent: '#FFF1F2',
    },
    maple: {
      barkDark: '#3B1E18',
      barkMid: '#5C3026',
      barkLight: '#7C4335',
      shadow: '#7F1D1D',
      mid: '#DC2626',
      sun: '#F97316',
      tip: '#FACC15',
      accent: '#FEF08A',
    },
    pine: {
      barkDark: '#2E1C14',
      barkMid: '#4A2E20',
      barkLight: '#694330',
      shadow: '#052E16',
      mid: '#15803D',
      sun: '#22C55E',
      tip: '#86EFAC',
      accent: '#DCFCE7',
    },
    spirit: {
      barkDark: '#131633',
      barkMid: '#1E2452',
      barkLight: '#313B7A',
      shadow: '#1E1B4B',
      mid: '#3730A3',
      sun: '#06B6D4',
      tip: '#67E8F9',
      accent: '#FDE047',
    },
    palm: {
      barkDark: '#45271D',
      barkMid: '#6D4132',
      barkLight: '#8D5846',
      shadow: '#065F46',
      mid: '#10B981',
      sun: '#34D399',
      tip: '#A3E635',
      accent: '#78350F',
    },
  };

  const pal = palettes[style] || palettes.oak;

  // Tropical Coconut Palm specialized botanical structure
  if (style === 'palm') {
    ctx.rotate(windSway * 1.4);
    ctx.fillStyle = pal.barkMid;
    ctx.beginPath();
    ctx.moveTo(-10, 2);
    ctx.quadraticCurveTo(-8, -42, 6, -84);
    ctx.lineTo(13, -84);
    ctx.quadraticCurveTo(0, -42, 10, 2);
    ctx.closePath();
    ctx.fill();

    // Trunk ring segments
    ctx.strokeStyle = pal.barkDark;
    ctx.lineWidth = 1.6;
    for (let seg = 1; seg <= 7; seg++) {
      const sy = -seg * 10.5;
      const sx = -2 + seg * 1.4;
      ctx.beginPath();
      ctx.moveTo(sx - 5, sy);
      ctx.lineTo(sx + 6, sy - 1.5);
      ctx.stroke();
    }

    // Coconuts cluster under crown
    ctx.fillStyle = pal.accent;
    ctx.beginPath();
    ctx.arc(6, -80, 4.2, 0, Math.PI * 2);
    ctx.arc(13, -79, 4.0, 0, Math.PI * 2);
    ctx.arc(9, -75, 4.2, 0, Math.PI * 2);
    ctx.fill();

    // 7 Arching Pinnate Palm Fronds with feathered leaflets
    const frondAngles = [-2.65, -2.15, -1.65, -1.1, -0.55, -0.1, 0.35];
    frondAngles.forEach((ang, idx) => {
      const fSway = Math.sin(t * 2.2 + seed + idx) * 0.06;
      ctx.save();
      ctx.translate(9, -84);
      ctx.rotate(ang + fSway);

      ctx.strokeStyle = pal.shadow;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(24, -10, 46, 8);
      ctx.stroke();

      for (let lf = 1; lf <= 8; lf++) {
        const u = lf / 9;
        const lx = u * 44;
        const ly = -Math.sin(u * Math.PI) * 7 + u * 6;
        ctx.fillStyle = lf % 2 === 0 ? pal.mid : pal.sun;
        ctx.beginPath();
        ctx.ellipse(lx, ly + 5, 3.2, 8.5, 0.25, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    });

    ctx.restore();
    return;
  }

  // 2. Gnarled Tapered Wooden Trunk with Root Flares & Y-Branches
  ctx.fillStyle = pal.barkMid;
  ctx.beginPath();
  ctx.moveTo(-16, 2);
  ctx.quadraticCurveTo(-8, -4, -7, -28);
  ctx.lineTo(-22, -52);
  ctx.lineTo(-16, -55);
  ctx.lineTo(-3, -36);
  ctx.lineTo(2, -58);
  ctx.lineTo(8, -57);
  ctx.lineTo(6, -35);
  ctx.lineTo(21, -50);
  ctx.lineTo(25, -46);
  ctx.lineTo(8, -26);
  ctx.quadraticCurveTo(9, -4, 17, 2);
  ctx.closePath();
  ctx.fill();

  // Bark shadow side & vertical bark grain strokes
  ctx.fillStyle = pal.barkDark;
  ctx.beginPath();
  ctx.moveTo(-16, 2);
  ctx.quadraticCurveTo(-8, -4, -7, -28);
  ctx.lineTo(-1, -34);
  ctx.lineTo(-1, 2);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = pal.barkLight;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(2, -6);
  ctx.quadraticCurveTo(3, -18, 1, -28);
  ctx.moveTo(-3, -10);
  ctx.lineTo(-4, -22);
  ctx.stroke();

  // Apply gentle wind sway to upper canopy
  ctx.translate(0, -48);
  ctx.rotate(windSway);

  // Scalloped multi-lobe organic leaf tuft helper
  const drawFoliageTuft = (cx, cy, rx, ry, fillColor) => {
    ctx.fillStyle = fillColor;
    ctx.beginPath();
    const lobes = 7;
    for (let i = 0; i <= lobes * 2; i++) {
      const a = (i / (lobes * 2)) * Math.PI * 2;
      const bump = i % 2 === 0 ? 1.06 : 0.88;
      const px = cx + Math.cos(a) * rx * bump;
      const py = cy + Math.sin(a) * ry * bump;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  };

  if (style === 'pine') {
    const tiers = [
      { y: 12, w: 42, h: 20 },
      { y: -4, w: 34, h: 18 },
      { y: -19, w: 25, h: 16 },
      { y: -33, w: 16, h: 15 },
    ];
    tiers.forEach((tr, idx) => {
      drawFoliageTuft(0, tr.y + 3, tr.w, tr.h * 0.72, pal.shadow);
      drawFoliageTuft(-tr.w * 0.25, tr.y, tr.w * 0.72, tr.h * 0.65, pal.mid);
      drawFoliageTuft(
        tr.w * 0.22,
        tr.y - 2,
        tr.w * 0.68,
        tr.h * 0.62,
        idx >= 2 ? pal.tip : pal.sun
      );
    });
    ctx.restore();
    return;
  }

  // 3. Deep Forest Shadow Clusters (underside & back depth)
  drawFoliageTuft(-24, 4, 24, 17, pal.shadow);
  drawFoliageTuft(24, 5, 25, 17, pal.shadow);
  drawFoliageTuft(0, 8, 28, 16, pal.shadow);
  drawFoliageTuft(-14, -12, 24, 18, pal.shadow);
  drawFoliageTuft(15, -11, 24, 18, pal.shadow);

  // 4. Rich Mid-Canopy Clusters
  drawFoliageTuft(-22, -2, 22, 16, pal.mid);
  drawFoliageTuft(21, -1, 22, 16, pal.mid);
  drawFoliageTuft(0, -4, 26, 19, pal.mid);
  drawFoliageTuft(-11, -19, 21, 16, pal.mid);
  drawFoliageTuft(12, -18, 21, 16, pal.mid);

  // 5. Warm Sunlit Crown Highlights
  drawFoliageTuft(14, -22, 17, 13, pal.sun);
  drawFoliageTuft(-4, -25, 18, 13, pal.sun);
  drawFoliageTuft(22, -8, 15, 11, pal.sun);
  drawFoliageTuft(8, -28, 12, 9, pal.tip);

  // 6. Specialized Botanical Accents
  if (style === 'willow') {
    ctx.strokeStyle = pal.sun;
    ctx.lineWidth = 1.8;
    for (let v = -28; v <= 28; v += 8) {
      const vLen = 18 + (Math.abs(v) % 3) * 6;
      const vSway = Math.sin(t * 2.1 + v) * 3;
      ctx.beginPath();
      ctx.moveTo(v, 4);
      ctx.quadraticCurveTo(v + vSway, 4 + vLen * 0.5, v + vSway * 1.4, 4 + vLen);
      ctx.stroke();
    }
  } else if (style === 'spirit') {
    [
      [-20, 12],
      [18, 14],
      [0, 16],
    ].forEach(([lx, ly], idx) => {
      const swing = Math.sin(t * 2.4 + idx) * 2.5;
      ctx.strokeStyle = '#94A3B8';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(lx, 2);
      ctx.lineTo(lx + swing, ly);
      ctx.stroke();

      ctx.fillStyle = pal.accent;
      ctx.beginPath();
      ctx.arc(lx + swing, ly + 3, 3.4, 0, Math.PI * 2);
      ctx.fill();
    });
  } else if (style === 'oak' || style === 'sakura') {
    [
      [-14, -8],
      [9, -14],
      [19, -3],
      [-5, -20],
    ].forEach(([bx, by]) => {
      ctx.fillStyle = pal.accent;
      ctx.beginPath();
      ctx.arc(bx, by, 2.3, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  ctx.restore();
}

/**
 * Helper: Sculpted Multi-Faceted Mountain with Sunlit & Shadowed Rock Faces
 */
function drawSculptedPeak(ctx, peakX, peakY, leftX, rightX, baseY, litColor, shadowColor, snowColor) {
  ctx.fillStyle = shadowColor;
  ctx.beginPath();
  ctx.moveTo(leftX, baseY);
  ctx.lineTo(peakX, peakY);
  ctx.lineTo(rightX, baseY);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = litColor;
  ctx.beginPath();
  ctx.moveTo(peakX, peakY);
  ctx.lineTo(peakX - (peakX - leftX) * 0.14, peakY + (baseY - peakY) * 0.42);
  ctx.lineTo(peakX + (rightX - peakX) * 0.18, baseY);
  ctx.lineTo(rightX, baseY);
  ctx.closePath();
  ctx.fill();

  if (snowColor) {
    const capH = (baseY - peakY) * 0.26;
    const capLeftX = peakX - (peakX - leftX) * 0.26;
    const capRightX = peakX + (rightX - peakX) * 0.26;
    ctx.fillStyle = snowColor;
    ctx.beginPath();
    ctx.moveTo(peakX, peakY);
    ctx.lineTo(capLeftX, peakY + capH);
    ctx.lineTo(peakX - (peakX - leftX) * 0.08, peakY + capH * 0.78);
    ctx.lineTo(peakX + (rightX - peakX) * 0.04, peakY + capH * 1.05);
    ctx.lineTo(capRightX, peakY + capH * 0.92);
    ctx.closePath();
    ctx.fill();
  }
}

/**
 * Helper: Drifting Layered Ghibli Cumulus Cloud
 */
function drawGhibliCloud(ctx, cx, cy, scale, opacity = 0.82) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  ctx.fillStyle = `rgba(203, 213, 225, ${opacity * 0.65})`;
  ctx.beginPath();
  ctx.ellipse(12, 10, 46, 13, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = `rgba(255, 255, 255, ${opacity})`;
  ctx.beginPath();
  ctx.arc(-22, 2, 18, 0, Math.PI * 2);
  ctx.arc(0, -6, 26, 0, Math.PI * 2);
  ctx.arc(26, -2, 21, 0, Math.PI * 2);
  ctx.arc(44, 5, 14, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

/**
 * Helper: Lush Foreground Grass Tufts, Ferns & Multi-Petal Wildflowers
 */
function drawForegroundFlora(ctx, W, H, t, petalColors) {
  // Swaying foreground grass tufts & ferns along bottom corners
  for (let g = 0; g < 26; g++) {
    const gx = g < 13 ? W * (0.01 + g * 0.025) : W * (0.64 + (g - 13) * 0.028);
    const gy = H * (0.94 + (g % 3) * 0.022);
    const sway = Math.sin(t * 2.2 + g) * 4;

    ctx.strokeStyle = g % 2 === 0 ? '#14532D' : '#166534';
    ctx.lineWidth = 2.2;
    for (let blade = -1; blade <= 1; blade++) {
      ctx.beginPath();
      ctx.moveTo(gx + blade * 4, gy);
      ctx.quadraticCurveTo(gx + blade * 8 + sway, gy - 14, gx + blade * 12 + sway * 1.4, gy - 24);
      ctx.stroke();
    }
  }

  // Multi-petal wildflower clusters
  for (let i = 0; i < 24; i++) {
    const fx = W * (0.58 + ((i * 41) % 39) * 0.01);
    const fy = H * (0.71 + ((i * 27) % 26) * 0.01);
    const sw = Math.sin(t * 2.5 + i) * 2.5;
    ctx.strokeStyle = '#14532D';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(fx, fy);
    ctx.lineTo(fx + sw, fy - 11);
    ctx.stroke();

    const col = petalColors[i % petalColors.length];
    ctx.fillStyle = col;
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * Math.PI * 2 + t * 0.4;
      ctx.beginPath();
      ctx.arc(fx + sw + Math.cos(a) * 2.4, fy - 12 + Math.sin(a) * 2.4, 2.0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.arc(fx + sw, fy - 12, 1.6, 0, Math.PI * 2);
    ctx.fill();
  }
}

/**
 * ============================================================================
 * FIVE GENUINELY DIFFERENT ARCHITECTURAL SCENIC WORLDS (LAYER 0 PANORAMAS)
 * ============================================================================
 */
function renderWorldPanorama(ctx, W, H, worldId, t) {
  // --------------------------------------------------------------------------
  // WORLD 1: GHIBLI EMERALD WATERFALL VALLEY
  // --------------------------------------------------------------------------
  if (worldId === 'ghibli-valley') {
    const sky = ctx.createLinearGradient(0, 0, 0, H * 0.75);
    sky.addColorStop(0, '#1D639B');
    sky.addColorStop(0.55, '#5BB5A2');
    sky.addColorStop(1, '#E2F1AF');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    // Sun & Volumetric Beams
    const sunX = W * 0.76;
    const sunY = H * 0.19;
    const sunHalo = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, W * 0.24);
    sunHalo.addColorStop(0, 'rgba(255, 251, 214, 0.95)');
    sunHalo.addColorStop(0.3, 'rgba(254, 240, 138, 0.28)');
    sunHalo.addColorStop(1, 'rgba(254, 240, 138, 0)');
    ctx.fillStyle = sunHalo;
    ctx.beginPath();
    ctx.arc(sunX, sunY, W * 0.24, 0, Math.PI * 2);
    ctx.fill();

    drawGhibliCloud(ctx, ((W * 0.2 + t * 10) % (W + 220)) - 110, H * 0.15, 1.15, 0.85);
    drawGhibliCloud(ctx, ((W * 0.62 + t * 7) % (W + 220)) - 110, H * 0.23, 0.85, 0.72);

    // Twin Jagged Alpine Peaks
    drawSculptedPeak(ctx, W * 0.28, H * 0.21, W * 0.04, W * 0.54, H * 0.56, '#5D8AA8', '#3B627E', '#F8FAFC');
    drawSculptedPeak(ctx, W * 0.56, H * 0.18, W * 0.31, W * 0.86, H * 0.56, '#6B9AC4', '#426B8C', '#FFFFFF');

    // Valley Mist Band
    const mist = ctx.createLinearGradient(0, H * 0.36, 0, H * 0.53);
    mist.addColorStop(0, 'rgba(255,255,255,0)');
    mist.addColorStop(0.5, 'rgba(255,255,255,0.34)');
    mist.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = mist;
    ctx.fillRect(0, H * 0.36, W, H * 0.17);

    // Stepped Cliff Ledge for Two-Tier Waterfall
    ctx.fillStyle = '#2B5947';
    ctx.beginPath();
    ctx.moveTo(0, H * 0.64);
    ctx.lineTo(0, H * 0.43);
    ctx.quadraticCurveTo(W * 0.18, H * 0.38, W * 0.31, H * 0.44);
    ctx.lineTo(W * 0.42, H * 0.44);
    ctx.quadraticCurveTo(W * 0.68, H * 0.37, W, H * 0.42);
    ctx.lineTo(W, H * 0.64);
    ctx.closePath();
    ctx.fill();

    // Rolling Lush Green Valley Hills
    ctx.fillStyle = '#43AA75';
    ctx.beginPath();
    ctx.moveTo(0, H);
    ctx.lineTo(0, H * 0.54);
    ctx.bezierCurveTo(W * 0.3, H * 0.48, W * 0.66, H * 0.58, W, H * 0.51);
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#2D8A5B';
    ctx.beginPath();
    ctx.moveTo(0, H);
    ctx.lineTo(0, H * 0.68);
    ctx.bezierCurveTo(W * 0.34, H * 0.62, W * 0.68, H * 0.73, W, H * 0.65);
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    // Roaring Two-Tier Waterfall
    const wfX = W * 0.36;
    const tier1Top = H * 0.44;
    const shelfY = H * 0.53;
    const tier2Bot = H * 0.63;

    ctx.fillStyle = '#BAE6FD';
    ctx.fillRect(wfX - 20, tier1Top, 40, shelfY - tier1Top);

    const wfGrad = ctx.createLinearGradient(wfX, shelfY, wfX, tier2Bot);
    wfGrad.addColorStop(0, '#FFFFFF');
    wfGrad.addColorStop(0.5, '#38BDF8');
    wfGrad.addColorStop(1, '#E0F2FE');
    ctx.fillStyle = wfGrad;
    ctx.beginPath();
    ctx.moveTo(wfX - 24, shelfY);
    ctx.lineTo(wfX + 24, shelfY);
    ctx.lineTo(wfX + 34, tier2Bot);
    ctx.lineTo(wfX - 34, tier2Bot);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = 'rgba(255,255,255,0.75)';
    ctx.lineWidth = 2;
    for (let s = -2; s <= 2; s++) {
      const off = (t * 110 + Math.abs(s) * 19) % 28;
      ctx.beginPath();
      ctx.moveTo(wfX + s * 9, tier1Top + off * 0.3);
      ctx.lineTo(wfX + s * 11, tier2Bot - 4);
      ctx.stroke();
    }

    // S-Curve Turquoise River
    const riverGrad = ctx.createLinearGradient(wfX, tier2Bot, W * 0.55, H);
    riverGrad.addColorStop(0, '#38BDF8');
    riverGrad.addColorStop(1, '#0284C7');
    ctx.fillStyle = riverGrad;
    ctx.beginPath();
    ctx.moveTo(wfX - 36, tier2Bot);
    ctx.bezierCurveTo(W * 0.3, H * 0.75, W * 0.54, H * 0.81, W * 0.46, H);
    ctx.lineTo(W * 0.65, H);
    ctx.bezierCurveTo(W * 0.68, H * 0.81, W * 0.42, H * 0.74, wfX + 36, tier2Bot);
    ctx.closePath();
    ctx.fill();

    // Plunge pool mist plumes
    for (let m = 0; m < 4; m++) {
      const p = (t * 0.85 + m * 0.25) % 1;
      ctx.fillStyle = `rgba(255, 255, 255, ${(1 - p) * 0.55})`;
      ctx.beginPath();
      ctx.arc(wfX + (m - 1.5) * 16, tier2Bot, 10 + p * 14, 0, Math.PI * 2);
      ctx.fill();
    }

    // Mossy River Boulders & Jumping Silver-Blue Trout
    [
      [W * 0.38, H * 0.72, 14],
      [W * 0.54, H * 0.85, 18],
    ].forEach(([bx, by, br]) => {
      ctx.fillStyle = '#475569';
      ctx.beginPath();
      ctx.ellipse(bx, by, br, br * 0.62, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#4ADE80';
      ctx.beginPath();
      ctx.ellipse(bx, by - br * 0.25, br * 0.78, br * 0.34, 0, Math.PI, 0);
      ctx.fill();
    });

    const fishJump = Math.abs(Math.sin(t * 2.4)) * 18;
    ctx.save();
    ctx.translate(W * 0.49, H * 0.81 - fishJump);
    ctx.rotate(-0.4 + Math.cos(t * 2.4) * 0.3);
    ctx.fillStyle = '#E0F2FE';
    ctx.beginPath();
    ctx.ellipse(0, 0, 10, 4.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Dense Ancient Oak & Weeping Willow Groves
    drawLushCartoonTree(ctx, W * 0.09, H * 0.64, 1.05, t, 0.3, 'oak');
    drawLushCartoonTree(ctx, W * 0.2, H * 0.71, 1.25, t, 1.4, 'willow');
    drawLushCartoonTree(ctx, W * 0.28, H * 0.62, 0.88, t, 2.2, 'oak');
    drawLushCartoonTree(ctx, W * 0.67, H * 0.61, 0.96, t, 3.1, 'oak');
    drawLushCartoonTree(ctx, W * 0.81, H * 0.67, 1.22, t, 0.9, 'willow');
    drawLushCartoonTree(ctx, W * 0.92, H * 0.73, 1.32, t, 2.7, 'oak');

    drawForegroundFlora(ctx, W, H, t, ['#F43F5E', '#FFFFFF', '#FACC15']);

    // Spotted Grazing Deer
    const dx = W * 0.75 + Math.sin(t * 0.35) * 12;
    const dy = H * 0.79;
    const nod = Math.sin(t * 1.9) * 3.5;
    ctx.save();
    ctx.translate(dx, dy);
    ctx.fillStyle = '#D97706';
    ctx.beginPath();
    ctx.ellipse(0, 0, 16, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FEF3C7';
    ctx.beginPath();
    ctx.arc(-4, -2, 1.6, 0, Math.PI * 2);
    ctx.arc(2, -3, 1.6, 0, Math.PI * 2);
    ctx.arc(5, 0, 1.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#B45309';
    ctx.fillRect(-10, 5, 3, 13);
    ctx.fillRect(7, 5, 3, 13);
    ctx.fillRect(10, -13 + nod * 0.5, 4.5, 14);
    ctx.beginPath();
    ctx.arc(14, -14 + nod, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Soaring Bluebirds & Fluttering Butterflies
    for (let b = 0; b < 5; b++) {
      const bx = ((W * (0.25 + b * 0.06) + t * (24 + b * 3)) % (W + 100)) - 50;
      const by = H * (0.18 + (b % 3) * 0.04) + Math.sin(t * 3 + b) * 6;
      const wg = Math.sin(t * 7.5 + b) * 5;
      ctx.strokeStyle = '#0284C7';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(bx - 9, by - wg);
      ctx.quadraticCurveTo(bx - 3, by - 3, bx, by);
      ctx.quadraticCurveTo(bx + 3, by - 3, bx + 9, by - wg);
      ctx.stroke();
    }

    for (let bf = 0; bf < 6; bf++) {
      const bfx = W * (0.64 + bf * 0.045) + Math.sin(t * 1.9 + bf * 2) * 16;
      const bfy = H * (0.68 + (bf % 3) * 0.06) + Math.cos(t * 2.4 + bf) * 10;
      const flap = Math.abs(Math.cos(t * 11 + bf)) * 4.5 + 1.5;
      ctx.fillStyle = bf % 2 === 0 ? '#FACC15' : '#FB7185';
      ctx.beginPath();
      ctx.ellipse(bfx - 2, bfy, flap, 2.8, -0.3, 0, Math.PI * 2);
      ctx.ellipse(bfx + 2, bfy, flap, 2.8, 0.3, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }

  // --------------------------------------------------------------------------
  // WORLD 2: SAKURA PAGODA & KOI GORGE
  // --------------------------------------------------------------------------
  if (worldId === 'sakura-pagoda') {
    const sky = ctx.createLinearGradient(0, 0, 0, H * 0.78);
    sky.addColorStop(0, '#312E81');
    sky.addColorStop(0.5, '#F472B6');
    sky.addColorStop(1, '#FDE68A');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = '#FFFBEB';
    ctx.beginPath();
    ctx.arc(W * 0.34, H * 0.24, Math.min(W, H) * 0.075, 0, Math.PI * 2);
    ctx.fill();
    drawGhibliCloud(ctx, ((W * 0.16 + t * 9) % (W + 220)) - 110, H * 0.2, 1.1, 0.78);
    drawGhibliCloud(ctx, ((W * 0.68 + t * 6) % (W + 220)) - 110, H * 0.16, 0.9, 0.7);

    // Iconic Mount Fuji Conical Peak
    drawSculptedPeak(ctx, W * 0.42, H * 0.19, W * 0.08, W * 0.78, H * 0.56, '#6366F1', '#312E81', '#FFFFFF');

    // Gorge Cliffs & Rolling Mossy Hills
    ctx.fillStyle = '#3F6212';
    ctx.beginPath();
    ctx.moveTo(0, H);
    ctx.lineTo(0, H * 0.52);
    ctx.quadraticCurveTo(W * 0.28, H * 0.48, W * 0.44, H * 0.56);
    ctx.lineTo(W * 0.62, H * 0.54);
    ctx.quadraticCurveTo(W * 0.82, H * 0.44, W, H * 0.48);
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    // Cliffside Waterfall on Right Ledge
    const wfX = W * 0.78;
    ctx.fillStyle = '#BAE6FD';
    ctx.fillRect(wfX - 14, H * 0.47, 28, H * 0.16);

    // Multi-Tiered Japanese Vermilion Pagoda on Cliff Ledge
    const pgX = W * 0.68;
    const pgBaseY = H * 0.49;
    ctx.fillStyle = '#475569';
    ctx.fillRect(pgX - 28, pgBaseY - 12, 56, 14);
    for (let tier = 0; tier < 4; tier++) {
      const ty = pgBaseY - 12 - tier * 24;
      const tw = 42 - tier * 5;
      ctx.fillStyle = '#DC2626';
      ctx.fillRect(pgX - tw * 0.55, ty - 16, tw * 1.1, 16);
      ctx.fillStyle = '#1E293B';
      ctx.beginPath();
      ctx.moveTo(pgX - tw * 0.95, ty - 14);
      ctx.quadraticCurveTo(pgX, ty - 22, pgX + tw * 0.95, ty - 14);
      ctx.lineTo(pgX + tw * 0.75, ty - 21);
      ctx.lineTo(pgX - tw * 0.75, ty - 21);
      ctx.closePath();
      ctx.fill();
    }
    ctx.strokeStyle = '#FACC15';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(pgX, pgBaseY - 108);
    ctx.lineTo(pgX, pgBaseY - 128);
    ctx.stroke();

    // Crystal Koi Gorge Stream
    const streamGrad = ctx.createLinearGradient(0, H * 0.55, 0, H);
    streamGrad.addColorStop(0, '#60A5FA');
    streamGrad.addColorStop(1, '#1D4ED8');
    ctx.fillStyle = streamGrad;
    ctx.beginPath();
    ctx.moveTo(W * 0.44, H * 0.55);
    ctx.bezierCurveTo(W * 0.36, H * 0.72, W * 0.42, H * 0.86, W * 0.34, H);
    ctx.lineTo(W * 0.68, H);
    ctx.bezierCurveTo(W * 0.62, H * 0.84, W * 0.68, H * 0.7, W * 0.82, H * 0.58);
    ctx.closePath();
    ctx.fill();

    // Swimming Orange & White Koi Fish
    [0.18, 0.45, 0.74].forEach((off, idx) => {
      const p = (t * 0.12 + off) % 1;
      const ky = H * (0.66 + p * 0.28);
      const kx = W * (0.48 + (idx - 1) * 0.06) + Math.sin(t * 2 + idx) * 14;
      ctx.save();
      ctx.translate(kx, ky);
      ctx.rotate(Math.cos(t * 2 + idx) * 0.25);
      ctx.fillStyle = idx === 1 ? '#FFFFFF' : '#F97316';
      ctx.beginPath();
      ctx.ellipse(0, 0, 11, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#EF4444';
      ctx.beginPath();
      ctx.arc(3, 0, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    // Iconic Arched Red Wooden Bridge over Koi Stream
    const brX = W * 0.51;
    const brY = H * 0.76;
    ctx.strokeStyle = '#B91C1C';
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.arc(brX, brY + 34, 68, Math.PI * 1.18, Math.PI * 1.82);
    ctx.stroke();

    ctx.strokeStyle = '#EF4444';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(brX, brY + 22, 68, Math.PI * 1.18, Math.PI * 1.82);
    ctx.stroke();

    // Lush Pink Cherry Blossom (Sakura) Trees
    drawLushCartoonTree(ctx, W * 0.13, H * 0.65, 1.25, t, 0.5, 'sakura');
    drawLushCartoonTree(ctx, W * 0.28, H * 0.74, 1.38, t, 1.8, 'sakura');
    drawLushCartoonTree(ctx, W * 0.82, H * 0.72, 1.3, t, 2.6, 'sakura');
    drawLushCartoonTree(ctx, W * 0.92, H * 0.82, 1.15, t, 0.9, 'sakura');

    // Graceful White Cranes near the Gorge Bank
    [
      [W * 0.73, H * 0.83, 0],
      [W * 0.77, H * 0.86, 1.4],
    ].forEach(([cx, cy, ph]) => {
      const dip = Math.sin(t * 1.8 + ph) * 3;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.strokeStyle = '#1E293B';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-2, 4);
      ctx.lineTo(-2, 16);
      ctx.moveTo(3, 4);
      ctx.lineTo(3, 16);
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.ellipse(0, 0, 10, 5.5, -0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(-7, -2);
      ctx.quadraticCurveTo(-12, -12, -8, -17 + dip);
      ctx.stroke();
      ctx.restore();
    });

    // Drifting Sakura Petals across the Breeze
    for (let pt = 0; pt < 26; pt++) {
      const px = (W * ((pt * 47) % 100) * 0.01 + t * (28 + (pt % 4) * 6)) % W;
      const py = (H * ((pt * 31) % 90) * 0.01 + t * (16 + (pt % 3) * 5)) % H;
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(t * 2.5 + pt);
      ctx.fillStyle = '#FBCFE8';
      ctx.beginPath();
      ctx.ellipse(0, 0, 4.5, 2.4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    return;
  }

  // --------------------------------------------------------------------------
  // WORLD 3: TROPICAL CORAL LAGOON & VOLCANO
  // --------------------------------------------------------------------------
  if (worldId === 'tropical-lagoon') {
    const sky = ctx.createLinearGradient(0, 0, 0, H * 0.65);
    sky.addColorStop(0, '#0284C7');
    sky.addColorStop(0.6, '#22D3EE');
    sky.addColorStop(1, '#CCFBF1');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    drawGhibliCloud(ctx, ((W * 0.65 + t * 9) % (W + 220)) - 110, H * 0.16, 1.1, 0.88);

    // Towering Emerald Volcanic Peak with Sunlit Steam Plume
    drawSculptedPeak(ctx, W * 0.28, H * 0.17, W * 0.02, W * 0.58, H * 0.58, '#10B981', '#065F46', null);
    ctx.fillStyle = '#064E3B';
    ctx.beginPath();
    ctx.ellipse(W * 0.28, H * 0.175, 22, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    for (let st = 0; st < 4; st++) {
      const p = (t * 0.4 + st * 0.25) % 1;
      ctx.fillStyle = `rgba(255, 255, 255, ${(1 - p) * 0.55})`;
      ctx.beginPath();
      ctx.arc(W * 0.28 + p * 26, H * 0.16 - p * 54, 10 + p * 18, 0, Math.PI * 2);
      ctx.fill();
    }

    // Jungle Cliff & Waterfall plunging into Coral Lagoon
    ctx.fillStyle = '#047857';
    ctx.beginPath();
    ctx.moveTo(0, H * 0.65);
    ctx.lineTo(0, H * 0.44);
    ctx.quadraticCurveTo(W * 0.35, H * 0.42, W * 0.64, H * 0.54);
    ctx.lineTo(W, H * 0.54);
    ctx.lineTo(W, H * 0.65);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#E0F2FE';
    ctx.fillRect(W * 0.44, H * 0.46, 32, H * 0.14);

    // Crystal-Clear Turquoise Coral Lagoon
    const waterGrad = ctx.createLinearGradient(0, H * 0.56, 0, H);
    waterGrad.addColorStop(0, '#22D3EE');
    waterGrad.addColorStop(0.35, '#06B6D4');
    waterGrad.addColorStop(1, '#0E7490');
    ctx.fillStyle = waterGrad;
    ctx.fillRect(W * 0.24, H * 0.56, W * 0.76, H * 0.44);

    // Golden Crescent Sand Beach on Left Shore
    ctx.fillStyle = '#FDE68A';
    ctx.beginPath();
    ctx.moveTo(0, H);
    ctx.lineTo(0, H * 0.56);
    ctx.quadraticCurveTo(W * 0.32, H * 0.66, W * 0.36, H);
    ctx.closePath();
    ctx.fill();

    // Vibrant Underwater Coral Reefs & Sea Anemones visible through clear lagoon
    const corals = [
      { x: W * 0.48, y: H * 0.88, c: '#FB7185', r: 28 },
      { x: W * 0.62, y: H * 0.92, c: '#FACC15', r: 34 },
      { x: W * 0.77, y: H * 0.86, c: '#C084FC', r: 30 },
      { x: W * 0.9, y: H * 0.91, c: '#F97316', r: 26 },
    ];
    corals.forEach((cr) => {
      ctx.fillStyle = cr.c;
      for (let b = -2; b <= 2; b++) {
        ctx.beginPath();
        ctx.ellipse(cr.x + b * 9, cr.y - Math.abs(b) * 3, 7, cr.r * 0.65, b * 0.25, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    // Swimming Tropical Clownfish & Angelfish inside Lagoon
    for (let f = 0; f < 6; f++) {
      const fx = W * (0.45 + f * 0.08) + Math.sin(t * 1.8 + f * 1.5) * 24;
      const fy = H * (0.68 + (f % 3) * 0.07) + Math.cos(t * 2.2 + f) * 8;
      ctx.save();
      ctx.translate(fx, fy);
      ctx.fillStyle = f % 2 === 0 ? '#F97316' : '#FACC15';
      ctx.beginPath();
      ctx.ellipse(0, 0, 10, 5.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(-2, -5, 3, 10);
      ctx.restore();
    }

    // Swaying Coconut Palms, Lush Banyan Canopy & Red Hibiscus Blooms
    drawLushCartoonTree(ctx, W * 0.11, H * 0.66, 1.25, t, 0.4, 'palm');
    drawLushCartoonTree(ctx, W * 0.22, H * 0.75, 1.35, t, 1.7, 'palm');
    drawLushCartoonTree(ctx, W * 0.08, H * 0.84, 1.15, t, 2.5, 'oak');

    // Colorful Flying Toucan across the Bay
    const tx = ((W * 0.52 + t * 32) % (W + 100)) - 50;
    const ty = H * 0.28 + Math.sin(t * 3.4) * 8;
    ctx.save();
    ctx.translate(tx, ty);
    ctx.fillStyle = '#0F172A';
    ctx.beginPath();
    ctx.ellipse(0, 0, 11, 5.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#F97316';
    ctx.beginPath();
    ctx.ellipse(12, -1, 8, 3.5, 0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  // --------------------------------------------------------------------------
  // WORLD 4: AUTUMN RED-ROCK CANYON & RAPIDS
  // --------------------------------------------------------------------------
  if (worldId === 'autumn-canyon') {
    const sky = ctx.createLinearGradient(0, 0, 0, H * 0.72);
    sky.addColorStop(0, '#1E3A8A');
    sky.addColorStop(0.55, '#F59E0B');
    sky.addColorStop(1, '#FEF3C7');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    drawGhibliCloud(ctx, ((W * 0.24 + t * 9) % (W + 220)) - 110, H * 0.16, 1.05, 0.82);

    // Layered Terracotta Sandstone Mesas
    ctx.fillStyle = '#9A3412';
    ctx.beginPath();
    ctx.moveTo(0, H * 0.56);
    ctx.lineTo(0, H * 0.3);
    ctx.lineTo(W * 0.12, H * 0.24);
    ctx.lineTo(W * 0.28, H * 0.24);
    ctx.lineTo(W * 0.36, H * 0.38);
    ctx.lineTo(W * 0.52, H * 0.38);
    ctx.lineTo(W * 0.52, H * 0.56);
    ctx.closePath();
    ctx.fill();

    // Dramatic Natural Sandstone Rock Arch on Right Mesa
    ctx.fillStyle = '#B91C1C';
    ctx.beginPath();
    ctx.moveTo(W * 0.54, H * 0.56);
    ctx.lineTo(W * 0.58, H * 0.24);
    ctx.quadraticCurveTo(W * 0.78, H * 0.18, W * 0.96, H * 0.28);
    ctx.lineTo(W, H * 0.56);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#FDE68A';
    ctx.beginPath();
    ctx.arc(W * 0.77, H * 0.44, W * 0.09, Math.PI, 0);
    ctx.closePath();
    ctx.fill();

    // Warm Ochre Canyon Floor
    ctx.fillStyle = '#D97706';
    ctx.fillRect(0, H * 0.54, W, H * 0.46);

    // Rushing Cobalt River Rapids with Whitewater Foam
    const rapGrad = ctx.createLinearGradient(0, H * 0.54, 0, H);
    rapGrad.addColorStop(0, '#3B82F6');
    rapGrad.addColorStop(1, '#1D4ED8');
    ctx.fillStyle = rapGrad;
    ctx.beginPath();
    ctx.moveTo(W * 0.42, H * 0.54);
    ctx.bezierCurveTo(W * 0.34, H * 0.72, W * 0.48, H * 0.84, W * 0.36, H);
    ctx.lineTo(W * 0.62, H);
    ctx.bezierCurveTo(W * 0.66, H * 0.82, W * 0.5, H * 0.7, W * 0.54, H * 0.54);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 2.5;
    for (let r = 0; r < 6; r++) {
      const ry = H * (0.6 + ((r * 0.07 + t * 0.16) % 0.38));
      const rx = W * 0.49 + Math.sin(ry * 0.03) * 18;
      ctx.beginPath();
      ctx.arc(rx, ry, 10, 0.2, Math.PI - 0.2);
      ctx.stroke();
    }

    // Fiery Crimson Maple & Tall Ponderosa Pine Trees
    drawLushCartoonTree(ctx, W * 0.11, H * 0.68, 1.25, t, 0.4, 'maple');
    drawLushCartoonTree(ctx, W * 0.24, H * 0.76, 1.35, t, 1.3, 'pine');
    drawLushCartoonTree(ctx, W * 0.31, H * 0.63, 1.0, t, 2.2, 'maple');
    drawLushCartoonTree(ctx, W * 0.72, H * 0.66, 1.25, t, 0.8, 'maple');
    drawLushCartoonTree(ctx, W * 0.86, H * 0.75, 1.35, t, 1.9, 'pine');

    // Curious Red Fox on Right Canyon Ledge
    ctx.save();
    ctx.translate(W * 0.77, H * 0.79);
    ctx.fillStyle = '#EA580C';
    ctx.beginPath();
    ctx.ellipse(0, 0, 14, 7.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(-15, -3, 10, 4.5, -0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(-22, -6, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#EA580C';
    ctx.beginPath();
    ctx.arc(12, -7, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  // --------------------------------------------------------------------------
  // WORLD 5: BIOLUMINESCENT STARLIGHT FOREST
  // --------------------------------------------------------------------------
  const nightSky = ctx.createLinearGradient(0, 0, 0, H * 0.76);
  nightSky.addColorStop(0, '#040614');
  nightSky.addColorStop(0.55, '#0F172A');
  nightSky.addColorStop(1, '#1E1B4B');
  ctx.fillStyle = nightSky;
  ctx.fillRect(0, 0, W, H);

  // Undulating Aurora Borealis Ribbon
  const auroraGrad = ctx.createLinearGradient(0, H * 0.08, W, H * 0.34);
  auroraGrad.addColorStop(0, 'rgba(52, 211, 153, 0.25)');
  auroraGrad.addColorStop(0.5, 'rgba(34, 211, 238, 0.32)');
  auroraGrad.addColorStop(1, 'rgba(192, 132, 252, 0.24)');
  ctx.fillStyle = auroraGrad;
  ctx.beginPath();
  ctx.moveTo(0, H * 0.26);
  ctx.bezierCurveTo(
    W * 0.3,
    H * (0.1 + Math.sin(t * 0.6) * 0.04),
    W * 0.65,
    H * (0.3 + Math.cos(t * 0.5) * 0.04),
    W,
    H * 0.14
  );
  ctx.lineTo(W, H * 0.34);
  ctx.bezierCurveTo(W * 0.65, H * 0.44, W * 0.3, H * 0.22, 0, H * 0.38);
  ctx.closePath();
  ctx.fill();

  // Milky Way Starfield
  for (let s = 0; s < 55; s++) {
    const sx = ((s * 179) % 1000) * 0.001 * W;
    const sy = ((s * 97) % 1000) * 0.0005 * H;
    const twinkle = 0.35 + 0.65 * Math.abs(Math.sin(t * 2.1 + s));
    ctx.fillStyle = `rgba(255, 255, 255, ${twinkle.toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(sx, sy, s % 4 === 0 ? 2.0 : 1.1, 0, Math.PI * 2);
    ctx.fill();
  }

  // Obsidian Starlit Peaks
  drawSculptedPeak(ctx, W * 0.3, H * 0.22, W * 0.02, W * 0.58, H * 0.56, '#312E81', '#1E1B4B', '#38BDF8');
  drawSculptedPeak(ctx, W * 0.68, H * 0.2, W * 0.4, W * 0.98, H * 0.56, '#3730A3', '#1E1B4B', '#67E8F9');

  // Deep Indigo Forest Floor
  ctx.fillStyle = '#090D26';
  ctx.fillRect(0, H * 0.52, W, H * 0.48);

  // Glowing Cyan-Violet Waterfall & Luminescent Pool
  const wfX = W * 0.38;
  const lumWf = ctx.createLinearGradient(wfX, H * 0.45, wfX, H * 0.65);
  lumWf.addColorStop(0, '#67E8F9');
  lumWf.addColorStop(1, '#C084FC');
  ctx.fillStyle = lumWf;
  ctx.fillRect(wfX - 18, H * 0.45, 36, H * 0.2);

  const poolGrad = ctx.createRadialGradient(wfX, H * 0.82, 12, wfX, H * 0.82, W * 0.25);
  poolGrad.addColorStop(0, '#22D3EE');
  poolGrad.addColorStop(0.55, '#0284C7');
  poolGrad.addColorStop(1, '#090D26');
  ctx.fillStyle = poolGrad;
  ctx.beginPath();
  ctx.ellipse(wfX, H * 0.82, W * 0.22, H * 0.15, 0, 0, Math.PI * 2);
  ctx.fill();

  // Ancient Spirit-Trees with Hanging Lantern Pods
  drawLushCartoonTree(ctx, W * 0.12, H * 0.68, 1.3, t, 0.5, 'spirit');
  drawLushCartoonTree(ctx, W * 0.23, H * 0.78, 1.15, t, 1.6, 'spirit');
  drawLushCartoonTree(ctx, W * 0.78, H * 0.66, 1.35, t, 2.3, 'spirit');
  drawLushCartoonTree(ctx, W * 0.9, H * 0.77, 1.2, t, 0.9, 'spirit');

  // Giant Translucent Glowing Mushrooms & Luminous Forest Stag
  [
    [W * 0.62, H * 0.84, 1.15, '#22D3EE'],
    [W * 0.83, H * 0.88, 0.95, '#E879F9'],
  ].forEach(([mx, my, ms, col]) => {
    ctx.save();
    ctx.translate(mx, my);
    ctx.scale(ms, ms);
    ctx.fillStyle = '#CBD5E1';
    ctx.fillRect(-5, -28, 10, 28);
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(0, -28, 22, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  });

  // Glowing Ethereal Forest Stag
  ctx.save();
  ctx.translate(W * 0.71, H * 0.78);
  ctx.fillStyle = '#67E8F9';
  ctx.beginPath();
  ctx.ellipse(0, 0, 15, 8.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-9, 5, 3, 13);
  ctx.fillRect(6, 5, 3, 13);
  ctx.fillRect(9, -14, 4, 15);
  ctx.beginPath();
  ctx.arc(13, -15, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#FDE047';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(12, -19);
  ctx.lineTo(9, -30);
  ctx.moveTo(14, -19);
  ctx.lineTo(18, -29);
  ctx.stroke();
  ctx.restore();

  // Dancing Golden-Cyan Fireflies
  for (let ff = 0; ff < 22; ff++) {
    const fx = W * (0.08 + ((ff * 41) % 86) * 0.01) + Math.sin(t * 1.7 + ff) * 14;
    const fy = H * (0.48 + ((ff * 29) % 45) * 0.01) + Math.cos(t * 2.1 + ff) * 10;
    const glow = 0.4 + 0.6 * Math.abs(Math.sin(t * 3.4 + ff));
    ctx.fillStyle = `rgba(253, 224, 71, ${glow.toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(fx, fy, 2.6, 0, Math.PI * 2);
    ctx.fill();
  }
}

/**
 * ============================================================================
 * LANDMARK-AWARE MICRO-SCALE PROCEDURAL LAYERS (LAYERS 1 THROUGH 7)
 * ============================================================================
 */
function renderLandmarkMicroLayer(ctx, W, H, world, layerIdx, zone, t) {
  const R = Math.min(W, H) * 0.42;

  const bg = ctx.createRadialGradient(0, 0, R * 0.05, 0, 0, Math.max(W, H) * 0.9);
  bg.addColorStop(0, world.microBottom);
  bg.addColorStop(1, world.microTop);
  ctx.fillStyle = bg;
  ctx.fillRect(-W, -H, W * 2, H * 2);

  for (let i = 0; i < 16; i++) {
    const a = i * 1.65 + t * 0.14;
    const d = R * (0.24 + (i % 5) * 0.21);
    ctx.fillStyle = i % 2 === 0 ? world.glowColor + '24' : 'rgba(255,255,255,0.08)';
    ctx.beginPath();
    ctx.arc(Math.cos(a) * d, Math.sin(a) * d, 4 + (i % 4) * 3, 0, Math.PI * 2);
    ctx.fill();
  }

  // LAYER 1 (10x): Close-Up Habitat tailored to clicked Landmark Zone
  if (layerIdx === 1) {
    if (zone === 'waterfall_river') {
      const stream = ctx.createLinearGradient(0, -R, 0, R);
      stream.addColorStop(0, world.secondaryHue);
      stream.addColorStop(1, '#0369A1');
      ctx.fillStyle = stream;
      ctx.beginPath();
      ctx.roundRect(-R * 0.78, -R * 0.85, R * 1.56, R * 1.7, 46);
      ctx.fill();

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.82)';
      ctx.lineWidth = 4;
      for (let s = -3; s <= 3; s++) {
        const yOff = ((t * 150 + Math.abs(s) * 42) % (R * 1.4)) - R * 0.7;
        ctx.beginPath();
        ctx.moveTo(s * 38, yOff);
        ctx.quadraticCurveTo(s * 38 + 14, yOff + 30, s * 38, yOff + 60);
        ctx.stroke();
      }

      [
        [-R * 0.6, -R * 0.2, 54],
        [R * 0.62, R * 0.22, 62],
      ].forEach(([bx, by, br]) => {
        ctx.fillStyle = '#334155';
        ctx.beginPath();
        ctx.arc(bx, by, br, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = world.primaryHue;
        ctx.beginPath();
        ctx.arc(bx, by - br * 0.25, br * 0.8, Math.PI, 0);
        ctx.fill();
      });

      const leap = Math.sin(t * 2.8) * 16;
      ctx.save();
      ctx.translate(0, leap);
      ctx.rotate(-0.3);
      ctx.fillStyle = world.highlightHue;
      ctx.beginPath();
      ctx.ellipse(0, 0, 42, 17, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return;
    }

    if (zone === 'mountain_sky') {
      drawSculptedPeak(ctx, 0, -R * 0.45, -R * 0.9, R * 0.9, R * 0.8, '#64748B', '#334155', '#F8FAFC');
      drawLushCartoonTree(ctx, -R * 0.34, R * 0.45, 0.95, t, 0.7, 'pine');
      drawLushCartoonTree(ctx, R * 0.36, R * 0.48, 0.85, t, 1.9, 'pine');

      const flap = Math.sin(t * 5) * 14;
      ctx.strokeStyle = world.highlightHue;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(-54, -R * 0.35 - flap);
      ctx.quadraticCurveTo(-18, -R * 0.45, 0, -R * 0.35);
      ctx.quadraticCurveTo(18, -R * 0.45, 54, -R * 0.35 - flap);
      ctx.stroke();
      return;
    }

    for (let lf = -2; lf <= 2; lf++) {
      ctx.save();
      ctx.translate(lf * 44, R * 0.52);
      ctx.rotate(lf * 0.22 + Math.sin(t * 2 + lf) * 0.08);
      ctx.fillStyle = lf % 2 === 0 ? world.primaryHue : '#14532D';
      ctx.beginPath();
      ctx.ellipse(0, -R * 0.44, 24, R * 0.48, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    for (let pet = 0; pet < 7; pet++) {
      const a = (pet / 7) * Math.PI * 2 + t * 0.18;
      ctx.fillStyle = world.accent;
      ctx.beginPath();
      ctx.ellipse(Math.cos(a) * 44, Math.sin(a) * 44, 34, 19, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = world.highlightHue;
    ctx.beginPath();
    ctx.arc(0, 0, 26, 0, Math.PI * 2);
    ctx.fill();
    return;
  }

  // LAYER 2 (100x): Translucent Droplets / Quartz Facets / Dewdrop & Pollen
  if (layerIdx === 2) {
    if (zone === 'mountain_sky') {
      ctx.save();
      ctx.rotate(Math.sin(t * 0.8) * 0.08);
      ctx.fillStyle = world.secondaryHue + 'AA';
      ctx.beginPath();
      ctx.moveTo(0, -R * 0.65);
      ctx.lineTo(R * 0.42, -R * 0.14);
      ctx.lineTo(R * 0.3, R * 0.56);
      ctx.lineTo(-R * 0.3, R * 0.56);
      ctx.lineTo(-R * 0.42, -R * 0.14);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.4)';
      ctx.beginPath();
      ctx.moveTo(0, -R * 0.65);
      ctx.lineTo(R * 0.18, 0);
      ctx.lineTo(0, R * 0.56);
      ctx.lineTo(-R * 0.18, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      return;
    }

    ctx.fillStyle = zone === 'waterfall_river' ? '#0369A1' : '#14532D';
    ctx.beginPath();
    ctx.ellipse(0, 0, R * 0.85, R * 0.6, -0.2, 0, Math.PI * 2);
    ctx.fill();

    const dropR = R * 0.37;
    const dropGrad = ctx.createRadialGradient(-dropR * 0.3, -dropR * 0.3, dropR * 0.08, 0, 0, dropR);
    dropGrad.addColorStop(0, 'rgba(255,255,255,0.94)');
    dropGrad.addColorStop(0.35, world.secondaryHue + 'BB');
    dropGrad.addColorStop(1, '#0284C7CC');
    ctx.fillStyle = dropGrad;
    ctx.beginPath();
    ctx.arc(0, 0, dropR, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(255,255,255,0.78)';
    ctx.beginPath();
    ctx.ellipse(-dropR * 0.34, -dropR * 0.34, dropR * 0.24, dropR * 0.13, -0.6, 0, Math.PI * 2);
    ctx.fill();
    return;
  }

  // LAYER 3 (1,000x): Diatoms / Stomata & Chloroplasts / Mineral Matrix
  if (layerIdx === 3) {
    ctx.save();
    ctx.rotate(t * 0.24);
    const spikes = 12;
    for (let s = 0; s < spikes; s++) {
      const a = (s / spikes) * Math.PI * 2;
      ctx.fillStyle = s % 2 === 0 ? world.highlightHue : world.glowColor;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a - 0.14) * R * 0.36, Math.sin(a - 0.14) * R * 0.36);
      ctx.lineTo(Math.cos(a) * R * 0.58, Math.sin(a) * R * 0.58);
      ctx.lineTo(Math.cos(a + 0.14) * R * 0.36, Math.sin(a + 0.14) * R * 0.36);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = world.accent;
    ctx.beginPath();
    ctx.arc(0, 0, R * 0.38, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  // LAYER 4 (10,000x): Living Cell Interior / Crystal Lattice
  if (layerIdx === 4) {
    ctx.strokeStyle = world.glowColor;
    ctx.lineWidth = 8;
    ctx.fillStyle = world.microBottom;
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

    ctx.fillStyle = world.accent;
    ctx.beginPath();
    ctx.arc(-16, -10, R * 0.2, 0, Math.PI * 2);
    ctx.fill();

    for (let c = 0; c < 5; c++) {
      const a = (c / 5) * Math.PI * 2 + t * 0.45;
      ctx.save();
      ctx.translate(Math.cos(a) * R * 0.38, Math.sin(a) * R * 0.38);
      ctx.rotate(a + Math.PI / 2);
      ctx.fillStyle = world.glowColor;
      ctx.beginPath();
      ctx.ellipse(0, 0, 28, 15, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    return;
  }

  // LAYER 5 (100,000x): Molecular H2O / DNA Double Helix / SiO2 Lattice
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

      ctx.strokeStyle = i % 2 === 0 ? world.glowColor : world.highlightHue;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(x1, y);
      ctx.lineTo(x2, y);
      ctx.stroke();

      ctx.fillStyle = world.secondaryHue;
      ctx.beginPath();
      ctx.arc(x1, y, 10 + depth * 3, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = world.accent;
      ctx.beginPath();
      ctx.arc(x2, y, 10 - depth * 3, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }

  // LAYER 6 (10,000,000x): Atomic Electron Orbitals
  if (layerIdx === 6) {
    [0, Math.PI / 3, -Math.PI / 3].forEach((ang, idx) => {
      ctx.save();
      ctx.rotate(ang + t * 0.2 * (idx % 2 === 0 ? 1 : -1));
      ctx.strokeStyle =
        idx === 0 ? world.glowColor : idx === 1 ? world.secondaryHue : world.highlightHue;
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
    nucGlow.addColorStop(0.5, world.accent);
    nucGlow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = nucGlow;
    ctx.beginPath();
    ctx.arc(0, 0, 46, 0, Math.PI * 2);
    ctx.fill();
    return;
  }

  // LAYER 7 (100,000,000x): Quantum Wave-Particle Ripples & Sparks
  for (let ring = 1; ring <= 4; ring++) {
    const rad = R * (0.18 * ring) + Math.sin(t * 3 - ring) * 8;
    ctx.strokeStyle = ring % 2 === 0 ? world.glowColor + '88' : world.highlightHue + '66';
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
    spark.addColorStop(0.45, q % 2 === 0 ? world.glowColor : world.highlightHue);
    spark.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = spark;
    ctx.beginPath();
    ctx.arc(qx, qy, 22, 0, Math.PI * 2);
    ctx.fill();
  }
}

/**
 * Load persisted preferences safely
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

  const [worldId, setWorldId] = useState(
    saved?.worldId && SCENIC_WORLDS.some((w) => w.id === saved.worldId)
      ? saved.worldId
      : SCENIC_WORLDS[0].id
  );
  const [soundEnabled, setSoundEnabled] = useState(
    typeof saved?.soundEnabled === 'boolean' ? saved.soundEnabled : true
  );

  const [zoomExp, setZoomExp] = useState(0.0);
  const [isAutoDiving, setIsAutoDiving] = useState(false);
  const [hudVisible, setHudVisible] = useState(true);
  const [activeZone, setActiveZone] = useState('waterfall_river');
  const [hoverPill, setHoverPill] = useState(null);

  const [exportOpen, setExportOpen] = useState(false);
  const [exportTab, setExportTab] = useState('jsx');
  const [copied, setCopied] = useState(false);

  const canvasRef = useRef(null);
  const audioCtxRef = useRef(null);

  const camRef = useRef({
    targetCamX: 0,
    targetCamY: 0,
    targetZoomExp: 0.0,
    currCamX: 0,
    currCamY: 0,
    currZoomExp: 0.0,
    anchorX: 0,
    anchorY: 0,
    autoDir: 1,
    lastLayer: 0,
    lastUiTs: 0,
    isDragging: false,
    dragMoved: false,
    dragStartPxX: 0,
    dragStartPxY: 0,
    dragBaseCamX: 0,
    dragBaseCamY: 0,
  });

  const activeWorld = useMemo(
    () => SCENIC_WORLDS.find((w) => w.id === worldId) || SCENIC_WORLDS[0],
    [worldId]
  );

  const reactiveRef = useRef({ activeWorld, soundEnabled, isAutoDiving, activeZone });
  useEffect(() => {
    reactiveRef.current = { activeWorld, soundEnabled, isAutoDiving, activeZone };
  }, [activeWorld, soundEnabled, isAutoDiving, activeZone]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ worldId, soundEnabled }));
    } catch {
      // Ignore storage errors
    }
  }, [worldId, soundEnabled]);

  /**
   * Native Web Audio API Gentle Harmonic Chimes on Layer Transitions
   */
  const playLayerChime = useCallback((layerIdx, direction = 1) => {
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

      const scale = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 659.25, 783.99];
      const base = scale[Math.min(7, Math.max(0, layerIdx))];
      const now = ctx.currentTime;

      [1, 1.5].forEach((mult, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(
          direction >= 0 ? base * mult * 0.98 : base * mult * 1.02,
          now + idx * 0.05
        );
        osc.frequency.exponentialRampToValueAtTime(base * mult, now + idx * 0.05 + 0.24);

        gain.gain.setValueAtTime(0.0001, now + idx * 0.05);
        gain.gain.exponentialRampToValueAtTime(idx === 0 ? 0.032 : 0.014, now + idx * 0.05 + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.05 + 0.52);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.05);
        osc.stop(now + idx * 0.05 + 0.56);
      });
    } catch {
      // Ignore audio errors
    }
  }, []);

  /**
   * Clamp camera center so the 1x panorama fills 100% of screen without empty edges
   */
  const clampCameraCoords = (cx, cy, zExp) => {
    const mag = Math.pow(10, Math.max(0, zExp));
    const maxOffset = Math.max(0, 0.5 - 0.5 / mag);
    return {
      x: Math.max(-maxOffset, Math.min(maxOffset, cx)),
      y: Math.max(-maxOffset, Math.min(maxOffset, cy)),
    };
  };

  /**
   * EXACT CLICK-TO-CURSOR DIVE:
   * Converts clicked canvas screen coordinates (mx, my) into world coordinates (wx, wy)
   * BEFORE zooming, smoothly centers (targetCamX, targetCamY) directly on (wx, wy),
   * and increases targetZoomExp by +1.15.
   */
  const handleCanvasClickDive = useCallback((mx, my) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const cam = camRef.current;
    const oldMag = Math.pow(10, cam.currZoomExp);

    const wx = cam.currCamX + (mx - rect.width / 2) / (rect.width * oldMag);
    const wy = cam.currCamY + (my - rect.height / 2) / (rect.height * oldMag);

    if (cam.currZoomExp < 1.3) {
      const hit = inspectWorldLocation(reactiveRef.current.activeWorld.id, wx, wy);
      setActiveZone(hit.zone);
      cam.anchorX = wx;
      cam.anchorY = wy;
    }

    const nextZoom = Math.min(7.99, cam.targetZoomExp + 1.15);
    const clamped = clampCameraCoords(wx, wy, nextZoom);
    cam.targetZoomExp = nextZoom;
    cam.targetCamX = clamped.x;
    cam.targetCamY = clamped.y;
  }, []);

  /**
   * Cursor-anchored mouse wheel continuous zoom
   */
  const handleWheel = useCallback((e) => {
    e.preventDefault();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    setIsAutoDiving(false);
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;

    const cam = camRef.current;
    const oldMag = Math.pow(10, cam.targetZoomExp);
    const wx = cam.targetCamX + (mx - rect.width / 2) / (rect.width * oldMag);
    const wy = cam.targetCamY + (my - rect.height / 2) / (rect.height * oldMag);

    const delta = -e.deltaY * 0.0017;
    if (delta > 0 && cam.targetZoomExp < 1.3) {
      const hit = inspectWorldLocation(reactiveRef.current.activeWorld.id, wx, wy);
      setActiveZone(hit.zone);
      cam.anchorX = wx;
      cam.anchorY = wy;
    }

    const nextZoom = Math.min(7.99, Math.max(0.0, cam.targetZoomExp + delta));
    const nextMag = Math.pow(10, nextZoom);
    const rawCamX = wx - (mx - rect.width / 2) / (rect.width * nextMag);
    const rawCamY = wy - (my - rect.height / 2) / (rect.height * nextMag);
    const clamped = clampCameraCoords(rawCamX, rawCamY, nextZoom);

    cam.targetZoomExp = nextZoom;
    cam.targetCamX = clamped.x;
    cam.targetCamY = clamped.y;
  }, []);

  const handlePointerDown = useCallback((e) => {
    if (e.button !== 0) return;
    const cam = camRef.current;
    cam.isDragging = true;
    cam.dragMoved = false;
    cam.dragStartPxX = e.clientX;
    cam.dragStartPxY = e.clientY;
    cam.dragBaseCamX = cam.targetCamX;
    cam.dragBaseCamY = cam.targetCamY;
  }, []);

  const handlePointerMove = useCallback((e) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    const cam = camRef.current;

    if (cam.isDragging) {
      const dxPx = e.clientX - cam.dragStartPxX;
      const dyPx = e.clientY - cam.dragStartPxY;
      if (Math.hypot(dxPx, dyPx) > 6) {
        cam.dragMoved = true;
        setIsAutoDiving(false);
        const mag = Math.pow(10, cam.targetZoomExp);
        const rawX = cam.dragBaseCamX - dxPx / (rect.width * mag);
        const rawY = cam.dragBaseCamY - dyPx / (rect.height * mag);
        const clamped = clampCameraCoords(rawX, rawY, cam.targetZoomExp);
        cam.targetCamX = clamped.x;
        cam.targetCamY = clamped.y;
      }
    }

    const mag = Math.pow(10, cam.currZoomExp);
    const wx = cam.currCamX + (mx - rect.width / 2) / (rect.width * mag);
    const wy = cam.currCamY + (my - rect.height / 2) / (rect.height * mag);

    if (cam.currZoomExp < 1.25) {
      const hit = inspectWorldLocation(reactiveRef.current.activeWorld.id, wx, wy);
      setHoverPill({ x: mx, y: my, label: `${hit.hoverLabel} • Click to Dive` });
    } else {
      const nextLayer = Math.min(7, Math.floor(cam.currZoomExp) + 1);
      const nextTitle = getZoneLayerTitle(reactiveRef.current.activeZone, nextLayer);
      setHoverPill({ x: mx, y: my, label: `${nextTitle} • Click to Dive` });
    }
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
        handleCanvasClickDive(e.clientX - rect.left, e.clientY - rect.top);
      }
    },
    [handleCanvasClickDive]
  );

  const handleContextMenu = useCallback((e) => {
    e.preventDefault();
    setIsAutoDiving(false);
    const cam = camRef.current;
    const nextZoom = Math.max(0.0, cam.targetZoomExp - 1.15);
    const clamped = clampCameraCoords(cam.targetCamX, cam.targetCamY, nextZoom);
    cam.targetZoomExp = nextZoom;
    cam.targetCamX = clamped.x;
    cam.targetCamY = clamped.y;
  }, []);

  const handleSliderChange = useCallback((e) => {
    const val = parseFloat(e.target.value);
    setIsAutoDiving(false);
    const cam = camRef.current;
    const clamped = clampCameraCoords(cam.targetCamX, cam.targetCamY, val);
    cam.targetZoomExp = val;
    cam.currZoomExp = val;
    cam.targetCamX = clamped.x;
    cam.targetCamY = clamped.y;
    setZoomExp(val);
  }, []);

  const handleResetView = useCallback(() => {
    setIsAutoDiving(false);
    const cam = camRef.current;
    cam.targetZoomExp = 0.0;
    cam.targetCamX = 0;
    cam.targetCamY = 0;
  }, []);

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
      const { activeWorld: world, isAutoDiving: autoDive, activeZone: zone } = reactiveRef.current;

      if (autoDive) {
        cam.targetZoomExp += cam.autoDir * dt * 0.56;
        if (cam.targetZoomExp >= 7.95) {
          cam.targetZoomExp = 7.95;
          cam.autoDir = -1;
        } else if (cam.targetZoomExp <= 0.01) {
          cam.targetZoomExp = 0.01;
          cam.autoDir = 1;
        }
        const clamped = clampCameraCoords(-0.12, 0.06, cam.targetZoomExp);
        cam.targetCamX = clamped.x;
        cam.targetCamY = clamped.y;
      }

      const ease = 1 - Math.exp(-dt * 8.5);
      cam.currZoomExp += (cam.targetZoomExp - cam.currZoomExp) * ease;
      cam.currCamX += (cam.targetCamX - cam.currCamX) * ease;
      cam.currCamY += (cam.targetCamY - cam.currCamY) * ease;

      const currLayer = Math.min(7, Math.max(0, Math.floor(cam.currZoomExp)));
      if (currLayer !== cam.lastLayer) {
        const dir = currLayer > cam.lastLayer ? 1 : -1;
        cam.lastLayer = currLayer;
        playLayerChime(currLayer, dir);
      }

      if (now - cam.lastUiTs > 40) {
        cam.lastUiTs = now;
        setZoomExp(cam.currZoomExp);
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
          const fraction = cam.currZoomExp - currLayer;

          const renderPass = (layerIndex, scaleFactor, alpha) => {
            if (layerIndex < 0 || layerIndex > 7 || alpha <= 0.01) return;
            ctx.save();
            ctx.globalAlpha = alpha;

            if (layerIndex === 0) {
              ctx.translate(W / 2, H / 2);
              ctx.scale(scaleFactor, scaleFactor);
              ctx.translate(-W / 2 - cam.currCamX * W, -H / 2 - cam.currCamY * H);
              renderWorldPanorama(ctx, W, H, world.id, t);
            } else {
              const microPanX = (cam.currCamX - cam.anchorX) * W * 0.35;
              const microPanY = (cam.currCamY - cam.anchorY) * H * 0.35;
              ctx.translate(W / 2 - microPanX, H / 2 - microPanY);
              ctx.scale(scaleFactor, scaleFactor);
              renderLandmarkMicroLayer(ctx, W, H, world, layerIndex, zone, t);
            }
            ctx.restore();
          };

          const outerScale = Math.pow(10, fraction);
          const outerAlpha = fraction > 0.68 ? Math.max(0, 1 - (fraction - 0.68) / 0.32) : 1.0;
          renderPass(currLayer, outerScale, outerAlpha);

          if (currLayer < 7 && fraction > 0.04) {
            const innerScale = Math.pow(10, fraction - 1);
            const innerAlpha = Math.min(1, (fraction - 0.04) / 0.52);
            renderPass(currLayer + 1, innerScale, innerAlpha);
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
  }, [playLayerChime]);

  const currentLayerIdx = Math.min(7, Math.max(0, Math.floor(zoomExp)));
  const currentTier = SCALE_TIERS[currentLayerIdx];
  const exactMag = Math.round(Math.pow(10, zoomExp));
  const currentLayerTitle = getZoneLayerTitle(activeZone, currentLayerIdx);

  const exportCodeContent = useMemo(() => {
    if (exportTab === 'json') {
      return JSON.stringify(
        {
          studio: 'TerraZoom Studio v2.0',
          activeWorld,
          activeZone,
          scaleTiers: SCALE_TIERS,
          allWorlds: SCENIC_WORLDS,
        },
        null,
        2
      );
    }

    return `import React, { useState, useEffect, useRef } from 'react';

/**
 * <TerraZoom /> — Cursor-Anchored Logarithmic Scenic Nature Zoom Canvas
 * Configured for "${activeWorld.name}"
 */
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
        sky.addColorStop(0, '#1D639B');
        sky.addColorStop(0.55, '#5BB5A2');
        sky.addColorStop(1, '#E2F1AF');
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, W, H);

        ctx.fillStyle = '#3B627E';
        ctx.beginPath();
        ctx.moveTo(W * 0.05, H * 0.56);
        ctx.lineTo(W * 0.35, H * 0.2);
        ctx.lineTo(W * 0.65, H * 0.56);
        ctx.fill();

        ctx.fillStyle = '#43AA75';
        ctx.fillRect(0, H * 0.54, W, H * 0.46);

        ctx.fillStyle = '${activeWorld.accent}';
        ctx.beginPath();
        ctx.arc(W * 0.75, H * 0.22 + Math.sin(t) * 3, 26, 0, Math.PI * 2);
        ctx.fill();
      }
      rafId = requestAnimationFrame(render);
    };
    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const handleClick = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    const cam = camRef.current;
    const oldMag = Math.pow(10, cam.currZoom);
    const wx = cam.currX + (mx - rect.width / 2) / (rect.width * oldMag);
    const wy = cam.currY + (my - rect.height / 2) / (rect.height * oldMag);
    const nextZoom = Math.min(7.99, cam.targetZoom + 1.15);
    const nextMag = Math.pow(10, nextZoom);
    const maxPan = Math.max(0, 0.5 - 0.5 / nextMag);
    cam.targetZoom = nextZoom;
    cam.targetX = Math.max(-maxPan, Math.min(maxPan, wx));
    cam.targetY = Math.max(-maxPan, Math.min(maxPan, wy));
  };

  return (
    <div className="relative w-full h-[520px] rounded-2xl overflow-hidden bg-slate-950">
      <canvas
        ref={canvasRef}
        onClick={handleClick}
        onContextMenu={(e) => { e.preventDefault(); camRef.current.targetZoom = Math.max(0, camRef.current.targetZoom - 1.15); }}
        className="w-full h-full block cursor-crosshair"
      />
      <div className="absolute bottom-4 left-4 px-3 py-1.5 rounded-full bg-slate-950/75 text-white text-xs font-mono tabular-nums">
        {Math.round(Math.pow(10, zoomExp)).toLocaleString()}x
      </div>
    </div>
  );
}`;
  }, [exportTab, activeWorld, activeZone]);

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
          FULL-BLEED INTERACTIVE 60FPS SCENIC ZOOM CANVAS (92%+ UNOBSTRUCTED)
         ===================================================================== */}
      <canvas
        ref={canvasRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={() => {
          camRef.current.isDragging = false;
          setHoverPill(null);
        }}
        onContextMenu={handleContextMenu}
        onWheel={handleWheel}
        className="w-full h-full block cursor-crosshair touch-none"
        aria-label="TerraZoom Interactive Scenic World Canvas"
      />

      {/* =====================================================================
          SUBTLE POINTER TARGETING RING & LANDMARK HOVER PILL
         ===================================================================== */}
      {hudVisible && hoverPill && (
        <div
          className="pointer-events-none fixed z-20 -translate-x-1/2 -translate-y-1/2"
          style={{ left: hoverPill.x, top: hoverPill.y }}
        >
          <div className="flex flex-col items-center">
            <div className="w-10 h-10 rounded-full border border-white/75 bg-white/5 shadow-[0_0_16px_rgba(255,255,255,0.28)] flex items-center justify-center">
              <div className="w-1.5 h-1.5 rounded-full bg-white" />
            </div>
            <div className="mt-1.5 px-2.5 py-0.5 rounded-full bg-slate-950/78 backdrop-blur-md border border-white/15 text-[10.5px] font-medium text-white whitespace-nowrap shadow-lg flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-amber-300 shrink-0" />
              <span>{hoverPill.label}</span>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          CLEAN ZERO-SCROLLBAR TOP BAR (5 WORLD PILLS + HUD + SOUND + EXPORT)
         ===================================================================== */}
      {hudVisible ? (
        <header className="fixed top-3 left-3 right-3 z-30 flex flex-wrap items-center justify-between gap-2 overflow-hidden pointer-events-none">
          {/* Brand + 5 Compact World Pill Buttons */}
          <div className="pointer-events-auto flex flex-wrap items-center gap-1 px-2 py-1.5 rounded-2xl bg-slate-950/70 backdrop-blur-xl border border-white/12 shadow-xl overflow-hidden">
            <div className="px-2 flex items-center gap-1.5 text-xs font-bold text-white shrink-0">
              <Compass className="w-4 h-4 text-emerald-300" />
              <span>TerraZoom Studio</span>
            </div>

            <div className="hidden sm:block h-4 w-px bg-white/15 shrink-0" />

            {SCENIC_WORLDS.map((w) => {
              const selected = w.id === worldId;
              return (
                <button
                  key={w.id}
                  type="button"
                  onClick={() => {
                    setWorldId(w.id);
                    playLayerChime(currentLayerIdx, 1);
                  }}
                  className={`px-2.5 py-1 rounded-xl text-[11.5px] font-semibold flex items-center gap-1.5 whitespace-nowrap transition-all cursor-pointer ${
                    selected
                      ? 'bg-white text-slate-950 shadow-xs'
                      : 'text-slate-200/90 hover:bg-white/10'
                  }`}
                >
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: w.accent }}
                  />
                  <span className="hidden lg:inline">{w.name}</span>
                  <span className="lg:hidden">{w.shortName}</span>
                </button>
              );
            })}
          </div>

          {/* Right Utility Controls: Sound Toggle, Hide HUD, Export JSX */}
          <div className="pointer-events-auto flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                const next = !soundEnabled;
                setSoundEnabled(next);
                if (next) {
                  setTimeout(() => playLayerChime(currentLayerIdx, 1), 30);
                }
              }}
              title={soundEnabled ? 'Mute Harmonic Chimes' : 'Enable Harmonic Chimes'}
              className={`p-2 rounded-xl backdrop-blur-xl border transition-all cursor-pointer shadow-lg ${
                soundEnabled
                  ? 'bg-emerald-500/25 border-emerald-400/40 text-emerald-200'
                  : 'bg-slate-950/70 border-white/12 text-slate-400'
              }`}
              aria-label="Toggle Sound"
            >
              {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={() => setHudVisible(false)}
              title="Hide HUD Overlays"
              className="px-2.5 py-2 rounded-xl bg-slate-950/70 hover:bg-slate-900/85 backdrop-blur-xl border border-white/12 text-xs font-semibold text-slate-200 flex items-center gap-1.5 transition-all cursor-pointer shadow-lg"
            >
              <EyeOff className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Hide HUD</span>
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
              <span>Export &lt;TerraZoom /&gt; JSX</span>
            </button>
          </div>
        </header>
      ) : (
        <button
          type="button"
          onClick={() => setHudVisible(true)}
          title="Restore HUD Overlays"
          className="fixed top-3.5 right-3.5 z-30 px-3 py-2 rounded-full bg-slate-950/70 hover:bg-slate-900/90 backdrop-blur-md border border-white/15 text-xs font-semibold text-white flex items-center gap-1.5 shadow-lg cursor-pointer"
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
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0"
                style={{ backgroundColor: activeWorld.accent }}
              />
              <span>{activeWorld.name}</span>
              <span className="px-2 py-0.5 rounded-full bg-white/15 text-amber-200 font-mono text-[11px] font-extrabold tabular-nums">
                {exactMag.toLocaleString()}x
              </span>
            </div>
            <div className="text-[11px] text-slate-300 flex items-center gap-2 pl-4">
              <span>{currentLayerTitle}</span>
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
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-30 w-[94%] max-w-xl">
          <div className="px-3.5 py-2 rounded-full bg-slate-950/72 backdrop-blur-xl border border-white/15 shadow-2xl flex items-center gap-2.5">
            {/* - Zoom Out */}
            <button
              type="button"
              onClick={() => {
                setIsAutoDiving(false);
                const cam = camRef.current;
                const nextZoom = Math.max(0.0, cam.targetZoomExp - 1.0);
                const clamped = clampCameraCoords(cam.targetCamX, cam.targetCamY, nextZoom);
                cam.targetZoomExp = nextZoom;
                cam.targetCamX = clamped.x;
                cam.targetCamY = clamped.y;
              }}
              disabled={zoomExp <= 0.01}
              title="Zoom Out 10x"
              className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 disabled:opacity-35 text-white transition-all cursor-pointer shrink-0"
              aria-label="Zoom Out"
            >
              <ZoomOut className="w-4 h-4" />
            </button>

            {/* Smooth Zoom Slider (1x to 100,000,000x) */}
            <div className="flex-1 flex items-center gap-2 min-w-0">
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
                aria-label="Magnification Slider"
                className="w-full accent-amber-300 cursor-pointer"
              />
              <span className="hidden sm:inline text-[10.5px] font-mono text-slate-300 tabular-nums shrink-0">
                100M×
              </span>
            </div>

            {/* + Zoom In */}
            <button
              type="button"
              onClick={() => {
                setIsAutoDiving(false);
                const cam = camRef.current;
                const nextZoom = Math.min(7.99, cam.targetZoomExp + 1.0);
                const clamped = clampCameraCoords(cam.targetCamX, cam.targetCamY, nextZoom);
                cam.targetZoomExp = nextZoom;
                cam.targetCamX = clamped.x;
                cam.targetCamY = clamped.y;
              }}
              disabled={zoomExp >= 7.98}
              title="Zoom In 10x"
              className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 disabled:opacity-35 text-white transition-all cursor-pointer shrink-0"
              aria-label="Zoom In"
            >
              <ZoomIn className="w-4 h-4" />
            </button>

            <div className="h-4 w-px bg-white/15 shrink-0" />

            {/* Auto-Dive Tour Button */}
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
              <span>{isAutoDiving ? 'Pause' : 'Auto-Dive Tour'}</span>
            </button>

            {/* Reset 1x Button */}
            <button
              type="button"
              onClick={handleResetView}
              title="Reset to 1x Panorama"
              className="px-2.5 py-1 rounded-full bg-white/10 hover:bg-white/20 text-xs font-semibold text-white flex items-center gap-1 transition-all cursor-pointer shrink-0"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset 1x</span>
            </button>
          </div>
        </div>
      )}

      {/* =====================================================================
          EXPORT <TERRAZOOM /> JSX & WORLD JSON MODAL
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
            <div className="px-5 py-3.5 border-b border-white/10 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-emerald-500/15 border border-emerald-400/30 text-emerald-300">
                  <Code2 className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm sm:text-base font-bold text-white">
                    Export &lt;TerraZoom /&gt; Component &amp; Scenic World JSON
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    {activeWorld.name} · Cursor-Anchored Logarithmic Micro-Dive Engine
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
                  5-World Architecture &amp; Scale JSON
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