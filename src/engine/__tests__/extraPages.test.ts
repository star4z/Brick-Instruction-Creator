import { describe, expect, it } from 'vitest';
import {
  EXTRA_PAGE_FLAG_KEYS,
  applyExtraPagesConfig,
  canOpenExtraPageSettings,
  createDefaultExtraPagesConfig,
  getExtraPageSettingsAction,
  hasAnyExtraPagesFlag,
  isExtraPageEnabled,
  normalizeExtraPagesConfig,
  pickExtraPagesConfig,
} from '../extraPages';

describe('extraPages', () => {
  it('defaults all four core extra pages to enabled and optional pages to disabled', () => {
    expect(createDefaultExtraPagesConfig()).toEqual({
      showCover: true,
      showSpecSheet: false,
      showBrickSeparator: false,
      showBuildRoadmap: false,
      showPlayFeatures: false,
      showBuildComplete: true,
      showPartsList: true,
      showBackCover: true,
    });
  });

  it('migrates legacy showExtras=false when individual flags are absent', () => {
    expect(normalizeExtraPagesConfig({ showExtras: false })).toEqual({
      showCover: false,
      showSpecSheet: false,
      showBrickSeparator: false,
      showBuildRoadmap: false,
      showPlayFeatures: false,
      showBuildComplete: false,
      showPartsList: false,
      showBackCover: false,
    });
  });

  it('prefers explicit individual flags over legacy showExtras fallback', () => {
    expect(
      normalizeExtraPagesConfig({
        showExtras: false,
        showCover: true,
        showPartsList: true,
      }),
    ).toEqual({
      showCover: true,
      showSpecSheet: false,
      showBrickSeparator: false,
      showBuildRoadmap: false,
      showPlayFeatures: false,
      showBuildComplete: false,
      showPartsList: true,
      showBackCover: false,
    });
  });

  it('handles null and undefined input cleanly', () => {
    expect(normalizeExtraPagesConfig(null)).toEqual(createDefaultExtraPagesConfig());
    expect(normalizeExtraPagesConfig(undefined)).toEqual(createDefaultExtraPagesConfig());
  });

  it('round-trips all Included Pages flags via pickExtraPagesConfig and applyExtraPagesConfig', () => {
    const customState: Record<string, unknown> = {
      showCover: false,
      showSpecSheet: true,
      showBrickSeparator: true,
      showBuildRoadmap: true,
      showPlayFeatures: true,
      showBuildComplete: false,
      showPartsList: false,
      showBackCover: false,
      unrelatedField: 'keep-me',
    };
    const picked = pickExtraPagesConfig(customState);
    expect(Object.keys(picked).sort()).toEqual([...EXTRA_PAGE_FLAG_KEYS].sort());
    expect(picked).toEqual({
      showCover: false,
      showSpecSheet: true,
      showBrickSeparator: true,
      showBuildRoadmap: true,
      showPlayFeatures: true,
      showBuildComplete: false,
      showPartsList: false,
      showBackCover: false,
    });

    const target: Record<string, unknown> = { unrelated: 42 };
    applyExtraPagesConfig(target, picked);
    expect(target).toEqual({
      unrelated: 42,
      ...picked,
    });
  });

  it('detects presence of any Included Pages flag via hasAnyExtraPagesFlag', () => {
    expect(hasAnyExtraPagesFlag(null)).toBe(false);
    expect(hasAnyExtraPagesFlag(undefined)).toBe(false);
    expect(hasAnyExtraPagesFlag({})).toBe(false);
    expect(hasAnyExtraPagesFlag({ showExtras: false })).toBe(true);
    for (const key of EXTRA_PAGE_FLAG_KEYS) {
      expect(hasAnyExtraPagesFlag({ [key]: true })).toBe(true);
      expect(hasAnyExtraPagesFlag({ [key]: false })).toBe(true);
    }
  });

  it('checks individual enabled state by page kind', () => {
    const cfg = {
      showCover: true,
      showSpecSheet: true,
      showBrickSeparator: true,
      showBuildRoadmap: true,
      showPlayFeatures: true,
      showBuildComplete: false,
      showPartsList: true,
      showBackCover: false,
    };
    expect(isExtraPageEnabled(cfg, 'cover')).toBe(true);
    expect(isExtraPageEnabled(cfg, 'spec_sheet')).toBe(true);
    expect(isExtraPageEnabled(cfg, 'brick_separator')).toBe(true);
    expect(isExtraPageEnabled(cfg, 'roadmap')).toBe(true);
    expect(isExtraPageEnabled(cfg, 'play_features')).toBe(true);
    expect(isExtraPageEnabled(cfg, 'complete')).toBe(false);
    expect(isExtraPageEnabled(cfg, 'bom')).toBe(true);
    expect(isExtraPageEnabled(cfg, 'back')).toBe(false);
  });

  it('blocks opening settings for disabled pages or when no model is loaded', () => {
    const cfg = {
      showCover: true,
      showBuildComplete: false,
      showPartsList: false,
      showBackCover: true,
    };
    expect(canOpenExtraPageSettings(cfg, 'cover', true)).toBe(true);
    expect(canOpenExtraPageSettings(cfg, 'complete', true)).toBe(false);
    expect(canOpenExtraPageSettings(cfg, 'bom', true)).toBe(false);
    expect(canOpenExtraPageSettings(cfg, 'back', true)).toBe(true);
    expect(canOpenExtraPageSettings(cfg, 'cover', false)).toBe(false);
    expect(canOpenExtraPageSettings(cfg, 'back', false)).toBe(false);
  });

  it('routes Cover, Build Complete, and Back Cover links to page mode and Parts List to the BOM modal', () => {
    expect(getExtraPageSettingsAction('cover')).toEqual({
      pageKind: 'cover',
      targetMode: 'page',
      openBomModal: false,
    });
    expect(getExtraPageSettingsAction('complete')).toEqual({
      pageKind: 'complete',
      targetMode: 'page',
      openBomModal: false,
    });
    expect(getExtraPageSettingsAction('back')).toEqual({
      pageKind: 'back',
      targetMode: 'page',
      openBomModal: false,
    });
    expect(getExtraPageSettingsAction('bom')).toEqual({
      pageKind: 'bom',
      targetMode: 'pan',
      openBomModal: true,
    });
  });
});
