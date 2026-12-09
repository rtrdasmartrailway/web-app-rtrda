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
