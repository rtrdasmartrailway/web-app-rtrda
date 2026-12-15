import { readFileSync, existsSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("PDF image decoder assets", () => {
  it("ships the PDF.js WASM decoders", () => {
    for (const name of ["jbig2.wasm", "openjpeg.wasm", "qcms_bg.wasm"]) {
      expect(existsSync(`public/pdfjs-wasm/${name}`)).toBe(true);
    }
  });

  it("supplies the decoder directory to both PDF readers", () => {
    for (const file of [
      "src/components/pdf-reader.tsx",
      "src/components/inline-risk-report-pdf.tsx",
    ]) {
      const source = readFileSync(file, "utf8");
      expect(source).toContain('wasmUrl: "/pdfjs-wasm/"');
    }
  });
});
