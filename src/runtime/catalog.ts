import { isDirectRgbColor } from '../engine/datCompiler';

export interface LDrawColorDef {
  name: string;
  hex: string;
  edge: string;
  alpha?: number;
}

export interface PartCatalogEntry {
  name: string;
  sx: number;
  sz: number;
  h: number;
  studs: boolean;
  shape?: string;
  studLayout?: string;
  topStudsX?: number;
  lengthL?: number;
  centered?: boolean;
}

export const BRAND_LOGO_ROTATION_DEG = 12;
export const BRAND_LOGO_PATHS: ReadonlyArray<readonly [string, string]> = [
  ['M24.8 7.8 C14.9 14.8 10.1 24.6 11.6 35.3 L14.9 32.7 Q13.9 38.0 13.3 42.8 Q14.6 45.2 15.8 47.2 L18.2 42.8 Q19.8 48.9 21.1 54.7 Q14.1 52.2 6.7 49.4 L13.1 48.9 C9.6 39.9 8.4 32.5 9.8 26.2 Q9.4 20.7 8.7 14.7 L11.7 19.3 Q17.3 12.2 24.8 7.8 Z', '#38bdf8'],
  ['M31.7 7.1 Q34.8 10.1 37.5 15.7 L40.5 12.6 Q39.4 17.0 38.6 21.0 C40.9 31.5 39.2 44.1 37.2 52.6 L43.4 51.6 Q37.7 54.5 32.1 57.0 Q31.0 52.0 30.1 46.7 L33.7 51.3 Q34.4 49.7 35.3 47.6 Q34.4 43.5 33.2 39.1 L36.2 41.6 Q36.7 38.7 37.0 35.4 Q35.0 30.9 32.5 26.0 L36.9 28.4 C36.7 20.4 35.1 12.5 31.7 7.1 Z', '#7c152e'],
  ['M38.5 8.3 C50.8 15.1 56.3 21.9 55.5 33.5 L60.9 30.3 Q57.1 36.0 53.8 41.3 Q53.3 43.4 52.6 45.4 L58.5 45.0 Q51.8 48.7 45.4 51.9 Q46.2 46.3 47.4 40.3 L49.8 43.9 C53.1 37.2 53.7 31.1 52.3 25.6 Q50.1 22.7 47.5 19.6 L50.0 19.8 Q45.5 13.1 38.5 8.3 Z', '#ed7d1f'],
];
export const BRAND_LOGO_SVG_BODY = `<g transform="rotate(${BRAND_LOGO_ROTATION_DEG} 32 32)">${BRAND_LOGO_PATHS.map(([d, col]) => `<path d="${d}" fill="${col}"/>`).join('')}</g>`;

export interface DensityPaddingSpec {
  pad: number;
  gap: number;
}

