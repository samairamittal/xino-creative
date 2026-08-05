import puppeteer from "puppeteer";
import fs from "node:fs";
import path from "node:path";

const url = process.argv[2] || "http://localhost:3000";
const label = process.argv[3] ? `-${process.argv[3]}` : "";
const width = Number(process.argv[4]) || 1728;
const height = Number(process.argv[5]) || 1200;

const dir = path.resolve("./temporary screenshots");
fs.mkdirSync(dir, { recursive: true });

const existing = fs
  .readdirSync(dir)
  .map((f) => Number((f.match(/^screenshot-(\d+)/) || [])[1]))
  .filter((n) => !Number.isNaN(n));
const next = existing.length ? Math.max(...existing) + 1 : 1;

const browser = await puppeteer.launch({
  headless: true,
  args: ["--no-sandbox", "--force-color-profile=srgb"],
});
const page = await browser.newPage();
await page.setViewport({ width, height, deviceScaleFactor: 1 });
await page.goto(url, { waitUntil: "networkidle0", timeout: 30000 });
await new Promise((r) => setTimeout(r, Number(process.argv[6]) || 1800));

const filePath = path.join(dir, `screenshot-${next}${label}.png`);
await page.screenshot({ path: filePath, fullPage: true });
await browser.close();

console.log(filePath);
