import { describe, expect, it } from "vitest";
import {
  getStandalonePdfPage,
  recruitmentAnnouncementPath,
  recruitmentAnnouncementTitle,
  recruitmentAnnouncementRound3Path,
  recruitmentAnnouncementRound3Title,
} from "./standalone-pdf-pages";

describe("standalone PDF pages", () => {
  it("provides the recruitment announcement at its requested path", () => {
    const page = getStandalonePdfPage(recruitmentAnnouncementPath);

    expect(page).toMatchObject({
      path: "/Recruitment_Announcement_rtrda_1",
      title:
        "ประกาศสถาบันวิจัยและพัฒนาเทคโนโลยีระบบราง (องค์การมหาชน) เรื่อง รับสมัครบุคคลเพื่อคัดเลือกและบรรจุแต่งตั้งเป็นเจ้าหน้าที่ ครั้งที่ 2/2569",
    });
    expect(page?.title).toBe(recruitmentAnnouncementTitle);
    expect(page?.contentHtml).toContain('<div class="standalone-pdf-page">');
    expect(page?.contentHtml).toContain(
      'href="/recruitment-documents/recruitment-staff-selection-2-2569.pdf?v=20261028-65fb0227-inline-v2"',
    );
    expect(page?.contentHtml).toContain(
      'src="/recruitment-documents/recruitment-staff-selection-2-2569.pdf?v=20261028-65fb0227-inline-v2#toolbar=1',
    );
  });

  it("returns no page for other paths", () => {
    expect(getStandalonePdfPage("/another-page")).toBeNull();
  });

  it("provides the round 3/2569 recruitment page with its embedded PDF", () => {
    const page = getStandalonePdfPage(recruitmentAnnouncementRound3Path);

    expect(page).toMatchObject({
      path: "/Recruitment_Announcement_rtrda_3/2569",
      title: "รับสมัครบุคคลเพื่อคัดเลือกและบรรจุแต่งตั้งเป็นเจ้าหน้าที่ ครั้งที่ 3/2569",
    });
    expect(page?.title).toBe(recruitmentAnnouncementRound3Title);
    expect(page?.contentHtml).toContain('<div class="standalone-pdf-page">');
    expect(page?.contentHtml).toContain(
      'href="/recruitment-documents/staff-recruitment-3-2569-25691215.pdf"',
    );
    expect(page?.contentHtml).toContain(
      'src="/recruitment-documents/staff-recruitment-3-2569-25691215.pdf#toolbar=1',
    );
  });
});