export const COLORS: Record<number, LDrawColorDef> = {
  0: { name: 'Black', hex: '#1e2126', edge: '#525864' },
  1: { name: 'Blue', hex: '#0055bf', edge: '#002f6c' },
  2: { name: 'Green', hex: '#237841', edge: '#144626' },
  3: { name: 'Dark Turquoise', hex: '#008f9b', edge: '#00535b' },
  4: { name: 'Red', hex: '#c91a09', edge: '#780f05' },
  5: { name: 'Dark Pink', hex: '#c870a0', edge: '#7a3d5f' },
  6: { name: 'Brown', hex: '#583927', edge: '#332016' },
  7: { name: 'Light Gray', hex: '#9ba19d', edge: '#5d625f' },
  8: { name: 'Dark Gray', hex: '#6d6e5c', edge: '#3f4035' },
  9: { name: 'Light Blue', hex: '#b4d2e3', edge: '#6f93a8' },
  10: { name: 'Bright Green', hex: '#4b9f4a', edge: '#295e28' },
  11: { name: 'Light Turquoise', hex: '#55a5af', edge: '#2e646b' },
  12: { name: 'Salmon', hex: '#f2705e', edge: '#9e3a2d' },
  13: { name: 'Pink', hex: '#fc97ac', edge: '#a85466' },
  14: { name: 'Yellow', hex: '#f2cd37', edge: '#9e810d' },
  15: { name: 'White', hex: '#f6f7f9', edge: '#9aa0a6' },
  17: { name: 'Light Green', hex: '#c2dab8', edge: '#739168' },
  18: { name: 'Light Yellow', hex: '#fbe696', edge: '#ad9747' },
  19: { name: 'Tan', hex: '#e4cd9e', edge: '#947d50' },
  20: { name: 'Light Violet', hex: '#c9cae2', edge: '#7f809c' },
  22: { name: 'Purple', hex: '#81007b', edge: '#4a0047' },
  23: { name: 'Dark Blue-Violet', hex: '#2032b0', edge: '#101a66' },
  25: { name: 'Orange', hex: '#fe8a18', edge: '#a15003' },
  26: { name: 'Magenta', hex: '#923978', edge: '#541d44' },
  27: { name: 'Lime', hex: '#bbe90b', edge: '#6d8a04' },
  28: { name: 'Dark Tan', hex: '#958a73', edge: '#595243' },
  29: { name: 'Bright Pink', hex: '#e4adc8', edge: '#9c617f' },
  30: { name: 'Medium Lavender', hex: '#ac78ba', edge: '#6b4276' },
  31: { name: 'Lavender', hex: '#e1d5ed', edge: '#9683ab' },
  33: { name: 'Trans-Dark Blue', hex: '#0020a0', edge: '#001155', alpha: 0.46 },
  34: { name: 'Trans-Green', hex: '#237841', edge: '#124223', alpha: 0.46 },
  35: { name: 'Trans-Bright Green', hex: '#56e646', edge: '#2d8723', alpha: 0.48 },
  36: { name: 'Trans-Red', hex: '#c91a09', edge: '#730e04', alpha: 0.48 },
  37: { name: 'Trans-Dark Pink', hex: '#df6695', edge: '#8a3657', alpha: 0.48 },
  38: { name: 'Trans-Neon Orange', hex: '#ff800d', edge: '#9e4a00', alpha: 0.50 },
  40: { name: 'Trans-Black', hex: '#42464f', edge: '#1d2026', alpha: 0.42 },
  41: { name: 'Trans-Light Blue', hex: '#7ec8f2', edge: '#3b7ca3', alpha: 0.44 },
  42: { name: 'Trans-Neon Green', hex: '#d8f030', edge: '#849613', alpha: 0.50 },
  43: { name: 'Trans-Very Lt Blue', hex: '#c1dff0', edge: '#719ab3', alpha: 0.42 },
  44: { name: 'Trans-Light Purple', hex: '#96709f', edge: '#563a5e', alpha: 0.46 },
  45: { name: 'Trans-Pink', hex: '#fc97ac', edge: '#a85466', alpha: 0.46 },
  46: { name: 'Trans-Yellow', hex: '#f5cd2f', edge: '#9c7e09', alpha: 0.50 },
  47: { name: 'Trans-Clear', hex: '#e2ecf5', edge: '#8a99a8', alpha: 0.34 },
  52: { name: 'Trans-Purple', hex: '#a5a5cb', edge: '#5e5e82', alpha: 0.46 },
  54: { name: 'Trans-Neon Yellow', hex: '#dab000', edge: '#826800', alpha: 0.48 },
  57: { name: 'Trans-Orange', hex: '#f08f1c', edge: '#945205', alpha: 0.50 },
  68: { name: 'Very Light Orange', hex: '#f3cf9b', edge: '#a68352' },
  69: { name: 'Light Purple', hex: '#cd6298', edge: '#80355b' },
  70: { name: 'Reddish Brown', hex: '#582a12', edge: '#2e1406' },
  71: { name: 'Light Bluish Gray', hex: '#a0a5a9', edge: '#5c6064' },
  72: { name: 'Dark Bluish Gray', hex: '#6c6e68', edge: '#3a3c38' },
  73: { name: 'Medium Blue', hex: '#5a93db', edge: '#2e5991' },
  74: { name: 'Medium Green', hex: '#73dca1', edge: '#388a5b' },
  77: { name: 'Light Pink', hex: '#fecccf', edge: '#b37d81' },
  78: { name: 'Light Nougat', hex: '#f6d7b3', edge: '#a88760' },
  80: { name: 'Metallic Silver', hex: '#a5a9b4', edge: '#626670' },
  81: { name: 'Metallic Green', hex: '#899b5f', edge: '#505c34' },
  82: { name: 'Metallic Gold', hex: '#dbac34', edge: '#8a6915' },
  84: { name: 'Medium Nougat', hex: '#aa7d55', edge: '#63452a' },
  85: { name: 'Dark Purple', hex: '#3f3691', edge: '#211b54' },
  86: { name: 'Dark Nougat', hex: '#7c503a', edge: '#452a1d' },
  89: { name: 'Royal Blue', hex: '#4c61db', edge: '#25348a' },
  92: { name: 'Nougat', hex: '#d09168', edge: '#825335' },
  100: { name: 'Light Salmon', hex: '#febabd', edge: '#b06f72' },
  110: { name: 'Violet', hex: '#4354a3', edge: '#242f63' },
  112: { name: 'Blue-Violet', hex: '#6874ca', edge: '#394282' },
  115: { name: 'Medium Lime', hex: '#c7d23c', edge: '#7c8519' },
  118: { name: 'Aqua', hex: '#b3d7d1', edge: '#6a8f89' },
  120: { name: 'Light Lime', hex: '#d9e4a7', edge: '#8c965c' },
  125: { name: 'Light Orange', hex: '#f9ba61', edge: '#a87429' },
  128: { name: 'Dark Nougat Alt', hex: '#ad6140', edge: '#66351f' },
  134: { name: 'Copper', hex: '#ae7a59', edge: '#66432d' },
  135: { name: 'Pearl Light Gray', hex: '#9ca3a8', edge: '#5a6066' },
  142: { name: 'Pearl Light Gold', hex: '#dcbe61', edge: '#8c752e' },
  148: { name: 'Pearl Dark Gray', hex: '#575857', edge: '#2d2e2d' },
  150: { name: 'Pearl Very Light Gray', hex: '#bbbfc2', edge: '#73777a' },
  151: { name: 'Very Light Bluish Gray', hex: '#e6e3e0', edge: '#9c9895' },
  178: { name: 'Flat Dark Gold', hex: '#b48455', edge: '#6b4b2b' },
  179: { name: 'Flat Silver', hex: '#898788', edge: '#4e4d4e' },
  183: { name: 'Pearl White', hex: '#f2f3f2', edge: '#9ea19e' },
  191: { name: 'Bright Light Orange', hex: '#f8bb3d', edge: '#a37414' },
  212: { name: 'Bright Light Blue', hex: '#9fc3e9', edge: '#577ea8' },
  216: { name: 'Rust', hex: '#b31004', edge: '#690700' },
  218: { name: 'Reddish Lilac', hex: '#8e5597', edge: '#522c59' },
  219: { name: 'Lilac', hex: '#564e9d', edge: '#2d275e' },
  222: { name: 'Light Purple', hex: '#ee9dc3', edge: '#a3587b' },
  226: { name: 'Bright Light Yellow', hex: '#fff03a', edge: '#a69a12' },
  232: { name: 'Sky Blue', hex: '#7dbfdd', edge: '#427a94' },
  272: { name: 'Dark Blue', hex: '#0a3463', edge: '#041a33' },
  288: { name: 'Dark Green', hex: '#184632', edge: '#0b2419' },
  295: { name: 'Flamingo Pink', hex: '#ff94c2', edge: '#b0537b' },
  297: { name: 'Pearl Gold', hex: '#aa7f2e', edge: '#614613' },
  308: { name: 'Dark Brown', hex: '#352100', edge: '#1a1000' },
  313: { name: 'Maersk Blue', hex: '#3592c3', edge: '#1b5778' },
  320: { name: 'Dark Red', hex: '#720e0f', edge: '#3d0607' },
  321: { name: 'Dark Azure', hex: '#078bc9', edge: '#034e73' },
  322: { name: 'Medium Azure', hex: '#36aebf', edge: '#1b6570' },
  323: { name: 'Light Aqua', hex: '#adc3c0', edge: '#637a77' },
  325: { name: 'Lavender Alt', hex: '#cda4de', edge: '#845c94' },
  326: { name: 'Yellowish Green', hex: '#dfeea5', edge: '#8e9e53' },
  330: { name: 'Olive Green', hex: '#9b9a5a', edge: '#57562d' },
  334: { name: 'Chrome Gold', hex: '#bba53d', edge: '#70611b' },
  335: { name: 'Sand Red', hex: '#d67572', edge: '#8a413f' },
  351: { name: 'Medium Dark Pink', hex: '#f785b1', edge: '#a8476d' },
  353: { name: 'Vibrant Coral', hex: '#ff6d77', edge: '#b03b43' },
  366: { name: 'Earth Orange', hex: '#fa9c1c', edge: '#a66005' },
  368: { name: 'Neon Yellow', hex: '#edff21', edge: '#9aa807' },
  373: { name: 'Sand Purple', hex: '#845e84', edge: '#4d334d' },
  378: { name: 'Sand Green', hex: '#a0bcac', edge: '#5b7566' },
  379: { name: 'Sand Blue', hex: '#6074a1', edge: '#374566' },
  383: { name: 'Chrome Silver', hex: '#e0e0e0', edge: '#8c8c8c' },
  450: { name: 'Fabuland Brown', hex: '#b67b50', edge: '#6e4629' },
  462: { name: 'Medium Orange', hex: '#ffa70b', edge: '#a86800' },
  484: { name: 'Dark Orange', hex: '#a95500', edge: '#5e2f00' },
  503: { name: 'Very Light Gray', hex: '#e6e3da', edge: '#99968e' },
  // Additional standard LDConfig.ldr rubber, translucent, satin, metallic & modern LEGO colors
  21: { name: 'Glow In Dark Opaque', hex: '#e0ffb0', edge: '#8fa66a' },
  32: { name: 'Trans-Black IR Lens', hex: '#2b2024', edge: '#140d10', alpha: 0.55 },
  49: { name: 'Trans-Very Light Green', hex: '#c0e8c0', edge: '#6f996f', alpha: 0.44 },
  114: { name: 'Glitter Trans-Dark Pink', hex: '#df6695', edge: '#8a3657', alpha: 0.48 },
  117: { name: 'Glitter Trans-Clear', hex: '#e8f0f7', edge: '#8a99a8', alpha: 0.38 },
  129: { name: 'Glitter Trans-Purple', hex: '#7f66a8', edge: '#463466', alpha: 0.48 },
  137: { name: 'Metal Blue', hex: '#6a7a8a', edge: '#38434f' },
  154: { name: 'New Dark Red', hex: '#720e0f', edge: '#3d0607' },
  182: { name: 'Trans-Bright Orange', hex: '#f08f1c', edge: '#945205', alpha: 0.50 },
  231: { name: 'Trans-Bright Light Orange', hex: '#fcb76d', edge: '#a87032', alpha: 0.50 },
  234: { name: 'Trans-Fire Yellow', hex: '#fbe890', edge: '#a69444', alpha: 0.50 },
  256: { name: 'Rubber Black', hex: '#212121', edge: '#555860' },
  273: { name: 'Rubber Blue', hex: '#0033b2', edge: '#001c66' },
  284: { name: 'Trans-Reddish Lilac', hex: '#c281a5', edge: '#784662', alpha: 0.48 },
  285: { name: 'Trans-Light Green', hex: '#7dc291', edge: '#3e784f', alpha: 0.46 },
  293: { name: 'Trans-Light Blue Violet', hex: '#6babeb', edge: '#36689c', alpha: 0.46 },
  294: { name: 'Glow In Dark Trans', hex: '#bdc6ad', edge: '#727a66', alpha: 0.62 },
  300: { name: 'Metallic Copper', hex: '#c27f53', edge: '#734629' },
  324: { name: 'Rubber Red', hex: '#c40026', edge: '#6e0015' },
  329: { name: 'Glow In Dark White', hex: '#f5f3d7', edge: '#a3a082' },
  339: { name: 'Satin Trans-Light Blue', hex: '#68bcc5', edge: '#36767d', alpha: 0.52 },
  360: { name: 'Satin Trans-Clear', hex: '#dce6ee', edge: '#8a99a8', alpha: 0.46 },
  362: { name: 'Satin Trans-Dark Blue', hex: '#155299', edge: '#0a2c54', alpha: 0.52 },
  363: { name: 'Satin Trans-Brown', hex: '#6b5a52', edge: '#382e29', alpha: 0.50 },
  364: { name: 'Satin Trans-Purple', hex: '#845e84', edge: '#4a334a', alpha: 0.52 },
  365: { name: 'Satin Trans-Bright Green', hex: '#56e646', edge: '#2d8723', alpha: 0.52 },
  367: { name: 'Satin Trans-Dark Pink', hex: '#df6695', edge: '#8a3657', alpha: 0.52 },
  370: { name: 'Medium Brown', hex: '#755945', edge: '#423125' },
  371: { name: 'Warm Tan', hex: '#cca373', edge: '#80613e' },
  375: { name: 'Rubber Light Gray', hex: '#c1c2c1', edge: '#737573' },
  402: { name: 'Reddish Orange', hex: '#ca4c0b', edge: '#782b04' },
  406: { name: 'Rubber Dark Blue', hex: '#001d68', edge: '#000d33' },
  422: { name: 'Sienna Brown', hex: '#915c3c', edge: '#52321e' },
  423: { name: 'Umber Brown', hex: '#5e3f33', edge: '#332018' },
  449: { name: 'Rubber Purple', hex: '#81007b', edge: '#450042' },
  490: { name: 'Rubber Lime', hex: '#d7f000', edge: '#7f8f00' },
  494: { name: 'Electric Contact Alloy', hex: '#d0d0d0', edge: '#7c7c7c' },
  495: { name: 'Electric Contact Copper', hex: '#ae7a59', edge: '#66432d' },
  496: { name: 'Rubber Light Bluish Gray', hex: '#a3a2a4', edge: '#5c5c5e' },
  504: { name: 'Rubber Flat Silver', hex: '#898788', edge: '#4e4d4e' },
  511: { name: 'Rubber White', hex: '#fafafa', edge: '#9aa0a6' },
};

