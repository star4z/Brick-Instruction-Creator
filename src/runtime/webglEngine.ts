import { textureStore } from '../engine/textureStore';
import { computeCameraBasis, computeTightCameraBounds } from '../cover/coverLayout';
import {
  STEP_CAMERA_FRAMING_MARGIN,
  computeStepOrthoFrustum,
  type StepOrthoFrustumOptions,
  type StepPliObstacleRect,
  type WorldBounds3D,
} from '../engine/stepCamera';
import { clampRenderDimensions } from '../engine/stepRenderResolution';
import {
  buildPlacementArrowGeometry,
  type ArrowOccluder,
  type PlacementArrowSpec,
} from '../engine/placementArrows';
import {
  getLineWeightTapOffsets,
  sanitizePlacementArrowStyle,
  type LineWeightId,
  type PlacementArrowStyle,
  type StepLightingMode,
} from '../themes/customThemes';
import {
  computePreviewLightDirs,
  lookAtMat4,
  mulMat4,
  orthoMat4,
  type Vec3,
} from './math3d';

export interface TexturedDrawBatch {
  texKey: string;
  fadeMix?: number;
  triPos: Float32Array;
  triNorm: Float32Array;
  triUv: Float32Array;
  triCol: Uint8Array;
}

export interface RuntimeMeshBuffers {
  triPos: Float32Array;
  triNorm: Float32Array;
  triCol: Uint8Array;
  opaqueCount: number;
  transCount: number;
  linePos: Float32Array;
  lineCol: Uint8Array;
  hlLinePos?: Float32Array | null;
  hlLineCol?: Uint8Array | null;
  condPos?: Float32Array | null;
  condOther?: Float32Array | null;
  condC1?: Float32Array | null;
  condC2?: Float32Array | null;
  condCol?: Uint8Array | null;
  hlCondPos?: Float32Array | null;
  hlCondOther?: Float32Array | null;
  hlCondC1?: Float32Array | null;
  hlCondC2?: Float32Array | null;
  hlCondCol?: Uint8Array | null;
  lineCount?: number;
  hlLineCount?: number;
  condCount?: number;
  hlCondCount?: number;
  cpuArraysReleased?: boolean;
  texDraws?: TexturedDrawBatch[];
  placementArrowSpecs?: PlacementArrowSpec[];
  arrowOccluders?: ReadonlyArray<ArrowOccluder>;
  center: Vec3;
  radius: number;
  fullRadius?: number;
  bounds: WorldBounds3D;
  partBoxes?: StepOrthoFrustumOptions['partBoxes'];
  liftedPartBoxes?: StepOrthoFrustumOptions['liftedPartBoxes'];
  newPartBoxes?: StepOrthoFrustumOptions['newPartBoxes'];
  isZoomedIn?: boolean;
  targetHalfW?: number;
  targetHalfH?: number;
  pliObstacle?: StepPliObstacleRect | null;
  locator?: unknown;
  pickTargets?: Array<Record<string, unknown>>;
}

export interface WebGLDrawOptions {
  tightFit?: boolean;
  heroShading?: boolean;
  unlit?: boolean;
  stepLighting?: StepLightingMode;
  lineAlpha?: number;
  fixedCenter?: Vec3 | null;
  panX?: number;
  panY?: number;
  keepUpright?: boolean;
  outlineLineWeight?: LineWeightId;
  highlightLineWeight?: LineWeightId;
  boldLines?: boolean;
  starkBlackOutlines?: boolean;
  arrowStyle?: PlacementArrowStyle;
  arrowOutlines?: boolean;
  arrowLighting?: boolean;
}

interface WebGLShaderLocations {
  tMVP: WebGLUniformLocation | null;
  tHeroMode: WebGLUniformLocation | null;
  tUnlit: WebGLUniformLocation | null;
  tEyePos: WebGLUniformLocation | null;
  tKeyDir: WebGLUniformLocation | null;
  tFillDir: WebGLUniformLocation | null;
  tRimDir: WebGLUniformLocation | null;
  tCamUp: WebGLUniformLocation | null;
  tPos: number;
  tNorm: number;
  tCol: number;
  xMVP: WebGLUniformLocation | null;
  xHeroMode: WebGLUniformLocation | null;
  xUnlit: WebGLUniformLocation | null;
  xEyePos: WebGLUniformLocation | null;
  xKeyDir: WebGLUniformLocation | null;
  xFillDir: WebGLUniformLocation | null;
  xRimDir: WebGLUniformLocation | null;
  xCamUp: WebGLUniformLocation | null;
  xTex: WebGLUniformLocation | null;
  xUseTex: WebGLUniformLocation | null;
  xFadeMix: WebGLUniformLocation | null;
  xPos: number;
  xNorm: number;
  xUv: number;
  xCol: number;
  lMVP: WebGLUniformLocation | null;
  lOffset: WebGLUniformLocation | null;
  lAlpha: WebGLUniformLocation | null;
  lPos: number;
  lCol: number;
  cMVP: WebGLUniformLocation | null;
  cOffset: WebGLUniformLocation | null;
  cAlpha: WebGLUniformLocation | null;
  cPos: number;
  cOther: number;
  cCtrl1: number;
  cCtrl2: number;
  cCol: number;
}

