// Run against a disposable Compose stack with the initial admin account.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { chromium } from "playwright-core";

const origin = process.env.ELM_BASE_URL || "http://frontend";
const browser = await chromium.launch({
  executablePath: process.env.BROWSER_EXECUTABLE || "/usr/bin/chromium-browser",
  args: ["--no-sandbox"],
});

const runId = Date.now();
const day = new Date().toISOString().slice(0, 10);
const itemCode = "BROWSER-" + runId;
const username = "user-" + runId;
const password = "local-browser-test";
const page = await browser.newPage({ acceptDownloads: true });
page.setDefaultTimeout(10000);
const errors = [];
page.on("pageerror", error => errors.push(error.message));

async function visit(path) {
  await page.goto(origin + path);
  await page.locator("equipment-page h1").first().waitFor();
  assert.equal(await page.getByText("Η σελίδα δεν είναι διαθέσιμη").count(), 0, path);
}

async function login(user, secret) {
  await page.locator('input[name="username"]').fill(user);
  await page.locator('input[name="password"]').fill(secret);
  await page.getByRole("button", { name: "Σύνδεση", exact: true }).click();
}

async function submit(action) {
  await page.locator(`form[action="${action}"] button[type=submit]`).click();
}

try {
  await page.goto(origin + "/equipment?q=baseline");
  await page.waitForURL(url => url.pathname === "/login" && url.searchParams.get("next") === "/equipment?q=baseline");
  await login("admin", "invalid");
  await page.locator(".auth-error").waitFor();
  await page.evaluate(() => { document.documentElement.dataset.routerProbe = "active"; });
  await login("admin", process.env.ELM_TEST_ADMIN_PASSWORD || "QWErty123!@#");
  await page.waitForURL(origin + "/equipment?q=baseline");
  await page.locator("equipment-sidebar .sidebar-user-card").waitFor();
  assert.equal(await page.locator("html").getAttribute("data-router-probe"), "active");
  assert.ok((await page.context().cookies()).some(cookie => cookie.httpOnly));
  const accountBounds = await page.locator(".sidebar-user-card").boundingBox();
  const footerBounds = await page.locator(".sidebar-footer").boundingBox();
  assert.ok(accountBounds.y + accountBounds.height <= footerBounds.y);
  console.log("Login and redirect through Nginx passed");

  for (const path of [
    "/", "/equipment", "/equipment/new", "/checkout-return", "/history/missions",
    "/history/individual", "/teams", "/categories", "/locations", "/settings", "/account",
    "/picking-lists",
  ]) {
    await visit(path);
  }
  await visit("/teams");
  const cards = await page.locator(".resource-hub-card").evaluateAll(elements =>
    elements.map(element => ({ x: element.offsetLeft, y: element.offsetTop })),
  );
  assert.equal(cards.length, 4);
  assert.equal(cards[0].y, cards[1].y);
  assert.equal(cards[2].y, cards[3].y);
  assert.equal(cards[0].x, cards[2].x);
  assert.equal(cards[1].x, cards[3].x);
  assert.ok(cards[2].y > cards[0].y);

  const headquarters = await page.request.post(origin + "/api/app/settings/headquarters/edit", {
    form: { headquarters_name: "Browser headquarters", headquarters_latitude: "37.98", headquarters_longitude: "23.73" },
    maxRedirects: 0,
  });
  assert.equal(headquarters.status(), 303);
  const stationName = "Browser station " + runId;
  const station = await page.request.post(origin + "/api/app/teams/destinations/new", {
    form: { name: stationName, latitude: "38.42", longitude: "23.60", show_on_map: "1" },
    maxRedirects: 0,
  });
  assert.equal(station.status(), 303);
  await visit("/");
  const marker = page.getByRole("button", { name: stationName });
  await marker.locator("circle").click();
  await page.locator("#missionMapInfo h3", { hasText: stationName }).waitFor();
  await page.reload();
  await marker.focus();
  await page.keyboard.press("Enter");
  await page.locator("#missionMapInfo h3", { hasText: stationName }).waitFor();
  await page.locator("#missionStationsLayer .mission-map-hq-dot").waitFor();
  const map = page.locator("#missionMapSvg");
  const originalViewBox = await map.getAttribute("viewBox");
  const title = page.locator(".dashboard-mission-map-card h2");
  const sidePanel = page.locator("#missionMapInfo");
  const layoutBox = node => [node.offsetWidth, node.offsetHeight];
  const titleBounds = await title.evaluate(layoutBox);
  const panelBounds = await sidePanel.evaluate(layoutBox);
  await map.hover();
  await page.mouse.wheel(0, -200);
  await page.waitForFunction(initial =>
    document.getElementById("missionMapSvg")?.getAttribute("viewBox") !== initial, originalViewBox,
  );
  assert.equal(await map.evaluate(svg => getComputedStyle(svg).overflow), "hidden");
  assert.equal(await page.locator(".mission-map-stage").evaluate(stage => getComputedStyle(stage).overflow), "hidden");
  assert.deepEqual(await title.evaluate(layoutBox), titleBounds);
  assert.deepEqual(await sidePanel.evaluate(layoutBox), panelBounds);
  const zoomed = await map.getAttribute("viewBox");
  const bounds = await map.boundingBox();
  await page.mouse.move(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2);
  await page.mouse.down();
  await page.mouse.move(bounds.x + bounds.width / 2 + 40, bounds.y + bounds.height / 2 + 20, { steps: 5 });
  await page.mouse.up();
  assert.notEqual(await map.getAttribute("viewBox"), zoomed);
  await page.locator("#missionMapResetZoom").click();
  assert.equal(await map.getAttribute("viewBox"), originalViewBox);
  console.log("Angular screens and dashboard map zoom passed");

  await visit("/equipment/new");
  await page.locator('input[name="code"]').fill(itemCode);
  await page.locator('input[name="description"]').fill("Browser test equipment");
  const image = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jKuoAAAAASUVORK5CYII=", "base64");
  await page.locator('input[name="equipment_photo"]').setInputFiles({
    name: "test.png", mimeType: "image/png", buffer: image,
  });
  await submit("/equipment/new");
  await page.waitForURL(url => /^\/equipment\/\d+$/.test(url.pathname));
  const equipmentPath = new URL(page.url()).pathname;
  await page.getByRole("heading", { name: "Browser test equipment" }).waitFor();
  const photo = page.locator('img[src^="/uploads/equipment/"]').first();
  await photo.waitFor();
  const photoUrl = await photo.getAttribute("src");
  assert.equal((await page.request.get(origin + photoUrl)).status(), 200);
  await photo.click();
  await page.locator("#equipmentLightbox img").waitFor({ state: "visible" });
  await page.keyboard.press("Escape");

  await visit(equipmentPath + "/edit");
  const editForm = page.locator('form[action="' + equipmentPath + '/edit"]');
  assert.equal(await editForm.locator('[name="code"]').inputValue(), itemCode);
  await editForm.locator('[name="manufacturer"]').fill("Browser Manufacturer");
  await editForm.getByRole("button", { name: "Αποθήκευση", exact: true }).click();
  await page.waitForURL(url => url.pathname === equipmentPath);
  await page.getByText("Browser Manufacturer", { exact: true }).first().waitFor();
  await visit(equipmentPath + "/edit");
  await page.locator('input[name="document"]').setInputFiles({
    name: "browser-manual.pdf",
    mimeType: "application/pdf",
    buffer: Buffer.from("%PDF-1.4\n%%EOF"),
  });
  await submit(equipmentPath + "/documents");
  const manual = page.locator('a[href^="/uploads/documents/"]').first();
  await manual.waitFor();
  const pdfUrl = await manual.getAttribute("href");
  const downloadPromise = page.waitForEvent("download");
  await manual.click();
  assert.match((await downloadPromise).suggestedFilename(), /\.pdf$/);
  const anonymous = await browser.newContext();
  assert.equal((await anonymous.request.get(origin + pdfUrl, { maxRedirects: 0 })).status(), 303);
  await anonymous.close();

  const deletePdf = page.locator('form[action*="/documents/"][action$="/delete"] button');
  await deletePdf.click();
  const confirm = page.locator("#appConfirmBackdrop");
  await confirm.locator("#appConfirmCancel").click();
  await manual.waitFor();
  await deletePdf.click();
  await confirm.locator("#appConfirmAccept").click();
  await manual.waitFor({ state: "detached" });
  const toast = page.locator(".app-toast", { hasText: "Το PDF διαγράφηκε" });
  await toast.waitFor();
  await toast.getByRole("button", { name: "Κλείσιμο" }).click();
  await toast.waitFor({ state: "detached" });
  console.log("Angular confirmation and toast passed");

  await visit("/equipment?q=" + itemCode);
  const row = page.locator(".equipment-browser-row");
  await row.waitFor();
  assert.equal(await row.getAttribute("data-id"), equipmentPath.split("/").at(-1));
  assert.ok((await page.request.get(origin + "/api" + equipmentPath)).ok());
  const alternateCode = itemCode + "-ALT";
  const alternate = await page.request.post(origin + "/api/app/equipment/new", {
    form: { code: alternateCode, description: "Browser alternative equipment" },
    maxRedirects: 0,
  });
  assert.equal(alternate.status(), 303);
  const linked = await page.request.post(origin + "/api/app" + equipmentPath + "/alternatives/add", {
    form: { identifier: alternateCode },
    maxRedirects: 0,
  });
  assert.equal(linked.status(), 303);
  await visit("/equipment?q=" + itemCode);
  const primaryRow = page.locator(".equipment-browser-row").filter({
    has: page.getByText(itemCode, { exact: true }),
  });
  await primaryRow.click();
  await page.locator(".equipment-alternative-link", { hasText: alternateCode }).click();
  const alternativeDialog = page.getByRole("dialog", { name: "Browser alternative equipment" });
  await alternativeDialog.waitFor();
  await page.keyboard.press("Escape");
  await alternativeDialog.waitFor({ state: "detached" });
  const previewRow = page.locator(".equipment-browser-row", { hasText: alternateCode });
  await previewRow.focus();
  await page.keyboard.press("Enter");
  await page.locator("#equipmentInspector #inspectorTitle", { hasText: "Browser alternative equipment" }).waitFor();
  await page.getByText("Δεν έχει καταχωριστεί φωτογραφία", { exact: true }).waitFor();
  await primaryRow.click();
  await page.locator("#equipmentInspector #inspectorTitle", { hasText: "Browser test equipment" }).waitFor();
  await page.getByRole("button", { name: "Μεγέθυνση φωτογραφίας" }).click();
  await page.locator("#equipmentHelperLightbox img").waitFor();
  await page.keyboard.press("Escape");
  await page.locator("#equipmentHelperLightbox").waitFor({ state: "detached" });
  console.log("Equipment preview selection, photo and alternative passed");

  const borrower = "Browser borrower " + runId;
  await visit("/teams?section=groups");
  const team = page.locator('form[action="/teams/new"]');
  await team.locator('input[name="name"]').fill(borrower);
  await submit("/teams/new");
  await page.getByText(borrower, { exact: true }).waitFor();
  await visit("/checkout-return?tab=individual&q=" + itemCode);
  const checkout = page.locator(`form[action="${equipmentPath}/checkout"]`);
  await checkout.locator('[name="borrower_name"]').selectOption(borrower);
  await checkout.locator('[name="checkout_date"]').fill(day);
  await checkout.getByRole("button", { name: "Χρέωση", exact: false }).click();
  await page.waitForURL(url => url.pathname === "/checkout-return" && !url.searchParams.has("q"));

  await visit("/checkout-return?tab=individual");
  const activeLoan = page.locator(".active-loan-card", { hasText: borrower });
  await activeLoan.locator('[name="return_date"]').fill(day);
  await activeLoan.locator('form[action$="/return"] button[type=submit]').click();
  await page.waitForURL(url => url.pathname === "/checkout-return" && !url.searchParams.has("tab"));

  await visit("/history/individual?year=" + day.slice(0, 4));
  await page.locator("#historyExportToggle").click();
  const historyRow = page.locator("tr", { hasText: borrower });
  await historyRow.locator('[name="selected_items"]').check();
  const exportPromise = page.waitForEvent("download");
  await page.locator("#historyExportSubmit").click();
  const csv = await exportPromise;
  assert.match(csv.suggestedFilename(), /\.csv$/);
  assert.ok((await readFile(await csv.path(), "utf8")).includes(borrower));
  console.log("Individual checkout, return and selected history export passed");

  const draft = await page.request.post(origin + "/api/app/missions/new", {
    form: { destination: stationName, team_name: borrower, departure_date: day },
    maxRedirects: 0,
  });
  assert.equal(draft.status(), 303);
  const missionPath = new URL(draft.headers().location, origin).pathname;
  await visit(missionPath + "?mission_q=" + itemCode);
  const bulk = page.locator("#missionBulkAddButton");
  assert.equal(await bulk.isEnabled(), false);
  await page.locator("#missionSelectAll").check();
  assert.equal(await page.locator(".mission-equipment-checkbox:checked").count(), 2);
  await page.locator(".mission-bulk-item").first().click();
  assert.equal(await page.locator("#missionSelectAll").evaluate(input => input.indeterminate), true);
  await bulk.click();
  await page.locator('form[action^="' + missionPath + '/items/"][action$="/remove"]').waitFor();
  console.log("Mission selection and bulk add passed");

  await visit("/picking-lists");
  await page.locator('.picking-create-form input[name="title"]').fill("Browser picking list");
  await page.locator('.picking-create-form button[type="submit"]').click();
  await page.waitForURL(url => url.pathname === "/picking-lists" && url.searchParams.has("list_id"));
  const listUrl = new URL(page.url());
  listUrl.searchParams.set("q", itemCode);
  await visit(listUrl.pathname + listUrl.search);
  await page.locator(".picking-search-result", { hasText: itemCode + " — Browser test equipment" }).locator(".picking-add-button").click();
  await page.locator(".picking-table tbody tr", { hasText: itemCode }).waitFor();
  const remove = page.locator(".picking-table tbody tr", { hasText: itemCode }).getByRole("button");
  await remove.click();
  await page.getByText("Η λίστα είναι κενή.").waitFor();
  console.log("Picking-list creation, search, add and remove passed");

  await visit("/settings");
  const form = page.locator('form[action="/settings/users/new"]');
  await form.locator('[name="full_name"]').fill("Browser User");
  await form.locator('[name="username"]').fill(username);
  await form.locator('[name="password"]').fill(password);
  await form.getByRole("button").click();
  await page.getByText("@" + username, { exact: false }).waitFor();
  await page.locator('form[action="/logout"] button').click();
  await page.waitForURL(origin + "/login");
  await login(username, password);
  await page.waitForURL(origin + "/");
  await visit("/settings");
  await page.getByRole("heading", { name: "Δεν έχετε δικαίωμα πρόσβασης" }).waitFor();
  assert.equal(await page.locator('equipment-sidebar a[href="/settings"]').count(), 0);
  assert.equal((await page.request.post(origin + "/api/app/equipment/new")).status(), 403);
  await page.setViewportSize({ width: 390, height: 844 });
  await visit("/");
  const navigation = page.getByRole("navigation", { name: "Κύρια πλοήγηση" });
  const menu = page.getByRole("button", { name: "Μενού", exact: true });
  await navigation.waitFor({ state: "hidden" });
  await menu.click();
  await navigation.waitFor({ state: "visible" });
  assert.equal(await menu.getAttribute("aria-expanded"), "true");
  assert.equal(await navigation.getByRole("link", { name: "Επισκόπηση" }).getAttribute("aria-current"), "page");
  await menu.click();
  await navigation.waitFor({ state: "hidden" });
  assert.deepEqual(errors, []);
  console.log("User role and permission enforcement passed");
} finally {
  await browser.close();
}