export function resolveColorInfo(colorId: number): LDrawColorDef | null {
  if (COLORS[colorId]) return COLORS[colorId];
  if (typeof colorId === 'number' && isDirectRgbColor(colorId)) {
    const rgb = colorId & 0xffffff;
    const r = (rgb >> 16) & 255;
    const g = (rgb >> 8) & 255;
    const b = rgb & 255;
    const hex = '#' + rgb.toString(16).padStart(6, '0');
    const luma = 0.299 * r + 0.587 * g + 0.114 * b;
    const edge = luma < 54
      ? '#cbd5e1'
      : '#' + ((Math.round(r * 0.58) << 16) | (Math.round(g * 0.58) << 8) | Math.round(b * 0.58)).toString(16).padStart(6, '0');
    return { name: `RGB ${hex.toUpperCase()}`, hex, edge };
  }
  return null;
}

export const DENSITY_PAD: Record<'compact' | 'balanced' | 'spacious', DensityPaddingSpec> = {
  compact: { pad: 12, gap: 8 },
  balanced: { pad: 20, gap: 14 },
  spacious: { pad: 30, gap: 20 },
};

export const PARTS_CATALOG: Record<string, PartCatalogEntry> = {
  // Standard Bricks
  '3005': { name: 'Brick 1×1', sx: 1, sz: 1, h: 24, studs: true }, '3004': { name: 'Brick 1×2', sx: 2, sz: 1, h: 24, studs: true },
  '3622': { name: 'Brick 1×3', sx: 3, sz: 1, h: 24, studs: true }, '3010': { name: 'Brick 1×4', sx: 4, sz: 1, h: 24, studs: true },
  '3009': { name: 'Brick 1×6', sx: 6, sz: 1, h: 24, studs: true }, '3008': { name: 'Brick 1×8', sx: 8, sz: 1, h: 24, studs: true },
  '6111': { name: 'Brick 1×10', sx: 10, sz: 1, h: 24, studs: true }, '6112': { name: 'Brick 1×12', sx: 12, sz: 1, h: 24, studs: true },
  '3003': { name: 'Brick 2×2', sx: 2, sz: 2, h: 24, studs: true }, '3002': { name: 'Brick 2×3', sx: 3, sz: 2, h: 24, studs: true },
  '3001': { name: 'Brick 2×4', sx: 4, sz: 2, h: 24, studs: true }, '2456': { name: 'Brick 2×6', sx: 6, sz: 2, h: 24, studs: true },
  '3007': { name: 'Brick 2×8', sx: 8, sz: 2, h: 24, studs: true }, '3006': { name: 'Brick 2×10', sx: 10, sz: 2, h: 24, studs: true },
  '2357': { name: 'Brick 2×2 Corner', sx: 2, sz: 2, h: 24, studs: true, shape: 'corner', studLayout: 'corner' },
  '6541': { name: 'Technic Brick 1×1', sx: 1, sz: 1, h: 24, studs: true, shape: 'technic_brick' },
  '3700': { name: 'Technic Brick 1×2', sx: 2, sz: 1, h: 24, studs: true, shape: 'technic_brick' },
  '3701': { name: 'Technic Brick 1×4', sx: 4, sz: 1, h: 24, studs: true, shape: 'technic_brick' },
  '3894': { name: 'Technic Brick 1×6', sx: 6, sz: 1, h: 24, studs: true, shape: 'technic_brick' },
  // Standard Plates
  '3024': { name: 'Plate 1×1', sx: 1, sz: 1, h: 8, studs: true }, '3023': { name: 'Plate 1×2', sx: 2, sz: 1, h: 8, studs: true },
  '3623': { name: 'Plate 1×3', sx: 3, sz: 1, h: 8, studs: true }, '3710': { name: 'Plate 1×4', sx: 4, sz: 1, h: 8, studs: true },
  '3666': { name: 'Plate 1×6', sx: 6, sz: 1, h: 8, studs: true }, '3460': { name: 'Plate 1×8', sx: 8, sz: 1, h: 8, studs: true },
  '4477': { name: 'Plate 1×10', sx: 10, sz: 1, h: 8, studs: true }, '60479': { name: 'Plate 1×12', sx: 12, sz: 1, h: 8, studs: true },
  '3022': { name: 'Plate 2×2', sx: 2, sz: 2, h: 8, studs: true }, '2420': { name: 'Plate 2×2 Corner', sx: 2, sz: 2, h: 8, studs: true, shape: 'corner', studLayout: 'corner' },
  '3021': { name: 'Plate 2×3', sx: 3, sz: 2, h: 8, studs: true }, '3020': { name: 'Plate 2×4', sx: 4, sz: 2, h: 8, studs: true },
  '3795': { name: 'Plate 2×6', sx: 6, sz: 2, h: 8, studs: true }, '3034': { name: 'Plate 2×8', sx: 8, sz: 2, h: 8, studs: true },
  '3832': { name: 'Plate 2×10', sx: 10, sz: 2, h: 8, studs: true }, '2445': { name: 'Plate 2×12', sx: 12, sz: 2, h: 8, studs: true },
  '3031': { name: 'Plate 4×4', sx: 4, sz: 4, h: 8, studs: true }, '3032': { name: 'Plate 4×6', sx: 6, sz: 4, h: 8, studs: true },
  '3035': { name: 'Plate 4×8', sx: 8, sz: 4, h: 8, studs: true }, '3030': { name: 'Plate 4×10', sx: 10, sz: 4, h: 8, studs: true },
  '3029': { name: 'Plate 4×12', sx: 12, sz: 4, h: 8, studs: true },
  '3958': { name: 'Plate 6×6', sx: 6, sz: 6, h: 8, studs: true }, '3036': { name: 'Plate 6×8', sx: 8, sz: 6, h: 8, studs: true },
  '3033': { name: 'Plate 6×10', sx: 10, sz: 6, h: 8, studs: true }, '3028': { name: 'Plate 6×12', sx: 12, sz: 6, h: 8, studs: true },
  '35480': { name: 'Rounded Plate 1×2', sx: 2, sz: 1, h: 8, studs: true, shape: 'rounded_plate' },
  '3794': { name: 'Jumper Plate 1×2', sx: 2, sz: 1, h: 8, studs: true, studLayout: 'center' },
  '15573': { name: 'Jumper Plate 1×2', sx: 2, sz: 1, h: 8, studs: true, studLayout: 'center' },
  '87580': { name: 'Jumper Plate 2×2', sx: 2, sz: 2, h: 8, studs: true, studLayout: 'center' },
  '92593': { name: 'Plate 1×4 (2 Studs)', sx: 4, sz: 1, h: 8, studs: true, studLayout: 'ends' },
  '41740': { name: 'Plate 1×4 (2 Studs)', sx: 4, sz: 1, h: 8, studs: true, studLayout: 'ends' },
  '3709': { name: 'Technic Plate 2×4', sx: 4, sz: 2, h: 8, studs: true, shape: 'technic_plate' },
  '3709b': { name: 'Technic Plate 2×4', sx: 4, sz: 2, h: 8, studs: true, shape: 'technic_plate' },
  '32001': { name: 'Technic Plate 2×6', sx: 6, sz: 2, h: 8, studs: true, shape: 'technic_plate' },
  '3738': { name: 'Technic Plate 2×8', sx: 8, sz: 2, h: 8, studs: true, shape: 'technic_plate' },
  '4263': { name: 'Technic Plate 1×4', sx: 4, sz: 1, h: 8, studs: true, shape: 'technic_plate' },
  '4262': { name: 'Technic Plate 1×6', sx: 6, sz: 1, h: 8, studs: true, shape: 'technic_plate' },
  '4442': { name: 'Technic Plate 1×8', sx: 8, sz: 1, h: 8, studs: true, shape: 'technic_plate' },
  '2719': { name: 'Technic Plate 1×10', sx: 10, sz: 1, h: 8, studs: true, shape: 'technic_plate' },
  // Tiles & Grilles
  '3070b': { name: 'Tile 1×1', sx: 1, sz: 1, h: 8, studs: false }, '3069b': { name: 'Tile 1×2', sx: 2, sz: 1, h: 8, studs: false },
  '63864': { name: 'Tile 1×3', sx: 3, sz: 1, h: 8, studs: false }, '2431': { name: 'Tile 1×4', sx: 4, sz: 1, h: 8, studs: false },
  '6636': { name: 'Tile 1×6', sx: 6, sz: 1, h: 8, studs: false }, '4162': { name: 'Tile 1×8', sx: 8, sz: 1, h: 8, studs: false },
  '3068b': { name: 'Tile 2×2', sx: 2, sz: 2, h: 8, studs: false }, '26603': { name: 'Tile 2×3', sx: 3, sz: 2, h: 8, studs: false },
  '87079': { name: 'Tile 2×4', sx: 4, sz: 2, h: 8, studs: false }, '69729': { name: 'Tile 2×6', sx: 6, sz: 2, h: 8, studs: false },
  '2412b': { name: 'Grille Tile 1×2', sx: 2, sz: 1, h: 8, studs: false, shape: 'grille' },
  '25269': { name: 'Quarter Round Tile 1×1', sx: 1, sz: 1, h: 8, studs: false, shape: 'quarter_round' },
  '98138': { name: 'Round Tile 1×1', sx: 1, sz: 1, h: 8, studs: false, shape: 'round' }, '14769': { name: 'Round Tile 2×2', sx: 2, sz: 2, h: 8, studs: false, shape: 'round' },
  '15535': { name: 'Round Tile 2×2 w/ Hole', sx: 2, sz: 2, h: 8, studs: false, shape: 'round_hole' },
  '27448': { name: 'Turntable Flat Base 2×2', sx: 2, sz: 2, h: 8, studs: false },
  '3680': { name: 'Turntable 2×2 Plate Base', sx: 2, sz: 2, h: 8, studs: false },
  '3679': { name: 'Turntable 2×2 Plate Top', sx: 2, sz: 2, h: 8, studs: true },
  // Round Bricks & Plates
  '4073': { name: 'Round Plate 1×1', sx: 1, sz: 1, h: 8, studs: true, shape: 'round' }, '4032': { name: 'Round Plate 2×2', sx: 2, sz: 2, h: 8, studs: true, shape: 'round' },
  '60474': { name: 'Round Plate 4×4', sx: 4, sz: 4, h: 8, studs: true, shape: 'round' }, '3062b': { name: 'Round Brick 1×1', sx: 1, sz: 1, h: 24, studs: true, shape: 'round' },
  '3941': { name: 'Round Brick 2×2', sx: 2, sz: 2, h: 24, studs: true, shape: 'round' },
  // Slopes, Brackets, Windows, Clips & Modified
  '54200': { name: 'Cheese Slope 1×1', sx: 1, sz: 1, h: 16, studs: false, shape: 'slope' }, '85984': { name: 'Slope 30° 1×2×2/3', sx: 2, sz: 1, h: 16, studs: false, shape: 'slope' },
  '3040b': { name: 'Slope 45° 2×1', sx: 2, sz: 1, h: 24, studs: true, shape: 'slope', topStudsX: 1 }, '3665': { name: 'Inverted Slope 45° 2×1', sx: 2, sz: 1, h: 24, studs: true, shape: 'slope_inv' },
  '3039': { name: 'Slope 45° 2×2', sx: 2, sz: 2, h: 24, studs: true, shape: 'slope', topStudsX: 1 }, '49307': { name: 'Curved Slope 1×1×2/3', sx: 1, sz: 1, h: 16, studs: false, shape: 'curved_slope' },
  '4733': { name: 'SNOT Brick 1×1 (4 Sides)', sx: 1, sz: 1, h: 24, studs: true, shape: 'snot4' }, '87087': { name: 'SNOT Brick 1×1 (1 Side)', sx: 1, sz: 1, h: 24, studs: true, shape: 'snot1' },
  '99206': { name: 'Plate 2×2×2/3 Bracket', sx: 2, sz: 2, h: 16, studs: true, shape: 'bracket' }, '44728': { name: 'Bracket 1×2 - 2×2', sx: 2, sz: 2, h: 24, studs: true, shape: 'bracket' },
  '99780': { name: 'Bracket 1×2 - 1×2 Inverted', sx: 2, sz: 1, h: 24, studs: true, shape: 'bracket_inv' }, '99781': { name: 'Bracket 1×2 - 1×2', sx: 2, sz: 1, h: 24, studs: true, shape: 'bracket' },
  '60475b': { name: 'Brick 1×1 w/ Vertical Clip', sx: 1, sz: 1, h: 24, studs: true, shape: 'clip_h' }, '15712': { name: 'Tile 1×1 w/ Clip', sx: 1, sz: 1, h: 8, studs: false, shape: 'clip_v' },
  '60470b': { name: 'Plate 1×2 with Clips', sx: 2, sz: 1, h: 8, studs: true, shape: 'clip_h' }, '6019': { name: 'Plate 1×1 with Clip', sx: 1, sz: 1, h: 8, studs: true, shape: 'clip_h' },
  '4085d': { name: 'Plate 1×1 Vertical Clip', sx: 1, sz: 1, h: 8, studs: false, shape: 'clip_v' },
  '60594': { name: 'Window Frame 1×4×3', sx: 4, sz: 1, h: 72, studs: true, shape: 'window_frame' }, '60593': { name: 'Window Frame 1×2×3', sx: 2, sz: 1, h: 72, studs: true, shape: 'window_frame' },
  '60603': { name: 'Window Glass 1×4×3', sx: 4, sz: 0.3, h: 64, studs: false }, '60601': { name: 'Window Glass 1×2×2', sx: 2, sz: 0.3, h: 48, studs: false },
  '4079': { name: 'Minifigure Seat 2×2', sx: 2, sz: 2, h: 24, studs: false, shape: 'seat' }, '38339': { name: 'Train Wheel Holder', sx: 2, sz: 6, h: 24, studs: true, shape: 'wheel_holder' },
  '38340': { name: 'Train Wheel RC', sx: 1, sz: 2, h: 32, studs: false, shape: 'wheel' },
  // Bars & Technic Axles (1:1 Size Guides)
  '30374': { name: 'Bar 4L', sx: 0.4, sz: 0.4, h: 80, studs: false, shape: 'bar', lengthL: 4 },
  '63965': { name: 'Bar 6L', sx: 0.4, sz: 0.4, h: 120, studs: false, shape: 'bar', lengthL: 6 },
  '3707': { name: 'Technic Axle 8L', sx: 0.4, sz: 0.4, h: 160, studs: false, shape: 'axle', centered: true, lengthL: 8 },
  '4519': { name: 'Technic Axle 3L', sx: 0.4, sz: 0.4, h: 60, studs: false, shape: 'axle', centered: true, lengthL: 3 },
  '32062': { name: 'Technic Axle 2L', sx: 0.4, sz: 0.4, h: 40, studs: false, shape: 'axle', centered: true, lengthL: 2 },
  '3705': { name: 'Technic Axle 4L', sx: 0.4, sz: 0.4, h: 80, studs: false, shape: 'axle', centered: true, lengthL: 4 },
  '32073': { name: 'Technic Axle 5L', sx: 0.4, sz: 0.4, h: 100, studs: false, shape: 'axle', centered: true, lengthL: 5 },
  '3706': { name: 'Technic Axle 6L', sx: 0.4, sz: 0.4, h: 120, studs: false, shape: 'axle', centered: true, lengthL: 6 },
  '3815c01': { name: 'Minifigure Hips & Legs', sx: 1.6, sz: 0.8, h: 28, studs: false, shape: 'mf_legs' },
  '970c00': { name: 'Minifigure Hips & Legs', sx: 1.6, sz: 0.8, h: 28, studs: false, shape: 'mf_legs' },
  '973': { name: 'Minifigure Torso', sx: 1.5, sz: 0.75, h: 32, studs: false, shape: 'mf_torso_body' },
  '973c01': { name: 'Minifigure Torso Assembly', sx: 1.9, sz: 0.8, h: 32, studs: false, shape: 'mf_torso' },
  '3626': { name: 'Minifigure Head', sx: 1, sz: 1, h: 24, studs: true, shape: 'mf_head' },
  '3626b': { name: 'Minifigure Head', sx: 1, sz: 1, h: 24, studs: true, shape: 'mf_head' },
  '3626c': { name: 'Minifigure Head', sx: 1, sz: 1, h: 24, studs: true, shape: 'mf_head' },
  '3626cp01': { name: 'Minifigure Head', sx: 1, sz: 1, h: 24, studs: true, shape: 'mf_head' },
  '28621': { name: 'Minifigure Head', sx: 1, sz: 1, h: 24, studs: true, shape: 'mf_head' },
  '3842a': { name: 'Minifigure Helmet', sx: 1.2, sz: 1.2, h: 24, studs: false, shape: 'mf_helmet' },
};

