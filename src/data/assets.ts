import showroomArchitecturalInterior from '../assets/images/showroom_architectural_interior_1796894735362.webp';
import showroomArchitecturalInteriorSm from '../assets/images/showroom_architectural_interior_1796894735362_sm.webp';

import whiteTee from '../assets/images/model_white_tee_clean.webp';
import whiteTeeSm from '../assets/images/model_white_tee_clean_sm.webp';

import whiteTeeSneakers from '../assets/images/model_white_tee_sneakers_clean.webp';
import whiteTeeSneakersSm from '../assets/images/model_white_tee_sneakers_clean_sm.webp';

import espressoTeeSneakers from '../assets/images/model_espresso_tee_sneakers_clean.webp';
import espressoTeeSneakersSm from '../assets/images/model_espresso_tee_sneakers_clean_sm.webp';

import creamSweatshirt from '../assets/images/model_cream_sweatshirt_1796894733155.webp';
import creamSweatshirtSm from '../assets/images/model_cream_sweatshirt_1796894733155_sm.webp';

import mochaSweatshirtStone from '../assets/images/model_mocha_sweatshirt_stone_1796896777935.webp';
import mochaSweatshirtStoneSm from '../assets/images/model_mocha_sweatshirt_stone_1796896777935_sm.webp';

import whiteLinenShirt from '../assets/images/model_white_linen_shirt_1796894736328.webp';
import whiteLinenShirtSm from '../assets/images/model_white_linen_shirt_1796894736328_sm.webp';

import linenBeigeLoafers from '../assets/images/model_linen_beige_loafers_1796896775830.webp';
import linenBeigeLoafersSm from '../assets/images/model_linen_beige_loafers_1796896775830_sm.webp';

import sandstoneLinenShirt from '../assets/images/model_sandstone_linen_shirt_1796914544060.webp';
import sandstoneLinenShirtSm from '../assets/images/model_sandstone_linen_shirt_1796914544060_sm.webp';

import charcoalHoodie from '../assets/images/model_charcoal_hoodie_1796894734299.webp';
import charcoalHoodieSm from '../assets/images/model_charcoal_hoodie_1796894734299_sm.webp';

import taupeHoodieBlack from '../assets/images/model_taupe_hoodie_black_1796896778970.webp';
import taupeHoodieBlackSm from '../assets/images/model_taupe_hoodie_black_1796896778970_sm.webp';

import blackJacket from '../assets/images/model_black_jacket_clean.webp';
import blackJacketSm from '../assets/images/model_black_jacket_clean_sm.webp';

import camelJacketTailored from '../assets/images/model_camel_jacket_tailored_clean.webp';
import camelJacketTailoredSm from '../assets/images/model_camel_jacket_tailored_clean_sm.webp';

import espressoOvercoat from '../assets/images/model_espresso_overcoat_clean.webp';
import espressoOvercoatSm from '../assets/images/model_espresso_overcoat_clean_sm.webp';

/**
 * Centralized visual asset manifest for MAISON.
 * All WebP assets are imported through Vite's bundler for content-hashed caching
 * alongside 480w / 768w responsive variants.
 */
export const ASSET_MANIFEST = {
  showroom: {
    architecturalInterior: showroomArchitecturalInterior,
  },
  models: {
    whiteTee,
    whiteTeeSneakers,
    espressoTeeSneakers,
    creamSweatshirt,
    mochaSweatshirtStone,
    whiteLinenShirt,
    linenBeigeLoafers,
    sandstoneLinenShirt,
    charcoalHoodie,
    taupeHoodieBlack,
    blackJacket,
    camelJacketTailored,
    espressoOvercoat,
  },
} as const;

const RESPONSIVE_SRCSET_MAP: Record<string, string> = {
  [showroomArchitecturalInterior]: `${showroomArchitecturalInteriorSm} 768w, ${showroomArchitecturalInterior} 1376w`,
  [whiteTee]: `${whiteTeeSm} 480w, ${whiteTee} 896w`,
  [whiteTeeSneakers]: `${whiteTeeSneakersSm} 480w, ${whiteTeeSneakers} 896w`,
  [espressoTeeSneakers]: `${espressoTeeSneakersSm} 480w, ${espressoTeeSneakers} 896w`,
  [creamSweatshirt]: `${creamSweatshirtSm} 480w, ${creamSweatshirt} 896w`,
  [mochaSweatshirtStone]: `${mochaSweatshirtStoneSm} 480w, ${mochaSweatshirtStone} 896w`,
  [whiteLinenShirt]: `${whiteLinenShirtSm} 480w, ${whiteLinenShirt} 896w`,
  [linenBeigeLoafers]: `${linenBeigeLoafersSm} 480w, ${linenBeigeLoafers} 896w`,
  [sandstoneLinenShirt]: `${sandstoneLinenShirtSm} 480w, ${sandstoneLinenShirt} 896w`,
  [charcoalHoodie]: `${charcoalHoodieSm} 480w, ${charcoalHoodie} 896w`,
  [taupeHoodieBlack]: `${taupeHoodieBlackSm} 480w, ${taupeHoodieBlack} 896w`,
  [blackJacket]: `${blackJacketSm} 480w, ${blackJacket} 896w`,
  [camelJacketTailored]: `${camelJacketTailoredSm} 480w, ${camelJacketTailored} 896w`,
  [espressoOvercoat]: `${espressoOvercoatSm} 480w, ${espressoOvercoat} 896w`,
};

const SMALL_VARIANT_MAP: Record<string, string> = {
  [showroomArchitecturalInterior]: showroomArchitecturalInteriorSm,
  [whiteTee]: whiteTeeSm,
  [whiteTeeSneakers]: whiteTeeSneakersSm,
  [espressoTeeSneakers]: espressoTeeSneakersSm,
  [creamSweatshirt]: creamSweatshirtSm,
  [mochaSweatshirtStone]: mochaSweatshirtStoneSm,
  [whiteLinenShirt]: whiteLinenShirtSm,
  [linenBeigeLoafers]: linenBeigeLoafersSm,
  [sandstoneLinenShirt]: sandstoneLinenShirtSm,
  [charcoalHoodie]: charcoalHoodieSm,
  [taupeHoodieBlack]: taupeHoodieBlackSm,
  [blackJacket]: blackJacketSm,
  [camelJacketTailored]: camelJacketTailoredSm,
  [espressoOvercoat]: espressoOvercoatSm,
};

export function getResponsiveSrcSet(src: string): string | undefined {
  return RESPONSIVE_SRCSET_MAP[src];
}

export function getSmallAssetVariant(src: string): string {
  return SMALL_VARIANT_MAP[src] ?? src;
}
