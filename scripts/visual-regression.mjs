#!/usr/bin/env node

import { spawn } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { chromium } from "playwright";

const root = process.cwd();
const screens = ["sign-in", "home", "assistant", "executive", "supplier", "promotion", "assortment", "customer", "reports"];
const referenceDir = resolve(root, "apps/web/public/screens-hd");
const outputDir = process.env.VISUAL_OUT_DIR ?? "/tmp/intelligence-exchange-visual-regression";
const baseUrl = process.env.VISUAL_BASE_URL ?? "http://127.0.0.1:3000";
const threshold = Number(process.env.VISUAL_MAE_THRESHOLD ?? "18");
const captureScale = Number(process.env.VISUAL_CAPTURE_SCALE ?? "1");
const viewport = captureScale >= 2 ? { width: 2048, height: 1256 } : { width: 1440, height: 900 };

function sleep(ms) {
  return new Promise((resolveSleep) => setTimeout(resolveSleep, ms));
}

async function canReachApp() {
  try {
    const response = await fetch(baseUrl, { method: "GET" });
    return response.ok;
  } catch {
    return false;
  }
}

async function waitForApp() {
  for (let attempt = 0; attempt < 60; attempt += 1) {
    if (await canReachApp()) {
      return;
    }
    await sleep(500);
  }
  throw new Error(`Timed out waiting for ${baseUrl}`);
}

async function startAppIfNeeded() {
  if (await canReachApp()) {
    return undefined;
  }

  const child = spawn("npm", ["run", "dev", "--workspace", "@intelligence-exchange/web", "--", "--hostname", "127.0.0.1", "--port", "3000"], {
    cwd: root,
    stdio: ["ignore", "pipe", "pipe"]
  });

  let output = "";
  child.stdout.on("data", (chunk) => {
    output += chunk.toString();
  });
  child.stderr.on("data", (chunk) => {
    output += chunk.toString();
  });

  try {
    await waitForApp();
  } catch (error) {
    child.kill("SIGTERM");
    throw new Error(`${error.message}\n\nDev server output:\n${output.slice(-4000)}`);
  }
  return child;
}

async function compareImages(page, referencePath, actualPath) {
  const reference = readFileSync(referencePath).toString("base64");
  const actual = readFileSync(actualPath).toString("base64");

  return page.evaluate(
    async ({ referenceData, actualData }) => {
      async function decode(data) {
        const response = await fetch(`data:image/png;base64,${data}`);
        const blob = await response.blob();
        return createImageBitmap(blob);
      }

      const referenceImage = await decode(referenceData);
      const actualImage = await decode(actualData);
      const canvas = document.createElement("canvas");
      const width = actualImage.width;
      const height = actualImage.height;
      canvas.width = width;
      canvas.height = height;
      const context = canvas.getContext("2d", { willReadFrequently: true });
      if (!context) {
        throw new Error("Could not create canvas context");
      }

      context.drawImage(referenceImage, 0, 0, width, height);
      const referencePixels = context.getImageData(0, 0, width, height).data;
      context.clearRect(0, 0, width, height);
      context.drawImage(actualImage, 0, 0, width, height);
      const actualPixels = context.getImageData(0, 0, width, height).data;

      let absolute = 0;
      let squared = 0;
      const channels = width * height * 3;
      for (let index = 0; index < actualPixels.length; index += 4) {
        for (let channel = 0; channel < 3; channel += 1) {
          const delta = actualPixels[index + channel] - referencePixels[index + channel];
          absolute += Math.abs(delta);
          squared += delta * delta;
        }
      }

      return {
        width,
        height,
        mae: absolute / channels,
        rmse: Math.sqrt(squared / channels)
      };
    },
    { referenceData: reference, actualData: actual }
  );
}

async function expectChanged(before, after, label) {
  if (before === after) {
    throw new Error(`Expected ${label} to change`);
  }
}