export class WebGLBrickEngine {
  canvas: HTMLCanvasElement;
  gl: WebGLRenderingContext | null = null;
  uploadedMesh: RuntimeMeshBuffers | null = null;
  glTextures: Map<string, WebGLTexture> = new Map();
  maxDim: number;
  private maxDimCap: number;
  private contextLossBoundCanvas: HTMLCanvasElement | null = null;
  anisoExt: EXT_texture_filter_anisotropic | null = null;
  maxAniso = 1;
  triProg: WebGLProgram | null = null;
  texProg: WebGLProgram | null = null;
  lineProg: WebGLProgram | null = null;
  condProg: WebGLProgram | null = null;
  loc!: WebGLShaderLocations;
  bTriPos: WebGLBuffer | null = null;
  bTriNorm: WebGLBuffer | null = null;
  bTriCol: WebGLBuffer | null = null;
  bTexPos: WebGLBuffer | null = null;
  bTexNorm: WebGLBuffer | null = null;
  bTexUv: WebGLBuffer | null = null;
  bTexCol: WebGLBuffer | null = null;
  bLinePos: WebGLBuffer | null = null;
  bLineCol: WebGLBuffer | null = null;
  bHlLinePos: WebGLBuffer | null = null;
  bHlLineCol: WebGLBuffer | null = null;
  bCondPos: WebGLBuffer | null = null;
  bCondOther: WebGLBuffer | null = null;
  bCondC1: WebGLBuffer | null = null;
  bCondC2: WebGLBuffer | null = null;
  bCondCol: WebGLBuffer | null = null;
  bHlCondPos: WebGLBuffer | null = null;
  bHlCondOther: WebGLBuffer | null = null;
  bHlCondC1: WebGLBuffer | null = null;
  bHlCondC2: WebGLBuffer | null = null;
  bHlCondCol: WebGLBuffer | null = null;
  bArrowPos: WebGLBuffer | null = null;
  bArrowNorm: WebGLBuffer | null = null;
  bArrowCol: WebGLBuffer | null = null;
  bArrowLinePos: WebGLBuffer | null = null;
  bArrowLineCol: WebGLBuffer | null = null;
  emptyTex: WebGLTexture | null = null;
  constructor(canvas: HTMLCanvasElement, maxDimCap = 4096) {
    this.canvas = canvas;
    this.maxDimCap = maxDimCap || 4096;
    this.uploadedMesh = null;
    this.glTextures = new Map();
    this.maxDim = Math.max(1024, Math.min(2048, maxDimCap || 2048));
    this.anisoExt = null;
    this.maxAniso = 1;
    this.initContext(canvas);
  }
  ensureContext(): boolean {
    if (this.gl && (typeof this.gl.isContextLost !== 'function' || !this.gl.isContextLost())) {
      return true;
    }
    if (this.canvas && this.initContext(this.canvas)) {
      return true;
    }
    // Offscreen canvases (like snapshotEngine) that were disposed on pagehide or evicted by iOS Safari
    // often return the same permanently-lost context on the old element; recreate a fresh offscreen canvas.
    if (typeof document !== 'undefined' && (!this.canvas || !this.canvas.isConnected)) {
      const freshCanvas = document.createElement('canvas');
      this.canvas = freshCanvas;
      return this.initContext(freshCanvas);
    }
    return false;
  }
  private initContext(canvas: HTMLCanvasElement): boolean {
    this.uploadedMesh = null;
    this.glTextures.clear();
    this.anisoExt = null;
    this.maxAniso = 1;
    const gl = canvas.getContext('webgl', { antialias: true, alpha: true, preserveDrawingBuffer: true, powerPreference: 'default' });
    if (!gl || (typeof gl.isContextLost === 'function' && gl.isContextLost())) {
      this.gl = null;
      return false;
    }
    this.gl = gl;
    if (this.contextLossBoundCanvas !== canvas) {
      this.contextLossBoundCanvas = canvas;
      canvas.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
        this.uploadedMesh = null;
        this.glTextures.clear();
      }, false);
      canvas.addEventListener('webglcontextrestored', () => {
        if (this.canvas === canvas) {
          this.initContext(canvas);
        }
      }, false);
    }
    const safeCap = Math.max(1024, Math.min(4096, Math.floor(this.maxDimCap || 4096)));
    try {
      const vp = gl.getParameter(gl.MAX_VIEWPORT_DIMS);
      const rb = gl.getParameter(gl.MAX_RENDERBUFFER_SIZE) || 2048;
      const texMax = gl.getParameter(gl.MAX_TEXTURE_SIZE) || 2048;
      const vpMin = vp && vp.length >= 2 ? Math.min(vp[0], vp[1]) : 2048;
      this.maxDim = Math.max(1024, Math.min(vpMin, rb, texMax, safeCap));
      this.anisoExt = gl.getExtension('EXT_texture_filter_anisotropic')
        || gl.getExtension('WEBKIT_EXT_TEXTURE_FILTER_ANISOTROPIC')
        || gl.getExtension('MOZ_EXT_TEXTURE_FILTER_ANISOTROPIC');
      if (this.anisoExt) {
        this.maxAniso = Math.min(8, gl.getParameter(this.anisoExt.MAX_TEXTURE_MAX_ANISOTROPY_EXT) || 1);
      }
    } catch (_) {}
    const fragPrec = `#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#else\nprecision mediump float;\n#endif\n`;
    const vsTri = `attribute vec3 aPos; attribute vec3 aNorm; attribute vec4 aCol; uniform mat4 uMVP; varying vec3 vPos; varying vec3 vNorm; varying vec4 vCol; void main(){ gl_Position = uMVP * vec4(aPos,1.0); vPos = aPos; vNorm = aNorm; vCol = aCol; }`;
    const absPbrGlsl = `
      float ggxDist(float NdotH, float rough) {
        float a = rough * rough;
        float a2 = a * a;
        float d = (NdotH * NdotH) * (a2 - 1.0) + 1.0;
        return a2 / max(0.0002, 3.14159265 * d * d);
      }
      float geomSmithAbs(float NdotV, float NdotL, float rough) {
        float k = ((rough + 1.0) * (rough + 1.0)) * 0.125;
        float gv = NdotV / max(0.0002, NdotV * (1.0 - k) + k);
        float glv = NdotL / max(0.0002, NdotL * (1.0 - k) + k);
        return gv * glv;
      }
      vec3 sampleStudioAbsEnv(vec3 R, float rough, vec3 keyDir, vec3 fillDir, vec3 rimDir, vec3 camUp) {
        float upR = dot(R, camUp);
        float upMask = smoothstep(-0.22, 0.72, upR);
        vec3 env = mix(vec3(0.20, 0.22, 0.27), vec3(0.62, 0.65, 0.70), upMask);
        float topBox = smoothstep(0.42 - rough * 0.25, 0.88, upR);
        env += vec3(0.76, 0.75, 0.73) * topBox;
        float keyCard = pow(max(dot(R, keyDir), 0.0), mix(44.0, 12.0, rough));
        env += vec3(1.28, 1.24, 1.16) * keyCard;
        float fillCard = pow(max(dot(R, fillDir), 0.0), mix(26.0, 9.0, rough));
        env += vec3(0.56, 0.64, 0.78) * fillCard;
        float rimCard = pow(max(dot(R, rimDir), 0.0), mix(48.0, 14.0, rough));
        env += vec3(0.55, 0.59, 0.66) * rimCard;
        return env;
      }
      vec3 acesAbsTone(vec3 x) {
        return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0);
      }
      vec4 shadeAbsPlastic(vec3 baseRgb, float alpha, vec3 worldPos, vec3 rawNorm, float heroMode, vec3 eyePos, vec3 keyDirIn, vec3 fillDirIn, vec3 rimDirIn, vec3 camUpIn) {
        float nLen = length(rawNorm);
        vec3 N = nLen > 1e-4 ? (rawNorm / nLen) : vec3(0.0, 1.0, 0.0);
        if (!gl_FrontFacing) N = -N;
        vec3 V = normalize(eyePos - worldPos);
        float NdotV = max(dot(N, V), 0.002);
        vec3 Lkey = normalize(keyDirIn);
        vec3 Lfill = normalize(fillDirIn);
        vec3 Lrim = normalize(rimDirIn);
        vec3 camUp = normalize(camUpIn);

        vec3 albedo = pow(clamp(baseRgb, 0.0, 1.0), vec3(2.2));
        float isTrans = step(alpha, 0.96);
        float baseRough = mix(0.22, 0.17, heroMode);
        float rough = mix(baseRough, 0.10, isTrans);
        vec3 F0 = vec3(mix(0.052, 0.068, isTrans));

        float NdotLKey = max(dot(N, Lkey), 0.0);
        float NdotLFill = max(dot(N, Lfill), 0.0);
        float NdotLRim = max(dot(N, Lrim), 0.0);

        vec3 direct = vec3(0.0);
        if (NdotLKey > 0.0) {
          vec3 H = normalize(V + Lkey);
          float NdotH = max(dot(N, H), 0.0);
          float HdotV = max(dot(H, V), 0.0);
          vec3 F = F0 + (1.0 - F0) * pow(1.0 - HdotV, 5.0);
          float D = ggxDist(NdotH, rough);
          float G = geomSmithAbs(NdotV, NdotLKey, rough);
          vec3 spec = (D * G * F) / max(0.001, 4.0 * NdotV * NdotLKey);
          vec3 rad = vec3(1.52, 1.48, 1.40);
          direct += ((1.0 - F) * albedo / 3.14159265 + spec * mix(0.95, 1.15, heroMode)) * rad * NdotLKey;
        }
        if (NdotLFill > 0.0) {
          vec3 H = normalize(V + Lfill);
          float NdotH = max(dot(N, H), 0.0);
          float HdotV = max(dot(H, V), 0.0);
          vec3 F = F0 + (1.0 - F0) * pow(1.0 - HdotV, 5.0);
          float D = ggxDist(NdotH, rough + 0.05);
          float G = geomSmithAbs(NdotV, NdotLFill, rough + 0.05);
          vec3 spec = (D * G * F) / max(0.001, 4.0 * NdotV * NdotLFill);
          vec3 rad = vec3(0.66, 0.73, 0.85);
          direct += ((1.0 - F) * albedo / 3.14159265 + spec * mix(0.75, 0.95, heroMode)) * rad * NdotLFill;
        }
        if (NdotLRim > 0.0) {
          vec3 H = normalize(V + Lrim);
          float NdotH = max(dot(N, H), 0.0);
          float HdotV = max(dot(H, V), 0.0);
          vec3 F = F0 + (1.0 - F0) * pow(1.0 - HdotV, 5.0);
          float D = ggxDist(NdotH, rough + 0.02);
          float G = geomSmithAbs(NdotV, NdotLRim, rough + 0.02);
          vec3 spec = (D * G * F) / max(0.001, 4.0 * NdotV * NdotLRim);
          vec3 rad = vec3(0.56, 0.60, 0.68);
          direct += (albedo * 0.06 + spec * mix(0.55, 0.85, heroMode)) * rad * NdotLRim;
        }

        float camUpDot = dot(N, camUp);
        vec3 hemiAmb = mix(vec3(0.17, 0.19, 0.23), vec3(0.35, 0.36, 0.39), camUpDot * 0.5 + 0.5);
        vec3 ambientDiff = albedo * hemiAmb;

        vec3 Fview = F0 + (vec3(0.46) - F0) * pow(1.0 - NdotV, 4.0);
        vec3 R = reflect(-V, N);
        vec3 envRefl = sampleStudioAbsEnv(R, rough, Lkey, Lfill, Lrim, camUp);
        vec3 ambientSpec = envRefl * Fview * mix(mix(0.48, 0.62, heroMode), 1.15, isTrans);

        vec3 hdr = direct + ambientDiff + ambientSpec + albedo * (0.12 * isTrans);
        vec3 mapped = acesAbsTone(hdr * 1.24);
        vec3 srgb = pow(mapped, vec3(1.0 / 2.2));
        float outAlpha = mix(alpha, clamp(alpha + Fview.r * 0.45, 0.34, 0.94), isTrans);
        return vec4(srgb, outAlpha);
      }
    `;
    const fsTri = `${fragPrec}
      uniform float uHeroMode;
      uniform float uUnlit;
      uniform vec3 uEyePos;
      uniform vec3 uKeyDir;
      uniform vec3 uFillDir;
      uniform vec3 uRimDir;
      uniform vec3 uCamUp;
      varying vec3 vPos;
      varying vec3 vNorm;
      varying vec4 vCol;
      ${absPbrGlsl}
      void main(){
        if (uUnlit > 0.5) {
          gl_FragColor = vec4(vCol.rgb, vCol.a);
          return;
        }
        gl_FragColor = shadeAbsPlastic(vCol.rgb, vCol.a, vPos, vNorm, uHeroMode, uEyePos, uKeyDir, uFillDir, uRimDir, uCamUp);
      }`;
    const vsTex = `attribute vec3 aPos; attribute vec3 aNorm; attribute vec2 aUv; attribute vec4 aCol; uniform mat4 uMVP; varying vec3 vPos; varying vec3 vNorm; varying vec2 vUv; varying vec4 vCol; void main(){ gl_Position = uMVP * vec4(aPos,1.0); vPos = aPos; vNorm = aNorm; vUv = aUv; vCol = aCol; }`;
    const fsTex = `${fragPrec}
      uniform float uHeroMode;
      uniform float uUnlit;
      uniform vec3 uEyePos;
      uniform vec3 uKeyDir;
      uniform vec3 uFillDir;
      uniform vec3 uRimDir;
      uniform vec3 uCamUp;
      uniform sampler2D uTex;
      uniform float uUseTex;
      uniform float uFadeMix;
      varying vec3 vPos;
      varying vec3 vNorm;
      varying vec2 vUv;
      varying vec4 vCol;
      ${absPbrGlsl}
      void main(){
        vec3 baseRgb = vCol.rgb;
        if (uUseTex > 0.5 && vUv.x >= 0.0 && vUv.x <= 1.0 && vUv.y >= 0.0 && vUv.y <= 1.0) {
          vec4 decal = texture2D(uTex, vUv);
          vec3 decalRgb = mix(decal.rgb, vec3(0.855, 0.871, 0.894), uFadeMix);
          baseRgb = mix(baseRgb, decalRgb, decal.a);
        }
        if (uUnlit > 0.5) {
          gl_FragColor = vec4(baseRgb, vCol.a);
          return;
        }
        gl_FragColor = shadeAbsPlastic(baseRgb, vCol.a, vPos, vNorm, uHeroMode, uEyePos, uKeyDir, uFillDir, uRimDir, uCamUp);
      }`;
    const vsLine = `attribute vec3 aPos; attribute vec4 aCol; uniform mat4 uMVP; uniform vec2 uLineOffset; varying vec4 vCol; void main(){ gl_Position = uMVP * vec4(aPos,1.0); gl_Position.xy += uLineOffset * gl_Position.w; gl_Position.z -= 0.0009 * gl_Position.w; vCol = aCol; }`;
    const vsCondLine = `attribute vec3 aPos; attribute vec3 aOther; attribute vec3 aCtrl1; attribute vec3 aCtrl2; attribute vec4 aCol; uniform mat4 uMVP; uniform vec2 uLineOffset; varying vec4 vCol; void main(){ vec4 p1 = uMVP * vec4(aPos, 1.0); vec4 p2 = uMVP * vec4(aOther, 1.0); vec4 c1 = uMVP * vec4(aCtrl1, 1.0); vec4 c2 = uMVP * vec4(aCtrl2, 1.0); vec2 s1 = p1.xy / max(0.0001, abs(p1.w)); vec2 s2 = p2.xy / max(0.0001, abs(p2.w)); vec2 sc1 = c1.xy / max(0.0001, abs(c1.w)); vec2 sc2 = c2.xy / max(0.0001, abs(c2.w)); bool swapOrder = (s1.x > s2.x) || (s1.x == s2.x && s1.y > s2.y); vec2 pa = swapOrder ? s2 : s1; vec2 pb = swapOrder ? s1 : s2; vec2 d = pb - pa; float cr1 = d.x * (sc1.y - pa.y) - d.y * (sc1.x - pa.x); float cr2 = d.x * (sc2.y - pa.y) - d.y * (sc2.x - pa.x); if ((cr1 > 0.0 && cr2 > 0.0) || (cr1 < 0.0 && cr2 < 0.0)) { p1.xy += uLineOffset * p1.w; p1.z -= 0.0009 * p1.w; gl_Position = p1; vCol = aCol; } else { gl_Position = vec4(0.0, 0.0, 2.0, 1.0); vCol = vec4(0.0); } }`;
    const fsLine = `precision mediump float; uniform float uLineAlpha; varying vec4 vCol; void main(){ gl_FragColor = vec4(vCol.rgb, vCol.a * uLineAlpha); }`;
    const cmp = (t: number, s: string): WebGLShader | null => {
      const sh = gl.createShader(t);
      if (!sh) return null;
      gl.shaderSource(sh, s);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        gl.deleteShader(sh);
        return null;
      }
      return sh;
    };
    const lnk = (v: string, f: string): WebGLProgram | null => {
      const vs = cmp(gl.VERTEX_SHADER, v);
      const fs = cmp(gl.FRAGMENT_SHADER, f);
      if (!vs || !fs) {
        if (vs) gl.deleteShader(vs);
        if (fs) gl.deleteShader(fs);
        return null;
      }
      const p = gl.createProgram()!;
      if (!p) {
        gl.deleteShader(vs);
        gl.deleteShader(fs);
        return null;
      }
      gl.attachShader(p, vs);
      gl.attachShader(p, fs);
      gl.linkProgram(p);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
        gl.deleteProgram(p);
        return null;
      }
      return p;
    };
    this.triProg = lnk(vsTri, fsTri);
    this.texProg = lnk(vsTex, fsTex);
    this.lineProg = lnk(vsLine, fsLine);
    this.condProg = lnk(vsCondLine, fsLine);
    if (!this.triProg || !this.texProg || !this.lineProg || !this.condProg) {
      this.gl = null;
      return false;
    }
    this.loc = {
      tMVP: gl.getUniformLocation(this.triProg, 'uMVP'),
      tHeroMode: gl.getUniformLocation(this.triProg, 'uHeroMode'),
      tUnlit: gl.getUniformLocation(this.triProg, 'uUnlit'),
      tEyePos: gl.getUniformLocation(this.triProg, 'uEyePos'),
      tKeyDir: gl.getUniformLocation(this.triProg, 'uKeyDir'),
      tFillDir: gl.getUniformLocation(this.triProg, 'uFillDir'),
      tRimDir: gl.getUniformLocation(this.triProg, 'uRimDir'),
      tCamUp: gl.getUniformLocation(this.triProg, 'uCamUp'),
      tPos: gl.getAttribLocation(this.triProg, 'aPos'),
      tNorm: gl.getAttribLocation(this.triProg, 'aNorm'),
      tCol: gl.getAttribLocation(this.triProg, 'aCol'),
      xMVP: gl.getUniformLocation(this.texProg, 'uMVP'),
      xHeroMode: gl.getUniformLocation(this.texProg, 'uHeroMode'),
      xUnlit: gl.getUniformLocation(this.texProg, 'uUnlit'),
      xEyePos: gl.getUniformLocation(this.texProg, 'uEyePos'),
      xKeyDir: gl.getUniformLocation(this.texProg, 'uKeyDir'),
      xFillDir: gl.getUniformLocation(this.texProg, 'uFillDir'),
      xRimDir: gl.getUniformLocation(this.texProg, 'uRimDir'),
      xCamUp: gl.getUniformLocation(this.texProg, 'uCamUp'),
      xTex: gl.getUniformLocation(this.texProg, 'uTex'),
      xUseTex: gl.getUniformLocation(this.texProg, 'uUseTex'),
      xFadeMix: gl.getUniformLocation(this.texProg, 'uFadeMix'),
      xPos: gl.getAttribLocation(this.texProg, 'aPos'),
      xNorm: gl.getAttribLocation(this.texProg, 'aNorm'),
      xUv: gl.getAttribLocation(this.texProg, 'aUv'),
      xCol: gl.getAttribLocation(this.texProg, 'aCol'),
      lMVP: gl.getUniformLocation(this.lineProg, 'uMVP'),
      lOffset: gl.getUniformLocation(this.lineProg, 'uLineOffset'),
      lAlpha: gl.getUniformLocation(this.lineProg, 'uLineAlpha'),
      lPos: gl.getAttribLocation(this.lineProg, 'aPos'),
      lCol: gl.getAttribLocation(this.lineProg, 'aCol'),
      cMVP: gl.getUniformLocation(this.condProg, 'uMVP'),
      cOffset: gl.getUniformLocation(this.condProg, 'uLineOffset'),
      cAlpha: gl.getUniformLocation(this.condProg, 'uLineAlpha'),
      cPos: gl.getAttribLocation(this.condProg, 'aPos'),
      cOther: gl.getAttribLocation(this.condProg, 'aOther'),
      cCtrl1: gl.getAttribLocation(this.condProg, 'aCtrl1'),
      cCtrl2: gl.getAttribLocation(this.condProg, 'aCtrl2'),
      cCol: gl.getAttribLocation(this.condProg, 'aCol'),
    };
    this.bTriPos = gl.createBuffer(); this.bTriNorm = gl.createBuffer(); this.bTriCol = gl.createBuffer();
    this.bTexPos = gl.createBuffer(); this.bTexNorm = gl.createBuffer(); this.bTexUv = gl.createBuffer(); this.bTexCol = gl.createBuffer();
    this.bLinePos = gl.createBuffer(); this.bLineCol = gl.createBuffer();
    this.bHlLinePos = gl.createBuffer(); this.bHlLineCol = gl.createBuffer();
    this.bCondPos = gl.createBuffer(); this.bCondOther = gl.createBuffer(); this.bCondC1 = gl.createBuffer(); this.bCondC2 = gl.createBuffer(); this.bCondCol = gl.createBuffer();
    this.bHlCondPos = gl.createBuffer(); this.bHlCondOther = gl.createBuffer(); this.bHlCondC1 = gl.createBuffer(); this.bHlCondC2 = gl.createBuffer(); this.bHlCondCol = gl.createBuffer();
    this.bArrowPos = gl.createBuffer(); this.bArrowNorm = gl.createBuffer(); this.bArrowCol = gl.createBuffer();
    this.bArrowLinePos = gl.createBuffer(); this.bArrowLineCol = gl.createBuffer();
    this.emptyTex = gl.createTexture();
    if (this.emptyTex) {
      gl.bindTexture(gl.TEXTURE_2D, this.emptyTex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 0]));
    }
    return true;
  }
  getOrCreateGlTexture(texKey: string): WebGLTexture | null {
    const gl = this.gl;
    if (!gl) return null;
    const cached = this.glTextures.get(texKey);
    if (cached) return cached;
    const img = textureStore.getDecodedImage(texKey);
    if (!img) return null;
    const tex = gl.createTexture();
    if (!tex) return null;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    const imgEl = img as HTMLImageElement;
    const iw = imgEl.naturalWidth || imgEl.width || 0;
    const ih = imgEl.naturalHeight || imgEl.height || 0;
    const isPow2 = iw > 0 && ih > 0 && (iw & (iw - 1)) === 0 && (ih & (ih - 1)) === 0;
    if (isPow2) {
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    } else {
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    }
    if (this.anisoExt && this.maxAniso > 1) {
      gl.texParameterf(gl.TEXTURE_2D, this.anisoExt.TEXTURE_MAX_ANISOTROPY_EXT, this.maxAniso);
    }
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 0);
    this.glTextures.set(texKey, tex);
    return tex;
  }
  uploadIfNeeded(mesh: RuntimeMeshBuffers): void {
    if (this.uploadedMesh === mesh || !this.gl) return;
    const gl = this.gl;
    gl.bindBuffer(gl.ARRAY_BUFFER, this.bTriPos); gl.bufferData(gl.ARRAY_BUFFER, mesh.triPos, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.bTriNorm); gl.bufferData(gl.ARRAY_BUFFER, mesh.triNorm, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.bTriCol); gl.bufferData(gl.ARRAY_BUFFER, mesh.triCol, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.bLinePos); gl.bufferData(gl.ARRAY_BUFFER, mesh.linePos, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.bLineCol); gl.bufferData(gl.ARRAY_BUFFER, mesh.lineCol, gl.STATIC_DRAW);
    if (mesh.hlLinePos && mesh.hlLinePos.length > 0 && mesh.hlLineCol) {
      gl.bindBuffer(gl.ARRAY_BUFFER, this.bHlLinePos); gl.bufferData(gl.ARRAY_BUFFER, mesh.hlLinePos, gl.STATIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.bHlLineCol); gl.bufferData(gl.ARRAY_BUFFER, mesh.hlLineCol, gl.STATIC_DRAW);
    }
    if (mesh.condPos && mesh.condPos.length > 0 && mesh.condOther && mesh.condC1 && mesh.condC2 && mesh.condCol) {
      gl.bindBuffer(gl.ARRAY_BUFFER, this.bCondPos); gl.bufferData(gl.ARRAY_BUFFER, mesh.condPos, gl.STATIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.bCondOther); gl.bufferData(gl.ARRAY_BUFFER, mesh.condOther, gl.STATIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.bCondC1); gl.bufferData(gl.ARRAY_BUFFER, mesh.condC1, gl.STATIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.bCondC2); gl.bufferData(gl.ARRAY_BUFFER, mesh.condC2, gl.STATIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.bCondCol); gl.bufferData(gl.ARRAY_BUFFER, mesh.condCol, gl.STATIC_DRAW);
    }
    if (mesh.hlCondPos && mesh.hlCondPos.length > 0 && mesh.hlCondOther && mesh.hlCondC1 && mesh.hlCondC2 && mesh.hlCondCol) {
      gl.bindBuffer(gl.ARRAY_BUFFER, this.bHlCondPos); gl.bufferData(gl.ARRAY_BUFFER, mesh.hlCondPos, gl.STATIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.bHlCondOther); gl.bufferData(gl.ARRAY_BUFFER, mesh.hlCondOther, gl.STATIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.bHlCondC1); gl.bufferData(gl.ARRAY_BUFFER, mesh.hlCondC1, gl.STATIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.bHlCondC2); gl.bufferData(gl.ARRAY_BUFFER, mesh.hlCondC2, gl.STATIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.bHlCondCol); gl.bufferData(gl.ARRAY_BUFFER, mesh.hlCondCol, gl.STATIC_DRAW);
    }
    this.uploadedMesh = mesh;
  }
  releaseUploadedCpuArrays(mesh: RuntimeMeshBuffers | null): void {
    if (!mesh || this.uploadedMesh !== mesh || mesh.cpuArraysReleased) return;
    mesh.lineCount = mesh.lineCount ?? (mesh.linePos ? mesh.linePos.length / 3 : 0);
    mesh.hlLineCount = mesh.hlLineCount ?? (mesh.hlLinePos ? mesh.hlLinePos.length / 3 : 0);
    mesh.condCount = mesh.condCount ?? (mesh.condPos ? mesh.condPos.length / 3 : 0);
    mesh.hlCondCount = mesh.hlCondCount ?? (mesh.hlCondPos ? mesh.hlCondPos.length / 3 : 0);
    const emptyF32 = new Float32Array(0);
    const emptyU8 = new Uint8Array(0);
    mesh.triPos = emptyF32;
    mesh.triNorm = emptyF32;
    mesh.triCol = emptyU8;
    mesh.linePos = emptyF32;
    mesh.lineCol = emptyU8;
    mesh.hlLinePos = emptyF32;
    mesh.hlLineCol = emptyU8;
    mesh.condPos = emptyF32;
    mesh.condOther = emptyF32;
    mesh.condC1 = emptyF32;
    mesh.condC2 = emptyF32;
    mesh.condCol = emptyU8;
    mesh.hlCondPos = emptyF32;
    mesh.hlCondOther = emptyF32;
    mesh.hlCondC1 = emptyF32;
    mesh.hlCondC2 = emptyF32;
    mesh.hlCondCol = emptyU8;
    mesh.cpuArraysReleased = true;
  }
  computeMVP(mesh: RuntimeMeshBuffers, w: number, h: number, azDeg: number, elDeg: number, zoom = 1, fixedHalfH = 0, tightFit = false, fixedCenter: Vec3 | null = null, panX = 0, panY = 0, keepUpright = false): Float32Array {
    const az = azDeg * Math.PI / 180, el = elDeg * Math.PI / 180;
    const center = fixedCenter || mesh.center;
    // Tight near/far ortho depth range around full model radius for 4x sharper Z-buffer occlusion!
    const clipRadius = Math.max(mesh.fullRadius || mesh.radius, mesh.radius, fixedHalfH > 0 ? fixedHalfH * 1.35 : 0);
    const dist = clipRadius * 2.5;
    const eye = [center[0]+dist*Math.sin(az)*Math.cos(el), center[1]+dist*Math.sin(el), center[2]+dist*Math.cos(az)*Math.cos(el)];
    const near = Math.max(1, dist - clipRadius * 2.4);
    const far = dist + clipRadius * 2.4;
    const view = lookAtMat4(eye, center, (!keepUpright && elDeg < 0) ? [0, -1, 0] : [0, 1, 0]);
    if (tightFit && fixedHalfH <= 0) {
      const tightArrays: Float32Array[] = [];
      if (mesh.triPos && mesh.triPos.length >= 9) tightArrays.push(mesh.triPos);
      if (mesh.texDraws && mesh.texDraws.length > 0) {
        for (const td of mesh.texDraws!) {
          if (td.triPos && td.triPos.length >= 9) tightArrays.push(td.triPos);
        }
      }
      if (tightArrays.length > 0) {
        const tb = computeTightCameraBounds(
          tightArrays.length === 1 ? tightArrays[0] : tightArrays,
          center,
          azDeg,
          elDeg,
          w,
          h,
          zoom,
          1.07,
          keepUpright,
        );
        if (tb) {
          // Reserve a small bottom strip (~3.5%) so the soft studio floor shadow never clips
          const shadowShiftY = tb.halfH * 0.035;
          return mulMat4(
            orthoMat4(
              tb.centerX - tb.halfW,
              tb.centerX + tb.halfW,
              tb.centerY - tb.halfH - shadowShiftY,
              tb.centerY + tb.halfH - shadowShiftY,
              near,
              far,
            ),
            view,
          );
        }
      }
    }
    const aspect = w / Math.max(1, h);
    const safeZoom = Math.max(0.4, zoom);
    let halfW: number, halfH: number;
    let centerOffsetR = 0, centerOffsetU = 0;
    if (fixedHalfH > 0) {
      halfH = fixedCenter ? fixedHalfH / safeZoom : fixedHalfH;
      halfW = halfH * aspect;
    } else {
      const frustum = computeStepOrthoFrustum(
        mesh.bounds,
        mesh.fullRadius || mesh.radius,
        mesh.radius,
        azDeg,
        elDeg,
        aspect,
        safeZoom,
        STEP_CAMERA_FRAMING_MARGIN,
        mesh.partBoxes?.length
          ? {
              partBoxes: mesh.partBoxes,
              liftedPartBoxes: mesh.liftedPartBoxes,
              newPartBoxes: mesh.newPartBoxes,
              origin: center,
              isZoomedIn: mesh.isZoomedIn,
              targetHalfW: mesh.targetHalfW,
              targetHalfH: mesh.targetHalfH,
              pliObstacle: mesh.pliObstacle,
            }
          : null,
      );
      halfW = frustum.orthoHalfW;
      halfH = frustum.orthoHalfH;
      centerOffsetR = frustum.centerOffsetR;
      centerOffsetU = frustum.centerOffsetU;
    }
    const pxX = panX * halfW * safeZoom;
    const pxY = panY * halfH * safeZoom;
    return mulMat4(
      orthoMat4(
        centerOffsetR - halfW - pxX,
        centerOffsetR + halfW - pxX,
        centerOffsetU - halfH + pxY,
        centerOffsetU + halfH + pxY,
        near,
        far,
      ),
      view,
    );
  }
  draw(mesh: RuntimeMeshBuffers, w: number, h: number, azDeg: number, elDeg: number, zoom = 1, fixedHalfH = 0, drawOpts: WebGLDrawOptions | null = null): Float32Array | null {
    const hasTexDraws = Boolean(mesh.texDraws && mesh.texDraws.length > 0);
    const hasTriVerts = (mesh.opaqueCount + mesh.transCount) > 0 || mesh.triPos.length > 0;
    if (!hasTriVerts && !hasTexDraws) return null;
    if (!this.ensureContext()) return null;
    const gl = this.gl;
    if (!gl || gl.isContextLost()) return null;
    const clamped = clampRenderDimensions(w, h, this.maxDim || 2048, (this.maxDim || 2048) * (this.maxDim || 2048), 32);
    const dw = clamped.width;
    const dh = clamped.height;
    if (this.canvas.width !== dw || this.canvas.height !== dh) { this.canvas.width = dw; this.canvas.height = dh; }
    this.uploadIfNeeded(mesh);
    gl.viewport(0, 0, dw, dh);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
    gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(0.0, 1.0);

    const tightFit = Boolean(drawOpts?.tightFit);
    const heroShading = Boolean(drawOpts?.heroShading);
    const unlit = !heroShading && Boolean(drawOpts?.unlit || drawOpts?.stepLighting === 'none');
    const lineAlpha = typeof drawOpts?.lineAlpha === 'number' ? drawOpts.lineAlpha : (heroShading ? 0.52 : 1.0);
    const fixedCenter = drawOpts?.fixedCenter || null;
    const panX = typeof drawOpts?.panX === 'number' ? drawOpts.panX : 0;
    const panY = typeof drawOpts?.panY === 'number' ? drawOpts.panY : 0;
    const keepUpright = Boolean(drawOpts?.keepUpright);
    const mvp = this.computeMVP(mesh, dw, dh, azDeg, elDeg, zoom, fixedHalfH, tightFit, fixedCenter, panX, panY, keepUpright);
    const { right, up, forward } = computeCameraBasis(azDeg, elDeg);
    const lights = computePreviewLightDirs(right, up, forward);
    const center = fixedCenter || mesh.center;
    const clipRadius = Math.max(mesh.fullRadius || mesh.radius, mesh.radius, fixedHalfH > 0 ? fixedHalfH * 1.35 : 0, 12);
    const eyeDist = clipRadius * 3.6;
    const eyePos = [
      center[0] + forward[0] * eyeDist,
      center[1] + forward[1] * eyeDist,
      center[2] + forward[2] * eyeDist,
    ];

    gl.useProgram(this.triProg);
    gl.uniformMatrix4fv(this.loc.tMVP, false, mvp);
    gl.uniform1f(this.loc.tHeroMode, heroShading ? 1.0 : 0.0);
    gl.uniform1f(this.loc.tUnlit, unlit ? 1.0 : 0.0);
    gl.uniform3f(this.loc.tEyePos, eyePos[0], eyePos[1], eyePos[2]);
    gl.uniform3f(this.loc.tKeyDir, lights.key[0], lights.key[1], lights.key[2]);
    gl.uniform3f(this.loc.tFillDir, lights.fill[0], lights.fill[1], lights.fill[2]);
    gl.uniform3f(this.loc.tRimDir, lights.rim[0], lights.rim[1], lights.rim[2]);
    gl.uniform3f(this.loc.tCamUp, up[0], up[1], up[2]);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.bTriPos); gl.enableVertexAttribArray(this.loc.tPos); gl.vertexAttribPointer(this.loc.tPos, 3, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.bTriNorm); gl.enableVertexAttribArray(this.loc.tNorm); gl.vertexAttribPointer(this.loc.tNorm, 3, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.bTriCol); gl.enableVertexAttribArray(this.loc.tCol); gl.vertexAttribPointer(this.loc.tCol, 4, gl.UNSIGNED_BYTE, true, 0, 0);

    gl.depthMask(true);
    if (mesh.opaqueCount > 0) gl.drawArrays(gl.TRIANGLES, 0, mesh.opaqueCount);

    if (hasTexDraws) {
      gl.polygonOffset(0.0, 0.0);
      gl.useProgram(this.texProg);
      gl.uniformMatrix4fv(this.loc.xMVP, false, mvp);
      gl.uniform1f(this.loc.xHeroMode, heroShading ? 1.0 : 0.0);
      gl.uniform1f(this.loc.xUnlit, unlit ? 1.0 : 0.0);
      gl.uniform3f(this.loc.xEyePos, eyePos[0], eyePos[1], eyePos[2]);
      gl.uniform3f(this.loc.xKeyDir, lights.key[0], lights.key[1], lights.key[2]);
      gl.uniform3f(this.loc.xFillDir, lights.fill[0], lights.fill[1], lights.fill[2]);
      gl.uniform3f(this.loc.xRimDir, lights.rim[0], lights.rim[1], lights.rim[2]);
      gl.uniform3f(this.loc.xCamUp, up[0], up[1], up[2]);
      gl.uniform1i(this.loc.xTex, 0);
      gl.enableVertexAttribArray(this.loc.xPos);
      gl.enableVertexAttribArray(this.loc.xNorm);
      gl.enableVertexAttribArray(this.loc.xUv);
      gl.enableVertexAttribArray(this.loc.xCol);
      for (const td of mesh.texDraws!) {
        if (td.triPos.length < 9) continue;
        const glTex = this.getOrCreateGlTexture(td.texKey);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, glTex || this.emptyTex);
        gl.uniform1f(this.loc.xUseTex, glTex ? 1.0 : 0.0);
        gl.uniform1f(this.loc.xFadeMix, td.fadeMix || 0.0);

        gl.bindBuffer(gl.ARRAY_BUFFER, this.bTexPos);
        gl.bufferData(gl.ARRAY_BUFFER, td.triPos, gl.DYNAMIC_DRAW);
        gl.vertexAttribPointer(this.loc.xPos, 3, gl.FLOAT, false, 0, 0);

        gl.bindBuffer(gl.ARRAY_BUFFER, this.bTexNorm);
        gl.bufferData(gl.ARRAY_BUFFER, td.triNorm, gl.DYNAMIC_DRAW);
        gl.vertexAttribPointer(this.loc.xNorm, 3, gl.FLOAT, false, 0, 0);

        gl.bindBuffer(gl.ARRAY_BUFFER, this.bTexUv);
        gl.bufferData(gl.ARRAY_BUFFER, td.triUv, gl.DYNAMIC_DRAW);
        gl.vertexAttribPointer(this.loc.xUv, 2, gl.FLOAT, false, 0, 0);

        gl.bindBuffer(gl.ARRAY_BUFFER, this.bTexCol);
        gl.bufferData(gl.ARRAY_BUFFER, td.triCol, gl.DYNAMIC_DRAW);
        gl.vertexAttribPointer(this.loc.xCol, 4, gl.UNSIGNED_BYTE, true, 0, 0);

        gl.drawArrays(gl.TRIANGLES, 0, td.triPos.length / 3);
      }
      gl.disableVertexAttribArray(this.loc.xUv);
      if (this.loc.xCol >= 0 && this.loc.xCol !== this.loc.tPos && this.loc.xCol !== this.loc.tNorm && this.loc.xCol !== this.loc.tCol) {
        gl.disableVertexAttribArray(this.loc.xCol);
      }
      gl.polygonOffset(0.0, 1.0);
    }

    if (lineAlpha > 0.01) {
      const outlineWeight = drawOpts?.outlineLineWeight ?? ((drawOpts?.boldLines || drawOpts?.starkBlackOutlines) ? 'medium' : 'light');
      const hlWeight = drawOpts?.highlightLineWeight ?? 'medium';
      const outlineTaps = getLineWeightTapOffsets(outlineWeight, dw, dh);
      const hlTaps = getLineWeightTapOffsets(hlWeight, dw, dh);

      const drawHard = (posBuf: WebGLBuffer | null, colBuf: WebGLBuffer | null, count: number, taps: readonly (readonly [number, number])[], alpha: number): void => {
        if (count <= 0) return;
        gl.useProgram(this.lineProg);
        gl.uniformMatrix4fv(this.loc.lMVP, false, mvp);
        gl.uniform1f(this.loc.lAlpha, alpha);
        gl.bindBuffer(gl.ARRAY_BUFFER, posBuf); gl.enableVertexAttribArray(this.loc.lPos); gl.vertexAttribPointer(this.loc.lPos, 3, gl.FLOAT, false, 0, 0);
        gl.bindBuffer(gl.ARRAY_BUFFER, colBuf); gl.enableVertexAttribArray(this.loc.lCol); gl.vertexAttribPointer(this.loc.lCol, 4, gl.UNSIGNED_BYTE, true, 0, 0);
        for (const [tx, ty] of taps) {
          gl.uniform2f(this.loc.lOffset, tx, ty);
          gl.drawArrays(gl.LINES, 0, count);
        }
      };

      const drawCond = (posBuf: WebGLBuffer | null, otherBuf: WebGLBuffer | null, c1Buf: WebGLBuffer | null, c2Buf: WebGLBuffer | null, colBuf: WebGLBuffer | null, count: number, taps: readonly (readonly [number, number])[], alpha: number): void => {
        if (count <= 0) return;
        gl.useProgram(this.condProg);
        gl.uniformMatrix4fv(this.loc.cMVP, false, mvp);
        gl.uniform1f(this.loc.cAlpha, alpha);
        gl.bindBuffer(gl.ARRAY_BUFFER, posBuf); gl.enableVertexAttribArray(this.loc.cPos); gl.vertexAttribPointer(this.loc.cPos, 3, gl.FLOAT, false, 0, 0);
        gl.bindBuffer(gl.ARRAY_BUFFER, otherBuf); gl.enableVertexAttribArray(this.loc.cOther); gl.vertexAttribPointer(this.loc.cOther, 3, gl.FLOAT, false, 0, 0);
        gl.bindBuffer(gl.ARRAY_BUFFER, c1Buf); gl.enableVertexAttribArray(this.loc.cCtrl1); gl.vertexAttribPointer(this.loc.cCtrl1, 3, gl.FLOAT, false, 0, 0);
        gl.bindBuffer(gl.ARRAY_BUFFER, c2Buf); gl.enableVertexAttribArray(this.loc.cCtrl2); gl.vertexAttribPointer(this.loc.cCtrl2, 3, gl.FLOAT, false, 0, 0);
        gl.bindBuffer(gl.ARRAY_BUFFER, colBuf); gl.enableVertexAttribArray(this.loc.cCol); gl.vertexAttribPointer(this.loc.cCol, 4, gl.UNSIGNED_BYTE, true, 0, 0);
        for (const [tx, ty] of taps) {
          gl.uniform2f(this.loc.cOffset, tx, ty);
          gl.drawArrays(gl.LINES, 0, count);
        }
        gl.disableVertexAttribArray(this.loc.cOther);
        gl.disableVertexAttribArray(this.loc.cCtrl1);
        gl.disableVertexAttribArray(this.loc.cCtrl2);
        gl.disableVertexAttribArray(this.loc.cCol);
      };

      const lineCount = mesh.lineCount ?? (mesh.linePos.length / 3);
      const condCount = mesh.condCount ?? (mesh.condPos ? mesh.condPos.length / 3 : 0);
      const hlLineCount = mesh.hlLineCount ?? (mesh.hlLinePos ? mesh.hlLinePos.length / 3 : 0);
      const hlCondCount = mesh.hlCondCount ?? (mesh.hlCondPos ? mesh.hlCondPos.length / 3 : 0);
      drawHard(this.bLinePos, this.bLineCol, lineCount, outlineTaps, lineAlpha);
      if (condCount > 0) {
        drawCond(this.bCondPos, this.bCondOther, this.bCondC1, this.bCondC2, this.bCondCol, condCount, outlineTaps, lineAlpha);
      }
      if (hlLineCount > 0) {
        drawHard(this.bHlLinePos, this.bHlLineCol, hlLineCount, hlTaps, 1.0);
      }
      if (hlCondCount > 0) {
        drawCond(this.bHlCondPos, this.bHlCondOther, this.bHlCondC1, this.bHlCondC2, this.bHlCondCol, hlCondCount, hlTaps, 1.0);
      }
    }

    if (mesh.transCount > 0) {
      gl.useProgram(this.triProg);
      gl.uniformMatrix4fv(this.loc.tMVP, false, mvp);
      gl.uniform1f(this.loc.tHeroMode, heroShading ? 1.0 : 0.0);
      gl.uniform1f(this.loc.tUnlit, unlit ? 1.0 : 0.0);
      gl.uniform3f(this.loc.tEyePos, eyePos[0], eyePos[1], eyePos[2]);
      gl.uniform3f(this.loc.tKeyDir, lights.key[0], lights.key[1], lights.key[2]);
      gl.uniform3f(this.loc.tFillDir, lights.fill[0], lights.fill[1], lights.fill[2]);
      gl.uniform3f(this.loc.tRimDir, lights.rim[0], lights.rim[1], lights.rim[2]);
      gl.uniform3f(this.loc.tCamUp, up[0], up[1], up[2]);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.bTriPos); gl.enableVertexAttribArray(this.loc.tPos); gl.vertexAttribPointer(this.loc.tPos, 3, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.bTriNorm); gl.enableVertexAttribArray(this.loc.tNorm); gl.vertexAttribPointer(this.loc.tNorm, 3, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.bTriCol); gl.enableVertexAttribArray(this.loc.tCol); gl.vertexAttribPointer(this.loc.tCol, 4, gl.UNSIGNED_BYTE, true, 0, 0);
      gl.depthMask(false);
      gl.drawArrays(gl.TRIANGLES, mesh.opaqueCount, mesh.transCount);
      gl.depthMask(true);
    }

    if (mesh.placementArrowSpecs && mesh.placementArrowSpecs.length > 0) {
      const arrowStyle = sanitizePlacementArrowStyle(drawOpts?.arrowStyle, 'flat');
      const arrowOutlines = Boolean(drawOpts?.arrowOutlines);
      const arrowLit = arrowStyle === '3d' && Boolean(drawOpts?.arrowLighting);
      const arrowGeom = buildPlacementArrowGeometry(mesh.placementArrowSpecs, azDeg, elDeg, {
        style: arrowStyle,
        outlines: arrowOutlines,
        occluders: mesh.arrowOccluders,
        occluderTriPos: mesh.triPos,
      });
      if (arrowGeom.triPos.length > 0) {
        gl.useProgram(this.triProg);
        gl.uniformMatrix4fv(this.loc.tMVP, false, mvp);
        gl.uniform1f(this.loc.tHeroMode, 0.0);
        gl.uniform1f(this.loc.tUnlit, arrowLit ? 0.0 : 1.0);
        gl.uniform3f(this.loc.tEyePos, eyePos[0], eyePos[1], eyePos[2]);
        gl.uniform3f(this.loc.tKeyDir, lights.key[0], lights.key[1], lights.key[2]);
        gl.uniform3f(this.loc.tFillDir, lights.fill[0], lights.fill[1], lights.fill[2]);
        gl.uniform3f(this.loc.tRimDir, lights.rim[0], lights.rim[1], lights.rim[2]);
        gl.uniform3f(this.loc.tCamUp, up[0], up[1], up[2]);
        gl.bindBuffer(gl.ARRAY_BUFFER, this.bArrowPos);
        gl.bufferData(gl.ARRAY_BUFFER, arrowGeom.triPos, gl.DYNAMIC_DRAW);
        gl.enableVertexAttribArray(this.loc.tPos);
        gl.vertexAttribPointer(this.loc.tPos, 3, gl.FLOAT, false, 0, 0);
        gl.bindBuffer(gl.ARRAY_BUFFER, this.bArrowNorm);
        gl.bufferData(gl.ARRAY_BUFFER, arrowGeom.triNorm, gl.DYNAMIC_DRAW);
        gl.enableVertexAttribArray(this.loc.tNorm);
        gl.vertexAttribPointer(this.loc.tNorm, 3, gl.FLOAT, false, 0, 0);
        gl.bindBuffer(gl.ARRAY_BUFFER, this.bArrowCol);
        gl.bufferData(gl.ARRAY_BUFFER, arrowGeom.triCol, gl.DYNAMIC_DRAW);
        gl.enableVertexAttribArray(this.loc.tCol);
        gl.vertexAttribPointer(this.loc.tCol, 4, gl.UNSIGNED_BYTE, true, 0, 0);
        gl.depthMask(true);
        gl.drawArrays(gl.TRIANGLES, 0, arrowGeom.triPos.length / 3);
      }
      if (arrowGeom.linePos.length > 0) {
        const arrowLineWeight: LineWeightId = drawOpts?.outlineLineWeight ?? (drawOpts?.boldLines ? 'medium' : 'light');
        const arrowLineTaps = getLineWeightTapOffsets(arrowLineWeight, this.canvas.width, this.canvas.height);
        gl.useProgram(this.lineProg);
        gl.uniformMatrix4fv(this.loc.lMVP, false, mvp);
        gl.uniform1f(this.loc.lAlpha, 1.0);
        gl.bindBuffer(gl.ARRAY_BUFFER, this.bArrowLinePos);
        gl.bufferData(gl.ARRAY_BUFFER, arrowGeom.linePos, gl.DYNAMIC_DRAW);
        gl.enableVertexAttribArray(this.loc.lPos);
        gl.vertexAttribPointer(this.loc.lPos, 3, gl.FLOAT, false, 0, 0);
        gl.bindBuffer(gl.ARRAY_BUFFER, this.bArrowLineCol);
        gl.bufferData(gl.ARRAY_BUFFER, arrowGeom.lineCol, gl.DYNAMIC_DRAW);
        gl.enableVertexAttribArray(this.loc.lCol);
        gl.vertexAttribPointer(this.loc.lCol, 4, gl.UNSIGNED_BYTE, true, 0, 0);
        const arrowLineCount = arrowGeom.linePos.length / 3;
        for (const [tx, ty] of arrowLineTaps) {
          gl.uniform2f(this.loc.lOffset, tx, ty);
          gl.drawArrays(gl.LINES, 0, arrowLineCount);
        }
      }
    }
    return mvp;
  }
  dispose(): void {
    if (!this.gl) return;
    const gl = this.gl;
    for (const tex of this.glTextures.values()) gl.deleteTexture(tex);
    this.glTextures.clear();
    if (this.emptyTex) gl.deleteTexture(this.emptyTex);
    this.emptyTex = null;
    const bufs = [
      this.bTriPos, this.bTriNorm, this.bTriCol,
      this.bTexPos, this.bTexNorm, this.bTexUv, this.bTexCol,
      this.bLinePos, this.bLineCol, this.bHlLinePos, this.bHlLineCol,
      this.bCondPos, this.bCondOther, this.bCondC1, this.bCondC2, this.bCondCol,
      this.bHlCondPos, this.bHlCondOther, this.bHlCondC1, this.bHlCondC2, this.bHlCondCol,
      this.bArrowPos, this.bArrowNorm, this.bArrowCol, this.bArrowLinePos, this.bArrowLineCol,
    ];
    for (const b of bufs) if (b) gl.deleteBuffer(b);
    const progs = [this.triProg, this.texProg, this.lineProg, this.condProg];
    for (const p of progs) if (p) gl.deleteProgram(p);
    this.uploadedMesh = null;
    if (this.canvas) {
      this.canvas.width = 0;
      this.canvas.height = 0;
    }
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    this.gl = null;
  }
}

