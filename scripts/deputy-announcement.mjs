const title =
  "ประกาศ สทร เรื่องการรับสมัครบุคคลเพื่อสรรหาและคัดเลือกเป็นผู้ดำรงตำแหน่งรองผู้อำนวยการ";
const pdf = "/recruitment-documents/deputy-director-announcement-25691209.pdf";
const path = "/ประกาศรับสมัครรองผู้อำนวยการ-2569";
const content = `<p><a href="${pdf}" target="_blank" rel="noopener noreferrer">อ่านและดาวน์โหลดประกาศ (PDF)</a></p>`;
// Announcement date printed on page 7.
export async function applyDeputyAnnouncement(client) {
  await client.query(
    `INSERT INTO "ContentRecord" ("id", "wpId", "language", "kind", "path", "sourceUrl", "title", "excerpt", "contentHtml", "searchText", "date", "modified", "parentPath", "categoryIds", "featuredMediaId", "authorId") VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$11,NULL,$12,NULL,NULL) ON CONFLICT ("id") DO UPDATE SET "wpId"=EXCLUDED."wpId", "language"=EXCLUDED."language", "kind"=EXCLUDED."kind", "path"=EXCLUDED."path", "sourceUrl"=EXCLUDED."sourceUrl", "title"=EXCLUDED."title", "excerpt"=EXCLUDED."excerpt", "contentHtml"=EXCLUDED."contentHtml", "searchText"=EXCLUDED."searchText", "date"=EXCLUDED."date", "modified"=EXCLUDED."modified", "parentPath"=EXCLUDED."parentPath", "categoryIds"=EXCLUDED."categoryIds", "featuredMediaId"=NULL, "authorId"=NULL`,
    [
      "th-post-deputy-director-announcement-2569",
      "deputy-director-announcement-2569",
      "th",
      "post",
      path,
      path,
      title,
      title,
      content,
      title,
      "2026-12-08",
      [150],
    ],
  );
}
