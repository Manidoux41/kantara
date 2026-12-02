import "server-only";

import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { chromium } from "playwright-core";

export type PdfRendererErrorCode = "PDF_BROWSER_MISSING" | "PDF_BUSY";

export class PdfRendererError extends Error {
  constructor(
    public readonly code: PdfRendererErrorCode,
    message: string,
  ) {
    super(message);
    this.name = "PdfRendererError";
  }
}

let active = 0;

export async function generateDocumentPdf(
  render: (khmerFontBase64: string) => string,
  fontPath: string,
  production = false,
): Promise<Buffer> {
  const serverless = process.env.VERCEL
    ? (await import("@sparticuz/chromium")).default
    : null;

  const executablePath = process.env.PDF_CHROMIUM_PATH
    ?? (serverless ? await serverless.executablePath() : [
      "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
      "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
      "/usr/bin/chromium",
      "/usr/bin/chromium-browser",
      "/usr/bin/google-chrome",
      "C:/Program Files/Google/Chrome/Application/chrome.exe",
    ].find((path) => existsSync(path)));

  if (!executablePath || !existsSync(executablePath)) {
    throw new PdfRendererError(
      "PDF_BROWSER_MISSING",
      "Install Chromium and configure PDF_CHROMIUM_PATH.",
    );
  }

  if (active >= 2) {
    throw new PdfRendererError(
      "PDF_BUSY",
      "PDF generation is busy. Please retry.",
    );
  }

  active++;

  try {
    const font = await readFile(fontPath);
    const browser = await chromium.launch({
      executablePath,
      args: serverless?.args,
      headless: true,
      timeout: 20000,
    });

    try {
      const context = await browser.newContext({
        javaScriptEnabled: false,
        serviceWorkers: "block",
      });

      await context.route("**/*", (route) => route.abort());

      const page = await context.newPage();
      await page.setContent(render(font.toString("base64")), {
        waitUntil: "load",
        timeout: 15000,
      });

      return await page.pdf({
        format: "A4",
        printBackground: true,
        displayHeaderFooter: true,
        headerTemplate: "<span></span>",
        footerTemplate: `<div style="font-size:8px;width:100%;text-align:center;color:#666">KANTARA${production ? "" : " DEMO · DRAFT / BROUILLON"} — <span class="pageNumber"></span> / <span class="totalPages"></span></div>`,
      });
    } finally {
      await browser.close();
    }
  } finally {
    active--;
  }
}