async function verifyInteractions(page) {
  const checks = [];

  await page.goto(`${baseUrl}/#executive`, { waitUntil: "networkidle" });
  const netSalesBefore = await page.locator(".metric-card strong").first().innerText();
  await page.locator(".filter-range").click();
  await page.waitForTimeout(150);
  const netSalesAfter = await page.locator(".metric-card strong").first().innerText();
  await expectChanged(netSalesBefore, netSalesAfter, "date-range metrics");
  checks.push("date range updates metrics");

  await page.goto(`${baseUrl}/#assistant`, { waitUntil: "networkidle" });
  await page.locator(".assistant-prompt").first().click();
  await page.waitForTimeout(150);
  const messageCount = await page.locator(".assistant-message").count();
  if (messageCount < 2) {
    throw new Error("Expected assistant prompt to add user and assistant messages");
  }
  checks.push("assistant prompt creates chat messages");

  await page.goto(`${baseUrl}/#customer`, { waitUntil: "networkidle" });
  const stateBefore = await page.locator(".us-heatmap-meta strong").innerText();
  await page.getByRole("button", { name: /California:/ }).click();
  await page.waitForTimeout(150);
  const stateAfter = await page.locator(".us-heatmap-meta strong").innerText();
  await expectChanged(stateBefore, stateAfter, "heatmap selected state");
  checks.push("heatmap state selection updates detail");

  await page.goto(`${baseUrl}/#reports`, { waitUntil: "networkidle" });
  const rowsBefore = await page.locator(".report-table tbody tr").count();
  await page.getByRole("button", { name: "Create New Report" }).click();
  await page.waitForTimeout(150);
  const rowsAfter = await page.locator(".report-table tbody tr").count();
  if (rowsAfter !== rowsBefore + 1) {
    throw new Error(`Expected report creation to add one row, got ${rowsBefore} -> ${rowsAfter}`);
  }
  checks.push("report creation adds a row");

  await page.locator(".report-table tbody tr").first().getByRole("button", { name: /Run / }).click();
  await page.waitForTimeout(150);
  const generatedText = await page.locator(".report-table tbody tr").first().innerText();
  if (!generatedText.includes("Just now")) {
    throw new Error("Expected running generated report to update timestamp to Just now");
  }
  checks.push("report run updates timestamp");

  return checks;
}

async function main() {
  for (const screen of screens) {
    const referencePath = join(referenceDir, `${screen}.png`);
    if (!existsSync(referencePath)) {
      throw new Error(`Missing reference image: ${referencePath}`);
    }
  }

  mkdirSync(outputDir, { recursive: true });
  const appProcess = await startAppIfNeeded();
  const browser = await chromium.launch({ headless: true });

  try {
    const capturePage = await browser.newPage({ viewport, deviceScaleFactor: 1 });
    const comparePage = await browser.newPage();
    const results = [];

    for (const screen of screens) {
      await capturePage.goto(`${baseUrl}/#${screen}`, { waitUntil: "networkidle" });
      await capturePage.waitForTimeout(300);
      const frame = capturePage.locator(".screen-frame").first();
      await frame.waitFor({ state: "visible" });
      const actualPath = join(outputDir, `${screen}.png`);
      await frame.screenshot({ path: actualPath });
      const comparison = await compareImages(comparePage, join(referenceDir, `${screen}.png`), actualPath);
      results.push({ screen, actualPath, referencePath: join(referenceDir, `${screen}.png`), ...comparison });
    }

    const interactionChecks = await verifyInteractions(capturePage);

    const report = {
      baseUrl,
      outputDir,
      threshold,
      captureScale,
      generatedAt: new Date().toISOString(),
      interactionChecks,
      results,
      failing: results.filter((result) => result.mae > threshold).map((result) => result.screen)
    };

    writeFileSync(join(outputDir, "report.json"), `${JSON.stringify(report, null, 2)}\n`);

    for (const result of results) {
      console.log(`${result.screen.padEnd(10)} MAE ${result.mae.toFixed(2)} RMSE ${result.rmse.toFixed(2)} ${result.width}x${result.height}`);
    }
    console.log(`Interactions: ${interactionChecks.join("; ")}`);
    console.log(`Visual report: ${join(outputDir, "report.json")}`);

    if (report.failing.length > 0) {
      console.error(`Screens above MAE threshold ${threshold}: ${report.failing.join(", ")}`);
      process.exitCode = 1;
    }
  } finally {
    await browser.close();
    if (appProcess) {
      appProcess.kill("SIGTERM");
    }
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
