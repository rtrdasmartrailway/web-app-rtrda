import { describe, expect, it } from "vitest";
import * as cheerio from "cheerio";
import { applyProcurementTableOverrides } from "./procurement-table-overrides";
import type { WpContentRecord } from "./types";

function record(path: string, contentHtml: string): WpContentRecord {
  return {
    id: "test-record",
    wpId: "test-record",
    language: "th",
    kind: "page",
    path,
    sourceUrl: `https://test.rtrda.or.th${path}`,
    title: "test",
    excerpt: "",
    contentHtml,
    modified: "2026-07-07T00:00:00.000Z",
    date: "2026-07-07T00:00:00.000Z",
    parentPath: "/จัดซื้อจัดจ้าง",
    categoryIds: [],
    featuredMediaId: null,
    authorId: null,
  };
}

function yearTableHtml(rows: string): string {
  return `
    <div class="lightweight-accordion"><details>
      <summary class="lightweight-accordion-title"><strong>ปี 2569</strong></summary>
      <div class="lightweight-accordion-body"><table><tbody>${rows}</tbody></table></div>
    </details></div>
    <div class="lightweight-accordion"><details>
      <summary class="lightweight-accordion-title"><strong>ปี 2568</strong></summary>
      <div class="lightweight-accordion-body"><table><tbody><tr><td>1</td><td>เดิม 2568</td></tr></tbody></table></div>
    </details></div>
  `;
}

function quarterlyYearTableHtml(rows: string): string {
  return `
    <div class="lightweight-accordion"><details>
      <summary class="lightweight-accordion-title"><strong>ปี 2569</strong></summary>
      <div class="lightweight-accordion-body"><table>
        <thead><tr><th>ลำดับ</th><th>วันที่ประกาศ</th><th>โครงการ</th><th>สถานะ</th><th>เอกสาร</th></tr></thead>
        <tbody>${rows}</tbody>
      </table></div>
    </details></div>
  `;
}

function winnerYearTableHtml(rows: string): string {
  return `
    <div class="lightweight-accordion"><details>
      <summary class="lightweight-accordion-title"><strong>ปี 2569</strong></summary>
      <div class="lightweight-accordion-body"><table>
        <thead><tr><th>ลำดับ</th><th>วันที่ประกาศ</th><th>โครงการ/กิจกรรม</th><th>งบประมาณโครงการ (บาท)</th><th>เลขที่เอกสาร/ประกาศ</th><th>เอกสาร</th></tr></thead>
        <tbody>${rows}</tbody>
      </table></div>
    </details></div>
  `;
}

function procurementDraftYearTableHtml(): string {
  return `
    <div class="lightweight-accordion"><details>
      <summary class="lightweight-accordion-title"><span><strong>ปี 2569</strong></span></summary>
      <div class="lightweight-accordion-body"><figure class="wp-block-table is-style-vk-table-border-stripes"><table>
        <thead><tr><th>ลำดับ</th><th>วันที่ประกาศ</th><th>โครงการ</th><th>งบประมาณโครงการ (บาท)</th><th>เลขที่เอกสาร/ประกาศ</th><th>เอกสาร</th></tr></thead>
        <tbody><tr><td>1</td><td>19 ก.พ. 2569</td><td>รายการปี 2569</td><td>1,000.00</td><td>–</td><td><a href="/old.pdf">PDF</a></td></tr></tbody>
      </table></figure></div>
    </details></div>
  `;
}

function procurementInvitationYearTableHtml(): string {
  return `
    <div class="lightweight-accordion"><details>
      <summary class="lightweight-accordion-title"><strong>ปี 2569</strong></summary>
      <div class="lightweight-accordion-body"><figure class="wp-block-table is-style-vk-table-border-stripes"><table>
        <thead><tr><th>ลำดับ</th><th>วันที่ประกาศ</th><th>โครงการ</th><th>งบประมาณโครงการ (บาท)</th><th>เลขที่เอกสาร/ประกาศ</th><th>เอกสาร</th></tr></thead>
        <tbody><tr><td>1</td><td>4 มิถุนายน 2569</td><td>ประกาศเดิม</td><td>2,000,000.00</td><td>–</td><td><a href="/old.pdf">PDF</a></td></tr></tbody>
      </table></figure></div>
    </details></div>
  `;
}

function rowsForYear(html: string, year: string): string[][] {
  const $ = cheerio.load(html, null, false);
  const accordion = $(".lightweight-accordion")
    .filter((_, element) =>
      $(element)
        .find("summary")
        .first()
        .text()
        .replace(/\s+/g, " ")
        .trim()
        .includes(year),
    )
    .first();

  return accordion
    .find("tbody tr")
    .toArray()
    .map((row) =>
      $(row)
        .find("td")
        .toArray()
        .map((cell) => $(cell).text().replace(/\s+/g, " ").trim()),
    );
}

function headersForYear(html: string, year: string): string[] {
  const $ = cheerio.load(html, null, false);
  const accordion = $(".lightweight-accordion")
    .filter((_, element) =>
      $(element)
        .find("summary")
        .first()
        .text()
        .replace(/\s+/g, " ")
        .trim()
        .includes(year),
    )
    .first();
  return accordion
    .find("thead th")
    .toArray()
    .map((cell) => $(cell).text().replace(/\s+/g, " ").trim());
}