export function normId(raw: string | number | null | undefined): string {
  return String(raw || '')
    .trim()
    .replace(/\\/g, '/')
    .toLowerCase()
    .replace(/^ldraw\//, '')
    .replace(/^parts\//, '')
    .replace(/^p\//, '')
    .replace(/\.dat$/i, '');
}

/**
 * BrickLink Studio un-expanded torso assemblies (`bl_973pb*c01`, `bl_973c*`) have their local
 * origin at waist corner instead of LDraw `973c01`'s neck-base origin: shifted by (-20, -32, +10).
 */
export function isBrickLinkTorsoAssemblyId(k: string): boolean {
  const clean = normId(k).replace(/-bl$/, '');
  return /^bl_973(?:p[a-z0-9]*)?c\d+[a-z]?$/i.test(clean);
}

/**
 * Map BrickLink Studio / decorated / printed part IDs (`bl_*`, `*-bl`, `*pb####*`, `*_torso`)
 * to their canonical unprinted LDraw base IDs so local cache & public LDraw mirrors resolve them.
 */
export function getPartIdFallbacks(raw: string): string[] {
  const k = normId(raw);
  if (!k || k.includes('/')) return [];
  const out: string[] = [];
  const add = (id: string) => {
    if (id && id !== k && !out.includes(id)) out.push(id);
  };

  const noBl = k.replace(/^bl_/, '').replace(/-bl$/, '');

  // Minifig bare torso bodies (no arms!) vs complete torso+arms+hands assemblies
  if (/^973.*_torso$/i.test(noBl)) {
    add('973');
    return out;
  }
  if (/^973(?:p[a-z0-9]*)?c\d+[a-z]?$/i.test(noBl) || /^76382(?:p[a-z0-9]*)?(?:c\d+[a-z]?)?$/i.test(noBl)) {
    add('973c01');
    return out;
  }
  if (/^973p[a-z0-9]+$/i.test(noBl)) {
    add('973');
    return out;
  }

  // Strip BrickLink print/sticker suffixes (pb####, ps####, pat####, pr####)
  const noBlPrint = noBl.replace(/(?:pb|ps|pat|pr)\d+[a-z0-9_]*$/i, '');
  if (noBlPrint && noBlPrint !== noBl) {
    add(noBlPrint);
  } else if (noBl !== k) {
    add(noBl);
  }

  // Strip LDraw print/pattern suffix when preceded by a 3+ digit base mold (e.g., 3626cp01 -> 3626c)
  const candBase = noBlPrint || noBl;
  const mLdrawPrint = candBase.match(/^(\d{3,}[a-z]?)(?:p[0-9a-z]{2,}|d\d+)$/i);
  if (mLdrawPrint) add(mLdrawPrint[1]);

  const effective = mLdrawPrint ? mLdrawPrint[1] : candBase;
  if (/^\d{3,}[a-z]$/i.test(effective)) add(effective.slice(0, -1));
  if (/^\d{3,}c\d+$/i.test(effective)) add(effective.replace(/c\d+$/i, ''));

  // Known exact LDraw / BrickLink mold equivalences
  if (effective === '28621') { add('3626c'); add('3626b'); add('3626'); }
  if (effective === '3626c') { add('3626b'); add('3626'); }
  if (/^970c\d+$/i.test(effective)) { add('970c00'); add('3815c01'); }
  if (effective === '970') { add('3815'); }
  if (effective === '971') { add('3816'); }
  if (effective === '972') { add('3817'); }
  if (effective === '3814') { add('973'); }
  if (effective === '981') { add('3819'); }
  if (effective === '982') { add('3818'); }
  if (effective === '983') { add('3820'); }

  return out;
}

/** Friendly human-readable names for common BrickLink / Studio & specialty LDraw part IDs. */
export const KNOWN_EXTRA_PART_NAMES: Record<string, string> = {
  '28621': 'Minifigure Head (Hollow Stud)',
  '29085': 'Train Buffer Beam with Magnet Coupler',
  '29085c01': 'Train Buffer Beam with Magnet Coupler',
  'bb892': 'Powered Up Bluetooth Hub',
  'bb892c01': 'Powered Up Bluetooth Hub',
  '28740': 'Powered Up Train Motor',
  '28740c01': 'Powered Up Train Motor',
  '76925': 'Minifigure Hair / Headgear',
  '26066': 'Minifigure Hair / Headgear',
  '11303': 'Minifigure Hair',
  '66913': 'Minifigure Hair',
  '21778': 'Minifigure Hair',
  '98385': 'Minifigure Hair',
  '15207': 'Panel 1×4×1',
  '14716': 'Brick 1×1×3',
  '86996': 'Brick 1×1×2/3',
  '11477': 'Curved Slope 2×1',
  '41740': 'Plate 1×4 (2 Studs)',
  '15068': 'Curved Slope 2×2×2/3',
  '61976': 'Minifigure Messenger Bag',
  '93091': 'Minifigure Handbag / Purse',
  '93082': 'Minifigure Purse / Handbag',
  '92590': 'Minifigure Backpack / Bag',
  '10169': 'Minifigure Bag with Handle',
  '4449': 'Minifigure Suitcase / Briefcase',
  '24093': 'Minifigure Accessory',
  '3814': 'Minifigure Torso',
  '3815': 'Minifigure Hips',
  '3816': 'Minifigure Leg (Right)',
  '3817': 'Minifigure Leg (Left)',
  '3818': 'Minifigure Arm (Right)',
  '3819': 'Minifigure Arm (Left)',
  '3820': 'Minifigure Hand',
  '970': 'Minifigure Hips',
  '971': 'Minifigure Leg (Right)',
  '972': 'Minifigure Leg (Left)',
  '981': 'Minifigure Arm (Left)',
  '982': 'Minifigure Arm (Right)',
  '983': 'Minifigure Hand',
};

export function explainMissingPartReason(pid: string): string {
  const k = normId(pid);
  const fbs = getPartIdFallbacks(k);
  const isPrinted = /(?:pb|ps|pat|pr)\d+/i.test(k) || /_torso$/i.test(k);
  const isBlCustom = /^bl_|-bl$/i.test(k);
  const isBbCustom = /^bb\d+/i.test(k);

  if (isPrinted || isBlCustom) {
    if (fbs.length > 0) {
      return `BrickLink Studio ${isPrinted ? 'printed/decorated' : 'custom'} part ID (not in official LDraw). Tap Fetch Online to load it from the LDraw Unofficial & Studio parts mirror (falls back to its unprinted base shape ${fbs[0]}.dat if it isn't hosted), or open the original .io file.`;
    }
    return `BrickLink Studio custom part ID not distributed in standard LDraw mirrors. Open the original Studio .io file to include its exact 3D geometry.`;
  }
  if (isBbCustom) {
    return `BrickLink custom assembly ID (not distributed in standard LDraw mirrors). Open the original Studio .io file to include its exact 3D geometry.`;
  }
  return `3D geometry for ${k}.dat is not in your saved Bricks Library yet. Tap Fetch Online to download it from the public LDraw library, or import complete.zip.`;
}
