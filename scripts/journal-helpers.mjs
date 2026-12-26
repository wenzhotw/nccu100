/** 測試共用：用玩家真的會按的按鈕打開手帳，再切到某一頁。tab：quest、map、collection、wardrobe、settings */
export async function openJournalTab(page, tab) {
  if (!await page.locator('#journal').isVisible()) await page.locator('#hudMenu').click();
  await page.locator('#journal').waitFor({ state: 'visible' });
  await page.locator(`#journal-tab-${tab}`).click();
  await page.locator(`#journal-page-${tab}`).waitFor({ state: 'visible' });
}
export async function closeJournal(page) {
  if (await page.locator('#journal').isVisible()) await page.keyboard.press('Escape');
  await page.locator('#journal').waitFor({ state: 'hidden' });
}
