import { ASSET_MANIFEST } from './assets';
import type { ShowroomCategory } from '../types/product';

export interface LookAnchors {
  headTopY: number;
  eyeY: number;
  waistY: number;
  wristX: number;
  wristY: number;
  bagX: number;
  bagY: number;
  beltVisible: boolean;
  wristExposed: boolean;
}

export interface OutfitLook {
  id: string;
  image: string;
  label: string;
  topId?: string;
  topColors?: string[];
  outerwearId?: string;
  outerwearColors?: string[];
  trousersId: string;
  trousersColors: string[];
  anchors: LookAnchors;
}

const STANDARD_ANCHORS: LookAnchors = {
  headTopY: 6.4,
  eyeY: 12.6,
  waistY: 45.8,
  wristX: 65.4,
  wristY: 51.8,
  bagX: 25.5,
  bagY: 53.0,
  beltVisible: true,
  wristExposed: true,
};

/**
 * Full-body 3:4 studio looks sharing the consistent MAISON studio model.
 * Selecting Footwear or Accessories never replaces the active top, outerwear,
 * or trouser model look, and S/M/L/XL size changes never alter the model body.
 */
export const OUTFIT_LOOKS: OutfitLook[] = [
  {
    id: 'look-white-tee-sneakers',
    image: ASSET_MANIFEST.models.whiteTeeSneakers,
    label: 'Alabaster Tee · Obsidian Black Trousers · Classic White Sneakers',
    topId: 'maison-01',
    topColors: ['Alabaster'],
    trousersId: 'maison-13',
    trousersColors: ['Obsidian Black'],
    anchors: STANDARD_ANCHORS,
  },
  {
    id: 'look-white-tee-charcoal',
    image: ASSET_MANIFEST.models.whiteTee,
    label: 'Alabaster Tee · Charcoal Tailored Trousers',
    topId: 'maison-01',
    topColors: ['Alabaster'],
    trousersId: 'maison-12',
    trousersColors: ['Charcoal'],
    anchors: STANDARD_ANCHORS,
  },
  {
    id: 'look-espresso-tee-sneakers',
    image: ASSET_MANIFEST.models.espressoTeeSneakers,
    label: 'Espresso Tee · Obsidian Black Trousers · Classic White Sneakers',
    topId: 'maison-01',
    topColors: ['Espresso'],
    trousersId: 'maison-13',
    trousersColors: ['Obsidian Black'],
    anchors: STANDARD_ANCHORS,
  },
  {
    id: 'look-noir-tee-sneakers',
    image: ASSET_MANIFEST.models.espressoTeeSneakers,
    label: 'Deep Espresso Tee · Obsidian Black Trousers · Classic White Sneakers',
    topId: 'maison-07',
    topColors: ['Deep Espresso'],
    trousersId: 'maison-13',
    trousersColors: ['Obsidian Black'],
    anchors: STANDARD_ANCHORS,
  },
  {
    id: 'look-noir-tee-alabaster',
    image: ASSET_MANIFEST.models.whiteTeeSneakers,
    label: 'Alabaster Tee · Obsidian Black Trousers · Minimal White Sneakers',
    topId: 'maison-07',
    topColors: ['Alabaster'],
    trousersId: 'maison-12',
    trousersColors: ['Obsidian Black'],
    anchors: STANDARD_ANCHORS,
  },
  {
    id: 'look-classic-ringer-tee',
    image: ASSET_MANIFEST.models.whiteTee,
    label: 'Classic Ringer Tee · Charcoal Tailored Trousers',
    topId: 'maison-06',
    topColors: ['Ivory / Espresso', 'Ecru / Mocha'],
    trousersId: 'maison-12',
    trousersColors: ['Charcoal'],
    anchors: STANDARD_ANCHORS,
  },
  {
    id: 'look-classic-ringer-tee-noir',
    image: ASSET_MANIFEST.models.espressoTeeSneakers,
    label: 'Classic Ringer Tee Noir / Cream · Obsidian Black Trousers',
    topId: 'maison-06',
    topColors: ['Noir / Cream'],
    trousersId: 'maison-13',
    trousersColors: ['Obsidian Black'],
    anchors: STANDARD_ANCHORS,
  },
  {
    id: 'look-linen-beige-loafers',
    image: ASSET_MANIFEST.models.linenBeigeLoafers,
    label: 'Chalk White Linen Shirt · Warm Beige Linen Trousers',
    topId: 'maison-03',
    topColors: ['Chalk White'],
    trousersId: 'maison-15',
    trousersColors: ['Warm Beige'],
    anchors: STANDARD_ANCHORS,
  },
  {
    id: 'look-white-linen-charcoal',
    image: ASSET_MANIFEST.models.whiteLinenShirt,
    label: 'Chalk White Linen Shirt · Charcoal Tailored Trousers',
    topId: 'maison-03',
    topColors: ['Chalk White'],
    trousersId: 'maison-12',
    trousersColors: ['Charcoal'],
    anchors: STANDARD_ANCHORS,
  },
  {
    id: 'look-sandstone-linen-charcoal',
    image: ASSET_MANIFEST.models.sandstoneLinenShirt,
    label: 'Sandstone Linen Shirt · Charcoal Tailored Trousers',
    topId: 'maison-03',
    topColors: ['Sandstone'],
    trousersId: 'maison-10',
    trousersColors: ['Charcoal'],
    anchors: STANDARD_ANCHORS,
  },
  {
    id: 'look-cream-sweatshirt-tailored',
    image: ASSET_MANIFEST.models.creamSweatshirt,
    label: 'Ecru Cream Sweatshirt · Charcoal Tailored Trousers',
    outerwearId: 'maison-02',
    outerwearColors: ['Ecru Cream'],
    trousersId: 'maison-12',
    trousersColors: ['Charcoal'],
    anchors: {
      headTopY: 6.4,
      eyeY: 12.6,
      waistY: 46.0,
      wristX: 64.5,
      wristY: 51.8,
      bagX: 25.5,
      bagY: 53.0,
      beltVisible: false,
      wristExposed: false,
    },
  },
  {
    id: 'look-mocha-sweatshirt-stone',
    image: ASSET_MANIFEST.models.mochaSweatshirtStone,
    label: 'Mocha Sweatshirt · Stone Straight-Leg Pants',
    outerwearId: 'maison-02',
    outerwearColors: ['Mocha'],
    trousersId: 'maison-14',
    trousersColors: ['Stone'],
    anchors: {
      headTopY: 6.4,
      eyeY: 12.6,
      waistY: 46.0,
      wristX: 64.8,
      wristY: 52.0,
      bagX: 25.5,
      bagY: 53.0,
      beltVisible: false,
      wristExposed: false,
    },
  },
  {
    id: 'look-charcoal-hoodie-tailored',
    image: ASSET_MANIFEST.models.charcoalHoodie,
    label: 'Charcoal Urban Hoodie · Charcoal Relaxed Trousers',
    outerwearId: 'maison-04',
    outerwearColors: ['Charcoal'],
    trousersId: 'maison-13',
    trousersColors: ['Charcoal'],
    anchors: {
      headTopY: 8.6,
      eyeY: 14.5,
      waistY: 46.8,
      wristX: 65.0,
      wristY: 52.8,
      bagX: 25.5,
      bagY: 53.6,
      beltVisible: false,
      wristExposed: false,
    },
  },
  {
    id: 'look-taupe-hoodie-black',
    image: ASSET_MANIFEST.models.taupeHoodieBlack,
    label: 'Warm Taupe Hoodie · Obsidian Black Trousers',
    outerwearId: 'maison-04',
    outerwearColors: ['Warm Taupe'],
    trousersId: 'maison-13',
    trousersColors: ['Obsidian Black'],
    anchors: {
      headTopY: 8.5,
      eyeY: 14.4,
      waistY: 46.8,
      wristX: 64.2,
      wristY: 52.8,
      bagX: 25.5,
      bagY: 53.6,
      beltVisible: false,
      wristExposed: false,
    },
  },
  {
    id: 'look-black-jacket-tailored',
    image: ASSET_MANIFEST.models.blackJacket,
    label: 'Noir Black Wool Jacket · Charcoal Tailored Trousers',
    outerwearId: 'maison-05',
    outerwearColors: ['Noir Black'],
    topId: 'maison-01',
    topColors: ['Alabaster'],
    trousersId: 'maison-12',
    trousersColors: ['Charcoal'],
    anchors: {
      headTopY: 5.8,
      eyeY: 12.3,
      waistY: 46.2,
      wristX: 66.2,
      wristY: 52.4,
      bagX: 25.0,
      bagY: 53.2,
      beltVisible: true,
      wristExposed: true,
    },
  },
  {
    id: 'look-camel-jacket-tailored',
    image: ASSET_MANIFEST.models.camelJacketTailored,
    label: 'Camel Tailored Jacket · Charcoal Tailored Trousers',
    outerwearId: 'maison-05',
    outerwearColors: ['Camel'],
    topId: 'maison-01',
    topColors: ['Alabaster'],
    trousersId: 'maison-12',
    trousersColors: ['Charcoal'],
    anchors: STANDARD_ANCHORS,
  },
  {
    id: 'look-camel-blazer-tailored',
    image: ASSET_MANIFEST.models.camelJacketTailored,
    label: 'Camel Wool Blazer · Charcoal Tailored Trousers',
    outerwearId: 'maison-08',
    outerwearColors: ['Camel Wool'],
    topId: 'maison-01',
    topColors: ['Alabaster'],
    trousersId: 'maison-12',
    trousersColors: ['Charcoal'],
    anchors: STANDARD_ANCHORS,
  },
  {
    id: 'look-noir-blazer-tailored',
    image: ASSET_MANIFEST.models.blackJacket,
    label: 'Midnight Noir Blazer · Charcoal Tailored Trousers',
    outerwearId: 'maison-08',
    outerwearColors: ['Midnight Noir'],
    topId: 'maison-01',
    topColors: ['Alabaster'],
    trousersId: 'maison-12',
    trousersColors: ['Charcoal'],
    anchors: {
      headTopY: 5.8,
      eyeY: 12.3,
      waistY: 46.2,
      wristX: 66.2,
      wristY: 52.4,
      bagX: 25.0,
      bagY: 53.2,
      beltVisible: true,
      wristExposed: true,
    },
  },
  {
    id: 'look-espresso-overcoat',
    image: ASSET_MANIFEST.models.espressoOvercoat,
    label: 'Roasted Espresso Cashmere-Blend Overcoat · Charcoal Trousers',
    outerwearId: 'maison-09',
    outerwearColors: ['Roasted Espresso'],
    topId: 'maison-01',
    topColors: ['Alabaster'],
    trousersId: 'maison-12',
    trousersColors: ['Charcoal'],
    anchors: {
      headTopY: 5.8,
      eyeY: 12.4,
      waistY: 46.2,
      wristX: 66.6,
      wristY: 52.8,
      bagX: 24.5,
      bagY: 53.4,
      beltVisible: true,
      wristExposed: true,
    },
  },
];

