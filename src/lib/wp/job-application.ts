import * as cheerio from "cheerio";
import type { Cheerio } from "cheerio";
import type { AnyNode } from "domhandler";
import type { WpContentRecord } from "./types";
import { normalizeRoutePath } from "./url";

const JOB_APPLICATION_PATH = "/ข่าวสาร-กิจกรรม/ร่วมงานกับ-สทร/สมัครงาน";
const PREVIOUS_NOTICE_DATE = "28 กันยายน 2569";
const TARGET_POSITION = "เจ้าหน้าที่สนับสนุนงานนโยบายและแผน";
const NOTICE_DOCUMENT_URL = "/job-application-policy-planning-support-25691001.pdf";
const SELECTED_CANDIDATES_DATE = "23 พฤศจิกายน 2569";
const PREVIOUS_SELECTED_CANDIDATES_TITLE =
  "ประกาศรายชื่อผู้มีสิทธิ์เข้ารับการสอบคัดเลือกเป็นเจ้าหน้าที่ของสถาบันฯ ครั้งที่ 2/2569";
const SELECTED_CANDIDATES_TITLE =
  "ประกาศรายชื่อผู้ผ่านการคัดเลือกเพื่อบรรจุแต่งตั้งเป็นเจ้าหน้าที่ของสถาบันฯ ตำแหน่ง นักวิเคราะห์วิชาการ / อาวุโส (วิศวกร)";
const SELECTED_CANDIDATES_DOCUMENT_URL =
  "/recruitment-documents/selected-candidates-engineer-25691123.pdf";
const STAFF_SELECTION_DATE = "15 ธันวาคม 2569";
const STAFF_SELECTION_TITLE =
  "ประกาศรายชื่อผู้ผ่านการคัดเลือกเพื่อบรรจุแต่งตั้งเป็นเจ้าหน้าที่ของสถาบันฯ ครั้งที่ 2/2569";
const STAFF_SELECTION_DOCUMENT_URL =
  "/recruitment-documents/selected-candidates-staff-selection-2-25691215.pdf";
const STAFF_RECRUITMENT_DATE = "15 ธันวาคม 2569";
const STAFF_RECRUITMENT_TITLE =
  "รับสมัครบุคคลเพื่อคัดเลือกและบรรจุแต่งตั้งเป็นเจ้าหน้าที่ ครั้งที่ 3/2569";
const STAFF_RECRUITMENT_DOCUMENT_URL =
  "/recruitment-documents/staff-recruitment-3-2569-25691215.pdf";

function isJobApplicationPath(path: string): boolean {
  return normalizeRoutePath(path).replace(/^\/en(?=\/)/, "") === JOB_APPLICATION_PATH;
}

function applyPreviousJobApplicationNoticeOverride(
  record: WpContentRecord,
): WpContentRecord {
  if (!isJobApplicationPath(record.path)) return record;

  const $ = cheerio.load(record.contentHtml, null, false);
  const noticeRow = $("tbody tr")
    .filter((_, row) => {
      const cells = $(row).find("td");
      return (
        cells.eq(1).text().replace(/\s+/g, " ").trim() === PREVIOUS_NOTICE_DATE &&
        $(row).text().includes(TARGET_POSITION)
      );
    })
    .first();
  if (noticeRow.length === 0) return record;

  const cells = noticeRow.find("td");
  if (cells.length < 6) return record;

  let changed = false;
  const setCellText = (index: number, text: string) => {
    const cell = cells.eq(index);
    if (cell.text().replace(/\s+/g, " ").trim() !== text) {
      cell.text(text);
      changed = true;
    }
  };

  setCellText(1, "1 ตุลาคม 2569");
  setCellText(
    2,
    "ประกาศเปิดรับสมัครงาน ตำแหน่ง เจ้าหน้าที่สนับสนุนงานนโยบายและแผน (จ้างเหมาบริการ)",
  );
  setCellText(3, "1 อัตรา");

  setCellText(4, "–");

  const documentCell = cells.eq(5);
  let documentLink: Cheerio<AnyNode> = documentCell.find("a").first();
  if (documentLink.length === 0) {
    documentCell.empty();
    documentLink = $("<a></a>").text("PDF");
    documentCell.append(documentLink);
    changed = true;
  }
  if (documentLink.attr("href") !== NOTICE_DOCUMENT_URL) {
    documentLink.attr("href", NOTICE_DOCUMENT_URL);
    changed = true;
  }
  if (documentLink.text().trim() !== "PDF") {
    documentLink.text("PDF");
    changed = true;
  }
  if (documentLink.attr("target") !== "_blank") {
    documentLink.attr("target", "_blank");
    changed = true;
  }
  if (documentLink.attr("rel") !== "noreferrer noopener") {
    documentLink.attr("rel", "noreferrer noopener");
    changed = true;
  }

  return changed ? { ...record, contentHtml: $.html() } : record;
}

