const title =
  "ประกาศ สทร เรื่องการรับสมัครบุคคลเพื่อสรรหาและคัดเลือกเป็นผู้ดำรงตำแหน่งรองผู้อำนวยการ";
const pdf = "/recruitment-documents/deputy-director-announcement-25691209.pdf";
const logoMediaId = -914503;
const logoPath = "/intranet/icons/Logo_RTRDA-1.png";
const path = "/ประกาศรับสมัครรองผู้อำนวยการ-2569";
const introduction =
  "ด้วย สถาบันวิจัยและพัฒนาเทคโนโลยีระบบราง (องค์การมหาชน) จัดตั้งขึ้นโดยพระราชกฤษฎีกาจัดตั้งสถาบันวิจัยและพัฒนาเทคโนโลยีระบบราง (องค์การมหาชน) พ.ศ. 2564 มีความประสงค์จะรับสมัครบุคคลเพื่อสรรหาและคัดเลือกเป็นผู้ดำรงตำแหน่งรองผู้อำนวยการ จำนวน 2 อัตรา ใน (1) ภารกิจงานด้านการวิจัย เทคโนโลยี และนวัตกรรมระบบราง และ (2) ภารกิจงานด้านการบริหารและขับเคลื่อนองค์กร โดยมีรายละเอียด ดังนี้";
const content = `<figure><img src="/intranet/icons/Logo_RTRDA-1.png" alt="ตราสถาบันวิจัยและพัฒนาเทคโนโลยีระบบราง" width="84" height="75"></figure><p>${introduction}</p><p><a href="${pdf}" target="_blank" rel="noopener noreferrer">อ่านและดาวน์โหลดประกาศ (PDF)</a></p>`;
// Announcement date printed on page 7.
export async function applyDeputyAnnouncement(client) {
  await client.query(
    `INSERT INTO "MediaAsset" ("id", "sourceUrl", "localPath", "title", "alt", "width", "height", "mimeType") VALUES ($1,$2,$2,$3,$3,84,75,$4) ON CONFLICT ("id") DO UPDATE SET "sourceUrl"=EXCLUDED."sourceUrl", "localPath"=EXCLUDED."localPath", "title"=EXCLUDED."title", "alt"=EXCLUDED."alt", "width"=EXCLUDED."width", "height"=EXCLUDED."height", "mimeType"=EXCLUDED."mimeType"`,
    [
      String(logoMediaId),
      logoPath,
      "ตราสถาบันวิจัยและพัฒนาเทคโนโลยีระบบราง",
      "image/png",
    ],
  );
  await client.query(
    `INSERT INTO "ContentRecord" ("id", "wpId", "language", "kind", "path", "sourceUrl", "title", "excerpt", "contentHtml", "searchText", "date", "modified", "parentPath", "categoryIds", "featuredMediaId", "authorId") VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$11,NULL,$12,$13,NULL) ON CONFLICT ("id") DO UPDATE SET "wpId"=EXCLUDED."wpId", "language"=EXCLUDED."language", "kind"=EXCLUDED."kind", "path"=EXCLUDED."path", "sourceUrl"=EXCLUDED."sourceUrl", "title"=EXCLUDED."title", "excerpt"=EXCLUDED."excerpt", "contentHtml"=EXCLUDED."contentHtml", "searchText"=EXCLUDED."searchText", "date"=EXCLUDED."date", "modified"=EXCLUDED."modified", "parentPath"=EXCLUDED."parentPath", "categoryIds"=EXCLUDED."categoryIds", "featuredMediaId"=EXCLUDED."featuredMediaId", "authorId"=NULL`,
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
      `${title} ${introduction}`,
      "2026-12-08",
      [150],
      logoMediaId,
    ],
  );
}
