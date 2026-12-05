import fs from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import {
  attachRuntimeIssueCollector,
  auditSurface,
  closeContextMenuOnMobile,
  closeMenuOnMobile,
  ensureContextMenuOpen,
  ensureMenuOpen,
  uploadLdrFile,
} from './auditHelpers';
import {
  CLEAN_MINIFIG_MODEL_LDR,
  CLEAN_MULTI_STEP_LDR,
  MISSING_PART_LDR,
  MULTI_CHAPTER_MPD,
} from './fixtures/sampleModels';

async function loadCleanManual(page: Page): Promise<void> {
  await uploadLdrFile(page, 'test-tower.ldr', CLEAN_MULTI_STEP_LDR);
  const wizard = page.locator('#importWizardModal');
  await expect(wizard).toBeVisible();
  await page.locator('#impWizBtnGenerate').click();
  await expect(wizard).toBeHidden();
  await expect(page.locator('#stageViewport')).toBeVisible();
  await expect(page.locator('#bottomDock')).toBeVisible();
  await expect(page.locator('#pageFrame')).toBeVisible();
}

test.describe('Full UI & Feature Audit (Desktop + Mobile)', () => {
  test('Empty State, Side Menu, Open Model, Keyboard Shortcuts, and Bricks Library', async ({ page }, testInfo) => {
    const runtime = await attachRuntimeIssueCollector(page);
    const isDesktop = testInfo.project.name === 'desktop';

    await page.goto('/');
    await expect(page.locator('#emptyState')).toBeVisible();
    await expect(page.locator('#emptyImportBtn')).toBeVisible();
    await expect(page.locator('#emptyLoadProjBtn')).toBeVisible();

    // Side menu default state: docked & expanded on desktop, collapsed on mobile
    if (isDesktop) {
      await expect(page.locator('#menuDrawer')).toHaveAttribute('data-expanded', 'true');
      await expect(page.locator('#menuDrawer')).toHaveAttribute('data-mode', 'docked');
      await expect(page.locator('#menuDrawer .popover-tail')).toBeVisible();
      const menuMeta = await page.evaluate(() => {
        const btn = document.getElementById('btnOpenMenu')?.getBoundingClientRect();
        const tail = document.querySelector('#menuDrawer .popover-tail')?.getBoundingClientRect();
        const brand = document.getElementById('desktopModelChip');
        const brandStyle = brand ? window.getComputedStyle(brand) : null;
        return {
          gap: btn && tail ? tail.top - btn.bottom : -1,
          brandTag: brand?.tagName ?? '',
          brandBg: brandStyle?.backgroundColor ?? '',
          brandBorder: brandStyle?.borderTopWidth ?? '',
          inDrawer: Boolean(brand && document.getElementById('menuDrawer')?.contains(brand)),
        };
      });
      expect(menuMeta.gap).toBeGreaterThanOrEqual(1);
      expect(menuMeta.gap).toBeLessThanOrEqual(5);
      expect(menuMeta.brandTag).toBe('DIV');
      expect(menuMeta.brandBg).toBe('rgba(0, 0, 0, 0)');
      expect(menuMeta.brandBorder).toBe('0px');
      expect(menuMeta.inDrawer).toBe(false);
    } else {
      await expect(page.locator('#menuDrawer')).toHaveAttribute('data-expanded', 'false');
    }
    await auditSurface(page, `${testInfo.project.name}: Empty State`, {
      activeContainerSelector: '#emptyState',
      checkWorkspaceChrome: true,
      hasModel: false,
    });

    // Toggle side menu
    if (isDesktop) {
      await page.locator('#btnOpenMenu').click();
      await expect(page.locator('#menuDrawer')).toHaveAttribute('data-expanded', 'false');
      await auditSurface(page, `${testInfo.project.name}: Empty State (Menu Collapsed)`, {
        activeContainerSelector: '#emptyState',
        checkWorkspaceChrome: true,
        hasModel: false,
      });
      await page.locator('#btnOpenMenu').click();
      await expect(page.locator('#menuDrawer')).toHaveAttribute('data-expanded', 'true');
    } else {
      await ensureMenuOpen(page);
      await expect(page.locator('#menuBackdrop')).toBeVisible();
      const backdropBg = await page.locator('#menuBackdrop').evaluate((el) => getComputedStyle(el).backgroundColor);
      expect(backdropBg).toBe('rgba(0, 0, 0, 0)');
      await expect(page.locator('#menuDrawer .popover-tail')).toBeVisible();
      await auditSurface(page, `${testInfo.project.name}: Mobile Menu Drawer`, {
        activeContainerSelector: '#menuDrawer',
      });
    }

    // User Guide and Provide Feedback scroll inside #menuScrollBody (not sticky in a separate footer)
    await expect(page.locator('#menuScrollBody #menuUserGuideLink')).toBeVisible();
    await expect(page.locator('#menuScrollBody #menuProvideFeedbackLink')).toBeVisible();

    // Side menu hides Model & Project import controls when no model is open (welcome screen already shows both)
    await expect(page.locator('#menuModelProjectSection')).toBeHidden();
    await expect(page.locator('#menuImportBtn')).toBeHidden();
    await expect(page.locator('#menuScrollBody p')).toHaveCount(0);
    await expect(page.locator('#menuBricksLibBtn')).toHaveCount(0);
    await expect(page.locator('#menuShortcutsBtn')).toHaveCount(0);
    await expect(page.locator('#menuSettingsBtn')).toHaveText(/^\s*Settings\s*$/);

    // 1. App Settings Modal -> Keyboard Shortcuts & Bricks Library navigation
    await ensureMenuOpen(page);
    await page.locator('#menuSettingsBtn').click();
    await expect(page.locator('#settingsModal')).toBeVisible();
    await expect(page.locator('#btnSettingsShortcuts')).toHaveText(/^\s*Keyboard Shortcuts\s*$/);
    await expect(page.locator('#btnSettingsBricksLib')).toHaveText(/^\s*Bricks Library\s*$/);
    await auditSurface(page, `${testInfo.project.name}: App Settings Modal`, {
      activeContainerSelector: '#settingsModal',
    });

    // 2. Keyboard Shortcuts Modal (opened from Settings)
    await page.locator('#btnSettingsShortcuts').click();
    await expect(page.locator('#settingsModal')).toBeHidden();
    await expect(page.locator('#shortcutsModal')).toBeVisible();
    await expect(page.locator('#btnBackShortcutsSettings')).toBeVisible();
    await expect(page.locator('#shortcutsDoneBtn')).toHaveText('Done');
    await auditSurface(page, `${testInfo.project.name}: Keyboard Shortcuts Modal`, {
      activeContainerSelector: '#shortcutsModal',
    });
    // Pan & Zoom modifier-key pickers live in the Keyboard Shortcuts modal
    await expect(page.locator('.settings-two-finger-mod-btn[data-settings-two-finger-mod="shift"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('.settings-pinch-mod-btn[data-settings-pinch-mod="alt"]')).toHaveAttribute('aria-pressed', 'true');
    await page.locator('.settings-pinch-mod-btn[data-settings-pinch-mod="space"]').click();
    await expect(page.locator('.settings-pinch-mod-btn[data-settings-pinch-mod="space"]')).toHaveAttribute('aria-pressed', 'true');
    await page.locator('.settings-pinch-mod-btn[data-settings-pinch-mod="alt"]').click();
    await expect(page.locator('.settings-pinch-mod-btn[data-settings-pinch-mod="alt"]')).toHaveAttribute('aria-pressed', 'true');
    await page.locator('#shortcutsSearchInput').fill('zoom');
    await expect(page.locator('#shortcutsGroupsList')).toContainText(/Zoom/i);
    await page.locator('#shortcutsSearchClearBtn').click();
    await expect(page.locator('#shortcutsSearchInput')).toHaveValue('');
    await page.locator('#btnBackShortcutsSettings').click();
    await expect(page.locator('#shortcutsModal')).toBeHidden();
    await expect(page.locator('#settingsModal')).toBeVisible();

    // 3. Bricks Library Modal (opened from Settings: Browse & Search + Color Popovers + Fetch & Import Tab)
    await page.locator('#btnSettingsBricksLib').click();
    await expect(page.locator('#settingsModal')).toBeHidden();
    await expect(page.locator('#bricksLibraryModal')).toBeVisible();
    await expect(page.locator('#btnBackBricksLibSettings')).toBeVisible();
    await expect(page.locator('#bricksLibDoneBtn')).toHaveText('Done');
    await auditSurface(page, `${testInfo.project.name}: Bricks Library (Browse)`, {
      activeContainerSelector: '#bricksLibraryModal',
    });

    await page.locator('#libSearchInput').fill('3001');
    await expect(page.locator('#libBrowseGrid')).toContainText('3001');

    // Open 3D Preview Color Popover
    await page.locator('#libColorPickerBtn').click();
    await expect(page.locator('#libColorPopover')).toBeVisible();
    await auditSurface(page, `${testInfo.project.name}: Bricks Library Color Popover`, {
      activeContainerSelector: '#libColorPopover',
    });
    await page.locator('#libColorPopoverClose').click();
    await expect(page.locator('#libColorPopover')).toBeHidden();

    // Open Available Color Filter Popover
    await page.locator('#libColorFilterBtn').click();
    await expect(page.locator('#libColorFilterPopover')).toBeVisible();
    await auditSurface(page, `${testInfo.project.name}: Bricks Library Color Filter Popover`, {
      activeContainerSelector: '#libColorFilterPopover',
    });
    await page.locator('#libColorFilterPopoverClose').click();
    await expect(page.locator('#libColorFilterPopover')).toBeHidden();

    // Switch to Fetch & Import tab
    await page.locator('[data-lib-tab="manage"]').click();
    await expect(page.locator('#libTabManage')).toBeVisible();
    await auditSurface(page, `${testInfo.project.name}: Bricks Library (Fetch & Import)`, {
      activeContainerSelector: '#bricksLibraryModal',
    });

    await page.locator('#btnBackBricksLibSettings').click();
    await expect(page.locator('#bricksLibraryModal')).toBeHidden();
    await expect(page.locator('#settingsModal')).toBeVisible();

    // 4. App Settings Modal (+ Custom Defaults including Page Number Position)
    await page.locator('[data-settings-defaults-mode="custom"]').click();
    await expect(page.locator('#settingsCustomDefaultsWrap')).toBeVisible();
    await expect(page.locator('#settingsDefThemeStrip [role="option"]').first()).toBeVisible();
    const themeRingClearance = await page.evaluate(() => {
      const strip = document.getElementById('settingsDefThemeStrip');
      const selected = strip?.querySelector('[role="option"][aria-selected="true"]');
      if (!strip || !selected) return null;
      const sr = strip.getBoundingClientRect();
      const cr = selected.getBoundingClientRect();
      return { leftGap: cr.left - sr.left, topGap: cr.top - sr.top };
    });
    expect(themeRingClearance).not.toBeNull();
    expect(themeRingClearance!.leftGap).toBeGreaterThanOrEqual(2);
    expect(themeRingClearance!.topGap).toBeGreaterThanOrEqual(2);
    await page.locator('#settingsDefPaperFormat').selectOption('letter');
    await expect(page.locator('#settingsDefOrientWrap')).toBeVisible();
    await expect(page.locator('.settings-orient-btn svg')).toHaveCount(2);
    await expect(page.locator('.settings-density-btn svg')).toHaveCount(3);
    await page.locator('[data-settings-pgnum-pos="outside"]').click();
    await expect(page.locator('[data-settings-pgnum-pos="outside"]')).toHaveAttribute('aria-pressed', 'true');
    await auditSurface(page, `${testInfo.project.name}: App Settings Modal (Custom Defaults)`, {
      activeContainerSelector: '#settingsModal',
    });
    await page.locator('#settingsDefPaperFormat').selectOption('screen');
    // Open shared Theme Editor from App Settings Custom Defaults and return back to Settings
    await page.locator('#btnSettingsEditDefTheme').click();
    await expect(page.locator('#settingsModal')).toBeHidden();
    await expect(page.locator('#stylePopover')).toBeVisible();
    await expect(page.locator('#styleEditorView')).toBeVisible();
    await expect(page.locator('#styleSelectorView')).toBeHidden();
    await expect(page.locator('#themeNameInput')).toBeVisible();
    await auditSurface(page, `${testInfo.project.name}: Settings -> Theme Editor Modal`, {
      activeContainerSelector: '#stylePopover',
    });
    await page.locator('#btnStyleBack').click();
    await expect(page.locator('#stylePopover')).toBeHidden();
    await expect(page.locator('#settingsModal')).toBeVisible();

    await page.locator('[data-settings-defaults-mode="builtin"]').click();
    await page.locator('[data-settings-appearance="dark"]').click();
    await expect(page.locator('html')).toHaveAttribute('data-appearance', 'dark');
    await page.locator('[data-settings-appearance="light"]').click();
    await expect(page.locator('html')).toHaveAttribute('data-appearance', 'light');
    await page.locator('[data-settings-appearance="system"]').click();
    await expect(page.locator('html')).not.toHaveAttribute('data-appearance', /.+/);

    // Language setting: all 29 LEGO languages + live switching (including RTL Arabic)
    await expect(page.locator('#settingsLanguage option')).toHaveCount(29);
    await page.locator('#settingsLanguage').selectOption('de');
    await expect(page.locator('html')).toHaveAttribute('lang', 'de');
    await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');
    await expect(page.locator('#settingsModalTitle')).not.toHaveText('Settings');
    await expect(page.locator('#menuUserGuideLink')).toHaveAttribute('href', /\.\/guide\/de\/$/);

    await page.locator('#settingsLanguage').selectOption('ar');
    await expect(page.locator('html')).toHaveAttribute('lang', 'ar');
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
    await auditSurface(page, `${testInfo.project.name}: App Settings Modal (Arabic RTL)`, {
      activeContainerSelector: '#settingsModal',
    });

    await page.locator('#settingsLanguage').selectOption('ja');
    await expect(page.locator('html')).toHaveAttribute('lang', 'ja');
    await expect(page.locator('[data-settings-unit="in"]')).not.toHaveText('Inches (in)');

    await page.locator('#settingsLanguage').selectOption('en');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');
    await expect(page.locator('#settingsModalTitle')).toHaveText('Settings');
    await expect(page.locator('[data-settings-unit="in"]')).toHaveText('Inches (in)');
    await expect(page.locator('[data-settings-unit="cm"]')).toHaveText('Centimeters (cm)');
    await expect(page.locator('#settingsDefCoverSubtitle')).toHaveAttribute('placeholder', 'e.g. Designed by Your Studio');
    await page.locator('#menuUserGuideLink').waitFor({ state: 'attached' });
    await expect(page.locator('#menuUserGuideLink')).toHaveAttribute('href', /\.\/guide\/$/);

    // 5. Debug Report Modal (opened from bottom of Settings)
    await page.locator('#btnSettingsDebugReport').scrollIntoViewIfNeeded();
    await page.locator('#btnSettingsDebugReport').click();
    await expect(page.locator('#settingsModal')).toBeHidden();
    await expect(page.locator('#debugReportModal')).toBeVisible();
    await expect(page.locator('#debugReportOutput')).toContainText('BRICK INSTRUCTION WORKS — DEBUG REPORT');
    await auditSurface(page, `${testInfo.project.name}: Debug Report Modal`, {
      activeContainerSelector: '#debugReportModal',
    });
    await page.locator('#btnBackDebugReportSettings').click();
    await expect(page.locator('#debugReportModal')).toBeHidden();
    await expect(page.locator('#settingsModal')).toBeVisible();

    await page.locator('#btnCloseSettings').click();
    await expect(page.locator('#settingsModal')).toBeHidden();

    runtime.assertClean(`${testInfo.project.name}: Pre-model UI`);
  });

  test('Missing Parts Modal and Import Wizard Navigation Flow', async ({ page }, testInfo) => {
    const runtime = await attachRuntimeIssueCollector(page);
    await page.goto('/');

    // Upload a model with an unknown part to trigger Missing Parts Modal
    await uploadLdrFile(page, 'missing-part-check.ldr', MISSING_PART_LDR);
    await expect(page.locator('#missingPartsModal')).toBeVisible();
    await expect(page.locator('#mpList')).toContainText('999999nonexistent');
    await auditSurface(page, `${testInfo.project.name}: Missing Parts Modal`, {
      activeContainerSelector: '#missingPartsModal',
    });

    // Skip & Continue -> opens Import Wizard
    await page.locator('#mpBtnSkip').click();
    await expect(page.locator('#missingPartsModal')).toBeHidden();
    await expect(page.locator('#importWizardModal')).toBeVisible();
    await expect(page.locator('#impWizItemsList')).not.toContainText('LEGO-Style');
    for (const section of ['slicing', 'theme', 'wordless', 'rendering', 'format']) {
      await expect(page.locator(`#impWizItemsList button[data-wiz-section="${section}"] > span`).nth(1).locator('> span')).toHaveCount(2);
    }
    await auditSurface(page, `${testInfo.project.name}: Import Wizard Modal`, {
      activeContainerSelector: '#importWizardModal',
    });

    // Click into Theme from Import Wizard -> Theme Selector -> Theme Editor -> Cancel reverts, Apply commits
    const wizardThemeBtn = page.locator('#impWizItemsList button[data-wiz-section="theme"]');
    if (await wizardThemeBtn.isVisible()) {
      const wizardThemeVal = wizardThemeBtn.locator('span.text-sm');
      const initialThemeName = ((await wizardThemeVal.textContent()) || '').trim();
      await wizardThemeBtn.click();
      await expect(page.locator('#stylePopover')).toBeVisible();
      await expect(page.locator('#styleSelectorView')).toBeVisible();
      await expect(page.locator('#styleEditorView')).toBeHidden();
      await expect(page.locator('#btnCancelStyleWizard')).toBeVisible();
      await expect(page.locator('#btnCancelStyleWizard')).toHaveText('Cancel');
      await expect(page.locator('#btnDoneStyleWizard')).toHaveText('Apply');
      await auditSurface(page, `${testInfo.project.name}: Import Wizard -> Theme Selector`, {
        activeContainerSelector: '#stylePopover',
      });
      await page.locator('#btnEditActiveTheme').click();
      await expect(page.locator('#styleEditorView')).toBeVisible();
      await expect(page.locator('#styleSelectorView')).toBeHidden();
      await expect(page.locator('#btnCancelStyleWizard')).toBeVisible();
      await expect(page.locator('#btnDoneStyleWizard')).toHaveText('Apply');
      await page.locator('#btnStyleBack').click();
      await expect(page.locator('#styleSelectorView')).toBeVisible();
      // Select a different theme then click Cancel -> wizard summary should revert
      const darkCard = page.locator('#styleSelectorView [data-theme-id="dark"]').first();
      if (await darkCard.isVisible()) {
        await darkCard.click();
      }
      await page.locator('#btnCancelStyleWizard').click();
      await expect(page.locator('#importWizardModal')).toBeVisible();
      await expect(wizardThemeVal).toHaveText(initialThemeName);
    }

    // Click into Step Generation — Slicing from Import Wizard and verify Cancel + Apply behavior
    const wizardSlicingBtn = page.locator('#impWizItemsList button[data-wiz-section="slicing"]');
    if (await wizardSlicingBtn.isVisible()) {
      await wizardSlicingBtn.click();
      await expect(page.locator('#importModal')).toBeVisible();
      await expect(page.locator('#btnBackStepGenWizard')).toBeVisible();
      await expect(page.locator('#impBtnCancel')).toBeVisible();
      await expect(page.locator('#impBtnCancel')).toHaveText('Cancel');
      await expect(page.locator('#impBtnWizardDone')).toBeVisible();
      await expect(page.locator('#impBtnWizardDone')).toHaveText('Apply');
      await expect(page.locator('#impProposalList [role="radio"]').first()).toBeVisible();
      await auditSurface(page, `${testInfo.project.name}: Import Wizard -> Step Generation`, {
        activeContainerSelector: '#importModal',
      });
      // Switch step pacing then click Cancel -> reopening should still show Standard
      const compactPacing = page.locator('.imp-pacing-btn[data-step-pacing="compact"]');
      if (await compactPacing.isVisible()) {
        await compactPacing.click();
        await expect(compactPacing).toHaveAttribute('aria-checked', 'true');
      }
      await page.locator('#impBtnCancel').click();
      await expect(page.locator('#importWizardModal')).toBeVisible();
      // Reopen and verify pacing reverted to Standard, then click Apply
      await wizardSlicingBtn.click();
      await expect(page.locator('#importModal')).toBeVisible();
      await expect(page.locator('.imp-pacing-btn[data-step-pacing="standard"]')).toHaveAttribute('aria-checked', 'true');
      await page.locator('#impBtnWizardDone').click();
      await expect(page.locator('#importWizardModal')).toBeVisible();
    }

    // Click into Page Setup from Import Wizard and verify Cancel (revert) + Apply (commit)
    const wizardPageSetupBtn = page.locator('#impWizItemsList button[data-wiz-section="format"]');
    if (await wizardPageSetupBtn.isVisible()) {
      const wizardFormatVal = wizardPageSetupBtn.locator('span.text-sm');
      const initialFormatText = ((await wizardFormatVal.textContent()) || '').trim();
      await wizardPageSetupBtn.click();
      await expect(page.locator('#pageSetupModal')).toBeVisible();
      await expect(page.locator('#btnBackPageSetupWizard')).toBeVisible();
      await expect(page.locator('#pageSetupCancelBtn')).toBeVisible();
      await expect(page.locator('#pageSetupCancelBtn')).toHaveText('Cancel');
      await expect(page.locator('#pageSetupDoneBtn')).toHaveText('Apply');
      await auditSurface(page, `${testInfo.project.name}: Import Wizard -> Page Setup`, {
        activeContainerSelector: '#pageSetupModal',
      });
      const targetFormat = /A4/i.test(initialFormatText) ? 'letter' : 'a4';
      const targetRegex = targetFormat === 'a4' ? /A4/i : /Letter/i;
      await page.locator('#paperFormatSelect').selectOption(targetFormat);
      await page.locator('#pageSetupCancelBtn').click();
      await expect(page.locator('#importWizardModal')).toBeVisible();
      await expect(wizardFormatVal).toHaveText(initialFormatText);

      await wizardPageSetupBtn.click();
      await expect(page.locator('#pageSetupModal')).toBeVisible();
      await page.locator('#paperFormatSelect').selectOption(targetFormat);
      await page.locator('#pageSetupDoneBtn').click();
      await expect(page.locator('#importWizardModal')).toBeVisible();
      await expect(wizardFormatVal).toContainText(targetRegex);
    }

    // Generate manual from wizard
    await page.locator('#impWizBtnGenerate').click();
    await expect(page.locator('#importWizardModal')).toBeHidden();
    await expect(page.locator('#stageViewport')).toBeVisible();
    await auditSurface(page, `${testInfo.project.name}: Post-Wizard Workspace`, {
      checkWorkspaceChrome: true,
      hasModel: true,
    });

    // Opening the Import Wizard over an already-open manual and editing theme/page setup must NOT alter the open manual underneath
    const readBgStyle = (el: Element) => {
      const cs = getComputedStyle(el);
      return `${cs.backgroundColor} | ${cs.backgroundImage}`;
    };
    const openPageBgBefore = await page.locator('#pageFrame').evaluate(readBgStyle);
    const openPageWidthBefore = await page.locator('#pageFrame').evaluate((el) => (el as HTMLElement).style.width);
    await uploadLdrFile(page, 'second-model.ldr', CLEAN_MULTI_STEP_LDR);
    await expect(page.locator('#importWizardModal')).toBeVisible();

    await page.locator('#impWizItemsList button[data-wiz-section="theme"]').click();
    await expect(page.locator('#stylePopover')).toBeVisible();
    await page.locator('#styleSelectorView [data-theme-id="dark"]').first().click();
    await page.locator('#btnEditActiveTheme').click();
    await expect(page.locator('#styleEditorView')).toBeVisible();
    await page.locator('#themeColorBg').evaluate((el: HTMLInputElement) => {
      el.value = '#ff3366';
      el.dispatchEvent(new Event('input', { bubbles: true }));
    });
    // Wait a couple of animation frames so any scheduled theme render would have fired
    await page.waitForTimeout(120);
    await expect.poll(async () => page.locator('#themeEditorPreview').evaluate(readBgStyle)).toContain('rgb(255, 51, 102)');
    expect(await page.locator('#pageFrame').evaluate(readBgStyle)).toBe(openPageBgBefore);

    await page.locator('#btnDoneStyleWizard').click();
    await expect(page.locator('#importWizardModal')).toBeVisible();
    expect(await page.locator('#pageFrame').evaluate(readBgStyle)).toBe(openPageBgBefore);

    // Also verify changing orientation in wizard Page Setup leaves the open manual untouched
    await page.locator('#impWizItemsList button[data-wiz-section="format"]').click();
    await expect(page.locator('#pageSetupModal')).toBeVisible();
    await page.locator('.orient-btn[data-orient="portrait"]').click();
    await page.waitForTimeout(80);
    expect(await page.locator('#pageFrame').evaluate((el) => (el as HTMLElement).style.width)).toBe(openPageWidthBefore);
    await page.locator('#pageSetupCancelBtn').click();
    await expect(page.locator('#importWizardModal')).toBeVisible();

    // Cancelling the Import Wizard leaves the already-open manual intact
    await page.locator('#impWizBtnCancel').click();
    await expect(page.locator('#importWizardModal')).toBeHidden();
    expect(await page.locator('#pageFrame').evaluate(readBgStyle)).toBe(openPageBgBefore);

    runtime.assertClean(`${testInfo.project.name}: Import Flow`);
  });

  test('Workspace Pages, Bottom Dock Modes, Zoom, Apply Camera, and Overview Modal', async ({ page }, testInfo) => {
    const runtime = await attachRuntimeIssueCollector(page);
    const isDesktop = testInfo.project.name === 'desktop';

    await page.goto('/');
    await loadCleanManual(page);
    await closeMenuOnMobile(page);

    // Front Cover Page (Page 1)
    await expect(page.locator('#pageLabelText')).not.toBeEmpty();
    if (!isDesktop) {
      await expect(page.locator('#desktopModelChip')).toBeVisible();
      await expect(page.locator('#headerBrandLogo')).toBeVisible();
      await expect(page.locator('#headerBrandTitle')).toBeVisible();
      await expect(page.locator('#headerBrandTitle')).toHaveText('Brick Instruction Works');
      await expect(page.locator('#desktopModelSep')).toBeHidden();
      await expect(page.locator('#desktopModelName')).toBeHidden();
    }
    await auditSurface(page, `${testInfo.project.name}: Cover Page (Default Pan)`, {
      checkWorkspaceChrome: true,
      hasModel: true,
    });

    // Bottom mode pill is removed; Cover Page promotes its single option ("Edit Cover Page") to the left and hides ⋯
    await expect(page.locator('#modePill')).toHaveCount(0);
    await expect(page.locator('#btnNavHelp')).toBeVisible();
    await expect(page.locator('#btnDirectPageAction')).toBeVisible();
    await expect(page.locator('#btnDirectPageAction')).toHaveText('Edit Cover Page');
    await expect(page.locator('#btnContextMenu')).toBeHidden();
    await expect(page.locator('#contextOverflowMenu')).toBeHidden();
    await expect(page.locator('#stageViewport')).toHaveAttribute('data-context-menu-docked', 'false');
    const btnHeights = await page.evaluate(() => {
      const h = (sel: string) => Math.round(document.querySelector(sel)?.getBoundingClientRect().height || 0);
      const w = (sel: string) => Math.round(document.querySelector(sel)?.getBoundingClientRect().width || 0);
      return {
        menu: h('#btnOpenMenu'),
        style: h('#btnStylePop'),
        exp: h('#btnHeaderExport'),
        help: h('#btnNavHelp'),
        direct: h('#btnDirectPageAction'),
        dock: h('#bottomDock nav'),
        prevH: h('#prevPage'),
        prevW: w('#prevPage'),
        nextH: h('#nextPage'),
        nextW: w('#nextPage'),
      };
    });
    expect(btnHeights.help).toBe(btnHeights.menu);
    expect(btnHeights.direct).toBe(btnHeights.menu);
    expect(btnHeights.dock).toBeGreaterThanOrEqual(52);
    expect(btnHeights.prevH).toBeGreaterThanOrEqual(44);
    expect(btnHeights.prevW).toBeGreaterThanOrEqual(44);
    expect(btnHeights.nextH).toBeGreaterThanOrEqual(44);
    expect(btnHeights.nextW).toBeGreaterThanOrEqual(44);

    // Open Navigation Help (?) dialog and audit on desktop & mobile
    await page.locator('#btnNavHelp').click();
    await expect(page.locator('#navHelpModal')).toBeVisible();
    await expect(page.locator('#navHelpModal')).toContainText(/Double-click.*outside page/i);
    await expect(page.locator('#navHelpModal')).toContainText(/Recenter/i);
    await auditSurface(page, `${testInfo.project.name}: Navigation Help Modal`, {
      activeContainerSelector: '#navHelpModal',
    });
    await page.locator('#navHelpDoneBtn').click();
    await expect(page.locator('#navHelpModal')).toBeHidden();

    // Cover Page: tap 3D hero to select ("Cover selected" + Snap + Reset), clear restores Edit Cover Page on the left
    await page.locator('[data-hero-pick="true"]').click();
    await expect(page.locator('#selectionStatusLabel')).toHaveText('Cover selected');
    await expect(page.locator('#btnDirectPageAction')).toHaveCount(0);
    await expect(page.locator('#btnCameraSnap')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('#btnContextReset')).toBeVisible();
    await auditSurface(page, `${testInfo.project.name}: Cover Page (Hero Selected)`, {
      checkWorkspaceChrome: true,
      hasModel: true,
    });
    await page.locator('#btnCameraSnap').click();
    await expect(page.locator('#btnCameraSnap')).toHaveAttribute('aria-pressed', 'false');
    if (testInfo.project.name === 'mobile') {
      await expect(page.locator('#toast')).toBeVisible();
      await expect(page.locator('#toast')).toHaveText('Snapping off.');
    } else {
      await expect(page.locator('#toast')).not.toHaveText('Snapping off.');
    }
    await page.locator('#btnCameraSnap').click();
    await expect(page.locator('#btnCameraSnap')).toHaveAttribute('aria-pressed', 'true');
    if (testInfo.project.name === 'mobile') {
      await expect(page.locator('#toast')).toBeVisible();
      await expect(page.locator('#toast')).toHaveText('Snapping on.');
    } else {
      await expect(page.locator('#toast')).not.toHaveText('Snapping on.');
    }
    await page.locator('#btnClearSelection').click();
    await expect(page.locator('#btnDirectPageAction')).toBeVisible();
    await expect(page.locator('#btnDirectPageAction')).toHaveText('Edit Cover Page');
    await expect(page.locator('#btnContextMenu')).toBeHidden();

    // Open Edit Cover Page dialog directly from the left button
    await page.locator('#btnDirectPageAction').click();
    await expect(page.locator('#pageEditDialogModal')).toBeVisible();
    // Selecting a Creator Logo keeps the Page Editor open and renders an inline preview
    const tinyPng = Buffer.from(
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+ip1sAAAAASUVORK5CYII=',
      'base64',
    );
    await page.locator('#covCreatorLogoBtn').click();
    await expect(page.locator('#pageEditDialogModal')).toBeVisible();
    await page.locator('#coverImageInput').setInputFiles({
      name: 'creator-logo.png',
      mimeType: 'image/png',
      buffer: tinyPng,
    });
    await expect(page.locator('#pageEditDialogModal')).toBeVisible();
    await expect(page.locator('#pageEditDialogBody [data-page-image-previews="true"] img')).toHaveCount(1);
    await auditSurface(page, `${testInfo.project.name}: Edit Cover Page Modal`, {
      activeContainerSelector: '#pageEditDialogModal',
    });
    await page.locator('#covCreatorLogoClr').click();
    await expect(page.locator('#pageEditDialogBody [data-page-image-previews="true"]')).toHaveCount(0);
    await page.locator('#pageEditDialogDone').click();
    await expect(page.locator('#pageEditDialogModal')).toBeHidden();

    // Back Cover also promotes its single option ("Edit Back Cover") to the left and hides ⋯
    await page.locator('#lastPage').click();
    await expect(page.locator('#btnDirectPageAction')).toBeVisible();
    await expect(page.locator('#btnDirectPageAction')).toHaveText('Edit Back Cover');
    await expect(page.locator('#btnContextMenu')).toBeHidden();
    await expect(page.locator('#contextOverflowMenu')).toBeHidden();
    await page.locator('#firstPage').click();

    // Navigate to Step Page (Page 2): ⋯ reappears (docked by default on desktop)
    await page.locator('#nextPage').click();
    await expect(page.locator('#selectionControls')).toBeHidden();
    await expect(page.locator('#btnContextMenu')).toBeVisible();
    const moreBtnHeight = await page.evaluate(() => Math.round(document.querySelector('#btnContextMenu')?.getBoundingClientRect().height || 0));
    expect(moreBtnHeight).toBe(btnHeights.menu);
    if (isDesktop) {
      const expectPageAndDockCentered = async () => {
        const metrics = await page.evaluate(() => {
          const dock = document.getElementById('bottomDock')?.getBoundingClientRect();
          const pageEl = document.getElementById('pageFrame')?.getBoundingClientRect();
          const menu = document.getElementById('menuDrawer');
          const menuRect = menu && menu.getAttribute('data-expanded') === 'true' ? menu.getBoundingClientRect() : null;
          const ctx = document.getElementById('contextOverflowMenu');
          const ctxRect = ctx && !ctx.classList.contains('hidden') ? ctx.getBoundingClientRect() : null;
          return {
            vw: window.innerWidth,
            dockCenter: dock ? (dock.left + dock.right) / 2 : -1,
            dockLeft: dock ? dock.left : -1,
            dockRight: dock ? dock.right : -1,
            dockTop: dock ? dock.top : -1,
            pageCenter: pageEl ? (pageEl.left + pageEl.right) / 2 : -1,
            pageLeft: pageEl ? pageEl.left : -1,
            pageRight: pageEl ? pageEl.right : -1,
            menuRight: menuRect ? menuRect.right : -1,
            menuBottom: menuRect ? menuRect.bottom : -1,
            ctxLeft: ctxRect ? ctxRect.left : -1,
            ctxBottom: ctxRect ? ctxRect.bottom : -1,
          };
        });
        expect(Math.abs(metrics.dockCenter - metrics.vw / 2)).toBeLessThanOrEqual(2);
        expect(Math.abs(metrics.pageCenter - metrics.vw / 2)).toBeLessThanOrEqual(2);
        if (metrics.menuRight > 0) {
          expect(metrics.pageLeft).toBeGreaterThanOrEqual(metrics.menuRight - 1);
          if (metrics.menuBottom > metrics.dockTop + 2) {
            expect(metrics.dockLeft).toBeGreaterThanOrEqual(metrics.menuRight - 1);
          }
        }
        if (metrics.ctxLeft > 0) {
          expect(metrics.pageRight).toBeLessThanOrEqual(metrics.ctxLeft + 1);
          if (metrics.ctxBottom > metrics.dockTop + 2) {
            expect(metrics.dockRight).toBeLessThanOrEqual(metrics.ctxLeft + 1);
          }
        }
      };

      // Three-dot menu is open & docked by default on desktop step pages (both menus open)
      await expect(page.locator('#contextOverflowMenu')).toBeVisible();
      await expect(page.locator('#contextOverflowMenu')).toHaveAttribute('data-mode', 'docked');
      await expect(page.locator('#stageViewport')).toHaveAttribute('data-context-menu-docked', 'true');
      await expect(page.locator('#btnContextMenu')).toHaveAttribute('aria-expanded', 'true');
      await expectPageAndDockCentered();

      // Main menu open, 3-dot menu closed -> page & nav bar stay centered
      await page.locator('#btnContextMenu').click();
      await expect(page.locator('#contextOverflowMenu')).toBeHidden();
      await expect(page.locator('#stageViewport')).toHaveAttribute('data-context-menu-docked', 'false');
      await expectPageAndDockCentered();

      // Both menus closed -> page & nav bar stay centered
      await page.locator('#btnOpenMenu').click();
      await expect(page.locator('#menuDrawer')).toHaveAttribute('data-expanded', 'false');
      await expectPageAndDockCentered();

      // Main menu closed, 3-dot menu open -> page & nav bar stay centered
      await page.locator('#btnContextMenu').click();
      await expect(page.locator('#contextOverflowMenu')).toBeVisible();
      await expect(page.locator('#stageViewport')).toHaveAttribute('data-context-menu-docked', 'true');
      await expectPageAndDockCentered();

      // Reopen main menu so desktop workspace continues in its default both-docked state
      await page.locator('#btnOpenMenu').click();
      await expect(page.locator('#menuDrawer')).toHaveAttribute('data-expanded', 'true');
      await expectPageAndDockCentered();
    } else {
      await expect(page.locator('#contextOverflowMenu')).toBeHidden();
      await expect(page.locator('#btnContextMenu')).toHaveAttribute('aria-expanded', 'false');
    }
    await auditSurface(page, `${testInfo.project.name}: Step Page (Default Pan)`, {
      checkWorkspaceChrome: true,
      hasModel: true,
    });

    // Tap a part chip in the Parts Box -> "N parts selected", live 3D canvas, no bottom sheet, part controls in ⋯ menu
    const firstPliChip = page.locator('#pageFrame .pli-chip').first();
    if (await firstPliChip.isVisible()) {
      await firstPliChip.click();
      await expect(page.locator('#selectionStatusLabel')).toContainText(/part/i);
      await expect(page.locator('#btnCameraSnap')).toHaveAttribute('aria-pressed', 'true');
      await expect(page.locator('#btnContextReset')).toBeVisible();
      await expect(page.locator('#liveRotateCanvas')).toBeVisible();
      await expect(page.locator('#contextOverlay')).toBeHidden();
      await auditSurface(page, `${testInfo.project.name}: Step Page (Part Selected)`, {
        checkWorkspaceChrome: true,
        hasModel: true,
      });
      await ensureContextMenuOpen(page);
      await expect(page.locator('#contextOverflowMenu')).toBeVisible();
      await expect(page.locator('#contextOverflowMenu #actNewBefore')).toBeVisible();
      const arrowChk = page.locator('#contextOverflowMenu #btnToggleArrow');
      await expect(arrowChk).toBeVisible();
      await expect(arrowChk).toHaveAttribute('type', 'checkbox');
      await expect(page.locator('#contextOverflowMenu')).toContainText('Show Arrow When Offset');
      await expect(arrowChk).toBeChecked();
      await arrowChk.click();
      await expect(arrowChk).not.toBeChecked();
      await arrowChk.click();
      await expect(arrowChk).toBeChecked();
      await expect(page.locator('#contextOverflowMenu .nudge-btn')).toHaveCount(0);
      await expect(page.locator('#contextOverflowMenu .tilt-btn')).toHaveCount(0);
      await expect(page.locator('#contextOverflowMenu #menuCamTop')).toHaveCount(0);
      await expect(page.locator('#contextOverflowMenu #menuPageBreakBtn')).toHaveCount(0);
      await expect(page.locator('#contextOverflowMenu #menuBagBreakBtn')).toHaveCount(0);
      await expect(page.locator('#contextOverflowMenu #menuAddNoteBtn')).toHaveCount(0);
      await expect(page.locator('#contextOverflowMenu .menu-focus-btn')).toHaveCount(0);
      await expect(page.locator('#contextOverflowMenu #menuMergePrevBtn')).toHaveCount(0);
      await expect(page.locator('#contextOverflowMenu #menuInsertDividerBtn')).toHaveCount(0);
      await auditSurface(page, `${testInfo.project.name}: Part Selected Overflow Menu`, {
        activeContainerSelector: '#contextOverflowMenu',
      });
      await closeContextMenuOnMobile(page);
      await page.locator('#btnClearSelection').click();
      await expect(page.locator('#selectionControls')).toBeHidden();
    }

    // With no step selected on a step page, ⋯ menu shows only page-level options (no first-step controls)
    await ensureContextMenuOpen(page);
    await expect(page.locator('#contextOverflowMenu')).toBeVisible();
    await expect(page.locator('#contextOverflowMenu #menuInsertDividerBtn')).toBeVisible();
    await expect(page.locator('#contextOverflowMenu #menuPageBreakBtn')).toHaveCount(0);
    await expect(page.locator('#contextOverflowMenu #menuBagBreakBtn')).toHaveCount(0);
    await expect(page.locator('#contextOverflowMenu #menuPliDown')).toHaveCount(0);
    await expect(page.locator('#contextOverflowMenu #menuAddNoteBtn')).toHaveCount(0);
    await expect(page.locator('#contextOverflowMenu .menu-focus-btn')).toHaveCount(0);
    await expect(page.locator('#contextOverflowMenu #menuMergePrevBtn')).toHaveCount(0);
    await closeContextMenuOnMobile(page);

    // Tap inside the step visual area (away from Parts Box & new parts) -> "Step N selected" + Snap + Reset
    const firstStepVisual = page.locator('#pageFrame .step-slot [data-step-visual]').first();
    await firstStepVisual.click({ position: { x: 8, y: 8 } });
    await expect(page.locator('#selectionStatusLabel')).toContainText(/Step \d+ selected/);
    await expect(page.locator('#btnCameraSnap')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('#btnContextReset')).toBeVisible();
    await expect(page.locator('#contextOverlay')).toBeHidden();
    await auditSurface(page, `${testInfo.project.name}: Step Page (Step Selected)`, {
      checkWorkspaceChrome: true,
      hasModel: true,
    });

    // Open ⋯ overflow menu -> verify Page Break, Insert Divider, Add Note / Image, Apply Camera (no camera angle buttons or per-step Parts Box Size)
    await ensureContextMenuOpen(page);
    await expect(page.locator('#contextOverflowMenu')).toBeVisible();
    await expect(page.locator('#btnContextMenu')).toHaveClass(/style-chip-open/);
    await expect(page.locator('#contextOverflowMenu .popover-tail')).toBeVisible();
    await expect.poll(async () => {
      return page.evaluate(() => {
        const btn = document.getElementById('btnContextMenu')?.getBoundingClientRect();
        const tail = document.querySelector('#contextOverflowMenu .popover-tail')?.getBoundingClientRect();
        return btn && tail ? tail.top - btn.bottom : -1;
      });
    }).toBeGreaterThanOrEqual(1);
    await expect.poll(async () => {
      return page.evaluate(() => {
        const btn = document.getElementById('btnContextMenu')?.getBoundingClientRect();
        const tail = document.querySelector('#contextOverflowMenu .popover-tail')?.getBoundingClientRect();
        return btn && tail ? tail.top - btn.bottom : -1;
      });
    }).toBeLessThanOrEqual(5);
    await expect.poll(async () => {
      return page.evaluate(() => {
        const btn = document.getElementById('btnContextMenu')?.getBoundingClientRect();
        const tail = document.querySelector('#contextOverflowMenu .popover-tail')?.getBoundingClientRect();
        if (!btn || !tail) return 999;
        return Math.abs((tail.left + tail.width / 2) - (btn.left + btn.width / 2));
      });
    }).toBeLessThanOrEqual(2);
    await expect(page.locator('#contextOverflowMenu #menuCamTop')).toHaveCount(0);
    await expect(page.locator('#contextOverflowMenu #menuCamBot')).toHaveCount(0);
    await expect(page.locator('#contextOverflowMenu .menu-rotate-btn')).toHaveCount(0);
    await expect(page.locator('#contextOverflowMenu #menuPliDown')).toHaveCount(0);
    await expect(page.locator('#contextOverflowMenu #menuPliUp')).toHaveCount(0);
    await expect(page.locator('#menuAddNoteBtn')).toHaveText('Add Note / Image');
    await auditSurface(page, `${testInfo.project.name}: Step Overflow Menu`, {
      activeContainerSelector: '#contextOverflowMenu',
    });

    // Add a Note via ⋯ menu -> #stepNoteDialogModal (icon-only corner buttons) -> tap Note -> Edit Note…
    await page.locator('#menuAddNoteBtn').click();
    await expect(page.locator('#stepNoteDialogModal')).toBeVisible();
    const cornerButtons = page.locator('#stepNoteDialogModal .note-dialog-corner');
    await expect(cornerButtons).toHaveCount(4);
    for (let ci = 0; ci < 4; ci++) {
      await expect(cornerButtons.nth(ci)).toHaveText('');
      await expect(cornerButtons.nth(ci).locator('svg')).toHaveCount(1);
    }
    await page.locator('#stepNoteDialogText').fill('Test builder note');
    await auditSurface(page, `${testInfo.project.name}: Add Step Note Dialog`, {
      activeContainerSelector: '#stepNoteDialogModal',
    });
    await page.locator('#stepNoteDialogSave').click();
    await expect(page.locator('#stepNoteDialogModal')).toBeHidden();
    await expect(page.locator('#selectionStatusLabel')).toHaveText('Note selected');
    await ensureContextMenuOpen(page);
    await expect(page.locator('#menuEditSelectedNote')).toBeVisible();
    await expect(page.locator('#contextOverflowMenu .menu-edit-note-item')).toHaveCount(0);
    await page.locator('#menuEditSelectedNote').click();
    await expect(page.locator('#stepNoteDialogModal')).toBeVisible();
    await page.locator('#stepNoteDialogDelete').click();
    await expect(page.locator('#stepNoteDialogModal')).toBeHidden();

    // Re-select step and open Apply Camera to Steps modal from ⋯ menu
    await firstStepVisual.click({ position: { x: 8, y: 8 } });
    await ensureContextMenuOpen(page);
    const applyCameraBtn = page.locator('#menuApplyAngleBtn');
    if (await applyCameraBtn.isVisible()) {
      await applyCameraBtn.click();
      await expect(page.locator('#applyAngleModal')).toBeVisible();
      const angleRows = page.locator('#angleStepList .angle-step-row');
      if ((await angleRows.count()) >= 3) {
        await angleRows.nth(1).click();
        await expect(page.locator('#angleRangeSummaryPill')).toBeVisible();
      }
      await auditSurface(page, `${testInfo.project.name}: Apply Camera to Steps Modal`, {
        activeContainerSelector: '#applyAngleModal',
      });
      await page.locator('#btnCancelApplyAngle').click();
      await expect(page.locator('#applyAngleModal')).toBeHidden();
    } else {
      await closeContextMenuOnMobile(page);
    }

    // Zoom controls: visible on desktop, hidden on mobile
    if (isDesktop) {
      await expect(page.locator('#zoomControlsBar')).toBeVisible();
      await page.locator('#btnZoomIn').click();
      await page.locator('#btnZoomOut').click();
      await page.locator('#btnZoomFit').click();
    } else {
      await expect(page.locator('#zoomControlsBar')).toBeHidden();
    }

    // Navigate to Last Page (Back Cover), then step back to Build Complete page and verify clean hero-only render
    await page.locator('#lastPage').click();
    await auditSurface(page, `${testInfo.project.name}: Last Page`, {
      checkWorkspaceChrome: true,
      hasModel: true,
    });

    // Jump to Build Complete page via Overview Modal and verify clean hero-only render
    await page.locator('#btnPageOverview').click();
    await expect(page.locator('#overviewModal')).toBeVisible();
    const completeRow = page.locator('#overviewList > div').filter({ hasText: /Build Complete/i }).first();
    await expect(completeRow).toBeVisible();
    await completeRow.click();
    await expect(page.locator('#overviewModal')).toBeHidden();
    await expect(page.locator('#pageFrame [data-cover-hero-img="true"]')).toHaveCount(1);
    await expect(page.locator('#pageFrame img, #pageFrame canvas')).toHaveCount(1);
    await auditSurface(page, `${testInfo.project.name}: Build Complete Page`, {
      checkWorkspaceChrome: true,
      hasModel: true,
    });
    await page.locator('#firstPage').click();
    await expect(page.locator('#pageCountText')).toContainText('1/');

    // Swipe left/right on the bottom page name pill navigates to next/previous page without opening Overview
    const pageOverviewBox = await page.locator('#btnPageOverview').boundingBox();
    expect(pageOverviewBox).not.toBeNull();
    if (pageOverviewBox) {
      const cy = pageOverviewBox.y + pageOverviewBox.height / 2;
      const rightX = pageOverviewBox.x + pageOverviewBox.width * 0.78;
      const leftX = pageOverviewBox.x + pageOverviewBox.width * 0.22;

      // Swipe left -> next page
      await page.mouse.move(rightX, cy);
      await page.mouse.down();
      await page.mouse.move(leftX, cy, { steps: 6 });
      await page.mouse.up();
      await expect(page.locator('#overviewModal')).toBeHidden();
      await expect(page.locator('#pageCountText')).toContainText('2/');

      // Swipe right -> previous page
      await page.mouse.move(leftX, cy);
      await page.mouse.down();
      await page.mouse.move(rightX, cy, { steps: 6 });
      await page.mouse.up();
      await expect(page.locator('#overviewModal')).toBeHidden();
      await expect(page.locator('#pageCountText')).toContainText('1/');
    }

    // Pages & Steps Overview Modal
    await page.locator('#btnPageOverview').click();
    await expect(page.locator('#overviewModal')).toBeVisible();
    await auditSurface(page, `${testInfo.project.name}: Pages & Steps Overview Modal`, {
      activeContainerSelector: '#overviewModal',
    });
    const overviewCloseAlign = await page.evaluate(() => {
      const sheet = document.querySelector('#overviewModal .studio-sheet') as HTMLElement | null;
      const list = document.getElementById('overviewList');
      const closeBtn = document.getElementById('btnCloseOverview');
      const closeSvg = closeBtn?.querySelector('svg');
      const firstCard = document.querySelector('#overviewList > div') as HTMLElement | null;
      if (!sheet || !list || !closeBtn || !closeSvg || !firstCard) return null;
      const sheetRect = sheet.getBoundingClientRect();
      const btnRect = closeBtn.getBoundingClientRect();
      const svgRect = closeSvg.getBoundingClientRect();
      const cardRect = firstCard.getBoundingClientRect();
      const scrollbarWidth = Math.max(0, list.offsetWidth - list.clientWidth);
      // The × path spans 6..18 (+1.1 stroke half-width) in a 24×24 viewBox
      const glyphRight = svgRect.left + (19.1 / 24) * svgRect.width;
      const cardContentRight = cardRect.right + scrollbarWidth;
      return {
        btnRightInsideSheet: sheetRect.right - btnRect.right,
        deltaFromCardRight: Math.abs(glyphRight - cardContentRight),
      };
    });
    expect(overviewCloseAlign).not.toBeNull();
    expect(overviewCloseAlign!.btnRightInsideSheet).toBeGreaterThanOrEqual(0);
    expect(overviewCloseAlign!.deltaFromCardRight).toBeLessThanOrEqual(3);

    // Toggle Select mode inside Overview Modal and verify discontinuous click + Shift+click selection
    await expect(page.locator('#btnOverviewRangeMode')).toHaveText('Select');
    await page.locator('#btnOverviewRangeMode').click();
    await expect(page.locator('#overviewRangeBar')).toBeVisible();
    const ovStepRows = page.locator('#overviewList [data-abs-step]');
    if ((await ovStepRows.count()) >= 4) {
      await ovStepRows.nth(0).click();
      await ovStepRows.nth(2).click();
      await ovStepRows.nth(3).click({ modifiers: ['Shift'] });
      await expect(page.locator('#overviewRangeStatus')).toContainText('#1, #3–#4');
      await expect(page.locator('#btnOverviewRangeCreate')).toBeEnabled();
    }
    await auditSurface(page, `${testInfo.project.name}: Overview Modal (Range Select)`, {
      activeContainerSelector: '#overviewModal',
    });
    await page.locator('#btnOverviewRangeMode').click();
    await page.locator('#btnCloseOverview').click();
    await expect(page.locator('#overviewModal')).toBeHidden();

    runtime.assertClean(`${testInfo.project.name}: Workspace & Navigation`);
  });

  test('Style & Themes Popover, Arrow Style, Step Dividers, and Undo/Redo', async ({
    page,
  }, testInfo) => {
    const runtime = await attachRuntimeIssueCollector(page);

    await page.goto('/');
    await loadCleanManual(page);
    await closeMenuOnMobile(page);

    // 1. Style & Themes Popover: Theme Selector page -> Theme Editor page + Font Picker
    await page.locator('#btnStylePop').click();
    await expect(page.locator('#stylePopover')).toBeVisible();
    await expect(page.locator('#stylePopover .popover-tail')).toBeVisible();
    const styleGap = await page.evaluate(() => {
      const btn = document.getElementById('btnStylePop')?.getBoundingClientRect();
      const tail = document.querySelector('#stylePopover .popover-tail')?.getBoundingClientRect();
      return btn && tail ? tail.top - btn.bottom : -1;
    });
    expect(styleGap).toBeGreaterThanOrEqual(1);
    expect(styleGap).toBeLessThanOrEqual(5);
    const editThemeAboveGrid = await page.evaluate(() => {
      const btn = document.getElementById('btnEditActiveTheme')?.getBoundingClientRect();
      const strip = document.getElementById('themeStrip')?.getBoundingClientRect();
      return Boolean(btn && strip && btn.bottom <= strip.top + 1);
    });
    expect(editThemeAboveGrid).toBe(true);
    await expect(page.locator('#stylePopoverHeader')).toBeVisible();
    await expect(page.locator('#stylePopoverHeader')).toContainText('Styles');
    await expect(page.locator('#styleSelectorView')).toBeVisible();
    await expect(page.locator('#styleEditorView')).toBeHidden();
    await expect(page.locator('#btnToggleAllStyleSections')).toBeHidden();
    await expect(page.locator('#btnSelectorDeleteTheme')).toHaveCount(0);
    await expect(page.locator('#styleSelectorHeaderActions #btnNewCustomTheme')).toBeVisible();
    await expect(page.locator('#styleSelectorHeaderActions #btnImportTheme')).toBeVisible();
    await auditSurface(page, `${testInfo.project.name}: Style Theme Selector Popover`, {
      activeContainerSelector: '#stylePopover',
    });

    // Right-click context menu on a theme card opens & dismisses cleanly
    await page.locator('#themeStrip [role="option"][aria-selected="true"]').click({ button: 'right' });
    await expect(page.locator('#themeCardContextMenu')).toBeVisible();
    await expect(page.locator('#themeCtxDelete')).toBeDisabled();
    await page.keyboard.press('Escape');
    await expect(page.locator('#themeCardContextMenu')).toBeHidden();

    // Clicking the already-selected theme opens the Theme Editor page directly
    await page.locator('#themeStrip [role="option"][aria-selected="true"]').click();
    await expect(page.locator('#styleEditorView')).toBeVisible();
    await expect(page.locator('#styleSelectorView')).toBeHidden();
    await expect(page.locator('#themeEditorPreview')).toBeVisible();
    await expect(page.locator('#themeNameInput')).toBeVisible();
    await expect(page.locator('#styleEditorHeaderActions #btnExportTheme')).toBeVisible();
    await expect(page.locator('#styleEditorHeaderActions #btnDeleteTheme')).toBeVisible();
    await expect(page.locator('#btnToggleAllStyleSections')).toHaveAttribute('data-action', 'collapse');
    await auditSurface(page, `${testInfo.project.name}: Style Theme Editor Popover`, {
      activeContainerSelector: '#stylePopover',
    });

    // Verify Collapse All / Expand All and individual collapsible section toggle
    await page.locator('#btnToggleAllStyleSections').click();
    await expect(page.locator('#btnToggleAllStyleSections')).toHaveAttribute('data-action', 'expand');
    await expect(page.locator('#stylePageBgSection')).not.toHaveAttribute('open', '');
    await expect(page.locator('#stylePaletteSection')).not.toHaveAttribute('open', '');
    await page.locator('#btnToggleAllStyleSections').click();
    await expect(page.locator('#btnToggleAllStyleSections')).toHaveAttribute('data-action', 'collapse');
    await expect(page.locator('#stylePageBgSection')).toHaveAttribute('open', '');
    await expect(page.locator('#stylePaletteSection')).toHaveAttribute('open', '');
    await expect(page.locator('#stylePaletteSection input[type="color"]')).toHaveCount(7);
    const colorInputIds = await page.locator('#stylePaletteSection input[type="color"]').evaluateAll((els) => els.map((el) => el.id));
    expect(colorInputIds).toEqual([
      'themeColorText',
      'themeColorMuted',
      'themeColorPliBg',
      'themeColorPliBorder',
      'themeColorCalloutBg',
      'themeColorCalloutBorder',
      'themeColorAccent',
    ]);

    // Verify Placement Arrows 2D hides Lighting checkbox while 3D shows it
    await expect(page.locator('#arrowLightingWrap')).toBeHidden();
    await page.locator('#stylePopover .arrow-style-chip[data-arrow-style="3d"]').click();
    await expect(page.locator('#arrowLightingWrap')).toBeVisible();
    await page.locator('#stylePopover .arrow-style-chip[data-arrow-style="flat"]').click();
    await expect(page.locator('#arrowLightingWrap')).toBeHidden();

    // Open Typography Font Picker inside Style Popover
    await page.locator('#btnThemeHeadingFont').click();
    await expect(page.locator('#themeFontPickerPanel')).toBeVisible();
    await page.locator('#themeFontSearchInput').fill('Outfit');
    await expect(page.locator('#themeFontList')).toContainText('Outfit');
    await page.locator('#btnCloseFontPicker').click();
    await expect(page.locator('#themeFontPickerPanel')).toBeHidden();

    // Verify default rendering style: lighting flat, all-parts outlines on (medium), new-parts outlines off, fade earlier parts off
    await expect(page.locator('#stepLightingHint')).toHaveText('Flat uniform colors');
    await expect(page.locator('#toggleOutlineAllParts')).toBeChecked();
    await expect(page.locator('#toggleOutlineNewParts')).not.toBeChecked();
    await expect(page.locator('.outline-weight-chip[data-outline-weight="medium"]')).toHaveAttribute('aria-pressed', 'true');
    const thicknessBox = await page.locator('#outlineThicknessRow').boundingBox();
    const allPartsChkBox = await page.locator('#toggleOutlineAllParts').boundingBox();
    expect(thicknessBox && allPartsChkBox && thicknessBox.y + thicknessBox.height <= allPartsChkBox.y).toBe(true);
    // Verify New Parts color picker does not resize the row or shift rows below it when toggled
    await page.locator('#outlineNewPartsRow').scrollIntoViewIfNeeded();
    const outlineWrapBefore = await page.locator('#outlineWeightWrap').boundingBox();
    const newPartsRowBefore = await page.locator('#outlineNewPartsRow').boundingBox();
    const arrowOutRowBefore = await page.locator('#arrowOutlineWrap').boundingBox();
    await expect(page.locator('#highlightColor')).toBeHidden();
    await page.locator('#toggleOutlineNewParts').click();
    await expect(page.locator('#highlightColor')).toBeVisible();
    const outlineWrapAfter = await page.locator('#outlineWeightWrap').boundingBox();
    const newPartsRowAfter = await page.locator('#outlineNewPartsRow').boundingBox();
    const arrowOutRowAfter = await page.locator('#arrowOutlineWrap').boundingBox();
    expect(outlineWrapBefore && outlineWrapAfter && Math.abs(outlineWrapAfter.height - outlineWrapBefore.height) <= 1).toBe(true);
    expect(newPartsRowBefore && newPartsRowAfter && Math.abs(newPartsRowAfter.height - newPartsRowBefore.height) <= 1).toBe(true);
    expect(
      newPartsRowBefore && arrowOutRowBefore && newPartsRowAfter && arrowOutRowAfter &&
      Math.abs((arrowOutRowAfter.y - newPartsRowAfter.y) - (arrowOutRowBefore.y - newPartsRowBefore.y)) <= 1,
    ).toBe(true);
    await page.locator('#toggleOutlineNewParts').click();
    await expect(page.locator('#highlightColor')).toBeHidden();
    await expect(page.locator('#fadeVisibilityPreview')).toHaveCount(0);
    await expect(page.locator('.fade-chip[data-fade="1.0"]')).toHaveAttribute('aria-pressed', 'true');

    // Verify Fade Earlier Parts labels (Off | Subtle | Muted | Faint) and Skip same-color offsets sub-option
    await expect(page.locator('#fadeSubOptions')).toBeHidden();
    await page.locator('.fade-chip[data-fade="0.65"]').click();
    await expect(page.locator('.fade-chip[data-fade="0.65"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('#fadeSubOptions')).toBeVisible();
    await expect(page.locator('#toggleSkipColorCamoOffsets')).toBeChecked();
    await page.locator('#toggleSkipColorCamoOffsets').click();
    await expect(page.locator('#toggleSkipColorCamoOffsets')).not.toBeChecked();
    await page.locator('#toggleSkipColorCamoOffsets').click();
    await expect(page.locator('#toggleSkipColorCamoOffsets')).toBeChecked();
    await page.locator('.fade-chip[data-fade="0.45"]').click();
    await expect(page.locator('.fade-chip[data-fade="0.45"]')).toHaveAttribute('aria-pressed', 'true');
    await page.locator('.fade-chip[data-fade="1.0"]').click();
    await expect(page.locator('.fade-chip[data-fade="1.0"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('#fadeSubOptions')).toBeHidden();

    // Verify Placement Arrow Style controls (default: Flat 2D, no outlines, no lighting) & Off chip
    await expect(page.locator('#arrowStyleWrap')).toBeVisible();
    await expect(page.locator('.arrow-style-chip[data-arrow-style="flat"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('#arrowColorsWrap')).toBeVisible();
    await expect(page.locator('#arrowColorsWrap')).toContainText('Primary');
    await expect(page.locator('#arrowColorsWrap')).toContainText('Fallback');
    const arrowFlatChipBox = await page.locator('.arrow-style-chip[data-arrow-style="flat"]').boundingBox();
    const arrowColorsBox = await page.locator('#arrowColorsWrap').boundingBox();
    expect(arrowFlatChipBox && arrowColorsBox && arrowFlatChipBox.y + arrowFlatChipBox.height <= arrowColorsBox.y).toBe(true);
    await expect(page.locator('#outlineWeightWrap #toggleArrowOutlines')).not.toBeChecked();
    await expect(page.locator('#toggleArrowLighting')).not.toBeChecked();
    await page.locator('.arrow-style-chip[data-arrow-style="off"]').click();
    await expect(page.locator('.arrow-style-chip[data-arrow-style="off"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('#arrowSubOptions')).toBeHidden();
    await expect(page.locator('#arrowColorsWrap')).toBeHidden();
    await expect(page.locator('#toggleArrowOutlines')).toBeDisabled();
    await page.locator('.arrow-style-chip[data-arrow-style="3d"]').click();
    await expect(page.locator('#arrowSubOptions')).toBeVisible();
    await expect(page.locator('#arrowColorsWrap')).toBeVisible();
    await expect(page.locator('#toggleArrowOutlines')).toBeEnabled();
    await page.locator('#toggleArrowOutlines').click();
    await expect(page.locator('#toggleArrowOutlines')).toBeChecked();
    await page.locator('#toggleArrowLighting').click();
    await expect(page.locator('#toggleArrowLighting')).toBeChecked();
    await page.locator('#toggleArrowLighting').click();
    await expect(page.locator('#toggleArrowLighting')).not.toBeChecked();
    await page.locator('.arrow-style-chip[data-arrow-style="flat"]').click();
    await expect(page.locator('#arrowLightingWrap')).toBeHidden();
    await page.locator('#toggleArrowOutlines').click();

    // Verify Step Number Weight (Light | Medium | Bold) controls
    await expect(page.locator('.step-num-weight-btn[data-step-num-weight="300"]')).toBeVisible();
    await page.locator('.step-num-weight-btn[data-step-num-weight="300"]').click();
    await expect(page.locator('.step-num-weight-btn[data-step-num-weight="300"]')).toHaveAttribute('aria-pressed', 'true');
    await page.locator('.step-num-weight-btn[data-step-num-weight="800"]').click();
    await expect(page.locator('.step-num-weight-btn[data-step-num-weight="800"]')).toHaveAttribute('aria-pressed', 'true');

    // Verify Proportional Parts List toggle is on by default and interactive
    await expect(page.locator('#toggleProportionalPli')).toBeVisible();
    await expect(page.locator('#toggleProportionalPli')).toBeChecked();
    await page.locator('#toggleProportionalPli').click();
    await expect(page.locator('#toggleProportionalPli')).not.toBeChecked();
    await page.locator('#toggleProportionalPli').click();
    await expect(page.locator('#toggleProportionalPli')).toBeChecked();

    // Verify manual-wide Parts Box Size stepper defaults to 100% and adjusts across all steps
    await expect(page.locator('#pliScaleValue')).toHaveText('100%');
    await page.locator('#pliScaleUp').click();
    await expect(page.locator('#pliScaleValue')).toHaveText('110%');
    await page.locator('#pliScaleDown').click();
    await expect(page.locator('#pliScaleValue')).toHaveText('100%');

    // Verify Attachment Starburst toggle is off by default and interactive
    await expect(page.locator('#toggleAttachmentStarburst')).toBeVisible();
    await expect(page.locator('#toggleAttachmentStarburst')).not.toBeChecked();

    // Verify Step Dividers default to LEGO-style Lines and Build Progress Bar single-choice controls inside Style Popover (Off first on the left; auto-forking built-in theme)
    await expect(page.locator('#toggleProgressBar')).toHaveCount(0);
    await expect(page.locator('#stylePopover .progress-bar-span-btn').first()).toHaveAttribute('data-progress-bar-span', 'none');
    await expect(page.locator('#stylePopover .progress-bar-span-btn').first()).toHaveText('Off');
    await expect(page.locator('#stylePopover .progress-bar-span-btn[data-progress-bar-span="page"]')).toHaveAttribute('aria-pressed', 'true');
    await page.locator('#stylePopover .progress-bar-span-btn[data-progress-bar-span="spread"]').click();
    await expect(page.locator('#stylePopover .progress-bar-span-btn[data-progress-bar-span="spread"]')).toHaveAttribute('aria-pressed', 'true');
    await page.locator('#stylePopover .progress-bar-span-btn[data-progress-bar-span="none"]').click();
    await expect(page.locator('#stylePopover .progress-bar-span-btn[data-progress-bar-span="none"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('#stylePopover .progress-bar-span-btn[data-progress-bar-span="page"]')).toHaveAttribute('aria-pressed', 'false');
    await page.locator('#stylePopover .progress-bar-span-btn[data-progress-bar-span="page"]').click();
    await expect(page.locator('#stylePopover .progress-bar-span-btn[data-progress-bar-span="page"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('#stylePopover .step-border-style-btn').first()).toHaveAttribute('data-step-border-style', 'none');
    await expect(page.locator('#stylePopover .step-border-style-btn').first()).toHaveText('Off');
    await expect(page.locator('#stylePopover .step-border-style-btn[data-step-border-style="lines"]')).toHaveAttribute('aria-pressed', 'true');
    await page.locator('#stylePopover .step-border-style-btn[data-step-border-style="boxes"]').click();
    await expect(page.locator('#stylePopover .step-border-style-btn[data-step-border-style="boxes"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('#btnDeleteTheme')).toBeEnabled();
    await page.locator('#stylePopover .step-border-style-btn[data-step-border-style="lines"]').click();
    await expect(page.locator('#stylePopover .step-border-style-btn[data-step-border-style="lines"]')).toHaveAttribute('aria-pressed', 'true');
    await page.locator('#btnStylePop').click();
    await expect(page.locator('#stylePopover')).toBeHidden();

    // Verify Undo & Redo via a manual-level Cover Page edit
    await page.locator('#btnDirectPageAction').click();
    await expect(page.locator('#pageEditDialogModal')).toBeVisible();
    const covTextToggle = page.locator('#covTextToggle');
    if (await covTextToggle.isVisible()) {
      await covTextToggle.click();
      await page.locator('#pageEditDialogDone').click();
      await expect(page.locator('#btnUndo')).toBeEnabled();
      await page.locator('#btnUndo').click();
      await expect(page.locator('#btnRedo')).toBeEnabled();
      await page.locator('#btnRedo').click();
    } else {
      await page.locator('#pageEditDialogDone').click();
    }

    runtime.assertClean(`${testInfo.project.name}: Style Popover & Undo/Redo`);
  });

  test('Page Setup, Step Dividers Priority, Booklet Page Numbers, and Export', async ({
    page,
  }, testInfo) => {
    const runtime = await attachRuntimeIssueCollector(page);

    await page.goto('/');
    await loadCleanManual(page);
    await closeMenuOnMobile(page);

    // Page Setup Modal (Paper formats + Custom size + Orientation + Step Dividers & Flow Priority + Page Number Position)
    await ensureMenuOpen(page);
    await expect(page.locator('#menuStepGenBtn')).toHaveText(/^\s*Step Generation\s*$/);
    await expect(page.locator('#menuPageSetupBtn')).toHaveText(/^\s*Page Setup\s*$/);
    await expect(page.locator('#menuStyleBtn')).toHaveText(/^\s*Style\s*$/);
    await expect(page.locator('#menuBomSetupBtn')).toHaveCount(0);
    const menuLayout = await page.evaluate(() => {
      const imp = document.getElementById('menuImportBtn');
      const exp = document.getElementById('menuPrintBtn');
      const stepGen = document.getElementById('menuStepGenBtn');
      const pageSetup = document.getElementById('menuPageSetupBtn');
      return {
        impFont: imp ? window.getComputedStyle(imp).fontSize : '',
        expFont: exp ? window.getComputedStyle(exp).fontSize : '',
        stepGenTop: stepGen ? stepGen.getBoundingClientRect().top : -1,
        pageSetupTop: pageSetup ? pageSetup.getBoundingClientRect().top : -1,
      };
    });
    expect(menuLayout.impFont).toBe(menuLayout.expFont);
    expect(menuLayout.stepGenTop).toBeLessThan(menuLayout.pageSetupTop);
    await page.locator('#menuPageSetupBtn').click();
    await expect(page.locator('#pageSetupModal')).toBeVisible();
    for (const sel of ['#toggleShowBrickSeparator', '#toggleShowBuildRoadmap', '#toggleShowPlayFeatures']) {
      await expect(page.locator(sel)).toBeVisible();
    }
    await page.locator('#toggleShowPlayFeatures').click();
    await expect(page.locator('#toggleShowPlayFeatures')).toBeChecked();
    await page.locator('#toggleShowPlayFeatures').click();
    await expect(page.locator('#toggleShowPlayFeatures')).not.toBeChecked();
    await expect(page.locator('#pageSetupModal .step-border-style-setup-btn').first()).toHaveAttribute('data-step-border-style', 'none');
    await expect(page.locator('#pageSetupModal .step-border-style-setup-btn').first()).toHaveText('Off');
    await expect(page.locator('#pageSetupModal .step-border-style-setup-btn[data-step-border-style="lines"]')).toHaveAttribute('aria-pressed', 'true');
    await auditSurface(page, `${testInfo.project.name}: Page Setup Modal`, {
      activeContainerSelector: '#pageSetupModal',
    });

    // Verify 2×2 preview divider priority switches cleanly between Columns (vertical-only) and Rows (horizontal + gapped verticals)
    await page.locator('#layoutColsSelect').selectOption('2');
    await page.locator('#layoutRowsSelect').selectOption('2');
    await expect(page.locator('#layoutGridPreview svg[data-preview-dividers="true"] line')).toHaveCount(1);
    await page.locator('#pageSetupModal .step-flow-btn[data-step-flow="row"]').click();
    await expect(page.locator('#layoutGridPreview svg[data-preview-dividers="true"] line')).toHaveCount(3);
    await page.locator('#pageSetupModal .step-flow-btn[data-step-flow="column"]').click();
    await expect(page.locator('#layoutGridPreview svg[data-preview-dividers="true"] line')).toHaveCount(1);
    await page.locator('#pageSetupModal .step-border-style-setup-btn[data-step-border-style="none"]').click();
    await expect(page.locator('#layoutGridPreview svg[data-preview-dividers="true"]')).toHaveCount(0);
    await page.locator('#pageSetupModal .step-border-style-setup-btn[data-step-border-style="lines"]').click();
    await page.locator('#layoutColsSelect').selectOption('auto');
    await page.locator('#layoutRowsSelect').selectOption('auto');

    await page.locator('#paperFormatSelect').selectOption('custom');
    await expect(page.locator('#customSizeWrap')).toBeVisible();
    await auditSurface(page, `${testInfo.project.name}: Page Setup Modal (Custom Size)`, {
      activeContainerSelector: '#pageSetupModal',
    });
    await page.locator('#paperFormatSelect').selectOption('letter');
    await page.locator('#paperFormatSelect').selectOption('screen');

    // Page Number Position: disabled when Page Number Format is Off, active for Outside Edge (Booklet)
    await page.locator('[data-pgnum="none"]').click();
    await expect(page.locator('[data-pgnum-pos="outside"]')).toBeDisabled();
    await page.locator('[data-pgnum="number"]').click();
    await expect(page.locator('[data-pgnum-pos="outside"]')).toBeEnabled();
    await page.locator('[data-pgnum-pos="outside"]').click();
    await expect(page.locator('[data-pgnum-pos="outside"]')).toHaveAttribute('aria-pressed', 'true');

    // Page Setup header omits summary subtitle; removed Designer's Note toggles are absent; disabled pages hide their Settings link
    await expect(page.locator('#pageSetupSubtitle')).toHaveCount(0);
    await expect(page.locator('#toggleShowSpecSheet')).toHaveCount(0);
    await expect(page.locator('#btnOpenDesignerNoteSettings')).toHaveCount(0);
    await expect(page.locator('#btnOpenBackCoverSettings')).toBeVisible();
    await page.locator('#toggleShowBackCover').click();
    await expect(page.locator('#btnOpenBackCoverSettings')).toBeHidden();
    await page.locator('#toggleShowBackCover').click();
    await expect(page.locator('#btnOpenBackCoverSettings')).toBeVisible();
    await page.locator('#btnClosePageSetup').click();
    await expect(page.locator('#pageSetupModal')).toBeHidden();
    await closeMenuOnMobile(page);
    await page.locator('#nextPage').click(); // Page 2 (even / verso -> left edge)
    const p2Num = page.locator('#pageFrame [data-page-number="true"]');
    await expect(p2Num).toHaveAttribute('data-page-number-side', 'left');
    const p2FrameBox = await page.locator('#pageFrame').boundingBox();
    const p2NumBox = await p2Num.boundingBox();
    expect(p2FrameBox && p2NumBox).toBeTruthy();
    if (p2FrameBox && p2NumBox) {
      expect(p2NumBox.x + p2NumBox.width / 2).toBeLessThan(p2FrameBox.x + p2FrameBox.width / 2);
    }

    await page.locator('#nextPage').click(); // Page 3 (odd / recto -> right edge)
    const p3Num = page.locator('#pageFrame [data-page-number="true"]');
    await expect(p3Num).toHaveAttribute('data-page-number-side', 'right');
    const p3FrameBox = await page.locator('#pageFrame').boundingBox();
    const p3NumBox = await p3Num.boundingBox();
    expect(p3FrameBox && p3NumBox).toBeTruthy();
    if (p3FrameBox && p3NumBox) {
      expect(p3NumBox.x + p3NumBox.width / 2).toBeGreaterThan(p3FrameBox.x + p3FrameBox.width / 2);
    }
    await page.locator('#firstPage').click();

    // 3. Export & Print Popover (verifies default neutral pill parity, anchored arrow gap, booklet outside-edge summary note & 2-step drill-down)
    await closeMenuOnMobile(page);
    const topRightPillParity = await page.evaluate(() => {
      const undoSvg = document.querySelector('#btnUndo svg');
      const styleBtn = document.getElementById('btnStylePop');
      const styleSvg = document.querySelector('#btnStylePop svg');
      const exportBtn = document.getElementById('btnHeaderExport');
      const exportSvg = document.querySelector('#btnHeaderExport svg');
      if (!undoSvg || !styleBtn || !styleSvg || !exportBtn || !exportSvg) return null;
      return {
        undoSvgColor: getComputedStyle(undoSvg).color,
        styleSvgColor: getComputedStyle(styleSvg).color,
        exportSvgColor: getComputedStyle(exportSvg).color,
        styleBg: getComputedStyle(styleBtn).backgroundColor,
        exportBg: getComputedStyle(exportBtn).backgroundColor,
        exportHasStudioPill: exportBtn.classList.contains('studio-pill'),
      };
    });
    expect(topRightPillParity).not.toBeNull();
    expect(topRightPillParity!.styleSvgColor).toBe(topRightPillParity!.undoSvgColor);
    expect(topRightPillParity!.exportSvgColor).toBe(topRightPillParity!.undoSvgColor);
    expect(topRightPillParity!.exportBg).toBe(topRightPillParity!.styleBg);
    expect(topRightPillParity!.exportHasStudioPill).toBe(true);
    await page.locator('#btnHeaderExport').click();
    await expect(page.locator('#exportModal')).toBeVisible();
    await expect(page.locator('#btnHeaderExport')).toHaveClass(/export-chip-open/);
    await expect(page.locator('#exportModal .popover-tail')).toBeVisible();
    await expect.poll(async () => {
      return page.evaluate(() => {
        const btn = document.getElementById('btnHeaderExport')?.getBoundingClientRect();
        const tail = document.querySelector('#exportModal .popover-tail')?.getBoundingClientRect();
        return btn && tail ? tail.top - btn.bottom : -1;
      });
    }).toBeGreaterThanOrEqual(1);
    await expect.poll(async () => {
      return page.evaluate(() => {
        const btn = document.getElementById('btnHeaderExport')?.getBoundingClientRect();
        const tail = document.querySelector('#exportModal .popover-tail')?.getBoundingClientRect();
        return btn && tail ? tail.top - btn.bottom : -1;
      });
    }).toBeLessThanOrEqual(5);
    await expect(page.locator('#btnCloseExport')).toHaveCount(0);
    await expect(page.locator('#expFormatSummary')).toContainText('Booklet outside page numbers');
    await expect(page.locator('#expFormatSummary')).toHaveText(
      /^[^()]+\(\d+\.\d+ × \d+\.\d+ (?:in|cm)\) · \d+ pages · Booklet outside page numbers$/,
    );
    await expect(page.locator('#btnExportBack')).toBeHidden();
    await expect(page.locator('#btnExpNavPrintPdf')).toBeVisible();
    await expect(page.locator('#btnExpNav3dViewer')).toBeVisible();
    await expect(page.locator('#btnExpNav3dModel')).toBeVisible();
    await expect(page.locator('#btnExpProjectBiw')).toBeVisible();
    await auditSurface(page, `${testInfo.project.name}: Export & Print Modal`, {
      activeContainerSelector: '#exportModal',
    });

    // Step 2: Print / PDF sub-view
    await page.locator('#btnExpNavPrintPdf').click();
    await expect(page.locator('#btnExportBack')).toBeVisible();
    await expect(page.locator('#btnExpAllPdf')).toBeVisible();
    await expect(page.locator('#btnSysPrint')).toBeVisible();
    await page.locator('#btnExportBack').click();
    await expect(page.locator('#btnExpNavPrintPdf')).toBeVisible();

    // Step 2: Model with Steps sub-view (LDraw + BrickLink Studio full-size buttons)
    await page.locator('#btnExpNav3dModel').click();
    await expect(page.locator('#btnExportBack')).toBeVisible();
    await expect(page.locator('#btnExpLDrawMpd')).toBeVisible();
    await expect(page.locator('#btnExpStudioIo')).toBeVisible();
    await expect(page.locator('#btnExpBrickLinkXml')).toHaveCount(0);
    await expect(page.locator('#btnExpRebrickableCsv')).toHaveCount(0);
    await auditSurface(page, `${testInfo.project.name}: Model with Steps Sub-View`, {
      activeContainerSelector: '#exportModal',
    });
    await page.locator('#btnHeaderExport').click();
    await expect(page.locator('#exportModal')).toBeHidden();

    runtime.assertClean(`${testInfo.project.name}: Style, Page Setup & Export`);
  });

  test('Parts List Setup, Step Generation, Issues, and Confirm Close', async ({
    page,
  }, testInfo) => {
    const runtime = await attachRuntimeIssueCollector(page);

    await page.goto('/');
    await loadCleanManual(page);
    await closeMenuOnMobile(page);

    // 0. Open Model Modal (only available in side menu once a model is open)
    await ensureMenuOpen(page);
    await expect(page.locator('#menuModelProjectSection')).toBeVisible();
    await expect(page.locator('#menuImportBtn')).toBeVisible();
    await page.locator('#menuImportBtn').click();
    await expect(page.locator('#openModelModal')).toBeVisible();
    const recentProjectsBox = page.locator('#openModelModal .recent-projects');
    await expect(recentProjectsBox).toBeVisible();
    await expect(recentProjectsBox).toContainText('Recent Projects');
    const firstRecentLabel = (await recentProjectsBox.locator('.recent-project-open').first().textContent())?.trim() || '';
    expect(firstRecentLabel.length).toBeGreaterThan(0);
    expect(firstRecentLabel.toLowerCase()).not.toMatch(/\.(ldr|io|mpd)$/);
    await auditSurface(page, `${testInfo.project.name}: Open Model Modal`, {
      activeContainerSelector: '#openModelModal',
    });
    await page.locator('#btnCloseOpenModel').click();
    await expect(page.locator('#openModelModal')).toBeHidden();

    // 1. Parts List (BOM) Setup Modal (Grid Auto, Grid Custom, Table) via Page Setup -> Parts List Settings
    await ensureMenuOpen(page);
    await page.locator('#menuPageSetupBtn').click();
    await expect(page.locator('#pageSetupModal')).toBeVisible();
    await page.locator('#btnOpenPartsListSettings').click();
    await expect(page.locator('#bomSetupModal')).toBeVisible();
    const minSizeMetrics = await page.locator('.bom-minsize-btn').evaluateAll((buttons) =>
      buttons.map((btn) => {
        const rect = btn.getBoundingClientRect();
        const labelRects = Array.from(btn.querySelectorAll('span > span')).map((s) => s.getBoundingClientRect());
        return {
          height: Math.round(rect.height),
          overflowX: btn.scrollWidth > btn.clientWidth + 1,
          labelLineHeights: labelRects.map((r) => Math.round(r.height)),
        };
      }),
    );
    expect(minSizeMetrics).toHaveLength(4);
    for (const m of minSizeMetrics) {
      expect(m.height).toBe(minSizeMetrics[0].height);
      expect(m.overflowX).toBe(false);
    }
    await auditSurface(page, `${testInfo.project.name}: Parts List Setup (Grid Auto)`, {
      activeContainerSelector: '#bomSetupModal',
    });

    await page.locator('[data-bom-grid-mode="custom"]').click();
    await expect(page.locator('#bomCustomSizeWrap')).toBeVisible();
    await expect(page.locator('#bomRelativeScale')).toBeVisible();
    await page.locator('#bomRelativeScale').click();
    await expect(page.locator('#bomShowLengthBadges')).toBeChecked();
    await expect(page.locator('#bomVariableWidthColumns')).toBeVisible();
    await page.locator('#bomVariableWidthColumns').click();
    await expect(page.locator('#bomVariableWidthColumns')).toBeChecked();
    await expect(page.locator('#bomWrapPartNames')).toBeVisible();
    await expect(page.locator('#bomWrapPartNames')).not.toBeChecked();
    await page.locator('#bomWrapPartNames').click();
    await expect(page.locator('#bomWrapPartNames')).toBeChecked();
    await auditSurface(page, `${testInfo.project.name}: Parts List Setup (Grid Custom)`, {
      activeContainerSelector: '#bomSetupModal',
    });

    await page.locator('[data-bom-format="table"]').click();
    await expect(page.locator('#bomWrapPartNames')).toBeVisible();
    await expect(page.locator('#bomWrapPartNames')).toBeChecked();
    await auditSurface(page, `${testInfo.project.name}: Parts List Setup (Table)`, {
      activeContainerSelector: '#bomSetupModal',
    });
    await page.locator('[data-bom-format="grid"]').click();

    // Open shared Theme Editor from Parts List Setup banner and navigate back
    await page.locator('#btnBomOpenStyle').click();
    await expect(page.locator('#bomSetupModal')).toBeHidden();
    await expect(page.locator('#stylePopover')).toBeVisible();
    await expect(page.locator('#styleEditorView')).toBeVisible();
    await expect(page.locator('#themeNameInput')).toBeVisible();
    await page.locator('#btnStyleBack').click();
    await expect(page.locator('#stylePopover')).toBeHidden();
    await expect(page.locator('#bomSetupModal')).toBeVisible();

    await page.locator('#btnCloseBomSetup').click();
    await expect(page.locator('#bomSetupModal')).toBeHidden();

    // 2. Step Generation Modal (3D preview + Build Organization + reopen WebGL resilience)
    await ensureMenuOpen(page);
    await page.locator('#menuStepGenBtn').click();
    await expect(page.locator('#importModal')).toBeVisible();
    await expect(page.locator('#impLoadingOverlay')).toBeHidden();
    await auditSurface(page, `${testInfo.project.name}: Step Generation Modal`, {
      activeContainerSelector: '#importModal',
    });
    // Toggle color mode & switch proposals, then close and reopen twice to verify fresh WebGL canvas (no lost-context crash)
    const colorToggle = page.locator('#impColorModeToggleBtn');
    if (await colorToggle.isVisible()) await colorToggle.click();
    await page.locator('#impBtnCancel').click();
    await expect(page.locator('#importModal')).toBeHidden();

    // Reopen Step Generation a 2nd time after WebGL dispose() + canvas replacement
    await ensureMenuOpen(page);
    await page.locator('#menuStepGenBtn').click();
    await expect(page.locator('#importModal')).toBeVisible();
    await expect(page.locator('#impLoadingOverlay')).toBeHidden();
    await expect(page.locator('#impPreviewCanvas')).toBeVisible();
    const radios = page.locator('#impProposalList [role="radio"]');
    if ((await radios.count()) >= 2) {
      await radios.nth(1).click();
      await radios.nth(0).click();
    }
    await page.locator('#impBtnCancel').click();
    await expect(page.locator('#importModal')).toBeHidden();

    // 3. Model Issues Modal (when visible in menu)
    await ensureMenuOpen(page);
    const errorsBtn = page.locator('#menuErrorsBtn');
    if (await errorsBtn.isVisible()) {
      await errorsBtn.click();
      await expect(page.locator('#errorsModal')).toBeVisible();
      await auditSurface(page, `${testInfo.project.name}: Model Issues Modal`, {
        activeContainerSelector: '#errorsModal',
      });
      await page.locator('#btnCloseErrors').click();
      await expect(page.locator('#errorsModal')).toBeHidden();
    }

    // 4. Destructive Action Confirmation Modal (Close Model -> Cancel, then Confirm)
    await ensureMenuOpen(page);
    await page.locator('#menuCloseModelBtn').click();
    await expect(page.locator('#confirmActionModal')).toBeVisible();
    await auditSurface(page, `${testInfo.project.name}: Confirm Action Modal`, {
      activeContainerSelector: '#confirmActionModal',
    });
    await page.locator('#confirmActionCancel').click();
    await expect(page.locator('#confirmActionModal')).toBeHidden();
    await expect(page.locator('#stageViewport')).toBeVisible();

    await ensureMenuOpen(page);
    await page.locator('#menuCloseModelBtn').click();
    await expect(page.locator('#confirmActionModal')).toBeVisible();
    await page.locator('#confirmActionConfirm').click();
    await expect(page.locator('#confirmActionModal')).toBeHidden();
    await expect(page.locator('#emptyState')).toBeVisible();

    runtime.assertClean(`${testInfo.project.name}: Modals & Confirm Flow`);
  });

  test('Build Progress Bar advances monotonically across absolute steps without restarting per chapter', async ({
    page,
  }, testInfo) => {
    const runtime = await attachRuntimeIssueCollector(page);

    await page.goto('/');
    await uploadLdrFile(page, 'multi-chapter-progress.mpd', MULTI_CHAPTER_MPD);
    const wizard = page.locator('#importWizardModal');
    await expect(wizard).toBeVisible();
    await page.locator('#impWizBtnGenerate').click();
    await expect(wizard).toBeHidden();
    await expect(page.locator('#stageViewport')).toBeVisible();
    await closeMenuOnMobile(page);

    const progressFractions: number[] = [];
    const nextBtn = page.locator('#nextPage');
    for (let guard = 0; guard < 30; guard++) {
      const isStepPage = (await page.locator('#pageFrame [data-step-visual]').count()) > 0;
      if (isStepPage) {
        const bar = page.locator('#pageFrame .biw-progress-bar');
        await expect(bar.first()).toBeVisible();
        const raw = await bar.first().getAttribute('data-progress-fraction');
        expect(raw).not.toBeNull();
        progressFractions.push(Number(raw));
      }
      if (await nextBtn.isDisabled()) break;
      await nextBtn.click();
    }

    // Must span multiple step pages across submodel + main build chapters
    expect(progressFractions.length).toBeGreaterThanOrEqual(2);
    // First step page starts all the way to the left (0.0), final step page reaches 100% (1.0)
    expect(progressFractions[0]).toBe(0);
    expect(progressFractions[progressFractions.length - 1]).toBe(1);
    for (let i = 0; i < progressFractions.length - 1; i++) {
      expect(progressFractions[i]).toBeLessThan(1);
      expect(progressFractions[i + 1]).toBeGreaterThan(progressFractions[i]);
    }

    // Enable 2-Page Spread progress bar from Page Setup modal and verify facing-page segments
    await ensureMenuOpen(page);
    await page.locator('#menuPageSetupBtn').click();
    await expect(page.locator('#pageSetupModal')).toBeVisible();
    await expect(page.locator('#toggleProgressBarSetup')).toHaveCount(0);
    await expect(page.locator('.progress-bar-span-setup-btn').first()).toHaveAttribute('data-progress-bar-span', 'none');
    await expect(page.locator('.progress-bar-span-setup-btn').first()).toHaveText('Off');
    await expect(page.locator('.progress-bar-span-setup-btn[data-progress-bar-span="page"]')).toHaveAttribute('aria-pressed', 'true');
    await page.locator('.progress-bar-span-setup-btn[data-progress-bar-span="none"]').click();
    await expect(page.locator('.progress-bar-span-setup-btn[data-progress-bar-span="none"]')).toHaveAttribute('aria-pressed', 'true');
    await page.locator('.progress-bar-span-setup-btn[data-progress-bar-span="spread"]').click();
    await expect(page.locator('.progress-bar-span-setup-btn[data-progress-bar-span="spread"]')).toHaveAttribute('aria-pressed', 'true');
    await page.locator('#btnClosePageSetup').click();
    await expect(page.locator('#pageSetupModal')).toBeHidden();
    await closeMenuOnMobile(page);

    // Navigate back to first page and walk forward to inspect spread segments
    const prevBtn = page.locator('#prevPage');
    for (let guard = 0; guard < 30; guard++) {
      if (await prevBtn.isDisabled()) break;
      await prevBtn.click();
    }
    const spreadEntries: Array<{ frac: number; seg: string | null }> = [];
    for (let guard = 0; guard < 30; guard++) {
      const isStepPage = (await page.locator('#pageFrame [data-step-visual]').count()) > 0;
      if (isStepPage) {
        const bar = page.locator('#pageFrame .biw-progress-bar').first();
        await expect(bar).toBeVisible();
        spreadEntries.push({
          frac: Number(await bar.getAttribute('data-progress-fraction')),
          seg: await bar.getAttribute('data-progress-segment'),
        });
      }
      if (await nextBtn.isDisabled()) break;
      await nextBtn.click();
    }
    expect(spreadEntries.length).toBeGreaterThanOrEqual(2);
    expect(spreadEntries[0].frac).toBe(0);
    expect(spreadEntries.some((e) => e.seg === 'left')).toBe(true);
    expect(spreadEntries.some((e) => e.seg === 'right')).toBe(true);

    runtime.assertClean(`${testInfo.project.name}: Absolute Step Progress Bar`);
  });

  test('Minifigure Page (Exploded & Sequential + 1:1) and Cached Page Navigation', async ({ page }, testInfo) => {
    const runtime = await attachRuntimeIssueCollector(page);

    await page.goto('/');
    await expect(page.locator('#emptyState')).toBeVisible();
    await uploadLdrFile(page, 'minifig-tower.ldr', CLEAN_MINIFIG_MODEL_LDR);
    const mpSkip = page.locator('#mpBtnSkip');
    const wizard = page.locator('#importWizardModal');
    await Promise.race([
      wizard.waitFor({ state: 'visible' }),
      mpSkip.waitFor({ state: 'visible' }),
    ]);
    if (await mpSkip.isVisible()) {
      await mpSkip.click();
      await expect(wizard).toBeVisible();
    }
    await page.locator('#impWizBtnGenerate').click();
    await expect(wizard).toBeHidden();
    await expect(page.locator('#pageFrame')).toBeVisible();
    await closeMenuOnMobile(page);

    // Navigate to Minifigure 1 (Exploded style by default)
    await page.locator('#nextPage').click();
    await expect(page.locator('#pageLabelText')).toContainText(/Minifigure/i);
    await expect(page.locator('#pageFrame canvas').first()).toBeVisible();
    const expCanvasBox = await page.locator('#pageFrame canvas').first().boundingBox();
    expect(expCanvasBox && expCanvasBox.width > 40 && expCanvasBox.height > 40).toBeTruthy();
    await auditSurface(page, `${testInfo.project.name}: Minifigure Page (Exploded)`, {
      checkWorkspaceChrome: true,
      hasModel: true,
    });

    // Advance to step page and revisit Minifigure 1 to verify cached canvas remounting
    await page.locator('#nextPage').click();
    await expect(page.locator('#pageFrame canvas').first()).toBeVisible();
    await page.locator('#prevPage').click();
    await expect(page.locator('#pageLabelText')).toContainText(/Minifigure/i);
    await expect(page.locator('#pageFrame canvas').first()).toBeVisible();

    // Enable 1:1 reference via Style popover (Minifigure Steps now lives in Step Generation)
    await page.locator('#btnStylePop').click();
    await expect(page.locator('#stylePopover')).toBeVisible();
    await expect(page.locator('#stylePopover .mf-style-btn')).toHaveCount(0);
    const mf1Chk = page.locator('#toggleMinifig1to1');
    if (await mf1Chk.isVisible() && !(await mf1Chk.isChecked())) {
      await mf1Chk.click();
    }
    await page.locator('#btnStylePop').click();
    await expect(page.locator('#stylePopover')).toBeHidden();

    // Switch to Sequential style via Step Generation modal
    await ensureMenuOpen(page);
    await page.locator('#menuStepGenBtn').click();
    await expect(page.locator('#importModal')).toBeVisible();
    const seqBtn = page.locator('#importModal .mf-style-btn[data-mf-style="sequential"]');
    await expect(seqBtn).toBeVisible();
    await seqBtn.click();
    await expect(page.locator('#impBtnAuto')).toHaveText(/Apply Minifigure Steps/i);
    await page.locator('#impBtnAuto').click();
    await expect(page.locator('#importModal')).toBeHidden();

    // Verify Sequential Minifigure page mounts stage + 1:1 canvases cleanly
    await expect(page.locator('#pageLabelText')).toContainText(/Minifigure/i);
    await expect(page.locator('#pageFrame canvas').first()).toBeVisible();
    await auditSurface(page, `${testInfo.project.name}: Minifigure Page (Sequential + 1:1)`, {
      checkWorkspaceChrome: true,
      hasModel: true,
    });

    // Flip forward & back across cached sequential minifig / step pages
    await page.locator('#nextPage').click();
    await expect(page.locator('#pageFrame canvas').first()).toBeVisible();
    await page.locator('#prevPage').click();
    await expect(page.locator('#pageLabelText')).toContainText(/Minifigure/i);
    await expect(page.locator('#pageFrame canvas').first()).toBeVisible();

    // Verify default "Bag / Section" placement and non-destructive switching via Step Generation modal
    await ensureMenuOpen(page);
    await page.locator('#menuStepGenBtn').click();
    await expect(page.locator('#importModal')).toBeVisible();
    const atBeginningBtn = page.locator('#importModal .mf-placement-btn[data-mf-placement="beginning"]');
    const bagSectionBtn = page.locator('#importModal .mf-placement-btn[data-mf-placement="section_start"]');
    const beforePlaceBtn = page.locator('#importModal .mf-placement-btn[data-mf-placement="before_placement"]');
    await expect(page.locator('#importModal .mf-placement-btn')).toHaveCount(3);
    await expect(bagSectionBtn).toHaveAttribute('aria-pressed', 'true');
    // Default "Bag / Section" folds minifigures into their host section color (no standalone Minifigure chip)
    await expect(page.locator('#impProposalList [role="radio"][aria-checked="true"]')).not.toContainText(/Minifigure/i);
    // Switching to "At Beginning" shows a standalone Minifigure color chip
    await atBeginningBtn.click();
    await expect(page.locator('#impProposalList [role="radio"][aria-checked="true"]')).toContainText(/Minifigure/i);
    // Switching to "Before Placing" folds minifigures back into their host section color
    await beforePlaceBtn.click();
    await expect(page.locator('#impProposalList [role="radio"][aria-checked="true"]')).not.toContainText(/Minifigure/i);
    await expect(page.locator('#impBtnAuto')).toHaveText(/Apply Minifigure Steps/i);
    await page.locator('#impBtnAuto').click();
    await expect(page.locator('#importModal')).toBeHidden();
    await expect(page.locator('#pageFrame canvas').first()).toBeVisible();
    await auditSurface(page, `${testInfo.project.name}: Minifigure Placement (Before Placing)`, {
      checkWorkspaceChrome: true,
      hasModel: true,
    });

    runtime.assertClean(`${testInfo.project.name}: Minifigure & Cached Navigation`);
  });

  test('Accessibility semantics and async Interactive 3D HTML export', async ({ page }, testInfo) => {
    const runtime = await attachRuntimeIssueCollector(page);
    await page.goto('/');
    await loadCleanManual(page);

    // Viewport meta must not disable user pinch-zoom
    const viewportContent = await page.locator('meta[name="viewport"]').getAttribute('content');
    expect(viewportContent || '').not.toMatch(/user-scalable\s*=\s*no/i);

    // Skip link & landmarks
    const skipLink = page.locator('#skipToMainLink');
    await expect(skipLink).toHaveAttribute('href', '#workspaceArea');
    await skipLink.focus();
    await skipLink.click();
    await expect(page.locator('#stageViewport')).toBeFocused();

    // Live regions & modal ARIA roles
    await expect(page.locator('#a11yLivePolite')).toHaveAttribute('aria-live', 'polite');
    await expect(page.locator('#a11yLiveAssertive')).toHaveAttribute('aria-live', 'assertive');
    await expect(page.locator('#errorBanner')).toHaveAttribute('role', 'alert');
    await expect(page.locator('#toast')).toHaveAttribute('role', 'status');
    await expect(page.locator('#toast')).toHaveAttribute('aria-live', 'polite');

    // Page nav announces changes via polite live region
    if (await page.locator('#nextPage').isEnabled()) {
      await page.locator('#nextPage').click();
      await expect(page.locator('#a11yLivePolite')).not.toHaveText('', { timeout: 5_000 });
    }

    // Modal focus trap + background inert + focus restoration on Escape
    await ensureMenuOpen(page);
    const settingsBtn = page.locator('#menuSettingsBtn');
    await settingsBtn.focus();
    await settingsBtn.click();
    await expect(page.locator('#settingsModal')).toBeVisible();
    await expect(page.locator('#workspaceArea')).toHaveAttribute('data-a11y-inert', 'true');
    await page.waitForFunction(() => {
      const modal = document.getElementById('settingsModal');
      return Boolean(modal && document.activeElement && modal.contains(document.activeElement));
    });
    await page.keyboard.press('Tab');
    await page.waitForFunction(() => {
      const modal = document.getElementById('settingsModal');
      return Boolean(modal && document.activeElement && modal.contains(document.activeElement));
    });
    await page.keyboard.press('Escape');
    await expect(page.locator('#settingsModal')).toBeHidden();
    await expect(page.locator('#workspaceArea')).not.toHaveAttribute('data-a11y-inert', 'true');

    for (const popoverId of ['#stylePopover', '#exportModal']) {
      await expect(page.locator(popoverId)).toHaveAttribute('role', 'dialog');
    }
    for (const modalId of [
      '#interactiveHtmlPreviewModal',
      '#pageSetupModal',
      '#settingsModal',
      '#shortcutsModal',
      '#bricksLibraryModal',
    ]) {
      await expect(page.locator(modalId)).toHaveAttribute('role', 'dialog');
      await expect(page.locator(modalId)).toHaveAttribute('aria-modal', 'true');
    }
    await expect(page.locator('#confirmActionModal')).toHaveAttribute('role', 'alertdialog');
    await expect(page.locator('#confirmActionModal')).toHaveAttribute('aria-modal', 'true');

    // Preview Interactive 3D Viewer without downloading (must work in-app on iOS & desktop)
    await ensureMenuOpen(page);
    await page.locator('#menuPrintBtn').click();
    await expect(page.locator('#exportModal')).toBeVisible();
    await page.locator('#btnExpNav3dViewer').click();
    await page.locator('#btnPreviewInteractiveHtml').click();
    await expect(page.locator('#interactiveHtmlPreviewModal')).toBeVisible({ timeout: 25_000 });
    await expect(page.locator('#interactiveHtmlPreviewFrame')).toHaveAttribute('src', /^blob:/);
    const previewFrame = page.frameLocator('#interactiveHtmlPreviewFrame');
    await expect(previewFrame.locator('html')).toHaveClass(/js-3d-active/, { timeout: 15_000 });
    await expect(previewFrame.locator('main#mainStage')).toBeVisible();
    await expect(previewFrame.locator('#srStatus')).toHaveAttribute('aria-live', 'polite');
    await expect(previewFrame.locator('#glStage')).toBeVisible();
    await expect(previewFrame.locator('#btnNext')).toBeVisible();
    // Open steps drawer via bottom dock picker and verify ARIA + live 3D preview thumbnails render
    await previewFrame.locator('#btnPagePicker').click();
    await expect(previewFrame.locator('#btnPagePicker')).toHaveAttribute('aria-expanded', 'true');
    await expect(previewFrame.locator('#drawerBackdrop')).toHaveClass(/open/);
    await expect(previewFrame.locator('#drawerList .drawer-item[aria-current="page"]')).toHaveCount(1);
    await expect(previewFrame.locator('#drawerList .drawer-thumb img').first()).toBeVisible({ timeout: 10_000 });
    await previewFrame.locator('#btnCloseDrawer').click();
    await expect(previewFrame.locator('#drawerBackdrop')).not.toHaveClass(/open/);
    await expect(previewFrame.locator('#btnPagePicker')).toHaveAttribute('aria-expanded', 'false');
    await auditSurface(page, `${testInfo.project.name}: Interactive 3D Viewer Preview Modal`);
    await page.locator('#btnCloseInteractiveHtmlPreview').click();
    await expect(page.locator('#interactiveHtmlPreviewModal')).toBeHidden();
    await expect(page.locator('#interactiveHtmlPreviewFrame')).toHaveAttribute('src', 'about:blank');

    // Trigger Interactive 3D HTML export and verify it completes cleanly without hanging
    await page.locator('#btnHeaderExport').click();
    await expect(page.locator('#exportModal')).toBeVisible();
    await page.locator('#btnExpNav3dViewer').click();
    const downloadPromise = page.waitForEvent('download', { timeout: 25_000 });
    await page.locator('#btnExpInteractiveHtml').click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toMatch(/\.html$/i);

    runtime.assertClean(`${testInfo.project.name}: Accessibility & Interactive HTML Export`);
  });

  test('Startup model loading screen appears when restoring last open model and clears cleanly', async ({ page }, testInfo) => {
    const runtime = await attachRuntimeIssueCollector(page);
    await page.goto('/');
    await expect(page.locator('#emptyState')).toBeVisible();
    await expect(page.locator('#startupLoadingScreen')).toBeHidden();

    // Load a model so it is persisted as the last open model
    await loadCleanManual(page);
    const savedHint = await page.evaluate(() => localStorage.getItem('biw.lastModelHint.v1'));
    expect(savedHint).toBeTruthy();
    expect(savedHint).toContain('test-tower');

    // Reload with a deterministic IndexedDB gate so we can audit the startup loading screen without racing
    await page.addInitScript(() => {
      const w = window as unknown as {
        __idbGateReleased?: boolean;
        __idbPendingCallbacks?: Array<() => void>;
        __releaseStartupIdb?: () => void;
      };
      (window as unknown as { __biwStartupCancelRevealMs?: number }).__biwStartupCancelRevealMs = 1000;
      w.__idbGateReleased = !localStorage.getItem('biw.lastModelHint.v1');
      w.__idbPendingCallbacks = [];
      w.__releaseStartupIdb = () => {
        w.__idbGateReleased = true;
        const cbs = w.__idbPendingCallbacks || [];
        w.__idbPendingCallbacks = [];
        for (const fn of cbs) fn();
      };
      const origOpen = indexedDB.open.bind(indexedDB);
      // Keep the REAL IDBOpenDBRequest (the `idb` library requires `instanceof IDBRequest`) and gate only
      // its 'success' delivery, whether registered via onsuccess or addEventListener.
      indexedDB.open = ((name: string, version?: number) => {
        const req = version !== undefined ? origOpen(name, version) : origOpen(name);
        const gate = (deliver: () => void) => {
          if (w.__idbGateReleased) deliver();
          else (w.__idbPendingCallbacks ||= []).push(deliver);
        };
        const origAdd = req.addEventListener.bind(req);
        req.addEventListener = ((type: string, listener: EventListenerOrEventListenerObject, opts?: boolean | AddEventListenerOptions) => {
          if (type !== 'success') return origAdd(type, listener, opts);
          origAdd('success', (ev: Event) => gate(() => (typeof listener === 'function' ? listener.call(req, ev) : listener.handleEvent(ev))), opts);
        }) as typeof req.addEventListener;
        let userSuccess: ((ev: Event) => void) | null = null;
        Object.defineProperty(req, 'onsuccess', {
          configurable: true,
          get: () => userSuccess,
          set: (fn: ((ev: Event) => void) | null) => {
            userSuccess = fn;
            origAdd('success', (ev: Event) => gate(() => { if (userSuccess === fn && fn) fn.call(req, ev); }));
          },
        });
        return req;
      }) as typeof indexedDB.open;
    });

    await page.reload({ waitUntil: 'domcontentloaded' });
    await expect(page.locator('#startupLoadingScreen')).toBeVisible();
    await expect(page.locator('#emptyState')).toBeHidden();
    await expect(page.locator('#startupLoadingScreen')).toHaveAttribute('role', 'status');
    await expect(page.locator('#startupLoadingTitle')).toContainText(/Loading/i);
    await auditSurface(page, `${testInfo.project.name}: Startup Loading Screen`, {
      activeContainerSelector: '#startupLoadingScreen',
    });

    // After a delay (10s in production, shortened here) a Cancel option appears on the loading screen; it hides again once loading completes
    await expect(page.locator('#startupLoadingCancelBtn')).toBeVisible({ timeout: 5_000 });

    // Release IndexedDB and confirm restore finishes cleanly into the manual stage
    await page.evaluate(() => {
      (window as unknown as { __releaseStartupIdb?: () => void }).__releaseStartupIdb?.();
    });
    await expect(page.locator('#stageViewport')).toBeVisible({ timeout: 15_000 });
    await expect(page.locator('#startupLoadingScreen')).toBeHidden();
    await expect(page.locator('#emptyState')).toBeHidden();
    await expect(page.locator('#operationLoadingOverlay')).toBeHidden();
    await expect(page.locator('#startupLoadingCancelBtn')).toBeHidden();
    await expect(page.locator('#operationLoadingOverlay')).toHaveAttribute('role', 'status');
    await expect(page.locator('#operationLoadingOverlay')).toHaveAttribute('aria-live', 'polite');

    // Audit the unified operation loading overlay (including inline Skip & Continue action) on Desktop and Mobile
    await expect(page.locator('#importFetchOverlay')).toHaveCount(0);
    await page.evaluate(() => {
      const ov = document.getElementById('operationLoadingOverlay');
      const title = document.getElementById('opLoadTitle');
      const status = document.getElementById('opLoadStatus');
      const pct = document.getElementById('opLoadPct');
      const bar = document.getElementById('opLoadBar');
      const actions = document.getElementById('opLoadActions');
      if (title) title.textContent = 'Opening test-tower';
      if (status) status.textContent = 'Loaded 12 shapes (24/48)…';
      if (pct) pct.textContent = '73%';
      if (bar) {
        bar.style.width = '73%';
        bar.setAttribute('aria-valuenow', '73');
      }
      if (actions) actions.classList.remove('hidden');
      if (ov) ov.classList.remove('hidden');
    });
    await expect(page.locator('#operationLoadingOverlay')).toBeVisible();
    await expect(page.locator('#opLoadSkipBtn')).toBeVisible();
    await auditSurface(page, `${testInfo.project.name}: Operation Loading Overlay`, {
      activeContainerSelector: '#operationLoadingOverlay',
    });
    await page.evaluate(() => {
      document.getElementById('opLoadActions')?.classList.add('hidden');
      document.getElementById('operationLoadingOverlay')?.classList.add('hidden');
    });
    await expect(page.locator('#operationLoadingOverlay')).toBeHidden();

    // Closing the model clears the startup hint so a fresh reload lands directly on Empty State
    await ensureMenuOpen(page);
    await page.locator('#menuCloseModelBtn').click();
    await expect(page.locator('#confirmActionModal')).toBeVisible();
    await page.locator('#confirmActionConfirm').click();
    await expect(page.locator('#emptyState')).toBeVisible();
    const clearedHint = await page.evaluate(() => localStorage.getItem('biw.lastModelHint.v1'));
    expect(clearedHint).toBeNull();

    await page.reload({ waitUntil: 'domcontentloaded' });
    await expect(page.locator('#emptyState')).toBeVisible();
    await expect(page.locator('#startupLoadingScreen')).toBeHidden();

    runtime.assertClean(`${testInfo.project.name}: Startup Model Loading Screen`);
  });

  test('Step Regeneration warns with 3 choices when parts before a page break change', async ({
    page,
  }, testInfo) => {
    const runtime = await attachRuntimeIssueCollector(page);

    await page.goto('/');
    await uploadLdrFile(page, 'multi-chapter-pb-warn.mpd', MULTI_CHAPTER_MPD);
    const wizard = page.locator('#importWizardModal');
    await expect(wizard).toBeVisible();
    await page.locator('#impWizBtnGenerate').click();
    await expect(wizard).toBeHidden();
    await expect(page.locator('#stageViewport')).toBeVisible();
    await closeMenuOnMobile(page);

    const selectStepById = async (stepId: string | null) => {
      const vis = page.locator(`#pageFrame .step-slot[data-step="${stepId}"] [data-step-visual]`).first();
      const box = await vis.boundingBox();
      await vis.click({ position: { x: 10, y: Math.max(10, Math.round((box?.height ?? 60) - 10)) } });
      await expect(page.locator('#selectionStatusLabel')).toContainText(/Step \d+ selected/);
    };

    // Jump to Step 2 via Pages & Steps Overview (and verify overview no longer has page break buttons)
    await page.locator('#btnPageOverview').click();
    await expect(page.locator('#overviewModal')).toBeVisible();
    await expect(page.locator('#overviewList .ov-step-pin')).toHaveCount(0);
    const step2Row = page.locator('#overviewList .divide-y > div').nth(1);
    await expect(step2Row).toBeVisible();
    const step2Id = await step2Row.getAttribute('data-step-id');
    await step2Row.click();
    await expect(page.locator('#overviewModal')).toBeHidden();

    // Pin a page break after Step 2 via the ⋯ overflow menu
    await selectStepById(step2Id);
    await ensureContextMenuOpen(page);
    await expect(page.locator('#contextOverflowMenu')).toContainText(/Page Break After Step \d+/);
    const stepPageBreakBtn = page.locator('#menuPageBreakBtn');
    await expect(stepPageBreakBtn).toBeVisible();
    await expect(stepPageBreakBtn).not.toBeChecked();
    await stepPageBreakBtn.click();
    await ensureContextMenuOpen(page);
    await expect(page.locator('#menuPageBreakBtn')).toBeChecked();
    await auditSurface(page, `${testInfo.project.name}: Step Overflow Menu (Page Break On)`, {
      activeContainerSelector: '#contextOverflowMenu',
    });
    await closeContextMenuOnMobile(page);

    // Open Step Generation and switch to Keep Existing File Steps (changes parts before Step 2)
    await ensureMenuOpen(page);
    await page.locator('#menuStepGenBtn').click();
    await expect(page.locator('#importModal')).toBeVisible();
    await expect(page.locator('#impBtnAuto')).toHaveText('Regenerate');
    await expect(page.locator('#impActionNotice')).toBeVisible();
    await expect(page.locator('#impActionNotice')).toHaveAttribute('data-tone', 'neutral');
    await expect(page.locator('#impActionNotice svg')).toHaveCount(0);
    await expect(page.locator('#impActionNotice')).toHaveText('Regenerating clears step-specific overrides (Undo is available).');
    await page.locator('#impMethodKeepBtn').click();
    await page.locator('#impBtnAuto').click();

    // 3-choice warning dialog should appear with Cancel, Proceed & Keep Page Breaks, and Proceed & Remove Page Breaks
    const modal = page.locator('#confirmActionModal');
    await expect(modal).toBeVisible();
    await expect(page.locator('#confirmActionTitle')).toContainText(/page break/i);
    await expect(page.locator('#confirmActionCancel')).toBeVisible();
    await expect(page.locator('#confirmActionSecondary')).toBeVisible();
    await expect(page.locator('#confirmActionSecondary')).toHaveText('Proceed & Keep Page Breaks');
    await expect(page.locator('#confirmActionConfirm')).toBeVisible();
    await expect(page.locator('#confirmActionConfirm')).toHaveText('Proceed & Remove Page Breaks');
    await auditSurface(page, `${testInfo.project.name}: Step Regeneration Page Break Warning`, {
      activeContainerSelector: '#confirmActionModal',
    });

    // 1) Cancel keeps #importModal open and leaves the manual unchanged
    await page.locator('#confirmActionCancel').click();
    await expect(modal).toBeHidden();
    await expect(page.locator('#importModal')).toBeVisible();

    // 2) Proceed & Keep Page Breaks applies regeneration and keeps the page break active
    await page.locator('#impBtnAuto').click();
    await expect(modal).toBeVisible();
    await page.locator('#confirmActionSecondary').click();
    await expect(modal).toBeHidden();
    await expect(page.locator('#importModal')).toBeHidden();

    // Verify the page break was preserved (remapped to Step 2 in Keep File Steps)
    await page.locator('#btnPageOverview').click();
    await expect(page.locator('#overviewModal')).toBeVisible();
    const remappedRow = page.locator('#overviewList .divide-y > div').nth(1);
    const remappedStepId = await remappedRow.getAttribute('data-step-id');
    await remappedRow.click();
    await expect(page.locator('#overviewModal')).toBeHidden();
    await selectStepById(remappedStepId);
    await ensureContextMenuOpen(page);
    await expect(page.locator('#menuPageBreakBtn')).toBeChecked();
    await closeContextMenuOnMobile(page);

    // 3) Switching back to Auto-Step and choosing Proceed & Remove Page Breaks clears all page breaks
    await ensureMenuOpen(page);
    await page.locator('#menuStepGenBtn').click();
    await expect(page.locator('#importModal')).toBeVisible();
    await page.locator('#impStepGenSection button[data-step-method="auto"]').click();
    await page.locator('#impBtnAuto').click();
    await expect(modal).toBeVisible();
    await page.locator('#confirmActionConfirm').click();
    await expect(modal).toBeHidden();
    await expect(page.locator('#importModal')).toBeHidden();

    await page.locator('#btnPageOverview').click();
    await expect(page.locator('#overviewModal')).toBeVisible();
    const restoredRow = page.locator('#overviewList .divide-y > div').nth(1);
    const restoredStepId = await restoredRow.getAttribute('data-step-id');
    await restoredRow.click();
    await expect(page.locator('#overviewModal')).toBeHidden();
    await selectStepById(restoredStepId);
    await ensureContextMenuOpen(page);
    await expect(page.locator('#menuPageBreakBtn')).not.toBeChecked();
    await expect(page.locator('#menuClearBreaksBtn')).toHaveCount(0);
    await closeContextMenuOnMobile(page);

    runtime.assertClean(`${testInfo.project.name}: Step Regeneration Page Break Warning`);
  });

  test('Step Editor bag markers and bag-driven Build Roadmap', async ({ page }, testInfo) => {
    const runtime = await attachRuntimeIssueCollector(page);

    await page.goto('/');
    await loadCleanManual(page);
    await closeMenuOnMobile(page);

    // Jump to a middle step via Pages & Steps Overview
    await page.locator('#btnPageOverview').click();
    await expect(page.locator('#overviewModal')).toBeVisible();
    await expect(page.locator('#btnOverviewRangeMode')).toHaveText('Select');
    const stepRows = page.locator('#overviewList [data-abs-step]');
    const rowCount = await stepRows.count();
    const targetRow = stepRows.nth(Math.min(2, Math.max(0, rowCount - 1)));
    const targetStepId = await targetRow.getAttribute('data-step-id');
    await targetRow.click();
    await expect(page.locator('#overviewModal')).toBeHidden();

    // Open Step context menu and toggle a Bag start
    const targetStepVisual = page.locator(`#pageFrame .step-slot[data-step="${targetStepId}"] [data-step-visual]`).first();
    const targetBox = await targetStepVisual.boundingBox();
    await targetStepVisual.click({ position: { x: 10, y: Math.max(10, Math.round((targetBox?.height ?? 60) - 10)) } });
    await ensureContextMenuOpen(page);
    const menuBagBreakBtn = page.locator('#menuBagBreakBtn');
    await expect(menuBagBreakBtn).toBeVisible();
    await expect(menuBagBreakBtn).not.toBeChecked();
    await menuBagBreakBtn.click();
    await ensureContextMenuOpen(page);
    await expect(page.locator('#menuBagBreakBtn')).toBeChecked();
    await expect(page.locator('#contextOverflowMenu')).toContainText('Bag 2');
    await closeContextMenuOnMobile(page);

    // Enable Build Roadmap in Page Setup and navigate to it via Pages & Steps
    await ensureMenuOpen(page);
    await page.locator('#menuPageSetupBtn').click();
    await expect(page.locator('#pageSetupModal')).toBeVisible();
    const rmChk = page.locator('#toggleShowBuildRoadmap');
    if (!(await rmChk.isChecked())) await rmChk.click();
    await page.locator('#btnClosePageSetup').click();
    await expect(page.locator('#pageSetupModal')).toBeHidden();
    await closeMenuOnMobile(page);

    await page.locator('#btnPageOverview').click();
    await expect(page.locator('#overviewModal')).toBeVisible();
    const roadmapRow = page.locator('#overviewList').getByText('Build Roadmap', { exact: false }).first();
    await expect(roadmapRow).toBeVisible();
    await roadmapRow.click();
    await expect(page.locator('#overviewModal')).toBeHidden();
    await expect(page.locator('#pageFrame canvas, #pageFrame img')).toHaveCount(2);
    await expect(page.locator('#pageFrame canvas, #pageFrame img').first()).toBeVisible();
    await expect(page.locator('#pageFrame canvas, #pageFrame img').nth(1)).toBeVisible();
    await auditSurface(page, `${testInfo.project.name}: Bag Build Roadmap`);

    runtime.assertClean(`${testInfo.project.name}: Step Editor Bags & Build Roadmap`);
  });

  test('Hash URL routing addresses manual pages and app views with reload stability and fallback', async ({
    page,
  }, testInfo) => {
    const runtime = await attachRuntimeIssueCollector(page);

    // 1. Standalone app view URL on empty state opens Settings directly
    await page.goto('/#/settings');
    await expect(page.locator('#settingsModal')).toBeVisible();
    await page.locator('#btnCloseSettings').click();
    await expect(page.locator('#settingsModal')).toBeHidden();
    expect(await page.evaluate(() => window.location.hash)).toBe('');

    // 2. Import a model and verify hash updates on page navigation & modal open
    await uploadLdrFile(page, 'url-route-test.mpd', MULTI_CHAPTER_MPD);
    const wizard = page.locator('#importWizardModal');
    await expect(wizard).toBeVisible();
    await page.locator('#impWizBtnGenerate').click();
    await expect(wizard).toBeHidden();
    await expect(page.locator('#stageViewport')).toBeVisible();
    await closeMenuOnMobile(page);

    expect(await page.evaluate(() => window.location.hash)).toBe('#/cover');

    // Verify Safari double-tap-to-zoom is disabled globally & on nav buttons while stage retains touch-action: none
    const touchActions = await page.evaluate(() => ({
      html: getComputedStyle(document.documentElement).touchAction,
      body: getComputedStyle(document.body).touchAction,
      nextPage: getComputedStyle(document.getElementById('nextPage')!).touchAction,
      prevPage: getComputedStyle(document.getElementById('prevPage')!).touchAction,
      stage: getComputedStyle(document.getElementById('stageViewport')!).touchAction,
    }));
    expect(touchActions.html).toBe('manipulation');
    expect(touchActions.body).toBe('manipulation');
    expect(touchActions.nextPage).toBe('manipulation');
    expect(touchActions.prevPage).toBe('manipulation');
    expect(touchActions.stage).toBe('none');

    // Navigate to Page 2 and confirm URL updates to #/page/2
    await page.locator('#nextPage').click();
    await expect.poll(() => page.evaluate(() => window.location.hash)).toBe('#/page/2');

    // Reloading at #/page/2 restores the manual via cached snapshot directly onto Page 2
    await page.reload({ waitUntil: 'domcontentloaded' });
    await expect(page.locator('#stageViewport')).toBeVisible();
    expect(await page.evaluate(() => window.location.hash)).toBe('#/page/2');

    // Composed URL (#/page/2?view=settings) opens Settings over Page 2 on direct load
    await page.goto('/#/page/2?view=settings');
    await expect(page.locator('#stageViewport')).toBeVisible();
    await expect(page.locator('#settingsModal')).toBeVisible();
    await page.locator('#btnCloseSettings').click();
    await expect(page.locator('#settingsModal')).toBeHidden();
    expect(await page.evaluate(() => window.location.hash)).toBe('#/page/2');

    // Interactive 3D Preview URL (#/page/2?view=preview) launches fullscreen preview and closes cleanly back to #/page/2
    await page.goto('/#/page/2?view=preview');
    await expect(page.locator('#interactiveHtmlPreviewModal')).toBeVisible({ timeout: 30000 });
    expect(await page.evaluate(() => window.location.hash)).toBe('#/page/2?view=preview');
    await page.locator('#btnCloseInteractiveHtmlPreview').click();
    await expect(page.locator('#interactiveHtmlPreviewModal')).toBeHidden();
    await expect.poll(() => page.evaluate(() => window.location.hash)).toBe('#/page/2');

    // Out-of-range hash falls back cleanly without crashing
    await page.goto('/#/page/9999');
    await expect(page.locator('#stageViewport')).toBeVisible();

    runtime.assertClean(`${testInfo.project.name}: Hash URL Routing`);
  });

  test('Clicking links in the editor document (including cover BIW links) opens an Are You Sure confirmation dialog', async ({
    page,
  }, testInfo) => {
    const runtime = await attachRuntimeIssueCollector(page);

    await page.goto('/');
    await uploadLdrFile(page, 'cover-link-confirm.mpd', MULTI_CHAPTER_MPD);
    const wizard = page.locator('#importWizardModal');
    await expect(wizard).toBeVisible();
    await page.locator('#impWizBtnGenerate').click();
    await expect(wizard).toBeHidden();
    await expect(page.locator('#stageViewport')).toBeVisible();
    await closeMenuOnMobile(page);

    // Spy on window.open so confirming a link never opens an external site during CI
    await page.evaluate(() => {
      const calls: Array<{ url: string; target?: string; features?: string }> = [];
      (window as unknown as Record<string, unknown>).__openedLinks = calls;
      window.open = ((url?: string | URL, target?: string, features?: string) => {
        calls.push({ url: String(url || ''), target, features });
        return null;
      }) as typeof window.open;
    });

    const modal = page.locator('#confirmActionModal');
    const title = page.locator('#confirmActionTitle');
    const message = page.locator('#confirmActionMessage');

    // 1. Front Cover BIW editor link -> shows calm confirmation dialog; Cancel does not open link
    const frontCoverLink = page.locator('#pageFrame a[data-cover-link="true"]');
    await expect(frontCoverLink).toBeVisible();
    await frontCoverLink.click();
    await expect(modal).toBeVisible();
    await expect(title).toContainText('Open Brick Instruction Works in new tab?');
    await expect(message).toContainText('cindercube.net/brickworks');
    await expect(page.locator('#confirmActionConfirm')).toHaveText('Confirm');
    await auditSurface(page, `${testInfo.project.name}: Document Link Confirm Modal`, {
      activeContainerSelector: '#confirmActionModal',
    });
    await page.locator('#confirmActionCancel').click();
    await expect(modal).toBeHidden();
    expect(await page.evaluate(() => ((window as unknown as Record<string, unknown>).__openedLinks as unknown[]).length)).toBe(0);

    // 2. Back Cover BIW editor link -> shows confirmation dialog; Open Link opens target URL
    await page.goto('/#/back');
    const backCoverLink = page.locator('#pageFrame a[data-cover-link="true"]');
    await expect(backCoverLink).toBeVisible();
    await backCoverLink.click();
    await expect(modal).toBeVisible();
    await expect(title).toContainText('Brick Instruction Works');
    await page.locator('#confirmActionConfirm').click();
    await expect(modal).toBeHidden();

    const openedAfterBack = await page.evaluate(
      () => (window as unknown as Record<string, unknown>).__openedLinks as Array<{ url: string; target?: string; features?: string }>,
    );
    expect(openedAfterBack).toHaveLength(1);
    expect(openedAfterBack[0].url).toContain('cindercube.net/brickworks');
    expect(openedAfterBack[0].target).toBe('_blank');
    expect(openedAfterBack[0].features).toContain('noopener');

    // 3. Any generic link inside #pageFrame also triggers the confirmation dialog
    await page.evaluate(() => {
      const frame = document.getElementById('pageFrame');
      if (!frame) return;
      const a = document.createElement('a');
      a.id = 'testGenericDocLink';
      a.href = 'https://example.com/build-notes';
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.textContent = 'Build Notes';
      a.style.position = 'absolute';
      a.style.top = '50%';
      a.style.left = '50%';
      a.style.transform = 'translate(-50%, -50%)';
      a.style.zIndex = '30';
      frame.appendChild(a);
    });
    await page.locator('#testGenericDocLink').click();
    await expect(modal).toBeVisible();
    await expect(title).toHaveText('Open Build Notes in new tab?');
    await expect(message).toHaveText('https://example.com/build-notes');
    await page.locator('#confirmActionConfirm').click();
    await expect(modal).toBeHidden();

    const openedAfterGeneric = await page.evaluate(
      () => (window as unknown as Record<string, unknown>).__openedLinks as Array<{ url: string; target?: string }>,
    );
    expect(openedAfterGeneric).toHaveLength(2);
    expect(openedAfterGeneric[1].url).toBe('https://example.com/build-notes');

    runtime.assertClean(`${testInfo.project.name}: Document Link Confirm Dialog`);
  });

  test('3D LDraw Brick Separator Guide Page (Desktop + Mobile)', async ({ page }, testInfo) => {
    const runtime = await attachRuntimeIssueCollector(page);
    await page.goto('/');
    await loadCleanManual(page);

    // Enable Brick Separator Guide and disable wordless mode so panel titles & captions are visible
    await page.evaluate(() => {
      const chk = document.getElementById('toggleShowBrickSeparator') as HTMLInputElement | null;
      if (chk && !chk.checked) {
        chk.checked = true;
        chk.dispatchEvent(new Event('change', { bubbles: true }));
      }
      const wl = document.getElementById('toggleWordlessMode') as HTMLInputElement | null;
      if (wl && wl.checked) {
        wl.checked = false;
        wl.dispatchEvent(new Event('change', { bubbles: true }));
      }
    });

    // Navigate from cover (page 1) to the Brick Separator Guide page (page 2)
    while (await page.locator('#prevPage').isEnabled()) {
      await page.locator('#prevPage').click();
    }
    await page.locator('#nextPage').click();

    const frame = page.locator('#pageFrame');
    await expect(frame).toContainText('Brick Separator Guide');
    await expect(frame).toContainText('Lift Plates');
    await expect(frame).toContainText('Pry Tiles');
    await expect(frame).toContainText('Push Axles');
    await expect(frame).toContainText('Separate Below');
    await expect(frame).not.toContainText('1. Lift Plates');
    await expect(frame).not.toContainText('2. Pry Tiles');
    await expect(frame).not.toContainText('3. Push Axles');
    await expect(frame).not.toContainText('4. Separate Below');

    // All 4 panels must render as 3D canvases/images (not 2D SVG illustrations)
    await expect(frame.locator('canvas, img')).toHaveCount(4);
    await expect(frame.locator('svg')).toHaveCount(0);

    await auditSurface(page, `${testInfo.project.name}: Brick Separator Guide (3D LDraw)`, {
      activeContainerSelector: '#pageFrame',
      checkWorkspaceChrome: true,
      hasModel: true,
    });

    // Re-enable wordless mode and verify the 4 panels render without standalone step numbers
    await page.evaluate(() => {
      const wl = document.getElementById('toggleWordlessMode') as HTMLInputElement | null;
      if (wl && !wl.checked) {
        wl.checked = true;
        wl.dispatchEvent(new Event('change', { bubbles: true }));
      }
    });
    const gridText = await frame.locator('.grid').innerText();
    expect(gridText.trim()).toBe('');
    await expect(frame.locator('canvas, img')).toHaveCount(4);

    runtime.assertClean(`${testInfo.project.name}: Brick Separator Guide (3D LDraw)`);
  });

  test('Installable PWA manifest, icons, service worker, and minimal Install App menu item', async ({ page }, testInfo) => {
    const runtime = await attachRuntimeIssueCollector(page);
    await page.goto('/');
    await expect(page.locator('#emptyState')).toBeVisible();

    // Verify manifest link, apple-touch-icon, manifest JSON, icons, and generated sw.js resolve cleanly
    const manifestHref = await page.locator('link[rel="manifest"]').getAttribute('href');
    expect(manifestHref).toBe('./site.webmanifest');
    const appleIconHref = await page.locator('link[rel="apple-touch-icon"]').getAttribute('href');
    expect(appleIconHref).toBe('./apple-touch-icon.png');

    const manifestResp = await page.request.get('/site.webmanifest');
    expect(manifestResp.status()).toBe(200);
    const manifest = await manifestResp.json();
    expect(manifest.name).toBe('Brick Instruction Works');
    expect(manifest.display).toBe('standalone');
    expect(manifest.start_url).toBe('./');
    for (const icon of manifest.icons as Array<{ src: string }>) {
      const iconPath = icon.src.replace(/^\.\//, '/');
      const iconResp = await page.request.get(iconPath);
      expect(iconResp.status(), `Icon ${iconPath} should return 200`).toBe(200);
    }

    const swResp = await page.request.get('/sw.js');
    expect(swResp.status()).toBe(200);
    const swText = await swResp.text();
    expect(swText).toContain('PRECACHE_URLS');
    expect(swText).toContain('parts-chunks/');

    // Ensure menu is open and verify Install App button stays hidden until beforeinstallprompt fires
    await ensureMenuOpen(page);
    const installBtn = page.locator('#menuInstallAppBtn');
    await expect(installBtn).toBeHidden();

    // Simulate beforeinstallprompt -> button appears cleanly inside menu footer with no overflow/clipping
    await page.evaluate(() => {
      const ev = new Event('beforeinstallprompt', { cancelable: true }) as Event & {
        prompt?: () => Promise<void>;
        userChoice?: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
      };
      ev.prompt = async () => {};
      ev.userChoice = Promise.resolve({ outcome: 'dismissed', platform: 'web' });
      window.dispatchEvent(ev);
    });
    await expect(installBtn).toBeVisible();
    await auditSurface(page, `${testInfo.project.name}: Menu with Install App button`, {
      activeContainerSelector: '#menuDrawerPanel',
      checkWorkspaceChrome: false,
      hasModel: false,
    });

    // Simulate appinstalled -> button hides again
    await page.evaluate(() => {
      window.dispatchEvent(new Event('appinstalled'));
    });
    await expect(installBtn).toBeHidden();

    // iOS standalone PWA top status strip exists in DOM
    await expect(page.locator('#iosPwaStatusStrip')).toHaveCount(1);

    // Simulate iPhone safe-area insets on mobile and verify bottom dock, top chrome,
    // and bottom-sheet dialog footers stay clear of curved display corners & home indicator.
    if (testInfo.project.name === 'mobile') {
      await closeMenuOnMobile(page);
      await loadCleanManual(page);
      await page.evaluate(() => {
        document.documentElement.style.setProperty('--safe-top', '47px');
        document.documentElement.style.setProperty('--safe-bottom', '34px');
      });

      const chromeMetrics = await page.evaluate(() => {
        const vh = window.innerHeight;
        const header = document.getElementById('menuHeaderBar')?.getBoundingClientRect();
        const topRight = document.getElementById('topRightPills')?.getBoundingClientRect();
        const dock = document.getElementById('bottomDock')?.getBoundingClientRect();
        return {
          headerTop: header ? header.top : -1,
          topRightTop: topRight ? topRight.top : -1,
          dockBottomGap: dock ? vh - dock.bottom : -1,
        };
      });
      expect(chromeMetrics.headerTop).toBeGreaterThanOrEqual(58);
      expect(chromeMetrics.topRightTop).toBeGreaterThanOrEqual(58);
      expect(chromeMetrics.dockBottomGap).toBeGreaterThanOrEqual(33);

      // Open Settings bottom-sheet dialog and verify its footer Done button clears the 34px bottom safe area
      await ensureMenuOpen(page);
      await page.locator('#menuSettingsBtn').click();
      await expect(page.locator('#settingsModal')).toBeVisible();
      const dialogBottomGap = await page.evaluate(() => {
        const vh = window.innerHeight;
        const btn = document.getElementById('settingsDoneBtn')?.getBoundingClientRect();
        return btn ? vh - btn.bottom : -1;
      });
      expect(dialogBottomGap).toBeGreaterThanOrEqual(44);
      await page.locator('#btnCloseSettings').click();
      await expect(page.locator('#settingsModal')).toBeHidden();

      await page.evaluate(() => {
        document.documentElement.style.removeProperty('--safe-top');
        document.documentElement.style.removeProperty('--safe-bottom');
      });
    }

    runtime.assertClean(`${testInfo.project.name}: Installable PWA`);
  });

  test('Partial / subsection step regeneration: Pages & Steps selection, edited-step policies, and Step Generation round-trip', async ({ page }, testInfo) => {
    const runtime = await attachRuntimeIssueCollector(page);
    await page.goto('/');
    await loadCleanManual(page);

    // 1) Open Pages & Steps and verify how many steps exist
    await page.locator('#btnPageOverview').click();
    await expect(page.locator('#overviewModal')).toBeVisible();
    const stepRows = page.locator('#overviewList [data-abs-step]');
    const totalSteps = await stepRows.count();
    expect(totalSteps).toBeGreaterThanOrEqual(3);

    // Jump to step 3 and add a page break so step 3 is recognized as manually edited
    const step3Row = page.locator('#overviewList [data-abs-step="3"]');
    const step3Id = await step3Row.getAttribute('data-step-id');
    await step3Row.click();
    await expect(page.locator('#overviewModal')).toBeHidden();
    // Select step 3 slot and toggle page break via ⋯ overflow menu
    const stepVis = page.locator(`#pageFrame .step-slot[data-step="${step3Id}"] [data-step-visual]`).first();
    await expect(stepVis).toBeVisible();
    const visBox = await stepVis.boundingBox();
    await stepVis.click({ position: { x: 10, y: Math.max(10, Math.round((visBox?.height ?? 60) - 10)) } });
    await expect(page.locator('#selectionStatusLabel')).toContainText(/Step \d+ selected/);
    await ensureContextMenuOpen(page);
    const pbToggle = page.locator('#menuPageBreakBtn');
    await expect(pbToggle).toBeVisible();
    await pbToggle.click();

    // 2) Reopen Pages & Steps -> verify Edited badge, Select mode, To End, and Regenerate Steps
    await page.locator('#btnPageOverview').click();
    await expect(page.locator('#overviewModal')).toBeVisible();
    await expect(page.locator('#overviewList [data-abs-step="3"]')).toContainText('Edited');

    await page.locator('#btnOverviewRangeMode').click();
    await expect(page.locator('#overviewRangeBar')).toBeVisible();
    await page.locator('#overviewList [data-abs-step="1"]').click();
    await expect(page.locator('#btnOverviewRangeToEnd')).toBeEnabled();
    await page.locator('#btnOverviewRangeToEnd').click();
    await expect(page.locator('#btnOverviewRangeRegen')).toBeEnabled();

    await auditSurface(page, `${testInfo.project.name}: Pages & Steps Selection Bar`, {
      activeContainerSelector: '#overviewModal',
    });

    // 3) Click Regenerate Steps -> opens Step Generation with Selected Steps scope & edited-step policies
    await page.locator('#btnOverviewRangeRegen').click();
    await expect(page.locator('#importModal')).toBeVisible({ timeout: 15000 });
    await expect(page.locator('#impLoadingOverlay')).toBeHidden({ timeout: 15000 });
    await expect(page.locator('#impScopeSection')).toBeVisible();
    await expect(page.locator('#impScopeSelectedBtn')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('#impStepGenSection')).toBeVisible();
    await expect(page.locator('#impStepGenSection button[data-step-method="auto"]')).toHaveAttribute('aria-checked', 'true');
    await expect(page.locator('#impStepGenSection button[data-step-pacing="standard"]')).toHaveAttribute('aria-checked', 'true');
    // Switching to Layer-by-Layer and Detailed keeps pacing visible; switching to File Steps hides pacing & Section Generation
    await page.locator('#impStepGenSection button[data-step-method="layer_by_layer"]').click();
    await expect(page.locator('#impStepGenSection button[data-step-method="layer_by_layer"]')).toHaveAttribute('aria-checked', 'true');
    await page.locator('#impStepGenSection button[data-step-pacing="detailed"]').click();
    await expect(page.locator('#impStepGenSection button[data-step-pacing="detailed"]')).toHaveAttribute('aria-checked', 'true');
    await page.locator('#impStepGenSection button[data-step-method="keep"]').click();
    await expect(page.locator('#impStepPacingWrap')).toBeHidden();
    await expect(page.locator('#impSectionOrgWrap')).toBeHidden();
    await page.locator('#impStepGenSection button[data-step-method="auto"]').click();
    await expect(page.locator('#impStepPacingWrap')).toBeVisible();
    await expect(page.locator('#impEditedPolicyWrap')).toBeVisible();
    await expect(page.locator('#impEditedPolicyBtns button[data-edited-policy="stop_before_first"]')).toBeVisible();
    await expect(page.locator('#impEditedPolicyBtns button[data-edited-policy="overwrite"]')).toBeVisible();

    await auditSurface(page, `${testInfo.project.name}: Step Generation Selected Steps Scope`, {
      activeContainerSelector: '#importModal',
    });

    // 4) Round-trip through Choose Steps picker
    await page.locator('#impChooseStepsBtn').click();
    await expect(page.locator('#overviewModal')).toBeVisible();
    await expect(page.locator('#btnOverviewRangePickerConfirm')).toBeVisible();
    await expect(page.locator('#btnOverviewRangePickerConfirm')).toBeEnabled();
    await page.locator('#btnOverviewRangePickerConfirm').click();
    await expect(page.locator('#overviewModal')).toBeHidden();
    await expect(page.locator('#importModal')).toBeVisible();

    // 5) Toggle Overwrite -> verify inline neutral notice appears, then switch back to Stop before #3
    await page.locator('#impEditedPolicyBtns button[data-edited-policy="overwrite"]').click();
    await expect(page.locator('#impActionNotice')).toBeVisible();
    await expect(page.locator('#impActionNotice')).toHaveAttribute('data-tone', 'neutral');
    await page.locator('#impEditedPolicyBtns button[data-edited-policy="stop_before_first"]').click();
    await expect(page.locator('#impActionNotice')).toBeHidden();

    // 6) Execute partial regeneration (only steps before edited step #4)
    await page.locator('#impBtnAuto').click();
    await expect(page.locator('#importModal')).toBeHidden({ timeout: 15000 });

    // Verify manual still renders cleanly and edited step's page break was preserved
    await page.locator('#btnPageOverview').click();
    await expect(page.locator('#overviewModal')).toBeVisible();
    await expect(page.locator('#overviewList')).toContainText('Edited');
    await page.locator('#btnCloseOverview').click();
    await expect(page.locator('#overviewModal')).toBeHidden();

    // 7) Open Settings -> Debug Report and verify sequential log contains import, modification, and partial step regeneration
    await ensureMenuOpen(page);
    await page.locator('#menuSettingsBtn').click();
    await expect(page.locator('#settingsModal')).toBeVisible();
    await page.locator('#btnSettingsDebugReport').scrollIntoViewIfNeeded();
    await page.locator('#btnSettingsDebugReport').click();
    await expect(page.locator('#debugReportModal')).toBeVisible();
    const reportText = await page.locator('#debugReportOutput').innerText();
    expect(reportText).toContain('Device:');
    expect(reportText).toContain('OS:');
    expect(reportText).toContain('Browser:');
    expect(reportText).toContain('Orientation:');
    expect(reportText).toContain('IMPORT');
    expect(reportText).toContain('Import Settings:');
    expect(reportText).toContain('MODIFICATION');
    expect(reportText).toContain('PARTIAL STEP REGENERATION');
    expect(reportText).toContain('Pages:');
    expect(reportText.indexOf('IMPORT')).toBeLessThan(reportText.indexOf('PARTIAL STEP REGENERATION'));
    await auditSurface(page, `${testInfo.project.name}: Debug Report Modal (Post-Import)`, {
      activeContainerSelector: '#debugReportModal',
    });
    const openedGithubUrl = await page.evaluate(() => {
      let captured = '';
      const origOpen = window.open;
      (window as any).open = (url: string) => { captured = String(url || ''); return null; };
      try {
        document.getElementById('btnDebugReportGitHub')?.click();
      } finally {
        window.open = origOpen;
      }
      return captured;
    });
    const ghParsed = new URL(openedGithubUrl);
    expect(ghParsed.origin + ghParsed.pathname).toBe('https://github.com/star4z/Brick-Instruction-Creator/issues/new');
    expect(ghParsed.searchParams.get('labels')).toBe('bug');
    expect(ghParsed.searchParams.get('title')).toBe('[Bug]: ');
    const ghBody = ghParsed.searchParams.get('body') || '';
    expect(ghBody).toContain('### What happened?');
    expect(ghBody).toContain('- **Model / File Type:** LDraw (.ldr / .mpd)');
    expect(ghBody).toMatch(/- \*\*Browser & Device:\*\* .+ on .+/);
    expect(ghBody).toContain('PARTIAL STEP REGENERATION');
    await page.locator('#btnBackDebugReportSettings').click();
    await expect(page.locator('#debugReportModal')).toBeHidden();
    await expect(page.locator('#settingsModal')).toBeVisible();
    await page.locator('#btnCloseSettings').click();
    await expect(page.locator('#settingsModal')).toBeHidden();

    runtime.assertClean(`${testInfo.project.name}: Partial Step Regeneration`);
  });

  test('Quick Bug Capture Setting and Floating Bug Button (Copy Report & GitHub Modes)', async ({ page }, testInfo) => {
    const runtime = await attachRuntimeIssueCollector(page);
    await page.goto('/');

    // Hidden by default when setting is Off
    const bugBtn = page.locator('#btnDebugCapture');
    await expect(bugBtn).toBeHidden();

    // Load a manual so bottom navigation dock is visible
    await loadCleanManual(page);
    await expect(bugBtn).toBeHidden();

    // Open Settings -> Debug Report -> enable Copy Report mode
    await ensureMenuOpen(page);
    await page.locator('#menuSettingsBtn').click();
    await expect(page.locator('#settingsModal')).toBeVisible();
    const copyModeBtn = page.locator('[data-settings-debug-capture="copy"]');
    await copyModeBtn.scrollIntoViewIfNeeded();
    await expect(page.locator('[data-settings-debug-capture="off"]')).toHaveAttribute('aria-pressed', 'true');
    await copyModeBtn.click();
    await expect(copyModeBtn).toHaveAttribute('aria-pressed', 'true');

    // Floating bug button is immediately visible even while Settings modal is open
    await expect(bugBtn).toBeVisible();
    await expect(bugBtn).toHaveAttribute('data-mode', 'copy');

    // Close Settings and verify placement on the live workspace (clear of bottomDock and docked menu)
    await page.locator('#btnCloseSettings').click();
    await expect(page.locator('#settingsModal')).toBeHidden();
    await expect(bugBtn).toBeVisible();

    const btnBox = await bugBtn.boundingBox();
    const dockBox = await page.locator('#bottomDock').boundingBox();
    expect(btnBox).not.toBeNull();
    expect(dockBox).not.toBeNull();
    // Clearly above the bottom navigation dock (no overlap)
    expect(btnBox!.y + btnBox!.height).toBeLessThanOrEqual(dockBox!.y - 8);
    // On desktop when side menu is docked, clear of the docked side menu panel
    const isDocked = await page.locator('#workspaceArea').getAttribute('data-menu-docked');
    if (isDocked === 'true') {
      const drawerBox = await page.locator('#menuDrawer').boundingBox();
      expect(drawerBox).not.toBeNull();
      expect(btnBox!.x).toBeGreaterThanOrEqual(drawerBox!.x + drawerBox!.width);
    }

    await auditSurface(page, `${testInfo.project.name}: Manual Workspace with Quick Bug Capture Enabled`);

    // Spy on clipboard.writeText, clipboard.write, and window.open inside the page
    await page.evaluate(() => {
      (window as any).__capturedClipboard = [];
      (window as any).__capturedClipboardImages = [];
      (window as any).__capturedOpenedUrls = [];
      Object.defineProperty(navigator, 'clipboard', {
        configurable: true,
        value: {
          writeText: async (text: string) => {
            (window as any).__capturedClipboard.push(text);
          },
          write: async (items: ClipboardItem[]) => {
            for (const item of items) {
              if (item.types.includes('image/png')) {
                const blob = await item.getType('image/png');
                const buf = new Uint8Array(await blob.arrayBuffer());
                (window as any).__capturedClipboardImages.push({
                  size: buf.length,
                  magic: Array.from(buf.slice(0, 4)),
                });
              }
            }
          },
        },
      });
      (window as any).open = (url: string) => {
        (window as any).__capturedOpenedUrls.push(String(url || ''));
        return null;
      };
    });

    // Click bug button in Copy Report mode -> downloads valid PNG and copies debug report
    const [copyDownload] = await Promise.all([
      page.waitForEvent('download'),
      bugBtn.click(),
    ]);
    expect(copyDownload.suggestedFilename()).toMatch(/-debug-screenshot-\d{8}-\d{6}\.png$/);
    const copyPngPath = await copyDownload.path();
    expect(copyPngPath).toBeTruthy();
    const copyPngBuf = fs.readFileSync(copyPngPath!);
    expect(copyPngBuf.length).toBeGreaterThan(500);
    // PNG magic bytes: 89 50 4E 47 0D 0A 1A 0A
    expect(Array.from(copyPngBuf.subarray(0, 4))).toEqual([0x89, 0x50, 0x4e, 0x47]);

    await expect(page.locator('#toast')).toBeVisible();
    await expect(page.locator('#toast')).toContainText('Screenshot saved');
    const copiedTexts: string[] = await page.evaluate(() => (window as any).__capturedClipboard);
    expect(copiedTexts.length).toBeGreaterThanOrEqual(1);
    expect(copiedTexts[copiedTexts.length - 1]).toContain('BRICK INSTRUCTION WORKS — DEBUG REPORT');
    expect(copiedTexts[copiedTexts.length - 1]).toContain('test-tower.ldr');

    // Open Page Setup modal -> floating bug button remains available above the modal
    await ensureMenuOpen(page);
    await page.locator('#menuPageSetupBtn').click();
    await expect(page.locator('#pageSetupModal')).toBeVisible();
    await expect(bugBtn).toBeVisible();
    const [modalDownload] = await Promise.all([
      page.waitForEvent('download'),
      bugBtn.click(),
    ]);
    expect(modalDownload.suggestedFilename()).toMatch(/\.png$/);
    // Clicking bug button does not dismiss the open modal
    await expect(page.locator('#pageSetupModal')).toBeVisible();
    await page.locator('#btnClosePageSetup').click();
    await expect(page.locator('#pageSetupModal')).toBeHidden();

    // Switch to GitHub mode -> copies PNG screenshot to clipboard (no download popup) and opens GitHub Bug Report
    await ensureMenuOpen(page);
    await page.locator('#menuSettingsBtn').click();
    await expect(page.locator('#settingsModal')).toBeVisible();
    const ghModeBtn = page.locator('[data-settings-debug-capture="github"]');
    await ghModeBtn.scrollIntoViewIfNeeded();
    await ghModeBtn.click();
    await expect(ghModeBtn).toHaveAttribute('aria-pressed', 'true');
    await expect(bugBtn).toHaveAttribute('data-mode', 'github');
    await expect(bugBtn).toHaveAttribute('aria-label', 'Copy Screenshot & Report Bug on GitHub');
    await page.locator('#btnCloseSettings').click();
    await expect(page.locator('#settingsModal')).toBeHidden();

    let unexpectedDownload = false;
    const onDownload = () => { unexpectedDownload = true; };
    page.on('download', onDownload);
    await bugBtn.click();
    await expect.poll(async () => page.evaluate(() => (window as any).__capturedOpenedUrls.length)).toBe(1);
    page.off('download', onDownload);
    expect(unexpectedDownload).toBe(false);

    const copiedImages: Array<{ size: number; magic: number[] }> = await page.evaluate(
      () => (window as any).__capturedClipboardImages,
    );
    expect(copiedImages.length).toBe(1);
    expect(copiedImages[0].size).toBeGreaterThan(500);
    expect(copiedImages[0].magic).toEqual([0x89, 0x50, 0x4e, 0x47]);

    await expect(page.locator('#toast')).toBeVisible();
    await expect(page.locator('#toast')).toContainText('Screenshot copied to clipboard');

    const openedUrls: string[] = await page.evaluate(() => (window as any).__capturedOpenedUrls);
    expect(openedUrls.length).toBe(1);
    const parsedGh = new URL(openedUrls[0]);
    expect(parsedGh.origin + parsedGh.pathname).toBe('https://github.com/star4z/Brick-Instruction-Creator/issues/new');
    expect(parsedGh.searchParams.get('labels')).toBe('bug');
    expect(parsedGh.searchParams.get('title')).toBe('[Bug]: ');
    const ghBody = parsedGh.searchParams.get('body') || '';
    expect(ghBody).toContain('### What happened?');
    expect(ghBody).toMatch(/- \*\*Browser & Device:\*\* .+ on .+/);
    expect(ghBody).toContain('test-tower.ldr');

    // Side Menu -> Provide Feedback link also carries pre-filled Browser & Device + Debug Report
    await ensureMenuOpen(page);
    const feedbackHref = await page.locator('#menuProvideFeedbackLink').evaluate((el) => {
      el.dispatchEvent(new Event('focus'));
      return (el as HTMLAnchorElement).href;
    });
    const parsedFeedback = new URL(feedbackHref);
    expect(parsedFeedback.origin + parsedFeedback.pathname).toBe('https://github.com/star4z/Brick-Instruction-Creator/issues/new/choose');
    const feedbackBody = parsedFeedback.searchParams.get('body') || '';
    expect(feedbackBody).toMatch(/- \*\*Browser & Device:\*\* .+ on .+/);
    expect(feedbackBody).toContain('test-tower.ldr');

    // Switch back to Off -> floating bug button disappears
    await ensureMenuOpen(page);
    await page.locator('#menuSettingsBtn').click();
    await expect(page.locator('#settingsModal')).toBeVisible();
    const offModeBtn = page.locator('[data-settings-debug-capture="off"]');
    await offModeBtn.scrollIntoViewIfNeeded();
    await offModeBtn.click();
    await expect(offModeBtn).toHaveAttribute('aria-pressed', 'true');
    await expect(bugBtn).toBeHidden();
    await page.locator('#btnCloseSettings').click();

    runtime.assertClean(`${testInfo.project.name}: Quick Bug Capture`);
  });

  test('Play Features Page: Step Dividers, Clean Background, and Multi-Step Interactive 3D Preview (Desktop + Mobile)', async ({ page }, testInfo) => {
    const runtime = await attachRuntimeIssueCollector(page);
    await page.goto('/');
    await loadCleanManual(page);

    // Enable Play Features and jump directly to it via Page Overview
    await page.evaluate(() => {
      const chk = document.getElementById('toggleShowPlayFeatures') as HTMLInputElement | null;
      if (chk && !chk.checked) {
        chk.checked = true;
        chk.dispatchEvent(new Event('change', { bubbles: true }));
      }
    });
    await page.locator('#btnPageOverview').click();
    await expect(page.locator('#overviewModal')).toBeVisible();
    await page.locator('#overviewList').getByText('Play Features', { exact: false }).first().click();
    await expect(page.locator('#overviewModal')).toBeHidden();

    const frame = page.locator('#pageFrame');
    const pfPanels = frame.locator('[data-pf-panel]');
    const panelCount = await pfPanels.count();
    expect(panelCount).toBeGreaterThanOrEqual(2);

    // Default Step Dividers ('lines'): hairline divider lines present, zero faded card backgrounds, zero box borders
    await expect(frame.locator('[data-step-dividers="true"] > div').first()).toBeVisible();
    const linesStyle = await page.evaluate(() => {
      const panels = Array.from(document.querySelectorAll('#pageFrame [data-pf-panel]'));
      return panels.map((el) => {
        const cs = window.getComputedStyle(el);
        return { bg: cs.backgroundColor, borderW: cs.borderTopWidth };
      });
    });
    for (const s of linesStyle) {
      expect(s.bg).toBe('rgba(0, 0, 0, 0)');
      expect(s.borderW).toBe('0px');
    }

    await auditSurface(page, `${testInfo.project.name}: Play Features Page (Lines)`, {
      activeContainerSelector: '#pageFrame',
      checkWorkspaceChrome: true,
      hasModel: true,
    });

    // Switch Step Dividers to 'boxes' -> crisp borders, no hairline lines, still no faded background
    await page.evaluate(() => {
      (document.querySelector('#pageSetupModal .step-border-style-setup-btn[data-step-border-style="boxes"]') as HTMLElement | null)?.click();
    });
    await expect(frame.locator('[data-step-dividers="true"]')).toHaveCount(0);
    const boxesStyle = await page.evaluate(() => {
      const el = document.querySelector('#pageFrame [data-pf-panel]');
      if (!el) return null;
      const cs = window.getComputedStyle(el);
      return { bg: cs.backgroundColor, borderW: cs.borderTopWidth };
    });
    expect(boxesStyle?.bg).toBe('rgba(0, 0, 0, 0)');
    expect(boxesStyle?.borderW).toBe('1px');

    // Switch Step Dividers to 'none' (Off) -> neither lines nor box borders
    await page.evaluate(() => {
      (document.querySelector('#pageSetupModal .step-border-style-setup-btn[data-step-border-style="none"]') as HTMLElement | null)?.click();
    });
    await expect(frame.locator('[data-step-dividers="true"]')).toHaveCount(0);
    const offBorderW = await page.evaluate(() => {
      const el = document.querySelector('#pageFrame [data-pf-panel]');
      return el ? window.getComputedStyle(el).borderTopWidth : '';
    });
    expect(offBorderW).toBe('0px');

    // Restore default 'lines' and verify Interactive 3D Preview expands Play Features into separate steps
    await page.evaluate(() => {
      (document.querySelector('#pageSetupModal .step-border-style-setup-btn[data-step-border-style="lines"]') as HTMLElement | null)?.click();
      (document.getElementById('btnPreviewInteractiveHtml') as HTMLElement | null)?.click();
    });
    await expect(page.locator('#interactiveHtmlPreviewModal')).toBeVisible({ timeout: 30000 });
    const previewFrame = page.frameLocator('#interactiveHtmlPreviewFrame');
    await expect(previewFrame.locator('#btnPagePicker')).toBeVisible({ timeout: 30000 });
    await previewFrame.locator('#btnPagePicker').click();
    const pfDrawerItems = previewFrame.locator('.drawer-item[data-page-kind="play_features"]');
    expect(await pfDrawerItems.count()).toBe(panelCount);
    await pfDrawerItems.first().click();
    await expect(previewFrame.locator('#glStage')).toBeVisible();
    await page.locator('#btnCloseInteractiveHtmlPreview').click();
    await expect(page.locator('#interactiveHtmlPreviewModal')).toBeHidden();

    runtime.assertClean(`${testInfo.project.name}: Play Features Page`);
  });

  test('Underside Technic Plate Inline Callout & Orthogonal Leaders (Desktop + Mobile)', async ({ page }, testInfo) => {
    const runtime = await attachRuntimeIssueCollector(page);
    const technicUndersideLdr = [
      '0 Underside Technic Plate Audit',
      '0 Name: underside-technic-audit.ldr',
      '1 71 0 0 0 1 0 0 0 1 0 0 0 1 3032.dat',
      '1 4 -20 8 0 1 0 0 0 1 0 0 0 1 32001.dat',
      '1 4 20 8 0 1 0 0 0 1 0 0 0 1 32001.dat',
      '1 4 0 8 40 1 0 0 0 1 0 0 0 1 3795.dat',
    ].join('\n');

    await page.goto('/');
    await uploadLdrFile(page, 'underside-technic-audit.ldr', technicUndersideLdr);
    const wizard = page.locator('#importWizardModal');
    await expect(wizard).toBeVisible();
    await page.locator('#impWizBtnGenerate').click();
    await expect(wizard).toBeHidden();
    await expect(page.locator('#pageFrame')).toBeVisible();

    // Advance from Cover to Step page containing the 2x red Technic Plate 2x6 (32001)
    await page.locator('#nextPage').click();
    const technicSlot = page.locator('#pageFrame .step-slot').filter({ has: page.locator('[title*="Technic"]') }).first();
    await expect(technicSlot).toBeVisible();

    // Top view must NOT emit an underside Technic plate callout
    await expect(technicSlot.locator('[data-callout-kind="technic_plate_highlight"]')).toHaveCount(0);

    // Select step camera and orbit below horizon so the Technic plates are viewed from the underside
    await technicSlot.locator('[data-step-visual]').click({ position: { x: 8, y: 8 } });
    const liveCanvas = page.locator('#liveRotateCanvas');
    await expect(liveCanvas).toBeVisible();
    const box = await liveCanvas.boundingBox();
    expect(box).not.toBeNull();
    await page.mouse.move(box!.x + box!.width * 0.5, box!.y + box!.height * 0.85);
    await page.mouse.down();
    await page.mouse.move(box!.x + box!.width * 0.5, box!.y + box!.height * 0.12, { steps: 14 });
    await page.mouse.up();

    const callout = page.locator('#pageFrame [data-callout-kind="technic_plate_highlight"]').first();
    await expect(callout).toBeVisible();
    await expect(callout).toContainText('2×');

    // Deselect to verify static snapshot rendering + leader geometry + stage containment
    await page.keyboard.press('Escape');
    await expect(callout).toBeVisible();

    const metrics = await page.evaluate(() => {
      const el = document.querySelector('#pageFrame [data-callout-kind="technic_plate_highlight"]');
      const stage = el?.closest('[data-callout-stage]');
      const svg = stage?.querySelector('[data-callout-leaders] svg');
      const polylines = svg ? svg.querySelectorAll('polyline').length : 0;
      const polygons = svg ? svg.querySelectorAll('polygon').length : 0;
      const cr = el?.getBoundingClientRect();
      const sr = stage?.getBoundingClientRect();
      return {
        polylines,
        polygons,
        hasThumb: Boolean(el?.querySelector('canvas, img')),
        calloutW: cr ? cr.width : 0,
        calloutH: cr ? cr.height : 0,
        clipped: Boolean(
          cr && sr && (cr.left < sr.left - 2 || cr.right > sr.right + 2 || cr.top < sr.top - 2 || cr.bottom > sr.bottom + 2),
        ),
      };
    });
    expect(metrics.hasThumb).toBe(true);
    expect(metrics.calloutW).toBeGreaterThan(24);
    expect(metrics.calloutH).toBeGreaterThan(24);
    expect(metrics.polylines).toBe(2);
    expect(metrics.polygons).toBe(2);
    expect(metrics.clipped).toBe(false);

    await auditSurface(page, `${testInfo.project.name}: Underside Technic Plate Inline Callout`, {
      checkWorkspaceChrome: true,
      hasModel: true,
    });
    runtime.assertClean(`${testInfo.project.name}: Underside Technic Plate Inline Callout`);
  });

  test('Recent Projects lists saved projects (not raw models) and reopens them directly', async ({
    page,
  }, testInfo) => {
    const runtime = await attachRuntimeIssueCollector(page);
    await page.goto('/');
    await expect(page.locator('#emptyState')).toBeVisible();

    // 1. Selecting a model file and cancelling the Import Wizard must NOT add a raw model to Recent Projects
    await page.locator('#fileInput').setInputFiles({
      name: 'cancelled-model.ldr',
      mimeType: 'text/plain',
      buffer: Buffer.from(
        [
          '0 Cancelled Model',
          '1 4 0 0 0 1 0 0 0 1 0 0 0 1 3001.dat',
          '0 STEP',
          '1 1 0 -24 0 1 0 0 0 1 0 0 0 1 3001.dat',
        ].join('\n'),
        'utf8',
      ),
    });
    await expect(page.locator('#importWizardModal')).toBeVisible();
    await page.locator('#impWizBtnCancel').click();
    await expect(page.locator('#importWizardModal')).toBeHidden();
    await expect(page.locator('#emptyState .recent-projects')).toBeHidden();

    // 2. Completing an import creates a project, and renaming it updates Recent Projects in place
    await loadCleanManual(page);
    await ensureMenuOpen(page);
    const nameInput = page.locator('#menuModelName');
    await expect(nameInput).toBeVisible();
    await nameInput.fill('Tower Project Alpha');
    await nameInput.press('Enter');

    await page.locator('#menuImportBtn').click();
    await expect(page.locator('#openModelModal')).toBeVisible();
    const modalRecent = page.locator('#openModelModal .recent-projects .recent-project-open');
    await expect(modalRecent).toHaveCount(1);
    await expect(modalRecent.first()).toHaveText('Tower Project Alpha');
    await page.locator('#btnCloseOpenModel').click();

    // 3. Closing the project keeps it in Welcome screen Recent Projects; clicking it reopens directly without Import Wizard
    await ensureMenuOpen(page);
    await page.locator('#menuCloseModelBtn').click();
    await expect(page.locator('#confirmActionModal')).toBeVisible();
    await page.locator('#confirmActionConfirm').click();
    await expect(page.locator('#emptyState')).toBeVisible();

    const welcomeRecent = page.locator('#emptyState .recent-projects .recent-project-open');
    await expect(welcomeRecent).toHaveCount(1);
    await expect(welcomeRecent.first()).toHaveText('Tower Project Alpha');
    await auditSurface(page, `${testInfo.project.name}: Welcome Recent Projects`, {
      activeContainerSelector: '#emptyState',
    });

    await welcomeRecent.first().click();
    await expect(page.locator('#importWizardModal')).toBeHidden();
    await expect(page.locator('#emptyState')).toBeHidden();
    await ensureMenuOpen(page);
    await expect(page.locator('#menuModelName')).toHaveValue('Tower Project Alpha');

    // 4. Removing via × clears the project from Recent Projects
    await page.locator('#menuImportBtn').click();
    await expect(page.locator('#openModelModal')).toBeVisible();
    await page.locator('#openModelModal .recent-projects button[aria-label*="Remove Tower Project Alpha"]').click();
    await expect(page.locator('#openModelModal .recent-projects')).toBeHidden();
    await page.locator('#btnCloseOpenModel').click();

    runtime.assertClean(`${testInfo.project.name}: Recent Projects`);
  });

  test('Opening another model saves the current project to Recent Projects without a Replace dialog', async ({
    page,
  }, testInfo) => {
    const runtime = await attachRuntimeIssueCollector(page);
    await page.goto('/');

    // 1. Open Project Alpha and make an edit (rename manual title + push Undo)
    await uploadLdrFile(page, 'project-alpha.ldr', CLEAN_MULTI_STEP_LDR);
    await expect(page.locator('#importWizardModal')).toBeVisible();
    await page.locator('#impWizBtnGenerate').click();
    await expect(page.locator('#importWizardModal')).toBeHidden();
    await expect(page.locator('#stageViewport')).toBeVisible();

    await ensureMenuOpen(page);
    const nameInput = page.locator('#menuModelName');
    await expect(nameInput).toBeVisible();
    await nameInput.fill('Alpha Edited Manual');
    await nameInput.press('Enter');
    await expect(nameInput).toHaveValue('Alpha Edited Manual');
    await closeMenuOnMobile(page);

    // 2. Open Project Beta while Alpha has edits — must NOT show a "Replace Manual?" confirmation dialog
    await uploadLdrFile(page, 'project-beta.ldr', CLEAN_MULTI_STEP_LDR);
    await expect(page.locator('#confirmActionModal')).toBeHidden();
    await expect(page.locator('#importWizardModal')).toBeVisible();
    await page.locator('#impWizBtnGenerate').click();
    await expect(page.locator('#importWizardModal')).toBeHidden();
    await expect(page.locator('#confirmActionModal')).toBeHidden();

    // 3. Reopen Alpha from Recent Projects — no Replace dialog, no Import Wizard, edits preserved
    await ensureMenuOpen(page);
    await page.locator('#menuImportBtn').click();
    await expect(page.locator('#openModelModal')).toBeVisible();
    const alphaInRecent = page.locator('#openModelModal .recent-projects .recent-project-open', {
      hasText: 'Alpha Edited Manual',
    });
    await expect(alphaInRecent).toBeVisible();
    await expect(page.locator('#openModelModal .recent-projects .recent-project-open')).toHaveCount(2);
    await alphaInRecent.click();

    await expect(page.locator('#openModelModal')).toBeHidden();
    await expect(page.locator('#confirmActionModal')).toBeHidden();
    await expect(page.locator('#importWizardModal')).toBeHidden();
    await ensureMenuOpen(page);
    await expect(page.locator('#menuModelName')).toHaveValue('Alpha Edited Manual');

    runtime.assertClean(`${testInfo.project.name}: Open Another Model Without Replace Dialog`);
  });
});