function applyExistingJobApplicationNoticesOverride(
  record: WpContentRecord,
): WpContentRecord {
  const previous = applyPreviousJobApplicationNoticeOverride(record);
  if (!isJobApplicationPath(previous.path)) return previous;

  const $ = cheerio.load(previous.contentHtml, null, false);
  const title =
    "ประกาศสถาบันวิจัยและพัฒนาเทคโนโลยีระบบราง (องค์การมหาชน) เรื่อง ประกาศรายชื่อผู้มีสิทธิ์เข้ารับการสอบคัดเลือกเป็นเจ้าหน้าที่ของสถาบันฯ ตำแหน่ง นักวิเคราะห์วิชาการ / อาวุโส (วิศวกร)";
  const tbody = $("tbody")
    .filter((_, element) => $(element).find("tr td").length >= 6)
    .first();
  if (
    !tbody.length ||
    tbody
      .find("tr")
      .toArray()
      .some((row) => $(row).text().includes(title))
  ) {
    return previous;
  }

  const row = $("<tr></tr>");
  ["", "18 พฤศจิกายน 2569", title, "–", "–"].forEach((text) =>
    row.append(
      $("<td></td>")
        .addClass("has-text-align-center")
        .attr("data-align", "center")
        .text(text),
    ),
  );
  row.append(
    $("<td></td>")
      .addClass("has-text-align-center")
      .attr("data-align", "center")
      .append(
        $("<a></a>")
          .attr(
            "href",
            "/recruitment-documents/eligible-candidates-engineer-25691118.pdf",
          )
          .attr("target", "_blank")
          .attr("rel", "noreferrer noopener")
          .text("PDF"),
      ),
  );
  tbody.prepend(row);
  tbody.find("tr").each((index, element) => {
    $(element)
      .find("td")
      .first()
      .text(String(index + 1));
  });
  return { ...previous, contentHtml: $.html() };
}

