import { describe, it, expect } from "vitest";
import { applyDeputyAnnouncement } from "./deputy-announcement.mjs";
describe("deputy director announcement", () => {
  it("upserts the announcement into the Thai category", async () => {
    let call;
    const client = {
      query: async (sql, args) => {
        call = { sql, args };
      },
    };
    await applyDeputyAnnouncement(client);
    expect(call.sql).toContain('ON CONFLICT ("id") DO UPDATE');
    expect(call.args).toContain(
      "ประกาศ สทร เรื่องการรับสมัครบุคคลเพื่อสรรหาและคัดเลือกเป็นผู้ดำรงตำแหน่งรองผู้อำนวยการ",
    );
    expect(call.args).toContainEqual([150]);
    expect(call.args.join(" ")).toContain(
      "/recruitment-documents/deputy-director-announcement-25691209.pdf",
    );
    expect(call.args).toContain("2026-12-08");
  });
});

it("includes the opening paragraph and logo in the announcement", async () => {
  const calls = [];
  await applyDeputyAnnouncement({
    query: async (sql, args) => calls.push({ sql, args }),
  });
  const row = calls.find((call) => call.sql.includes('INSERT INTO "ContentRecord"'));
  expect(row.args[8]).toContain(
    "ด้วย สถาบันวิจัยและพัฒนาเทคโนโลยีระบบราง (องค์การมหาชน) จัดตั้งขึ้นโดยพระราชกฤษฎีกา",
  );
  expect(row.args[8]).toContain(
    "ภารกิจงานด้านการบริหารและขับเคลื่อนองค์กร โดยมีรายละเอียด ดังนี้",
  );
  expect(row.args[8]).toContain("/intranet/icons/Logo_RTRDA-1.png");
  expect(row.args[8].indexOf("ด้วย สถาบัน")).toBeLessThan(
    row.args[8].indexOf("อ่านและดาวน์โหลดประกาศ"),
  );
});

it("persists the logo as featured media for insert and update", async () => {
  const calls = [];
  await applyDeputyAnnouncement({
    query: async (sql, args) => calls.push({ sql, args }),
  });
  const media = calls.find((call) => call.sql.includes('INSERT INTO "MediaAsset"'));
  const post = calls.find((call) => call.sql.includes('INSERT INTO "ContentRecord"'));
  expect(media).toBeDefined();
  expect(media.sql).toContain('ON CONFLICT ("id") DO UPDATE');
  expect(media.args).toContain("/intranet/icons/Logo_RTRDA-1.png");
  expect(post.args).toContain(Number(media.args[0]));
  expect(post.sql).toContain('"featuredMediaId"=EXCLUDED."featuredMediaId"');
});
