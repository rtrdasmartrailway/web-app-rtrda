import { describe, expect, it } from "vitest";
import * as cheerio from "cheerio";
import type { WpContentRecord } from "./types";
import { applyProcurementPlanOverride } from "./procurement-plan";

function record(overrides: Partial<WpContentRecord>): WpContentRecord {
  return {
    id: "th-page-1838",
    wpId: "1838",
    language: "th",
    kind: "page",
    path: "/จัดซื้อจัดจ้าง/แผนการจัดซื้อจัดจ้าง",
    sourceUrl: "https://www.rtrda.or.th/จัดซื้อจัดจ้าง/แผนการจัดซื้อจัดจ้าง/",
    title: "แผนการจัดซื้อจัดจ้าง",
    excerpt: "",
    contentHtml: `
      <div class="lightweight-accordion"><details>
        <summary class="lightweight-accordion-title"><h1>ปี 2569</h1></summary>
        <div class="lightweight-accordion-body">
          <table><thead><tr><th>ลำดับ</th><th>วันที่ประกาศ</th><th>โครงการ</th><th>สถานะ</th><th>เอกสาร</th></tr></thead>
            <tbody>
              <tr><td class="has-text-align-center">20</td><td>21 พฤษภาคม 2569</td><td>โครงการล่าสุด</td><td>เผยแพร่ขึ้นเว็บ</td><td><a href="/wp-content/uploads/2026/05/latest.pdf">PDF</a></td></tr>
              <tr><td class="has-text-align-center">19</td><td>21 พฤษภาคม 2569</td><td>โครงการที่สอง</td><td>เผยแพร่ขึ้นเว็บ</td><td><a href="/wp-content/uploads/2026/05/second.pdf">PDF</a></td></tr>
              <tr><td class="has-text-align-center">18</td><td>15 พฤษภาคม 2569</td><td>โครงการที่สาม</td><td>เผยแพร่ขึ้นเว็บ</td><td><a href="/wp-content/uploads/2026/05/third.pdf">PDF</a></td></tr>
            </tbody>
          </table>
        </div>
      </details></div>
      <div class="lightweight-accordion"><details>
        <summary class="lightweight-accordion-title"><h1>ปี 2568</h1></summary>
        <div class="lightweight-accordion-body">
          <table><tbody>
            <tr><td>1</td><td>1 ตุลาคม 2568</td><td>รายการเดิม</td></tr>
            <tr><td>2</td><td>2 ตุลาคม 2568</td><td>รายการเดิม 2</td></tr>
          </tbody></table>
        </div>
      </details></div>
    `,
    modified: "2025-01-01T00:00:00",
    date: "2025-01-01T00:00:00",
    parentPath: "/จัดซื้อจัดจ้าง",
    categoryIds: [],
    featuredMediaId: null,
    ...overrides,
  };
}

function firstColumnValues(html: string, accordionIndex: number): string[] {
  const $ = cheerio.load(html, null, false);
  const accordion = $(".lightweight-accordion").eq(accordionIndex);
  return accordion
    .find("tbody tr")
    .toArray()
    .map((row) => $(row).find("td").first().text().trim());
}