export function applyJobApplicationNoticeOverride(
  record: WpContentRecord,
): WpContentRecord {
  const previous = applyExistingJobApplicationNoticesOverride(record);
  if (!isJobApplicationPath(previous.path)) return previous;

  const $ = cheerio.load(previous.contentHtml, null, false);
  const tbody = $("tbody")
    .filter((_, element) => $(element).find("tr td").length >= 6)
    .first();
  if (!tbody.length) return previous;

  let changed = previous !== record;
  let staffSelectionRow: Cheerio<AnyNode> = tbody
    .find("tr")
    .filter(
      (_, element) =>
        $(element).find("td").eq(2).text().replace(/\s+/g, " ").trim() ===
        STAFF_SELECTION_TITLE,
    )
    .first();

  if (staffSelectionRow.length && staffSelectionRow.find("td").length < 6) {
    staffSelectionRow.remove();
    staffSelectionRow = tbody
      .find("tr")
      .filter(
        (_, element) =>
          $(element).find("td").eq(2).text().replace(/\s+/g, " ").trim() ===
          STAFF_SELECTION_TITLE,
      )
      .first();
    changed = true;
  }
  if (!staffSelectionRow.length) {
    staffSelectionRow = $("<tr></tr>");
    ["", STAFF_SELECTION_DATE, STAFF_SELECTION_TITLE, "–", "–"].forEach((text) => {
      staffSelectionRow.append(
        $("<td></td>")
          .addClass("has-text-align-center")
          .attr("data-align", "center")
          .text(text),
      );
    });
    staffSelectionRow.append(
      $("<td></td>").addClass("has-text-align-center").attr("data-align", "center"),
    );
    tbody.prepend(staffSelectionRow);
    changed = true;
  }
  const staffSelectionCells = staffSelectionRow.find("td");
  const setStaffSelectionCellText = (index: number, text: string) => {
    const cell = staffSelectionCells.eq(index);
    if (cell.text().replace(/\s+/g, " ").trim() !== text) {
      cell.text(text);
      changed = true;
    }
  };
  setStaffSelectionCellText(1, STAFF_SELECTION_DATE);
  setStaffSelectionCellText(2, STAFF_SELECTION_TITLE);
  setStaffSelectionCellText(3, "–");
  setStaffSelectionCellText(4, "–");

  const staffSelectionDocumentCell = staffSelectionCells.eq(5);
  let staffSelectionLink: Cheerio<AnyNode> = staffSelectionDocumentCell.find("a").first();
  if (!staffSelectionLink.length) {
    staffSelectionDocumentCell.empty();
    staffSelectionLink = $("<a></a>").text("PDF");
    staffSelectionDocumentCell.append(staffSelectionLink);
    changed = true;
  }
  if (staffSelectionLink.attr("href") !== STAFF_SELECTION_DOCUMENT_URL) {
    staffSelectionLink.attr("href", STAFF_SELECTION_DOCUMENT_URL);
    changed = true;
  }
  if (staffSelectionLink.text().trim() !== "PDF") {
    staffSelectionLink.text("PDF");
    changed = true;
  }
  if (staffSelectionLink.attr("target") !== "_blank") {
    staffSelectionLink.attr("target", "_blank");
    changed = true;
  }
  if (staffSelectionLink.attr("rel") !== "noreferrer noopener") {
    staffSelectionLink.attr("rel", "noreferrer noopener");
    changed = true;
  }

  let staffRecruitmentRow: Cheerio<AnyNode> = tbody
    .find("tr")
    .filter(
      (_, element) =>
        $(element).find("td").eq(2).text().replace(/\s+/g, " ").trim() ===
        STAFF_RECRUITMENT_TITLE,
    )
    .first();
  if (staffRecruitmentRow.length && staffRecruitmentRow.find("td").length < 6) {
    staffRecruitmentRow.remove();
    staffRecruitmentRow = tbody
      .find("tr")
      .filter(
        (_, element) =>
          $(element).find("td").eq(2).text().replace(/\s+/g, " ").trim() ===
          STAFF_RECRUITMENT_TITLE,
      )
      .first();
    changed = true;
  }
  if (!staffRecruitmentRow.length) {
    staffRecruitmentRow = $("<tr></tr>");
    ["", STAFF_RECRUITMENT_DATE, STAFF_RECRUITMENT_TITLE, "–", "–"].forEach((text) => {
      staffRecruitmentRow.append(
        $("<td></td>")
          .addClass("has-text-align-center")
          .attr("data-align", "center")
          .text(text),
      );
    });
    staffRecruitmentRow.append(
      $("<td></td>").addClass("has-text-align-center").attr("data-align", "center"),
    );
    tbody.prepend(staffRecruitmentRow);
    changed = true;
  }

  const staffRecruitmentCells = staffRecruitmentRow.find("td");
  const setStaffRecruitmentCellText = (index: number, text: string) => {
    const cell = staffRecruitmentCells.eq(index);
    if (cell.text().replace(/\s+/g, " ").trim() !== text) {
      cell.text(text);
      changed = true;
    }
  };
  setStaffRecruitmentCellText(1, STAFF_RECRUITMENT_DATE);
  setStaffRecruitmentCellText(2, STAFF_RECRUITMENT_TITLE);
  setStaffRecruitmentCellText(3, "–");
  setStaffRecruitmentCellText(4, "–");

  const staffRecruitmentDocumentCell = staffRecruitmentCells.eq(5);
  let staffRecruitmentLink: Cheerio<AnyNode> = staffRecruitmentDocumentCell
    .find("a")
    .first();
  if (!staffRecruitmentLink.length) {
    staffRecruitmentDocumentCell.empty();
    staffRecruitmentLink = $("<a></a>").text("PDF");
    staffRecruitmentDocumentCell.append(staffRecruitmentLink);
    changed = true;
  }
  if (staffRecruitmentLink.attr("href") !== STAFF_RECRUITMENT_DOCUMENT_URL) {
    staffRecruitmentLink.attr("href", STAFF_RECRUITMENT_DOCUMENT_URL);
    changed = true;
  }
  if (staffRecruitmentLink.text().trim() !== "PDF") {
    staffRecruitmentLink.text("PDF");
    changed = true;
  }
  if (staffRecruitmentLink.attr("target") !== "_blank") {
    staffRecruitmentLink.attr("target", "_blank");
    changed = true;
  }
  if (staffRecruitmentLink.attr("rel") !== "noreferrer noopener") {
    staffRecruitmentLink.attr("rel", "noreferrer noopener");
    changed = true;
  }

  let row: Cheerio<AnyNode> = tbody
    .find("tr")
    .filter((_, element) =>
      [SELECTED_CANDIDATES_TITLE, PREVIOUS_SELECTED_CANDIDATES_TITLE].includes(
        $(element).find("td").eq(2).text().replace(/\s+/g, " ").trim(),
      ),
    )
    .first();

  if (row.length && row.find("td").length < 6) {
    row.remove();
    row = $("<tr></tr>");
    changed = true;
  }
  if (!row.length || !row.find("td").length) {
    row = $("<tr></tr>");
    ["", SELECTED_CANDIDATES_DATE, SELECTED_CANDIDATES_TITLE, "–", "–"].forEach(
      (text) => {
        row.append(
          $("<td></td>")
            .addClass("has-text-align-center")
            .attr("data-align", "center")
            .text(text),
        );
      },
    );
    row.append(
      $("<td></td>").addClass("has-text-align-center").attr("data-align", "center"),
    );
    tbody.prepend(row);
    changed = true;
  }

  if (staffSelectionRow.length) {
    if (staffSelectionRow.next().get(0) !== row.get(0)) {
      staffSelectionRow.after(row);
      changed = true;
    }
  } else if (row.get(0) !== tbody.find("tr").first().get(0)) {
    tbody.prepend(row);
    changed = true;
  }

  const cells = row.find("td");
  const setCellText = (index: number, text: string) => {
    const cell = cells.eq(index);
    if (cell.text().replace(/\s+/g, " ").trim() !== text) {
      cell.text(text);
      changed = true;
    }
  };
  setCellText(1, SELECTED_CANDIDATES_DATE);
  setCellText(2, SELECTED_CANDIDATES_TITLE);
  setCellText(3, "–");
  setCellText(4, "–");

  const documentCell = cells.eq(5);
  let documentLink: Cheerio<AnyNode> = documentCell.find("a").first();
  if (!documentLink.length) {
    documentCell.empty();
    documentLink = $("<a></a>").text("PDF");
    documentCell.append(documentLink);
    changed = true;
  }
  if (documentLink.attr("href") !== SELECTED_CANDIDATES_DOCUMENT_URL) {
    documentLink.attr("href", SELECTED_CANDIDATES_DOCUMENT_URL);
    changed = true;
  }
  if (documentLink.text().trim() !== "PDF") {
    documentLink.text("PDF");
    changed = true;
  }
  if (documentLink.attr("target") !== "_blank") {
    documentLink.attr("target", "_blank");
    changed = true;
  }
  if (documentLink.attr("rel") !== "noreferrer noopener") {
    documentLink.attr("rel", "noreferrer noopener");
    changed = true;
  }

  if (staffRecruitmentRow.length) {
    if (staffRecruitmentRow.next().get(0) !== staffSelectionRow.get(0)) {
      staffRecruitmentRow.after(staffSelectionRow);
      changed = true;
    }
    if (staffRecruitmentRow.get(0) !== tbody.find("tr").first().get(0)) {
      tbody.prepend(staffRecruitmentRow);
      changed = true;
    }
  } else if (staffSelectionRow.get(0) !== tbody.find("tr").first().get(0)) {
    tbody.prepend(staffSelectionRow);
    changed = true;
  }

  tbody.find("tr").each((index, element) => {
    const numberCell = $(element).find("td").first();
    const number = String(index + 1);
    if (numberCell.text().trim() !== number) {
      numberCell.text(number);
      changed = true;
    }
  });

  return changed ? { ...previous, contentHtml: $.html() } : previous;
}
