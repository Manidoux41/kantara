import "server-only";

import { join } from "node:path";
import {
  generateDocumentPdf as renderPdf,
  PdfRendererError,
} from "@kantara/pdf-renderer";
import { ApiError } from "@/lib/api/errors";
import { webRoot } from "@/lib/runtime-paths";
import type { BusinessContract } from "@/lib/demo/business-types";
import { contractDocumentHtml } from "@/lib/demo/contract-document";

const khmerFontPath = join(webRoot, "public/fonts/NotoSansKhmer.ttf");

export async function generateContractPdf(contract: BusinessContract) {
  return generateDocumentPdf((font) => contractDocumentHtml(contract, font));
}

export async function generateDocumentPdf(
  render: (khmerFontBase64: string) => string,
  production = false,
) {
  try {
    return await renderPdf(render, khmerFontPath, production);
  } catch (error) {
    if (error instanceof PdfRendererError) {
      throw new ApiError(503, error.code, error.message);
    }
    throw error;
  }
}