describe("applyProcurementPlanOverride", () => {
  it("adds the 9 December announcement while keeping the existing plan rows", () => {
    const updated = applyProcurementPlanOverride(record({}));
    const $ = cheerio.load(updated.contentHtml, null, false);
    const accordion = $(".lightweight-accordion").first();
    expect(accordion.find("summary").text()).toContain("ปี 2570");
    const rows = accordion.find("tbody tr");
    expect(rows).toHaveLength(5);
    expect(
      rows
        .first()
        .find("td")
        .map((_, cell) => $(cell).text().trim())
        .get(),
    ).toEqual([
      "1",
      "9 ธันวาคม 2569",
      "จ้างที่ปรึกษาพัฒนาบุคลากรแกนกลางด้านพัฒนางานเชื่อมรถไฟสากล EN 15085 ระดับ International Welding Engineering (IWE)",
      "เผยแพร่ขึ้นเว็บ",
      "PDF",
    ]);
    expect(rows.first().find("a").attr("href")).toBe(
      "/procurement-documents/procurement-plan-2570-20261209.pdf",
    );
    expect(
      rows
        .eq(1)
        .find("td")
        .map((_, cell) => $(cell).text().trim())
        .get(),
    ).toEqual([
      "2",
      "2 ธันวาคม 2569",
      "เผยแพร่แผนการจัดซื้อจัดจ้าง ประจำปีงบประมาณ พ.ศ. 2570",
      "เผยแพร่ขึ้นเว็บ",
      "PDF",
    ]);
    expect(rows.eq(1).find("a").attr("href")).toBe(
      "/procurement-documents/procurement-plan-2570-20261202.pdf",
    );
    expect(
      rows
        .eq(2)
        .find("td")
        .map((_, cell) => $(cell).text().trim())
        .get(),
    ).toEqual([
      "3",
      "1 ธันวาคม 2569",
      "จ้างที่ปรึกษาโครงการวิจัยและพัฒนาระบบติดตามและประเมินสภาพโครงสร้างทางยกระดับรถไฟ",
      "เผยแพร่ขึ้นเว็บ",
      "PDF",
    ]);
    expect(rows.eq(2).find("a").attr("href")).toBe(
      "/procurement-documents/procurement-plan-2570-20261201-revised-20261215.pdf",
    );
    expect(
      rows
        .eq(3)
        .find("td")
        .map((_, cell) => $(cell).text().trim())
        .get(),
    ).toEqual([
      "4",
      "23 พฤศจิกายน 2569",
      "เช่ารถยนต์ไฟฟ้า จำนวน 1 คัน",
      "เผยแพร่ขึ้นเว็บ",
      "PDF",
    ]);
    expect(rows.eq(3).find("a").attr("href")).toBe(
      "/procurement-documents/procurement-plan-2570-25691123.pdf",
    );
    expect(rows.eq(4).find("td").eq(1).text().trim()).toBe("30 ตุลาคม 2569");
    expect(rows.eq(4).find("td").eq(2).text().trim()).toBe(
      "เช่าพื้นที่อาคารสถานที่สำนักงานสถาบันวิจัยและพัฒนาเทคโนโลยีระบบราง(องค์การมหาชน)",
    );
    expect(rows.eq(4).find("a").attr("href")).toBe(
      "/procurement-documents/procurement-plan-2570-25691030.pdf",
    );
  });

  it("updates project titles in an existing year 2570 table without changing PDF links", () => {
    const source = record({});
    const $ = cheerio.load(source.contentHtml, null, false);
    const previousYear = $(".lightweight-accordion").first();
    const year2570 = previousYear.clone();
    year2570.find("summary h1").first().text("ปี 2570");
    year2570.find("tbody").first().html(`
      <tr><td>1</td><td>23 พฤศจิกายน 2569</td><td>เผยแพร่แผนการจัดซื้อจัดจ้าง ประจำปีงบประมาณ พ.ศ. 2570</td><td>เผยแพร่ขึ้นเว็บ</td><td><a href="/november.pdf">PDF</a></td></tr>
      <tr><td>2</td><td>30 ตุลาคม 2569</td><td>เผยแพร่แผนการจัดซื้อจัดจ้าง ประจำปีงบประมาณ พ.ศ. 2570</td><td>เผยแพร่ขึ้นเว็บ</td><td><a href="/october.pdf">PDF</a></td></tr>
    `);
    previousYear.before(year2570);
    source.contentHtml = $.html();

    const updated = applyProcurementPlanOverride(source);
    const updated$ = cheerio.load(updated.contentHtml, null, false);
    const rows = updated$(".lightweight-accordion").first().find("tbody tr");

    expect(rows).toHaveLength(5);
    expect(rows.eq(0).find("td").eq(1).text().trim()).toBe("9 ธันวาคม 2569");
    expect(rows.eq(0).find("td").eq(2).text().trim()).toBe(
      "จ้างที่ปรึกษาพัฒนาบุคลากรแกนกลางด้านพัฒนางานเชื่อมรถไฟสากล EN 15085 ระดับ International Welding Engineering (IWE)",
    );
    expect(rows.eq(0).find("a").attr("href")).toBe(
      "/procurement-documents/procurement-plan-2570-20261209.pdf",
    );
    expect(rows.eq(1).find("td").eq(1).text().trim()).toBe("2 ธันวาคม 2569");
    expect(rows.eq(1).find("a").attr("href")).toBe(
      "/procurement-documents/procurement-plan-2570-20261202.pdf",
    );
    expect(rows.eq(2).find("td").eq(1).text().trim()).toBe("1 ธันวาคม 2569");
    expect(rows.eq(2).find("td").eq(2).text().trim()).toBe(
      "จ้างที่ปรึกษาโครงการวิจัยและพัฒนาระบบติดตามและประเมินสภาพโครงสร้างทางยกระดับรถไฟ",
    );
    expect(rows.eq(2).find("a").attr("href")).toBe(
      "/procurement-documents/procurement-plan-2570-20261201-revised-20261215.pdf",
    );
    expect(rows.eq(3).find("td").eq(2).text().trim()).toBe("เช่ารถยนต์ไฟฟ้า จำนวน 1 คัน");
    expect(rows.eq(3).find("a").attr("href")).toBe("/november.pdf");
    expect(rows.eq(4).find("td").eq(2).text().trim()).toBe(
      "เช่าพื้นที่อาคารสถานที่สำนักงานสถาบันวิจัยและพัฒนาเทคโนโลยีระบบราง(องค์การมหาชน)",
    );
    expect(rows.eq(4).find("a").attr("href")).toBe("/october.pdf");
    expect(applyProcurementPlanOverride(updated)).toBe(updated);
  });

  it("prepends the 3 September 2569 procurement plan row with its PDF", () => {
    const source = record({});
    const sourceHtml = cheerio.load(source.contentHtml, null, false);
    sourceHtml("tbody").first().prepend(`
      <tr><td>1</td><td>3 กันยายน 2569</td><td>เผยแพร่แผนการจัดซื้อจัดจ้าง ประจำปีงบประมาณ พ.ศ. 2570</td><td>เผยแพร่ขึ้นเว็บ</td><td><a href="/wp-content/uploads/2026/09/procurement-plan-fiscal-year-2570-25690903.pdf">PDF</a></td></tr>
    `);
    source.contentHtml = sourceHtml.html();
    const updated = applyProcurementPlanOverride(source);
    const $ = cheerio.load(updated.contentHtml, null, false);
    const dateRows = $(".lightweight-accordion")
      .eq(1)
      .find("tbody tr")
      .filter((_, row) => $(row).find("td").eq(1).text().trim() === "3 กันยายน 2569");
    expect(dateRows).toHaveLength(1);
    const firstRowCells = dateRows.find("td");

    expect(firstRowCells.map((_, cell) => $(cell).text().trim()).get()).toEqual([
      "3",
      "3 กันยายน 2569",
      "เช่ายานพาหนะ (รถตู้โดยสารขนาด 12 ที่นั่ง) จำนวน 1 คัน",
      "เผยแพร่ขึ้นเว็บ",
      "PDF",
    ]);
    expect(firstRowCells.last().find("a").attr("href")).toBe(
      "/wp-content/uploads/2026/09/procurement-plan-fiscal-year-2570-25690903.pdf",
    );
    expect(applyProcurementPlanOverride(updated)).toBe(updated);
  });

  it("renumbers only the 2569 procurement plan table from top to bottom", () => {
    const updated = applyProcurementPlanOverride(record({}));

    expect(firstColumnValues(updated.contentHtml, 1)).toEqual([
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
    ]);
    expect(firstColumnValues(updated.contentHtml, 2)).toEqual(["1", "2"]);
  });

  it("preserves row order, project text, and PDF links", () => {
    const updated = applyProcurementPlanOverride(record({}));
    const $ = cheerio.load(updated.contentHtml, null, false);
    const secondExistingRowCells = $(".lightweight-accordion")
      .eq(1)
      .find("tbody tr")
      .eq(2)
      .find("td");

    expect(secondExistingRowCells.eq(1).text().trim()).toBe("16 กรกฎาคม 2569");
    expect(secondExistingRowCells.eq(2).text().trim()).toBe(
      "จ้างที่ปรึกษาศึกษาพัฒนา Algorithm เพื่อตรวจจับและแจ้งเตือนการฝ่าฝืนไม้กั้นทางรถไฟ ณ จุดตัดทางรถไฟแนวระดับ",
    );
    expect(secondExistingRowCells.eq(4).find("a").attr("href")).toBe(
      "/wp-content/uploads/2026/07/ประกาศแผนจัดซื้อจัดจ้าง_16_07_2569.pdf?v=20260716",
    );
  });

  it("leaves unrelated pages unchanged", () => {
    const source = record({ path: "/จัดซื้อจัดจ้าง/ประกาศจัดซื้อจัดจ้าง" });

    expect(applyProcurementPlanOverride(source)).toBe(source);
  });

  it("is idempotent", () => {
    const once = applyProcurementPlanOverride(record({}));

    expect(applyProcurementPlanOverride(once)).toBe(once);
  });
});