export interface OutfitSelectionInput {
  topId: string;
  topColor: string;
  outerwearId: string | null;
  outerwearColor: string | null;
  trousersId: string;
  trousersColor: string;
}

export interface ResolvedOutfitResult {
  look: OutfitLook;
  matchesTopOrOuterwear: boolean;
  matchesTrousers: boolean;
}

/**
 * Resolves the full-body studio model photograph from the selected upper garment
 * (outerwear layered over base top, or base top when no outerwear is worn) and trousers.
 * Footwear never alters the model photograph, and S/M/L/XL size changes only update variants.
 */
export function resolveOutfitVisual(
  selection: OutfitSelectionInput,
  priorityCategory: ShowroomCategory
): ResolvedOutfitResult {
  let bestLook = OUTFIT_LOOKS[0];
  let bestScore = -1;

  for (const look of OUTFIT_LOOKS) {
    let score = 0;

    const hasOuterwearSelected = Boolean(selection.outerwearId);
    const lookHasOuterwear = Boolean(look.outerwearId);

    const outerwearIdMatch =
      hasOuterwearSelected && look.outerwearId === selection.outerwearId;
    const outerwearColorMatch =
      outerwearIdMatch &&
      Boolean(selection.outerwearColor) &&
      look.outerwearColors?.includes(selection.outerwearColor as string);

    const topIdMatch =
      !hasOuterwearSelected && !lookHasOuterwear && look.topId === selection.topId;
    const topColorMatch =
      topIdMatch && Boolean(look.topColors?.includes(selection.topColor));

    const trousersIdMatch = look.trousersId === selection.trousersId;
    const trousersColorMatch = look.trousersColors.includes(selection.trousersColor);

    if (hasOuterwearSelected) {
      // Preserve active Jacket / Blazer / Sweatshirt / Hoodie / Overcoat over the base outfit
      if (outerwearIdMatch) score += 420;
      if (outerwearColorMatch) score += 180;
      if (trousersColorMatch) score += 60;
      if (trousersIdMatch) score += 30;
    } else if (priorityCategory === 'Bottoms') {
      if (!lookHasOuterwear) score += 80;
      if (trousersColorMatch) score += 200;
      if (trousersIdMatch) score += 100;
      if (topIdMatch) score += 90;
      if (topColorMatch) score += 50;
    } else if (priorityCategory === 'Footwear' || priorityCategory === 'Accessories') {
      if (!lookHasOuterwear) score += 80;
      if (topIdMatch) score += 240;
      if (topColorMatch) score += 140;
      if (trousersColorMatch) score += 90;
      if (trousersIdMatch) score += 45;
    } else {
      // Tops priority
      if (!lookHasOuterwear) score += 80;
      if (topIdMatch) score += 240;
      if (topColorMatch) score += 140;
      if (trousersColorMatch) score += 45;
      if (trousersIdMatch) score += 25;
    }

    if (score > bestScore) {
      bestScore = score;
      bestLook = look;
    }
  }

  const matchesTopOrOuterwear = selection.outerwearId
    ? bestLook.outerwearId === selection.outerwearId
    : bestLook.topId === selection.topId;

  const matchesTrousers =
    bestLook.trousersColors.includes(selection.trousersColor) ||
    bestLook.trousersId === selection.trousersId;

  return {
    look: bestLook,
    matchesTopOrOuterwear,
    matchesTrousers,
  };
}
