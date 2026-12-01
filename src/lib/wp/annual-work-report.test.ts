import { describe, expect, it } from "vitest";
import * as cheerio from "cheerio";
import type { WpContentRecord } from "./types";
import {
  ANNUAL_WORK_REPORT_2570_PDF,
  applyAnnualWorkReportOverride,
} from "./annual-work-report";

function record(
  path = "/เอกสารเผยแพร่/เผยแพร่ข้อมูลตามหลักธร/รายงานผลการดำเนินงาน",
): WpContentRecord {
  return {
    id: "th-report-page",
    wpId: "report-page",
    language: "th",
    kind: "page",
    path,
    sourceUrl: `https://test.rtrda.or.th${path}`,
    title: "รายงานการดำเนินงาน",
    excerpt: "",
    contentHtml: `<div class="lightweight-accordion"><details><summary><span><strong>รายงานการดำเนินงาน ปี 2569</strong></span></summary><div class="lightweight-accordion-body"><table><thead><tr><th>ลำดับ</th><th>เอกสาร</th><th>ไฟล์</th></tr></thead><tbody><tr><td>1</td><td>เอกสารเดิม</td><td><a href="/old.pdf">ดาวน์โหลด PDF</a></td></tr></tbody></table></div></details></div>`,
    searchText: "",
    modified: "2026-01-01T00:00:00",
    date: "2026-01-01T00:00:00",
    parentPath: null,
    categoryIds: [],
    featuredMediaId: null,
    authorId: null,
  };
}

describe("annual work report override", () => {
  it("adds a 2570 table with the supplied annual audit plan PDF", () => {
    const result = applyAnnualWorkReportOverride(record());
    const $ = cheerio.load(result.contentHtml, null, false);
    const year2570 = $(".lightweight-accordion").first();

    expect(year2570.find("summary").text()).toContain("ปี 2570");
    expect(year2570.find("tbody tr")).toHaveLength(1);
    expect(year2570.find("tbody tr td").eq(1).text()).toBe(
      "แผนการตรวจสอบประจำปีงบประมาณ พ.ศ. 2570",
    );
    expect(year2570.find("tbody tr a").attr("href")).toBe(ANNUAL_WORK_REPORT_2570_PDF);
    expect($(".lightweight-accordion").eq(1).find("tbody tr")).toHaveLength(1);
  });

  it("leaves other pages unchanged", () => {
    const otherPage = record("/different-page");
    expect(applyAnnualWorkReportOverride(otherPage)).toBe(otherPage);
  });
});
