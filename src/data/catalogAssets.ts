import heroArchitecturalImg from '@assets/images/hero_architectural_objects_1797487711785.jpg';
import brushedLampImg from '@assets/images/product_brushed_lamp_1797487712220.jpg';
import ceramicVesselImg from '@assets/images/product_ceramic_vessel_1797487711506.jpg';
import fieldChronographImg from '@assets/images/product_field_chronograph_1797487713931.jpg';
import studioSpeakerImg from '@assets/images/product_studio_speaker_1797487712531.jpg';

import oakChairSvg from '@assets/brand/product_oak_chair.svg';
import brassCaliperSvg from '@assets/brand/product_brass_caliper.svg';

import audioMarkSvg from '@assets/icons/mark_audio.svg';
import ceramicsMarkSvg from '@assets/icons/mark_ceramics.svg';
import lightingMarkSvg from '@assets/icons/mark_lighting.svg';
import timepiecesMarkSvg from '@assets/icons/mark_timepieces.svg';

import type { ProductCategory } from '@data/types';

export interface CategoryAssetBundle {
  imageUrl: string;
  imageAlt: string;
  iconUrl: string;
}

export const HERO_BANNER_IMAGE = {
  src: heroArchitecturalImg,
  alt: 'Brushed aluminum task lamp, stoneware vessel, and solid oak table in a sunlit architectural studio',
} as const;

export const CATEGORY_ASSETS: Record<ProductCategory, CategoryAssetBundle> = {
  Lighting: {
    imageUrl: brushedLampImg,
    imageAlt: 'Brushed anodized aluminum architectural desk lamp on honed travertine stone',
    iconUrl: lightingMarkSvg,
  },
  'Audio Hardware': {
    imageUrl: studioSpeakerImg,
    imageAlt: 'Compact matte charcoal aluminum and oiled walnut bookshelf loudspeaker on travertine',
    iconUrl: audioMarkSvg,
  },
  'Ceramics & Vessels': {
    imageUrl: ceramicVesselImg,
    imageAlt: 'Handmade matte mineral stoneware sculptural vessel and tray on travertine stone',
    iconUrl: ceramicsMarkSvg,
  },
  Timepieces: {
    imageUrl: fieldChronographImg,
    imageAlt: 'Brushed titanium mechanical field timepiece with matte black dial on slate stone',
    iconUrl: timepiecesMarkSvg,
  },
  'Seating & Furniture': {
    imageUrl: oakChairSvg,
    imageAlt: 'Architectural solid European oak lounge chair with Belgian linen cushion',
    iconUrl: lightingMarkSvg,
  },
  'Desk Instruments': {
    imageUrl: brassCaliperSvg,
    imageAlt: 'Precision machined solid C36000 brass vernier caliper desk instrument',
    iconUrl: timepiecesMarkSvg,
  },
};
