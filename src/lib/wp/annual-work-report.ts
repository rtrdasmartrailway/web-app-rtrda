import * as cheerio from "cheerio";
import type { WpContentRecord } from "./types";
import { normalizeRoutePath } from "./url";

export const ANNUAL_WORK_REPORT_PATH =
  "/เอกสารเผยแพร่/เผยแพร่ข้อมูลตามหลักธร/รายงานผลการดำเนินงาน";
export const ANNUAL_WORK_REPORT_2570_PDF =
  "/annual-work-reports/annual-audit-plan-2570.pdf";

export function applyAnnualWorkReportOverride(record: WpContentRecord): WpContentRecord {
  if (normalizeRoutePath(record.path).normalize("NFC") !== ANNUAL_WORK_REPORT_PATH) {
    return record;
  }

  const $ = cheerio.load(record.contentHtml, null, false);
  const year2570 = $(".lightweight-accordion")
    .filter((_, element) => $(element).find("summary").first().text().includes("2570"))
    .first();
  const title =
    record.language === "en" ? "Working Paper 2570" : "รายงานการดำเนินงาน ปี 2570";
  const downloadLabel = record.language === "en" ? "Download PDF" : "ดาวน์โหลด PDF";

  if (year2570.length > 0) {
    const row = year2570
      .find("tbody tr")
      .filter((_, element) =>
        $(element).find("td").eq(1).text().includes("แผนการตรวจสอบประจำปีงบประมาณ"),
      )
      .first();
    if (row.length > 0) {
      const fileCell = row.find("td").eq(2);
      if (
        row.find("td").eq(1).text().trim() === "แผนการตรวจสอบประจำปีงบประมาณ พ.ศ. 2570" &&
        fileCell.find(`a[href="${ANNUAL_WORK_REPORT_2570_PDF}"]`).length > 0
      ) {
        return record;
      }
      row.find("td").eq(1).text("แผนการตรวจสอบประจำปีงบประมาณ พ.ศ. 2570");
      fileCell
        .empty()
        .append(
          $("<a></a>")
            .attr("href", ANNUAL_WORK_REPORT_2570_PDF)
            .attr("target", "_blank")
            .attr("rel", "noreferrer noopener")
            .text(downloadLabel),
        );
      return { ...record, contentHtml: $.html() };
    }
  }

  const year2569 = $(".lightweight-accordion")
    .filter((_, element) => $(element).find("summary").first().text().includes("2569"))
    .first();
  const table = year2569.find("table").first();
  if (table.length === 0) return record;

  const accordion = year2569.clone();
  accordion.find("summary").first().find("strong").first().text(title);
  if (accordion.find("summary strong").length === 0) {
    accordion.find("summary").first().text(title);
  }
  const body = accordion.find("tbody").first().empty();
  const row = $("<tr></tr>");
  for (const value of ["1", "แผนการตรวจสอบประจำปีงบประมาณ พ.ศ. 2570"]) {
    row.append(
      $('<td class="has-text-align-center" data-align="center"></td>').text(value),
    );
  }
  row.append(
    $('<td class="has-text-align-center" data-align="center"></td>').append(
      $("<a></a>")
        .attr("href", ANNUAL_WORK_REPORT_2570_PDF)
        .attr("target", "_blank")
        .attr("rel", "noreferrer noopener")
        .text(downloadLabel),
    ),
  );
  body.append(row);
  year2569.before(accordion);
  return { ...record, contentHtml: $.html() };
}