describe("applyProcurementTableOverrides", () => {
  it("adds the 2570 invitation row using the 2569 headers", () => {
    const source = record(
      "/จัดซื้อจัดจ้าง/ประกาศเชิญชวน-เปลี่ยนแป",
      procurementInvitationYearTableHtml(),
    );
    const updated = applyProcurementTableOverrides(source);
    const $ = cheerio.load(updated.contentHtml, null, false);
    const years = $(".lightweight-accordion")
      .map((_, element) =>
        $(element).find("summary").first().text().replace(/\s+/g, " ").trim(),
      )
      .get();

    expect(years).toEqual(["ปี 2570", "ปี 2569"]);
    expect(headersForYear(updated.contentHtml, "ปี 2570")).toEqual([
      "ลำดับ",
      "วันที่ประกาศ",
      "โครงการ",
      "งบประมาณโครงการ (บาท)",
      "เลขที่เอกสาร/ประกาศ",
      "เอกสาร",
    ]);
    expect(rowsForYear(updated.contentHtml, "ปี 2570")).toEqual([
      [
        "1",
        "21 ธันวาคม 2569",
        "ประกวดราคาเช่าเช่ารถยนต์ไฟฟ้า จำนวน 1 คัน ระยะเวลา 5 ปี ด้วยวิธีประกวดราคาอิเล็กทรอนิกส์ (e-bidding)",
        "1,202,000.00",
        "สทร.03/2570",
        "PDF",
      ],
      [
        "2",
        "10 พฤศจิกายน 2569",
        "การเช่าเช่ายานพาหนะ (รถตู้โดยสารขนาด 12 ที่นั่ง) จำนวน 1 คัน ตามประกาศ สถาบันวิจัยและพัฒนาเทคโนโลยีระบบราง (องค์การมหาชน)",
        "1,485,000.00",
        "สทร.02/2570",
        "PDF",
      ],
      [
        "3",
        "1 ตุลาคม 2569",
        "ประกวดราคาเช่ายานพาหนะ (รถตู้โดยสารขนาด 12 ที่นั่ง) จำนวน 1 คัน ด้วยวิธีประกวดราคาอิเล็กทรอนิกส์ (e-bidding)",
        "1,485,000.00",
        "สทร.01/2570",
        "PDF",
      ],
    ]);
    expect(updated.contentHtml).toContain(
      'href="/procurement-documents/procurement-invitation-ev-rental-5-years-2570-25691221.pdf"',
    );
    expect(updated.contentHtml).toContain(
      'href="/procurement-invitation-van-rental-12-seat-2570-25691001.pdf"',
    );
    expect(updated.contentHtml).toContain(
      'href="/procurement-invitation-van-rental-2570-25691110.pdf"',
    );
    expect(rowsForYear(updated.contentHtml, "ปี 2569")).toEqual([
      ["1", "4 มิถุนายน 2569", "ประกาศเดิม", "2,000,000.00", "–", "PDF"],
    ]);
    expect(applyProcurementTableOverrides(updated)).toBe(updated);
  });

  it("adds the 2570 procurement draft row using the 2569 table format", () => {
    const source = record(
      "/จัดซื้อจัดจ้าง/ร่างรายการข้อกำหนด-ร่าง",
      procurementDraftYearTableHtml(),
    );
    const updated = applyProcurementTableOverrides(source);
    const $ = cheerio.load(updated.contentHtml, null, false);
    const years = $(".lightweight-accordion")
      .map((_, element) =>
        $(element).find("summary").first().text().replace(/\s+/g, " ").trim(),
      )
      .get();

    expect(years).toEqual(["ปี 2570", "ปี 2569"]);
    expect(headersForYear(updated.contentHtml, "ปี 2570")).toEqual([
      "ลำดับ",
      "วันที่ประกาศ",
      "โครงการ",
      "งบประมาณโครงการ (บาท)",
      "เลขที่เอกสาร/ประกาศ",
      "เอกสาร",
    ]);
    expect(rowsForYear(updated.contentHtml, "ปี 2570")).toEqual([
      [
        "1",
        "30 กันยายน 2569",
        "ประกาศประกวดราคาโครงการเช่ายานพาหนะ (รถโดยสาร ขนาด 12 ที่นั่ง) จำนวน 1 คัน",
        "1,485,000.00",
        "–",
        "PDF",
      ],
    ]);
    expect(updated.contentHtml).toContain(
      'href="/procurement-tor-vehicle-rental-12-seat-2570-25690930.pdf"',
    );
    expect(rowsForYear(updated.contentHtml, "ปี 2569")).toEqual([
      ["1", "19 ก.พ. 2569", "รายการปี 2569", "1,000.00", "–", "PDF"],
    ]);
    expect(
      $(".lightweight-accordion").first().find("figure").hasClass("wp-block-table"),
    ).toBe(true);
    expect(applyProcurementTableOverrides(updated)).toBe(updated);
  });

  it("moves the latest vehicle rental price row to 2570 and preserves its details", () => {
    const source = record(
      "/จัดซื้อจัดจ้าง/ประกาศราคากลาง",
      yearTableHtml(
        `<tr><td>1</td><td>25 ก.ย. 2569</td><td>เช่ายานพาหนะ (รถโดยสาร ขนาด 12 ที่นั่ง) จำนวน 1 คัน</td><td>1,485,000.00</td><td>–</td><td><a href="/old.pdf">PDF</a></td></tr><tr><td>2</td><td>19 ก.พ. 2569</td><td>โครงการเดิม</td><td>6,499,654.33</td><td>–</td><td><a href="/older.pdf">PDF</a></td></tr>`,
      ),
    );

    const updated = applyProcurementTableOverrides(source);
    const $ = cheerio.load(updated.contentHtml, null, false);
    const years = $(".lightweight-accordion")
      .map((_, element) =>
        $(element).find("summary").first().text().replace(/\s+/g, " ").trim(),
      )
      .get();

    expect(years.slice(0, 3)).toEqual(["ปี 2570", "ปี 2569", "ปี 2568"]);
    expect(rowsForYear(updated.contentHtml, "ปี 2570")).toEqual([
      [
        "1",
        "25 ก.ย. 2569",
        "เช่ายานพาหนะ (รถโดยสาร ขนาด 12 ที่นั่ง) จำนวน 1 คัน",
        "1,485,000.00",
        "–",
        "PDF",
      ],
    ]);
    expect(rowsForYear(updated.contentHtml, "ปี 2569")).toEqual([
      ["1", "19 ก.พ. 2569", "โครงการเดิม", "6,499,654.33", "–", "PDF"],
    ]);
    expect(updated.contentHtml).toContain(
      'href="/procurement-vehicle-rental-25690925.pdf"',
    );

    const appliedTwice = applyProcurementTableOverrides(updated);
    expect(appliedTwice.contentHtml).toBe(updated.contentHtml);
    expect(rowsForYear(appliedTwice.contentHtml, "ปี 2570")).toHaveLength(1);
  });

  it("adds the quarterly winner row, fixes the title, and numbers bottom-up", () => {
    const source = record(
      "/จัดซื้อจัดจ้าง/ประกาศผลผู้ชนะการจัดซื",
      quarterlyYearTableHtml(
        `<tr><td>1</td><td>7 เมษายน 2569</td><td>ไตรมาสที่ 2</td><td>เผยแพร่ขึ้นเว็บ</td><td><a href="/old.pdf">PDF</a></td></tr>`,
      ),
    );
    const updated = applyProcurementTableOverrides(source);
    const updatedRows = rowsForYear(updated.contentHtml, "ปี 2569");

    expect(rowsForYear(updated.contentHtml, "ปี 2570")).toEqual([]);
    expect(headersForYear(updated.contentHtml, "ปี 2570")).toEqual([
      "ลำดับ",
      "วันที่ประกาศ",
      "โครงการ",
      "สถานะ",
      "เอกสาร",
    ]);
    expect(updatedRows.map((row) => row[0])).toEqual(["3", "2", "1"]);
    expect(updatedRows[0]?.[1]).toBe("9 ตุลาคม 2569");
    expect(updatedRows[0]?.[2]).toContain("ประจำไตรมาสที่ 4");
    expect(updatedRows[0]?.[2]).toContain("เดือนกรกฎาคม 2569 ถึง เดือนกันยายน 2569");
    expect(updatedRows[1]?.[1]).toBe("7 กรกฎาคม 2569");
    expect(updatedRows[1]?.[2]).toContain("ประจำไตรมาสที่ 3");
    expect(updatedRows[1]?.[2]).toContain("เดือน มิถุนายน 2569");
    expect(updatedRows[1]?.[2]).not.toContain("เดือน มีนาคม 2569");
    expect(updatedRows[2]?.[2]).toContain("ไตรมาสที่ 2");
    expect(updated.contentHtml).toContain(
      "/procurement-documents/procurement-quarterly-winner-q4-2569-20261009.pdf",
    );
    expect(updated.contentHtml).toContain(
      "/wp-content/uploads/2026/07/procurement-quarterly-winner-q3-2569.pdf",
    );
    expect(updated.contentHtml).not.toContain("drive.google.com");

    const appliedTwice = applyProcurementTableOverrides(updated);
    expect(appliedTwice.contentHtml).toBe(updated.contentHtml);
  });

  it("adds quarterly winner rows to year 2569 even when the source only has year 2570", () => {
    const source = record(
      "/จัดซื้อจัดจ้าง/ประกาศผลผู้ชนะการจัดซื",
      `<div class="lightweight-accordion"><details><summary><strong>ปี 2570</strong></summary><div class="lightweight-accordion-body"><table><thead><tr><th>ลำดับ</th><th>วันที่ประกาศ</th><th>โครงการ</th><th>สถานะ</th><th>เอกสาร</th></tr></thead><tbody></tbody></table></div></details></div>`,
    );
    const updated = applyProcurementTableOverrides(source);
    const $ = cheerio.load(updated.contentHtml, null, false);
    const years = $(".lightweight-accordion")
      .map((_, element) =>
        $(element).find("summary").first().text().replace(/\s+/g, " ").trim(),
      )
      .get();
    const rowsFor2569 = rowsForYear(updated.contentHtml, "ปี 2569");

    expect(years).toEqual(["ปี 2569", "ปี 2570"]);
    expect(rowsFor2569[0]?.[1]).toBe("9 ตุลาคม 2569");
    expect(rowsFor2569[0]?.[2]).toContain("ประจำไตรมาสที่ 4");
    expect(rowsFor2569[0]?.[2]).toContain("เดือนกรกฎาคม 2569 ถึง เดือนกันยายน 2569");
    expect(rowsFor2569[0]?.[3]).toBe("เผยแพร่ขึ้นเว็บ");
    expect(updated.contentHtml).toContain(
      "/procurement-documents/procurement-quarterly-winner-q4-2569-20261009.pdf",
    );
    expect(rowsForYear(updated.contentHtml, "ปี 2570")).toEqual([]);
    expect(applyProcurementTableOverrides(updated).contentHtml).toBe(updated.contentHtml);
  });

  it("adds the November summary in 2570 and preserves the October summary there", () => {
    const source = record(
      "/จัดซื้อจัดจ้าง/ประกาศจดซอจดจางตามแบบส",
      yearTableHtml(
        `<tr><td>1</td><td>9 พฤศจิกายน 2569</td><td>สรุปผลการดำเนินการจัดซื้อจัดจ้างในรอบเดือน ตุลาคม 2569</td><td>เผยแพร่ขึ้นเว็บ</td><td><a href="/old-october.pdf">PDF</a></td></tr><tr><td>7</td><td>14 พฤษภาคม 2569</td><td>สรุปผลการดำเนินการจัดซื้อจัดจ้างในรอบเดือน เมษายน</td><td>เผยแพร่ขึ้นเว็บ</td><td><a href="/old.pdf">PDF</a></td></tr>`,
      ),
    );
    const updated = applyProcurementTableOverrides(source);
    const updatedRows = rowsForYear(updated.contentHtml, "ปี 2569");
    const currentRows = rowsForYear(updated.contentHtml, "ปี 2570");

    expect(updatedRows.map((row) => row[0])).toEqual(["1", "2", "3", "4", "5", "6"]);
    expect(currentRows).toHaveLength(2);
    expect(currentRows[0]?.slice(0, 4)).toEqual([
      "1",
      "2 ธันวาคม 2569",
      "สรุปผลการดำเนินการจัดซื้อจัดจ้างในรอบเดือน พฤศจิกายน 2569",
      "เผยแพร่ขึ้นเว็บ",
    ]);
    expect(currentRows[1]?.slice(0, 4)).toEqual([
      "2",
      "9 พฤศจิกายน 2569",
      "สรุปผลการดำเนินการจัดซื้อจัดจ้างในรอบเดือน ตุลาคม 2569",
      "เผยแพร่ขึ้นเว็บ",
    ]);
    expect(updatedRows[0]?.[1]).toBe("9 ตุลาคม 2569");
    expect(updatedRows[0]?.[2]).toBe(
      "สรุปผลการดำเนินการจัดซื้อจัดจ้างในรอบเดือน กันยายน 2569",
    );
    expect(updatedRows[1]?.[1]).toBe("2 กันยายน 2569");
    expect(updatedRows[1]?.[2]).toBe(
      "สรุปผลการดำเนินการจัดซื้อจัดจ้างในรอบเดือน สิงหาคม 2569",
    );
    expect(updatedRows[2]?.[1]).toBe("5 สิงหาคม 2569");
    expect(updatedRows[2]?.[2]).toBe(
      "สรุปผลการดำเนินการจัดซื้อจัดจ้างในรอบเดือน กรกฎาคม 2569",
    );
    expect(updatedRows[3]?.[1]).toBe("3 กรกฎาคม 2569");
    expect(updatedRows[4]?.[1]).toBe("11 มิถุนายน 2569");
    expect(updatedRows[5]?.[1]).toBe("14 พฤษภาคม 2569");
    expect(applyProcurementTableOverrides(updated).contentHtml).toBe(updated.contentHtml);
    expect(applyProcurementTableOverrides(source).contentHtml).toContain(
      "/procurement-documents/procurement-summary-november-2569-20261202.pdf",
    );
    expect(applyProcurementTableOverrides(source).contentHtml).toContain(
      "/procurement-documents/procurement-summary-october-2569-20261109.pdf",
    );
    expect(applyProcurementTableOverrides(source).contentHtml).toContain(
      "/procurement-documents/procurement-summary-september-2569-20261009.pdf",
    );
    expect(applyProcurementTableOverrides(source).contentHtml).toContain(
      "/wp-content/uploads/2026/09/procurement-summary-august-2569-20260902.pdf",
    );
    expect(applyProcurementTableOverrides(source).contentHtml).toContain(
      "/wp-content/uploads/2026/08/procurement-summary-july-2569-20260805.pdf",
    );
    expect(applyProcurementTableOverrides(source).contentHtml).toContain(
      "/wp-content/uploads/2026/07/procurement-summary-june-2569-20260703.pdf",
    );
    expect(applyProcurementTableOverrides(source).contentHtml).toContain(
      "/wp-content/uploads/2026/07/procurement-summary-june-2569-20260611.pdf",
    );
  });

  it("adds the September, August, and July winner rows to the winner price table and numbers bottom-up", () => {
    const source = record(
      "/จัดซื้อจัดจ้าง/ประกาศผลผู้ชนะการเสนอร",
      winnerYearTableHtml(
        `<tr><td>1</td><td>22 พฤษภาคม 2569</td><td>รายการเดิม</td><td>1.00</td><td>–</td><td><a href="/old.pdf">PDF</a></td></tr>`,
      ),
    );
    const updated = applyProcurementTableOverrides(source);
    const updatedRows = rowsForYear(updated.contentHtml, "ปี 2569");
    const $ = cheerio.load(updated.contentHtml, null, false);
    const years = $(".lightweight-accordion")
      .map((_, element) =>
        $(element).find("summary").first().text().replace(/\s+/g, " ").trim(),
      )
      .get();

    expect(years.slice(0, 2)).toEqual(["ปี 2570", "ปี 2569"]);
    expect(rowsForYear(updated.contentHtml, "ปี 2570")[0]).toEqual([
      "7",
      "26 พฤศจิกายน 2569",
      "ประกาศผู้ชนะการเสนอราคา ขออนุมัติรายงานผลการพิจารณาจัดซื้อวัสดุสำนักงานและวัสดุคอมพิวเตอร์จำนวน 18 รายการ โดยวิธีเฉพาะเจาะจง",
      "107,770.40",
      "–",
      "PDF",
    ]);
    expect(updated.contentHtml).toContain(
      'href="/procurement-documents/procurement-winner-office-and-computer-supplies-25691126.pdf"',
    );
    expect(rowsForYear(updated.contentHtml, "ปี 2570")[1]).toEqual([
      "6",
      "26 พฤศจิกายน 2569",
      "ประกาศผู้ชนะการเสนอราคา เช่ายานพาหนะ (รถตู้โดยสาร ขนาด 12 ที่นั่ง) จำนวน 1 คัน ระยะเวลาเช่า 5 ปี โดยวิธีประกวดราคาอิเล็กทรอนิกส์ (e-bidding)",
      "1,341,138.00",
      "–",
      "PDF",
    ]);
    expect(updated.contentHtml).toContain(
      'href="/procurement-documents/procurement-winner-passenger-van-rental-5-years-25691126.pdf"',
    );
    expect(rowsForYear(updated.contentHtml, "ปี 2570")).toEqual([
      [
        "7",
        "26 พฤศจิกายน 2569",
        "ประกาศผู้ชนะการเสนอราคา ขออนุมัติรายงานผลการพิจารณาจัดซื้อวัสดุสำนักงานและวัสดุคอมพิวเตอร์จำนวน 18 รายการ โดยวิธีเฉพาะเจาะจง",
        "107,770.40",
        "–",
        "PDF",
      ],
      [
        "6",
        "26 พฤศจิกายน 2569",
        "ประกาศผู้ชนะการเสนอราคา เช่ายานพาหนะ (รถตู้โดยสาร ขนาด 12 ที่นั่ง) จำนวน 1 คัน ระยะเวลาเช่า 5 ปี โดยวิธีประกวดราคาอิเล็กทรอนิกส์ (e-bidding)",
        "1,341,138.00",
        "–",
        "PDF",
      ],
      [
        "5",
        "30 กันยายน 2569",
        "ประกาศผู้ชนะการเสนอราคา ขออนุมัติเช่าเครื่องถ่ายเอกสารประจำปี งบประมาณ 2570 จำนวน 1 เครื่อง โดยวิธีเฉพาะเจาะจง",
        "240,000.00",
        "–",
        "PDF",
      ],
      [
        "4",
        "30 กันยายน 2569",
        "ประกาศผู้ชนะการเสนอราคา ขออนุมัติงานจ้างเหมาบริการพนักงานจัดเตรียมอาหารและเครื่องดื่ม ประจำปีงบประมาณ 2570 โดยวิธีเฉพาะเจาะจง",
        "187,200.00",
        "–",
        "PDF",
      ],
      [
        "3",
        "30 กันยายน 2569",
        "ประกาศผู้ชนะการเสนอราคา จ้างเหมาบริการพนักงานขับรถยนต์ไฟฟ้า จำนวน 1 คน โดยวิธีเฉพาะเจาะจง",
        "214,800.00",
        "–",
        "PDF",
      ],
      [
        "2",
        "30 กันยายน 2569",
        "ประกาศผู้ชนะการเสนอราคา จ้างเหมาบริการพนักงานขับรถตู้โดยสาร ขนาด 12 ที่นั่ง จำนวน 1 คน โดยวิธีเฉพาะเจาะจง",
        "215,712.00",
        "–",
        "PDF",
      ],
      [
        "1",
        "30 กันยายน 2569",
        "ประกาศผู้ชนะการเสนอราคา จ้างเหมาทำความสะอาดสำนักงาน จำนวน 2 คน โดยวิธีเฉพาะเจาะจง",
        "499,476.00",
        "–",
        "PDF",
      ],
    ]);
    expect(updated.contentHtml).toContain(
      'href="/procurement-winner-driver-ev-25690930.pdf"',
    );
    expect(updated.contentHtml).toContain(
      'href="/procurement-winner-passenger-van-driver-25690930.pdf"',
    );
    expect(updated.contentHtml).toContain(
      'href="/procurement-winner-office-cleaning-25690930.pdf"',
    );
    expect(updated.contentHtml).toContain(
      'href="/procurement-winner-food-service-2570-25690930.pdf"',
    );
    expect(updated.contentHtml).toContain(
      'href="/procurement-winner-photocopier-rental-2570-25690930.pdf"',
    );
    expect(headersForYear(updated.contentHtml, "ปี 2570")).toEqual([
      "ลำดับ",
      "วันที่ประกาศ",
      "โครงการ/กิจกรรม",
      "งบประมาณโครงการ (บาท)",
      "เลขที่เอกสาร/ประกาศ",
      "เอกสาร",
    ]);

    expect(updatedRows.map((row) => row[0])).toEqual([
      "12",
      "11",
      "10",
      "9",
      "8",
      "7",
      "6",
      "5",
      "4",
      "3",
      "2",
      "1",
    ]);
    expect(updatedRows[0]?.[1]).toBe("1 กันยายน 2569");
    expect(updatedRows[0]?.[2]).toContain("ระบบฐานข้อมูลกลางของประเทศ");
    expect(updatedRows[0]?.[3]).toBe("430,000.00");
    expect(updatedRows[1]?.[1]).toBe("28 สิงหาคม 2569");
    expect(updatedRows[1]?.[2]).toContain("จัดพิมพ์รูปเล่มมาตรฐาน");
    expect(updatedRows[1]?.[3]).toBe("208,594.00");
    expect(updatedRows[2]?.[1]).toBe("19 สิงหาคม 2569");
    expect(updatedRows[2]?.[2]).toContain("งานจ้างที่ปรึกษาโครงการส่งเสริมการแข่งขัน");
    expect(updatedRows[2]?.[3]).toBe("900,000.00");
    expect(updatedRows[3]?.[1]).toBe("21 กรกฎาคม 2569");
    expect(updatedRows[3]?.[2]).toContain("Siamese Train");
    expect(updatedRows[3]?.[3]).toBe("21,000,000.00");
    expect(updatedRows[4]?.[1]).toBe("17 กรกฎาคม 2569");
    expect(updatedRows[4]?.[2]).toContain("International Engineering Expo 2026");
    expect(updatedRows[4]?.[3]).toBe("160,500.00");
    expect(updatedRows[5]?.[2]).toContain("ทรัพย์สินทางปัญญาของสถาบัน");
    expect(updatedRows[5]?.[3]).toBe("4,300,000.00");
    expect(updatedRows[6]?.[2]).toContain("จัดทำของที่ระลึก");
    expect(updatedRows[6]?.[3]).toBe("249,738.00");
    expect(updatedRows[7]?.[2]).toContain("National Rolling Stock Company");
    expect(updatedRows[7]?.[3]).toBe("7,950,000.00");
    expect(updatedRows[8]?.[2]).toContain("จัดจ้างงานออกแบบและพิมพ์รายงานประจำปี 2568");
    expect(updatedRows[8]?.[3]).toBe("342,400.00");
    expect(updatedRows[9]?.[2]).toContain("Infrastructure Enhancement");
    expect(updatedRows[9]?.[3]).toBe("11,354,305.00");
    expect(updated.contentHtml).toContain(
      "/wp-content/uploads/2026/09/procurement-winner-database-capability-25690901.pdf",
    );
    expect(updated.contentHtml).toContain(
      "/wp-content/uploads/2026/08/procurement-winner-standard-publication-25690828.pdf",
    );
    expect(updated.contentHtml).toContain(
      "/wp-content/uploads/2026/08/procurement-winner-rail-competition-consultant-25690819.pdf",
    );
    expect(updated.contentHtml).toContain(
      "/wp-content/uploads/2026/07/procurement-winner-consultant-ip-management-25690708.pdf",
    );
    expect(updated.contentHtml).toContain(
      "/wp-content/uploads/2026/07/procurement-winner-souvenir-design-25690708.pdf",
    );
    expect(updated.contentHtml).toContain(
      "/wp-content/uploads/2026/07/procurement-winner-infrastructure-enhancement-consultant.pdf",
    );
    expect(updated.contentHtml).toContain(
      "/wp-content/uploads/2026/07/ประกาศผู้ชนะ_17_07_2569.pdf?v=20260717",
    );
    expect(updated.contentHtml).toContain(
      "/wp-content/uploads/2026/07/ประกาศผู้ชนะโครงการพัฒนาตู้รถไฟท่องเที่ยว_21_07_2569.pdf?v=20260721",
    );
    expect(updated.contentHtml).not.toContain("drive.google.com");

    const appliedTwice = applyProcurementTableOverrides(updated);
    expect(appliedTwice.contentHtml).toBe(updated.contentHtml);
  });

  it("keeps the 10 July winner row above the older July winner rows", () => {
    const source = record(
      "/จัดซื้อจัดจ้าง/ประกาศผลผู้ชนะการเสนอร",
      winnerYearTableHtml(
        `<tr><td>1</td><td>10 กรกฎาคม 2569</td><td>เรื่อง ประกาศผู้ชนะการเสนอราคา จ้างเหมาบริการจัดงานพิธีทำบุญวันสถาปนา สถาบันวิจัยและพัฒนาเทคโนโลยีระบบราง (องค์การมหาชน) ครบรอบ 5 ปี โดยวิธีเฉพาะเจาะจง</td><td>250,000.00</td><td>–</td><td><a href="/wp-content/uploads/2026/07/procurement-winner-rtrda-5th-anniversary-25690710.pdf">PDF</a></td></tr><tr><td>2</td><td>25 มิถุนายน 2569</td><td>รายการเดิม</td><td>1.00</td><td>–</td><td><a href="/old.pdf">PDF</a></td></tr>`,
      ),
    );
    const updatedRows = rowsForYear(
      applyProcurementTableOverrides(source).contentHtml,
      "ปี 2569",
    );

    expect(updatedRows.map((row) => row[0])).toEqual([
      "13",
      "12",
      "11",
      "10",
      "9",
      "8",
      "7",
      "6",
      "5",
      "4",
      "3",
      "2",
      "1",
    ]);
    expect(updatedRows[0]?.[1]).toBe("1 กันยายน 2569");
    expect(updatedRows[1]?.[1]).toBe("28 สิงหาคม 2569");
    expect(updatedRows[2]?.[1]).toBe("19 สิงหาคม 2569");
    expect(updatedRows[3]?.[1]).toBe("21 กรกฎาคม 2569");
    expect(updatedRows[4]?.[1]).toBe("17 กรกฎาคม 2569");
    expect(updatedRows[5]?.[1]).toBe("10 กรกฎาคม 2569");
    expect(updatedRows[5]?.[2]).toContain("จ้างเหมาบริการจัดงานพิธีทำบุญวันสถาปนา");
    expect(updatedRows.slice(6, 9).map((row) => row[1])).toEqual([
      "8 กรกฎาคม 2569",
      "8 กรกฎาคม 2569",
      "8 กรกฎาคม 2569",
    ]);
    expect(updatedRows[9]?.[1]).toBe("7 กรกฎาคม 2569");
  });

  it("prepends rail component standards using the shared rail card format", () => {
    const source = record(
      "/มาตรฐานระบบราง-สทร",
      `<div class="lightweight-accordion"><details><summary class="lightweight-accordion-title"><strong>มาตรฐานชิ้นส่วนระบบราง</strong></summary><div class="lightweight-accordion-body"><p>เดิม</p></div></details></div>`,
    );
    const updated = applyProcurementTableOverrides(source);
    const $ = cheerio.load(updated.contentHtml, null, false);

    expect($(".rtrda-rail-component-standards-table")).toHaveLength(0);
    expect($(".rtrda-rail-component-standards-files").hasClass("wp-block-columns")).toBe(
      true,
    );
    expect($(".rtrda-rail-component-card-grid")).toHaveLength(0);
    expect($(".rtrda-rail-component-card")).toHaveLength(5);
    expect($(".rtrda-rail-component-standards-files").attr("style")).toBeUndefined();
    expect($(".rtrda-rail-component-card").first().attr("style")).toBeUndefined();
    expect($(".rtrda-rail-component-standards-files > .wp-block-spacer")).toHaveLength(0);
    expect($(".rtrda-rail-component-standards-files img")).toHaveLength(5);
    expect($(".rtrda-rail-component-standards-files img").first().attr("src")).toContain(
      "ct-2002-2005-2569-rail-fastening-components.png",
    );
    expect($(".rtrda-rail-component-standards-files h6").first().text()).toBe(
      "ชุดมาตรฐานอุปกรณ์ยึดเหนี่ยวราง",
    );
    expect(
      $(".rtrda-rail-component-standards-files .wp-block-button__link").first().text(),
    ).toBe("อ่านเพิ่มเติม");
    expect(
      $(".rtrda-rail-component-standards-files .simple-download-counter-link")
        .first()
        .attr("data-pdf-reader-ignore"),
    ).toBe("true");
    expect(
      $(".rtrda-rail-component-standards-files .simple-download-counter-link")
        .first()
        .text(),
    ).toBe("ดาวน์โหลดไฟล์");
    const componentIndex = updated.contentHtml.indexOf(
      "rtrda-rail-component-standards-files",
    );
    const originalIndex = updated.contentHtml.indexOf("เดิม");
    expect(componentIndex).toBeGreaterThan(-1);
    expect(originalIndex).toBeGreaterThan(componentIndex);
    expect(updated.contentHtml).toContain(
      "/wp-content/uploads/standards/rail-components/ct-2002-2005-2569-rail-fastening-components.pdf",
    );
    expect(updated.contentHtml).not.toContain("drive.google.com");
  });

  it("replaces incomplete welding and other standard cards with complete document cards", () => {
    const source = record(
      "/มาตรฐานระบบราง-สทร",
      `<div class="lightweight-accordion"><details open><summary class="lightweight-accordion-title"><strong>มาตรฐานงานเชื่อม</strong></summary><div class="lightweight-accordion-body"><p>–</p></div></details></div><div class="lightweight-accordion"><details open><summary class="lightweight-accordion-title"><strong>อื่นๆ</strong></summary><div class="lightweight-accordion-body"><p>–</p></div></details></div>`,
    );
    const updated = applyProcurementTableOverrides(source);
    const $ = cheerio.load(updated.contentHtml, null, false);
    const welding = $(".rtrda-rail-welding-files");
    const other = $(".rtrda-other-rail-standard-files");

    expect(welding.hasClass("wp-block-columns")).toBe(true);
    expect(welding.find(".wp-block-column")).toHaveLength(3);
    expect(
      welding
        .find("h6")
        .toArray()
        .map((heading) => $(heading).text()),
    ).toEqual([
      "มาตรฐานแนะนำการเชื่อมซ่อมผิวหัวรางด้วยการเชื่อมอาร์ก",
      "มาตรฐานการทดสอบเพื่อรับรองการเชื่อมซ่อมผิวหัวรางด้วยการเชื่อมอาร์ก",
      "ชุดมาตรฐานการทดสอบโดยไม่ทำลายบนรอยเชื่อมรางรถไฟ",
    ]);
    expect(welding.text()).not.toContain("สทร-RS-6001-2568");
    expect(welding.text()).not.toContain("สทร-RS-6002-2568");
    expect(
      welding
        .find("a")
        .filter((_, link) => $(link).text() === "ดาวน์โหลดไฟล์")
        .last()
        .attr("href"),
    ).toBe("/sdc_download/ct-6002-6004-2568");
    expect($("details[open]")).toHaveLength(0);
    expect(other.find(".wp-block-column")).toHaveLength(1);
    expect(other.hasClass("rtrda-rail-standards-files--single")).toBe(true);
    expect(other.find("h6").text()).toBe("รายงานการพัฒนามาตรฐานระบบราง");
    expect(
      other
        .find("a")
        .filter((_, link) => $(link).text() === "อ่านเพิ่มเติม")
        .attr("href"),
    ).toBe("/sdc_download/5544");
    expect(updated.contentHtml).not.toContain("<p>–</p>");
  });

  it("shows the evacuation safety standard without its SS code and retains its original PDF", () => {
    const source = record(
      "/มาตรฐานระบบราง-สทร",
      `<div class="lightweight-accordion"><details><summary class="lightweight-accordion-title"><strong>มาตรฐานงานเชื่อม</strong></summary><div class="lightweight-accordion-body"><p>–</p></div></details></div>`,
    );
    const updated = applyProcurementTableOverrides(source);
    const $ = cheerio.load(updated.contentHtml, null, false);
    const section = $(".rtrda-rail-safety-standards");

    expect(section.find("h6").text()).toBe(
      "มาตรฐานว่าด้วยการอพยพผู้ใช้บริการขนส่งทางราง กรณีเกิดเหตุอัคคีภัยหรือกรณีฉุกเฉิน",
    );
    expect(section.find("h6").text()).not.toContain("SS-1001:2569");
    expect(section.find("img").attr("src")).toBe(
      "/standards/ss-1001-2569-evacuation.jpg",
    );
    expect(
      section
        .find("a")
        .map((_, element) => $(element).attr("href"))
        .get(),
    ).toEqual([
      "/standards/ss-1001-2569-evacuation.pdf",
      "/standards/ss-1001-2569-evacuation.pdf",
    ]);
  });

  it("adds development plan and standards compilation cards before high-speed rail", () => {
    const source = record(
      "/มาตรฐานระบบราง-สทร",
      `<div class="lightweight-accordion"><details><summary class="lightweight-accordion-title"><strong>มาตรฐานโครงการรถไฟความเร็วสูง</strong></summary><div class="lightweight-accordion-body"><p>เดิม</p></div></details></div>`,
    );
    const updated = applyProcurementTableOverrides(source);
    const $ = cheerio.load(updated.contentHtml, null, false);
    const accordions = $(".lightweight-accordion");
    const developmentPlan = accordions.filter((_, element) =>
      $(element).find("summary").text().includes("แผนพัฒนามาตรฐานระบบขนส่งทางราง"),
    );
    const compilation = accordions.filter((_, element) =>
      $(element).find("summary").text().includes("ประมวลมาตรฐานระบบขนส่งทางราง"),
    );

    expect(
      developmentPlan.find(".rtrda-rail-standards-files .wp-block-column"),
    ).toHaveLength(1);
    expect(developmentPlan.find(".rtrda-rail-standards-files--single")).toHaveLength(1);
    expect(developmentPlan.find("h6").text()).toBe(
      "แผนพัฒนามาตรฐานระบบขนส่งทางรางของ สทร.",
    );
    expect(compilation.find(".rtrda-rail-standards-files .wp-block-column")).toHaveLength(
      6,
    );
    expect(compilation.find(".rtrda-rail-standards-files--single")).toHaveLength(0);
    expect(
      compilation
        .find("h6")
        .toArray()
        .map((heading) => $(heading).text()),
    ).toEqual([
      "ประมวลมาตรฐานระบบขนส่งทางรางด้านระบบไฟฟ้า",
      "ประมวลมาตรฐานระบบขนส่งทางรางด้านสิ่งแวดล้อมและพลังงาน",
      "ประมวลมาตรฐานระบบขนส่งทางรางด้านระบบการเดินรถและซ่อมบำรุง",
      "ประมวลมาตรฐานระบบขนส่งทางรางด้านระบบอาณัติสัญญาณและการสื่อสาร",
      "ประมวลมาตรฐานระบบขนส่งทางรางด้านความปลอดภัยและความมั่นคง",
      "ประมวลมาตรฐานระบบขนส่งทางรางด้านล้อเลื่อน",
    ]);
    expect(compilation.find("img").first().attr("src")).toBe(
      "/wp-content/uploads/2026/07/rtrda-rail-standards-electrical-systems.png",
    );
    expect(updated.contentHtml).toContain(
      "/wp-content/uploads/2026/07/rtrda-rail-standards-development-plan.pdf",
    );
    expect(updated.contentHtml).toContain(
      "/wp-content/uploads/2026/07/rtrda-rail-standards-rolling-stock.pdf",
    );
    expect(updated.contentHtml).toContain("ดาวน์โหลดไฟล์");
    expect(updated.contentHtml.indexOf("แผนพัฒนามาตรฐานระบบขนส่งทางราง")).toBeLessThan(
      updated.contentHtml.indexOf("มาตรฐานโครงการรถไฟความเร็วสูง"),
    );
  });

  it("adds the algorithm cancellation announcement to the 2570 table", () => {
    const source = record(
      "/จัดซื้อจัดจ้าง/ยกเลิกประกาศเชิญชวน-ผู้",
      `<div class="lightweight-accordion"><details><summary><h1><strong>ปี 2568</strong></h1></summary><div class="lightweight-accordion-body"><figure class="wp-block-table"><table><thead><tr><th>ลำดับ</th><th>วันที่ประกาศ</th><th>โครงการ</th><th>สถานะ</th><th>เอกสาร</th></tr></thead><tbody><tr><td>1</td><td>13 สิงหาคม 2568</td><td>รายการเดิม</td><td>เผยแพร่ขึ้นเว็บ</td><td><a href="/old.pdf">PDF</a></td></tr></tbody></table></figure></div></details></div>`,
    );
    const updated = applyProcurementTableOverrides(source);
    const $ = cheerio.load(updated.contentHtml, null, false);
    const firstAccordion = $(".lightweight-accordion").first();

    expect(firstAccordion.find("summary").text()).toContain("ปี 2570");
    const row = firstAccordion.find("tbody tr");
    expect(row).toHaveLength(1);
    expect(row.text()).toContain("5 พฤศจิกายน 2569");
    expect(row.text()).toContain("งานจ้างที่ปรึกษาโครงการศึกษาพัฒนา Algorithm");
    expect(row.text()).toContain("เผยแพร่ขึ้นเว็บ");
    expect(row.find("a").text()).toBe("PDF");
    expect(row.find("a").attr("href")).toBe(
      "/procurement-documents/cancel-winner-algorithm-25691105.pdf",
    );
    expect(applyProcurementTableOverrides(updated).contentHtml).toBe(updated.contentHtml);
  });

  it("adds the National Rolling Stock Company winner row for 2569", () => {
    const source = record(
      "/จัดซื้อจัดจ้าง/ประกาศผลผู้ชนะการเสนอร",
      `<div class="lightweight-accordion"><details><summary><h1><strong>ปี 2569</strong></h1></summary><div class="lightweight-accordion-body"><figure class="wp-block-table"><table><thead><tr><th>ลำดับ</th><th>วันที่ประกาศ</th><th>โครงการ</th><th>งบประมาณ</th><th>สถานะ</th><th>เอกสาร</th></tr></thead><tbody></tbody></table></figure></div></details></div>`,
    );
    const updated = applyProcurementTableOverrides(source);
    const $ = cheerio.load(updated.contentHtml, null, false);
    const row = $("tbody tr")
      .filter((_, element) =>
        $(element).text().includes("National Rolling Stock Company"),
      )
      .first();

    expect(row.find("td").first().text()).toBe("4");
    expect(row.text()).toContain("8 กรกฎาคม 2569");
    expect(row.text()).toContain("National Rolling Stock Company");
    expect(row.text()).toContain("7,950,000.00");
    expect(row.find("a").attr("href")).toBe(
      "/wp-content/uploads/2026/07/procurement-winner-national-rolling-stock-company-25690708.pdf",
    );
  });

  it("adds the 1 May passenger coach refurbishment winner row with its PDF", () => {
    const source = record(
      "/จัดซื้อจัดจ้าง/ประกาศผลผู้ชนะการเสนอร",
      yearTableHtml(
        `<tr><td>1</td><td>6 พฤษภาคม 2569</td><td>รายการเดิม</td><td>1.00</td><td>–</td><td><a href="/old.pdf">PDF</a></td></tr>`,
      ),
    );
    const updated = applyProcurementTableOverrides(source);
    const $ = cheerio.load(updated.contentHtml, null, false);
    const row = $("tbody tr")
      .filter((_, element) => $(element).text().includes("Passenger Coach Refurbishment"))
      .first();

    expect(row.find("td").eq(1).text()).toBe("1 พฤษภาคม 2569");
    expect(row.text()).toContain("40,433,706.00");
    expect(row.find("a").attr("href")).toBe(
      "/wp-content/uploads/2026/05/procurement-winner-passenger-coach-refurbishment-25690501.pdf?v=20260501",
    );
  });
});
