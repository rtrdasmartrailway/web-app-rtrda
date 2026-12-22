import * as cheerio from "cheerio";
import type { Cheerio } from "cheerio";
import type { AnyNode } from "domhandler";
import type { WpContentRecord } from "./types";
import { normalizeRoutePath } from "./url";

interface TableRowSpec {
  matchText: string;
  cells: string[];
  href: string;
}

const YEAR_2569 = "ปี 2569";
const YEAR_2570 = "ปี 2570";
const PUBLISHED_STATUS = "เผยแพร่ขึ้นเว็บ";

const QUARTERLY_WINNER_PATH = "/จัดซื้อจัดจ้าง/ประกาศผลผู้ชนะการจัดซื";
const PROCUREMENT_PRICE_PATH = "/จัดซื้อจัดจ้าง/ประกาศราคากลาง";
const PROCUREMENT_DRAFT_PATH = "/จัดซื้อจัดจ้าง/ร่างรายการข้อกำหนด-ร่าง";
const PROCUREMENT_INVITATION_PATH = "/จัดซื้อจัดจ้าง/ประกาศเชิญชวน-เปลี่ยนแป";
const PROCUREMENT_SUMMARY_PATH = "/จัดซื้อจัดจ้าง/ประกาศจดซอจดจางตามแบบส";
const PROCUREMENT_WINNER_PATH = "/จัดซื้อจัดจ้าง/ประกาศผลผู้ชนะการเสนอร";
const PROCUREMENT_CANCEL_WINNER_PATH = "/จัดซื้อจัดจ้าง/ยกเลิกประกาศเชิญชวน-ผู้";
const RAIL_STANDARDS_PATH = "/มาตรฐานระบบราง-สทร";

const uploadFile = (path: string) => `/wp-content/uploads/${path}`;

const quarterlyRows: TableRowSpec[] = [
  {
    matchText:
      "ประกาศผลผู้ชนะการจัดซื้อจัดจ้างหรือผู้ได้รับการคัดเลือกและสาระสำคัญของสัญญาหรือข้อตกลงเป็นหนังสือ ประจำไตรมาสที่ 4",
    cells: [
      "9 ตุลาคม 2569",
      "ประกาศผลผู้ชนะการจัดซื้อจัดจ้างหรือผู้ได้รับการคัดเลือกและสาระสำคัญของสัญญาหรือข้อตกลงเป็นหนังสือ ประจำไตรมาสที่ 4 (เดือนกรกฎาคม 2569 ถึง เดือนกันยายน 2569)",
      PUBLISHED_STATUS,
    ],
    href: "/procurement-documents/procurement-quarterly-winner-q4-2569-20261009.pdf",
  },
  {
    matchText: "ประกาศผลผู้ชนะการจัดซื้อจัดจ้างหรือผู้ได้รับการคัดเลือก ประจำไตรมาสที่ 3",
    cells: [
      "7 กรกฎาคม 2569",
      "ประกาศผลผู้ชนะการจัดซื้อจัดจ้างหรือผู้ได้รับการคัดเลือก ประจำไตรมาสที่ 3 (เดือนเมษายน 2569 ถึง เดือน มิถุนายน 2569)",
      PUBLISHED_STATUS,
    ],
    href: uploadFile("2026/07/procurement-quarterly-winner-q3-2569.pdf"),
  },
];

const procurementPriceRows: TableRowSpec[] = [
  {
    matchText: "เช่ายานพาหนะ (รถโดยสาร ขนาด 12 ที่นั่ง) จำนวน 1 คัน",
    cells: [
      "25 ก.ย. 2569",
      "เช่ายานพาหนะ (รถโดยสาร ขนาด 12 ที่นั่ง) จำนวน 1 คัน",
      "1,485,000.00",
      "–",
    ],
    href: "/procurement-vehicle-rental-25690925.pdf",
  },
];

const cancelWinnerRows: TableRowSpec[] = [
  {
    matchText:
      "งานจ้างที่ปรึกษาโครงการศึกษาพัฒนา Algorithm เพื่อตรวจจับและแจ้งเตือนการฝ่าฝืนไม้กั้นทางรถไฟ",
    cells: [
      "5 พฤศจิกายน 2569",
      "งานจ้างที่ปรึกษาโครงการศึกษาพัฒนา Algorithm เพื่อตรวจจับและแจ้งเตือนการฝ่าฝืนไม้กั้นทางรถไฟ ณ จุดตัดทางรถไฟแนวระดับ โดยวิธีจ้างที่ปรึกษาโดยวิธีเฉพาะเจาะจง",
      PUBLISHED_STATUS,
    ],
    href: "/procurement-documents/cancel-winner-algorithm-25691105.pdf",
  },
];

const summaryRows: TableRowSpec[] = [
  {
    matchText: "2 ธันวาคม 2569 สรุปผลการดำเนินการจัดซื้อจัดจ้างในรอบเดือน พฤศจิกายน 2569",
    cells: [
      "2 ธันวาคม 2569",
      "สรุปผลการดำเนินการจัดซื้อจัดจ้างในรอบเดือน พฤศจิกายน 2569",
      PUBLISHED_STATUS,
    ],
    href: "/procurement-documents/procurement-summary-november-2569-20261202.pdf",
  },
  {
    matchText: "9 พฤศจิกายน 2569 สรุปผลการดำเนินการจัดซื้อจัดจ้างในรอบเดือน ตุลาคม 2569",
    cells: [
      "9 พฤศจิกายน 2569",
      "สรุปผลการดำเนินการจัดซื้อจัดจ้างในรอบเดือน ตุลาคม 2569",
      PUBLISHED_STATUS,
    ],
    href: "/procurement-documents/procurement-summary-october-2569-20261109.pdf",
  },
  {
    matchText: "9 ตุลาคม 2569 สรุปผลการดำเนินการจัดซื้อจัดจ้างในรอบเดือน กันยายน 2569",
    cells: [
      "9 ตุลาคม 2569",
      "สรุปผลการดำเนินการจัดซื้อจัดจ้างในรอบเดือน กันยายน 2569",
      PUBLISHED_STATUS,
    ],
    href: "/procurement-documents/procurement-summary-september-2569-20261009.pdf",
  },
  {
    matchText: "2 กันยายน 2569 สรุปผลการดำเนินการจัดซื้อจัดจ้างในรอบเดือน สิงหาคม 2569",
    cells: [
      "2 กันยายน 2569",
      "สรุปผลการดำเนินการจัดซื้อจัดจ้างในรอบเดือน สิงหาคม 2569",
      PUBLISHED_STATUS,
    ],
    href: uploadFile("2026/09/procurement-summary-august-2569-20260902.pdf"),
  },
  {
    matchText: "5 สิงหาคม 2569 สรุปผลการดำเนินการจัดซื้อจัดจ้างในรอบเดือน กรกฎาคม 2569",
    cells: [
      "5 สิงหาคม 2569",
      "สรุปผลการดำเนินการจัดซื้อจัดจ้างในรอบเดือน กรกฎาคม 2569",
      PUBLISHED_STATUS,
    ],
    href: uploadFile("2026/08/procurement-summary-july-2569-20260805.pdf"),
  },
  {
    matchText: "3 กรกฎาคม 2569 สรุปผลการดำเนินการจัดซื้อจัดจ้างในรอบเดือน มิถุนายน",
    cells: [
      "3 กรกฎาคม 2569",
      "สรุปผลการดำเนินการจัดซื้อจัดจ้างในรอบเดือน มิถุนายน",
      PUBLISHED_STATUS,
    ],
    href: uploadFile("2026/07/procurement-summary-june-2569-20260703.pdf"),
  },
  {
    matchText: "11 มิถุนายน 2569 สรุปผลการดำเนินการจัดซื้อจัดจ้างในรอบเดือน มิถุนายน",
    cells: [
      "11 มิถุนายน 2569",
      "สรุปผลการดำเนินการจัดซื้อจัดจ้างในรอบเดือน มิถุนายน",
      PUBLISHED_STATUS,
    ],
    href: uploadFile("2026/07/procurement-summary-june-2569-20260611.pdf"),
  },
];

const procurementDraftRows2570: TableRowSpec[] = [
  {
    matchText: "โครงการเช่ายานพาหนะ (รถโดยสาร ขนาด 12 ที่นั่ง) จำนวน 1 คัน",
    cells: [
      "30 กันยายน 2569",
      "ประกาศประกวดราคาโครงการเช่ายานพาหนะ (รถโดยสาร ขนาด 12 ที่นั่ง) จำนวน 1 คัน",
      "1,485,000.00",
      "–",
    ],
    href: "/procurement-tor-vehicle-rental-12-seat-2570-25690930.pdf",
  },
];

const procurementInvitationRows2570: TableRowSpec[] = [
  {
    matchText: "สทร.03/2570",
    cells: [
      "21 ธันวาคม 2569",
      "ประกวดราคาเช่าเช่ารถยนต์ไฟฟ้า จำนวน 1 คัน ระยะเวลา 5 ปี ด้วยวิธีประกวดราคาอิเล็กทรอนิกส์ (e-bidding)",
      "1,202,000.00",
      "สทร.03/2570",
    ],
    href: "/procurement-documents/procurement-invitation-ev-rental-5-years-2570-25691221.pdf",
  },
  {
    matchText: "สทร.02/2570",
    cells: [
      "10 พฤศจิกายน 2569",
      "การเช่าเช่ายานพาหนะ (รถตู้โดยสารขนาด 12 ที่นั่ง) จำนวน 1 คัน ตามประกาศ สถาบันวิจัยและพัฒนาเทคโนโลยีระบบราง (องค์การมหาชน)",
      "1,485,000.00",
      "สทร.02/2570",
    ],
    href: "/procurement-invitation-van-rental-2570-25691110.pdf",
  },
  {
    matchText: "ประกวดราคาเช่ายานพาหนะ (รถตู้โดยสารขนาด 12 ที่นั่ง) จำนวน 1 คัน",
    cells: [
      "1 ตุลาคม 2569",
      "ประกวดราคาเช่ายานพาหนะ (รถตู้โดยสารขนาด 12 ที่นั่ง) จำนวน 1 คัน ด้วยวิธีประกวดราคาอิเล็กทรอนิกส์ (e-bidding)",
      "1,485,000.00",
      "สทร.01/2570",
    ],
    href: "/procurement-invitation-van-rental-12-seat-2570-25691001.pdf",
  },
];

const winnerRows: TableRowSpec[] = [
  {
    matchText: "โครงการปรับปรุงตู้รถไฟโดยสาร: ตู้รถไฟโดยสารนั่งและนอนชั้นหนึ่งปรับอากาศ",
    cells: [
      "1 พฤษภาคม 2569",
      "ประกาศผู้ชนะการเสนอราคา โครงการปรับปรุงตู้รถไฟโดยสาร: ตู้รถไฟโดยสารนั่งและนอนชั้นหนึ่งปรับอากาศ และตู้รถไฟโดยสารชั้นสองปรับอากาศ (Passenger Coach Refurbishment) โดยวิธีคัดเลือก",
      "40,433,706.00",
      "–",
    ],
    href: uploadFile(
      "2026/05/procurement-winner-passenger-coach-refurbishment-25690501.pdf?v=20260501",
    ),
  },
  {
    matchText:
      "โครงการยกระดับขีดความสามารถของระบบฐานข้อมูลของสถาบันฯ เพื่อเป็นระบบฐานข้อมูลกลางของประเทศ",
    cells: [
      "1 กันยายน 2569",
      "โครงการยกระดับขีดความสามารถของระบบฐานข้อมูลของสถาบันฯ เพื่อเป็นระบบฐานข้อมูลกลางของประเทศ โดยวิธีเฉพาะเจาะจง",
      "430,000.00",
      "–",
    ],
    href: uploadFile("2026/09/procurement-winner-database-capability-25690901.pdf"),
  },
  {
    matchText: "จ้างเหมาบริการจัดพิมพ์รูปเล่มมาตรฐาน และแผ่นพับประชาสัมพันธ์",
    cells: [
      "28 สิงหาคม 2569",
      "ประกาศผู้ชนะการเสนอราคา จ้างเหมาบริการจัดพิมพ์รูปเล่มมาตรฐาน และแผ่นพับประชาสัมพันธ์ ของสถาบันวิจัยและพัฒนาเทคโนโลยีระบบราง (องค์การมหาชน) โดยวิธีเฉพาะเจาะจง",
      "208,594.00",
      "–",
    ],
    href: uploadFile("2026/08/procurement-winner-standard-publication-25690828.pdf"),
  },
  {
    matchText: "งานจ้างที่ปรึกษาโครงการส่งเสริมการแข่งขัน",
    cells: [
      "19 สิงหาคม 2569",
      "ประกาศผู้ชนะการเสนอราคา งานจ้างที่ปรึกษาโครงการส่งเสริมการแข่งขัน และส่งเสริมสภาพแวดล้อมระบบรางเพื่อส่งเสริมการใช้งานระบบราง โดยวิธีจ้างที่ปรึกษาโดยวิธีเฉพาะเจาะจง",
      "900,000.00",
      "–",
    ],
    href: uploadFile(
      "2026/08/procurement-winner-rail-competition-consultant-25690819.pdf",
    ),
  },
  {
    matchText: "จัดจ้างโครงการพัฒนาตู้รถไฟท่องเที่ยวต้นแบบ (Siamese Train)",
    cells: [
      "21 กรกฎาคม 2569",
      "ประกาศผู้ชนะการเสนอราคา จัดจ้างโครงการพัฒนาตู้รถไฟท่องเที่ยวต้นแบบ (Siamese Train) โดยวิธีคัดเลือก",
      "21,000,000.00",
      "–",
    ],
    href: uploadFile(
      "2026/07/ประกาศผู้ชนะโครงการพัฒนาตู้รถไฟท่องเที่ยว_21_07_2569.pdf?v=20260721",
    ),
  },
  {
    matchText: "เช่าพื้นที่ สำหรับงานวิศวกรรมแห่งชาติ 2569",
    cells: [
      "17 กรกฎาคม 2569",
      "ประกาศผู้ชนะการเสนอราคา เช่าพื้นที่ สำหรับงานวิศวกรรมแห่งชาติ 2569 (International Engineering Expo 2026)",
      "160,500.00",
      "–",
    ],
    href: uploadFile("2026/07/ประกาศผู้ชนะ_17_07_2569.pdf?v=20260717"),
  },
  {
    matchText:
      "จ้างที่ปรึกษาศึกษารูปแบบและแนวทางการลงทุนภายใต้ขอบเขตหน้าที่และอำนาจทางกฎหมาย",
    cells: [
      "8 กรกฎาคม 2569",
      "เรื่อง ประกาศผู้ชนะการเสนอราคา จ้างที่ปรึกษาศึกษารูปแบบและแนวทางการลงทุนภายใต้ขอบเขตหน้าที่และอำนาจทางกฎหมาย รวมทั้งการบริหารจัดการทรัพย์สินทางปัญญาของสถาบัน โดยวิธีจ้างที่ปรึกษาโดยวิธีคัดเลือก",
      "4,300,000.00",
      "–",
    ],
    href: uploadFile("2026/07/procurement-winner-consultant-ip-management-25690708.pdf"),
  },
  {
    matchText: "จ้างออกแบบและจัดทำของที่ระลึกเพื่อใช้ในกิจกรรมของสถาบัน",
    cells: [
      "8 กรกฎาคม 2569",
      "เรื่อง ประกาศผู้ชนะการเสนอราคา จ้างออกแบบและจัดทำของที่ระลึกเพื่อใช้ในกิจกรรมของสถาบันวิจัยและพัฒนาเทคโนโลยี ระบบราง (องค์การมหาชน) โดยวิธีเฉพาะเจาะจง",
      "249,738.00",
      "–",
    ],
    href: uploadFile("2026/07/procurement-winner-souvenir-design-25690708.pdf"),
  },
  {
    matchText:
      "โครงการศึกษาการผลิตรถไฟภายในประเทศ และแนวทางการจัดตั้งบริษัทเพื่อผลิตรถไฟแห่งชาติ",
    cells: [
      "8 กรกฎาคม 2569",
      "เรื่อง ประกาศผู้ชนะการเสนอราคา ขออนุมัติดำเนินการงานจ้างที่ปรึกษาโครงการศึกษาการผลิตรถไฟภายในประเทศ และแนวทางการจัดตั้งบริษัทเพื่อผลิตรถไฟแห่งชาติ (National Rolling Stock Company) โดยวิธีจ้างที่ปรึกษาโดยวิธีคัดเลือก",
      "7,950,000.00",
      "–",
    ],
    href: uploadFile(
      "2026/07/procurement-winner-national-rolling-stock-company-25690708.pdf",
    ),
  },
  {
    matchText: "จัดจ้างงานออกแบบและพิมพ์รายงานประจำปี 2568",
    cells: [
      "7 กรกฎาคม 2569",
      "เรื่อง ประกาศผู้ชนะการเสนอราคา จัดจ้างงานออกแบบและพิมพ์รายงานประจำปี 2568 ของสถาบันวิจัยและพัฒนาเทคโนโลยีระบบราง (องค์การมหาชน) โดยวิธีเฉพาะเจาะจง",
      "342,400.00",
      "–",
    ],
    href: uploadFile("2026/07/procurement-winner-annual-report-design-print-2568.pdf"),
  },
  {
    matchText:
      "โครงการยกระดับโครงสร้างพื้นฐานทางรางของประเทศ (Infrastructure Enhancement)",
    cells: [
      "7 กรกฎาคม 2569",
      "เรื่อง ประกาศผู้ชนะการเสนอราคา ขออนุมัติดำเนินการจัดจ้างที่ปรึกษา โครงการยกระดับโครงสร้างพื้นฐานทางรางของประเทศ (Infrastructure Enhancement) โดยวิธีจ้างทีปรึกษาโดยวิธีคัดเลือก",
      "11,354,305.00",
      "–",
    ],
    href: uploadFile(
      "2026/07/procurement-winner-infrastructure-enhancement-consultant.pdf",
    ),
  },
];

const winnerRows2570: TableRowSpec[] = [
  {
    matchText:
      "ขออนุมัติรายงานผลการพิจารณาจัดซื้อวัสดุสำนักงานและวัสดุคอมพิวเตอร์จำนวน 18 รายการ",
    cells: [
      "26 พฤศจิกายน 2569",
      "ประกาศผู้ชนะการเสนอราคา ขออนุมัติรายงานผลการพิจารณาจัดซื้อวัสดุสำนักงานและวัสดุคอมพิวเตอร์จำนวน 18 รายการ โดยวิธีเฉพาะเจาะจง",
      "107,770.40",
      "–",
    ],
    href: "/procurement-documents/procurement-winner-office-and-computer-supplies-25691126.pdf",
  },
  {
    matchText: "เช่ายานพาหนะ (รถตู้โดยสาร ขนาด 12 ที่นั่ง) จำนวน 1 คัน ระยะเวลาเช่า 5 ปี",
    cells: [
      "26 พฤศจิกายน 2569",
      "ประกาศผู้ชนะการเสนอราคา เช่ายานพาหนะ (รถตู้โดยสาร ขนาด 12 ที่นั่ง) จำนวน 1 คัน ระยะเวลาเช่า 5 ปี โดยวิธีประกวดราคาอิเล็กทรอนิกส์ (e-bidding)",
      "1,341,138.00",
      "–",
    ],
    href: "/procurement-documents/procurement-winner-passenger-van-rental-5-years-25691126.pdf",
  },
  {
    matchText: "ขออนุมัติเช่าเครื่องถ่ายเอกสารประจำปี งบประมาณ 2570 จำนวน 1 เครื่อง",
    cells: [
      "30 กันยายน 2569",
      "ประกาศผู้ชนะการเสนอราคา ขออนุมัติเช่าเครื่องถ่ายเอกสารประจำปี งบประมาณ 2570 จำนวน 1 เครื่อง โดยวิธีเฉพาะเจาะจง",
      "240,000.00",
      "–",
    ],
    href: "/procurement-winner-photocopier-rental-2570-25690930.pdf",
  },
  {
    matchText: "ขออนุมัติงานจ้างเหมาบริการพนักงานจัดเตรียมอาหารและเครื่องดื่ม",
    cells: [
      "30 กันยายน 2569",
      "ประกาศผู้ชนะการเสนอราคา ขออนุมัติงานจ้างเหมาบริการพนักงานจัดเตรียมอาหารและเครื่องดื่ม ประจำปีงบประมาณ 2570 โดยวิธีเฉพาะเจาะจง",
      "187,200.00",
      "–",
    ],
    href: "/procurement-winner-food-service-2570-25690930.pdf",
  },
  {
    matchText: "จ้างเหมาบริการพนักงานขับรถยนต์ไฟฟ้า จำนวน 1 คน",
    cells: [
      "30 กันยายน 2569",
      "ประกาศผู้ชนะการเสนอราคา จ้างเหมาบริการพนักงานขับรถยนต์ไฟฟ้า จำนวน 1 คน โดยวิธีเฉพาะเจาะจง",
      "214,800.00",
      "–",
    ],
    href: "/procurement-winner-driver-ev-25690930.pdf",
  },
  {
    matchText: "จ้างเหมาบริการพนักงานขับรถตู้โดยสาร ขนาด 12 ที่นั่ง จำนวน 1 คน",
    cells: [
      "30 กันยายน 2569",
      "ประกาศผู้ชนะการเสนอราคา จ้างเหมาบริการพนักงานขับรถตู้โดยสาร ขนาด 12 ที่นั่ง จำนวน 1 คน โดยวิธีเฉพาะเจาะจง",
      "215,712.00",
      "–",
    ],
    href: "/procurement-winner-passenger-van-driver-25690930.pdf",
  },
  {
    matchText: "จ้างเหมาทำความสะอาดสำนักงาน จำนวน 2 คน",
    cells: [
      "30 กันยายน 2569",
      "ประกาศผู้ชนะการเสนอราคา จ้างเหมาทำความสะอาดสำนักงาน จำนวน 2 คน โดยวิธีเฉพาะเจาะจง",
      "499,476.00",
      "–",
    ],
    href: "/procurement-winner-office-cleaning-25690930.pdf",
  },
];

const railComponentDocuments: Array<{
  code: string;
  title: string;
  href: string;
  image: string;
}> = [
  {
    code: "CT-(2002-2005)-2569",
    title: "ชุดมาตรฐานอุปกรณ์ยึดเหนี่ยวราง",
    href: uploadFile(
      "standards/rail-components/ct-2002-2005-2569-rail-fastening-components.pdf",
    ),
    image: uploadFile(
      "standards/rail-components/ct-2002-2005-2569-rail-fastening-components.png",
    ),
  },
  {
    code: "CT-(2006-2010)-2569",
    title: "ชุดมาตรฐานหมอนคอนกรีตและหมอนประแจคอนกรีต",
    href: uploadFile(
      "standards/rail-components/ct-2006-2010-2569-concrete-sleeper-turnout-sleeper.pdf",
    ),
    image: uploadFile(
      "standards/rail-components/ct-2006-2010-2569-concrete-sleeper-turnout-sleeper.png",
    ),
  },
  {
    code: "CT-(6005-6014)-2569",
    title: "ชุดมาตรฐานการทดสอบอุปกรณ์ยึดเหนี่ยวราง",
    href: uploadFile(
      "standards/rail-components/ct-6005-6014-2569-rail-fastening-test-standards.pdf",
    ),
    image: uploadFile(
      "standards/rail-components/ct-6005-6014-2569-rail-fastening-test-standards.png",
    ),
  },
  {
    code: "CT-1001-2569",
    title: "มาตรฐานการออกแบบหมอนคอนกรีตและหมอนประแจคอนกรีต",
    href: uploadFile(
      "standards/rail-components/ct-1001-2569-concrete-sleeper-design.pdf",
    ),
    image: uploadFile(
      "standards/rail-components/ct-1001-2569-concrete-sleeper-design.png",
    ),
  },
  {
    code: "CT-8001-2569",
    title: "มาตรฐานบทนิยามเกี่ยวกับหมอนรองรางและอุปกรณ์ยึดเหนี่ยวราง",
    href: uploadFile(
      "standards/rail-components/ct-8001-2569-rail-sleeper-fastening-definitions.pdf",
    ),
    image: uploadFile(
      "standards/rail-components/ct-8001-2569-rail-sleeper-fastening-definitions.png",
    ),
  },
];

const railWeldingDocuments = [
  {
    title: "มาตรฐานแนะนำการเชื่อมซ่อมผิวหัวรางด้วยการเชื่อมอาร์ก",
    image: uploadFile("2026/01/124.jpg"),
    previewHref: "/3d-flip-book/ct-70012568",
    downloadHref: "/sdc_download/7166",
  },
  {
    title: "มาตรฐานการทดสอบเพื่อรับรองการเชื่อมซ่อมผิวหัวรางด้วยการเชื่อมอาร์ก",
    image: uploadFile("2026/01/123.jpg"),
    previewHref: "/3d-flip-book/สทร-ct60012568",
    downloadHref: "/sdc_download/7169",
  },
  {
    title: "ชุดมาตรฐานการทดสอบโดยไม่ทำลายบนรอยเชื่อมรางรถไฟ",
    image: uploadFile("2026/01/125.jpg"),
    previewHref: "/3d-flip-book/ct-6002_6004_2568",
    downloadHref: "/sdc_download/ct-6002-6004-2568",
  },
];

const railSafetyTitle = "มาตรฐานระบบขนส่งทางรางด้านความปลอดภัย";
const railSafetyDocuments = [
  {
    title:
      "มาตรฐานว่าด้วยการอพยพผู้ใช้บริการขนส่งทางราง กรณีเกิดเหตุอัคคีภัยหรือกรณีฉุกเฉิน",
    href: "/standards/ss-1001-2569-evacuation.pdf",
    image: "/standards/ss-1001-2569-evacuation.jpg",
  },
];

const otherRailStandardDocuments = [
  {
    title: "รายงานการพัฒนามาตรฐานระบบราง",
    image: uploadFile("2024/08/หน้าปก-บทความ-มาตรฐาน-สทร_final-edit.png"),
    previewHref: "/sdc_download/5544",
    downloadHref: "/sdc_download/5544",
  },
];

const railDevelopmentPlanDocuments = [
  {
    title: "แผนพัฒนามาตรฐานระบบขนส่งทางรางของ สทร.",
    href: uploadFile("2026/07/rtrda-rail-standards-development-plan.pdf"),
    image: uploadFile("2026/07/rtrda-rail-standards-development-plan.png"),
  },
];

const railStandardsCompilationDocuments = [
  {
    title: "ประมวลมาตรฐานระบบขนส่งทางรางด้านระบบไฟฟ้า",
    href: uploadFile("2026/07/rtrda-rail-standards-electrical-systems.pdf"),
    image: uploadFile("2026/07/rtrda-rail-standards-electrical-systems.png"),
  },
  {
    title: "ประมวลมาตรฐานระบบขนส่งทางรางด้านสิ่งแวดล้อมและพลังงาน",
    href: uploadFile("2026/07/rtrda-rail-standards-environment-energy.pdf"),
    image: uploadFile("2026/07/rtrda-rail-standards-environment-energy.png"),
  },
  {
    title: "ประมวลมาตรฐานระบบขนส่งทางรางด้านระบบการเดินรถและซ่อมบำรุง",
    href: uploadFile("2026/07/rtrda-rail-standards-operations.pdf"),
    image: uploadFile("2026/07/rtrda-rail-standards-operations.png"),
  },
  {
    title: "ประมวลมาตรฐานระบบขนส่งทางรางด้านระบบอาณัติสัญญาณและการสื่อสาร",
    href: uploadFile("2026/07/rtrda-rail-standards-signaling.pdf"),
    image: uploadFile("2026/07/rtrda-rail-standards-signaling.png"),
  },
  {
    title: "ประมวลมาตรฐานระบบขนส่งทางรางด้านความปลอดภัยและความมั่นคง",
    href: uploadFile("2026/07/rtrda-rail-standards-safety.pdf"),
    image: uploadFile("2026/07/rtrda-rail-standards-safety.png"),
  },
  {
    title: "ประมวลมาตรฐานระบบขนส่งทางรางด้านล้อเลื่อน",
    href: uploadFile("2026/07/rtrda-rail-standards-rolling-stock.pdf"),
    image: uploadFile("2026/07/rtrda-rail-standards-rolling-stock.png"),
  },
];

function normalized(path: string): string {
  return normalizeRoutePath(path).normalize("NFC");
}

function td($: cheerio.CheerioAPI, text: string): Cheerio<AnyNode> {
  return $("<td></td>")
    .addClass("has-text-align-center")
    .attr("data-align", "center")
    .text(text);
}

function buildRow($: cheerio.CheerioAPI, row: TableRowSpec): Cheerio<AnyNode> {
  const tr = $("<tr></tr>");
  tr.append(td($, ""));
  row.cells.forEach((text) => tr.append(td($, text)));
  const linkCell = td($, "");
  linkCell.append(
    $("<a></a>")
      .attr("href", row.href)
      .attr("target", "_blank")
      .attr("rel", "noreferrer noopener")
      .text("PDF"),
  );
  tr.append(linkCell);
  return tr;
}

function rowText($: cheerio.CheerioAPI, row: AnyNode): string {
  return $(row)
    .find("td")
    .toArray()
    .map((cell) => $(cell).text().replace(/\s+/g, " ").trim())
    .join(" ");
}

function renumberRows(
  $: cheerio.CheerioAPI,
  tbody: Cheerio<AnyNode>,
  numberBottomUp = false,
): boolean {
  let changed = false;
  const rows = tbody.find("tr").toArray();

  rows.forEach((row, index) => {
    const first = $(row).find("td").first();
    const nextNumber = String(numberBottomUp ? rows.length - index : index + 1);
    if (first.text().trim() !== nextNumber) {
      first.text(nextNumber);
      changed = true;
    }
  });

  return changed;
}

function findYearTable($: cheerio.CheerioAPI, year: string): Cheerio<AnyNode> {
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
  return accordion.find("tbody").first();
}

function ensureYearTable($: cheerio.CheerioAPI, year: string): Cheerio<AnyNode> {
  const existing = findYearTable($, year);
  if (existing.length > 0) return existing;

  const firstAccordion = $(".lightweight-accordion").first();
  if (firstAccordion.length === 0) return $([]);

  const newAccordion = firstAccordion.clone();
  newAccordion.find("summary").first().html(`<h1><strong>${year}</strong></h1>`);
  newAccordion.find("tbody").first().empty();
  firstAccordion.before(newAccordion);
  return newAccordion.find("tbody").first();
}

function upsertRows(
  $: cheerio.CheerioAPI,
  tbody: Cheerio<AnyNode>,
  rows: TableRowSpec[],
  options: { numberBottomUp?: boolean } = {},
): boolean {
  if (tbody.length === 0) return false;
  let changed = false;
  for (const spec of [...rows].reverse()) {
    const existing = tbody
      .find("tr")
      .filter((_, row) => rowText($, row).includes(spec.matchText))
      .first();
    if (existing.length) {
      spec.cells.forEach((text, index) => {
        const cell = existing.find("td").eq(index + 1);
        if (cell.length && cell.text().trim() !== text) {
          cell.text(text);
          changed = true;
        }
      });
      const link = existing.find("td").last().find("a").first();
      if (link.attr("href") !== spec.href) {
        link
          .attr("href", spec.href)
          .attr("target", "_blank")
          .attr("rel", "noreferrer noopener");
        changed = true;
      }
      continue;
    }
    tbody.prepend(buildRow($, spec));
    changed = true;
  }

  changed = renumberRows($, tbody, options.numberBottomUp) || changed;

  return changed;
}

const thaiMonthNumbers: Record<string, number> = {
  มกราคม: 1,
  กุมภาพันธ์: 2,
  มีนาคม: 3,
  เมษายน: 4,
  พฤษภาคม: 5,
  มิถุนายน: 6,
  กรกฎาคม: 7,
  สิงหาคม: 8,
  กันยายน: 9,
  ตุลาคม: 10,
  พฤศจิกายน: 11,
  ธันวาคม: 12,
};

function thaiDateValue($: cheerio.CheerioAPI, row: AnyNode): number {
  const match = $(row)
    .find("td")
    .eq(1)
    .text()
    .match(
      /(\d{1,2})\s+(มกราคม|กุมภาพันธ์|มีนาคม|เมษายน|พฤษภาคม|มิถุนายน|กรกฎาคม|สิงหาคม|กันยายน|ตุลาคม|พฤศจิกายน|ธันวาคม)\s+(\d{4})/,
    );
  if (!match) return Number.MIN_SAFE_INTEGER;

  const [, day, month, year] = match;
  return Number(year) * 10_000 + thaiMonthNumbers[month] * 100 + Number(day);
}

function sortRowsByThaiDateDescending(
  $: cheerio.CheerioAPI,
  tbody: Cheerio<AnyNode>,
): boolean {
  const originalRows = tbody.find("tr").toArray();
  const sortedRows = [...originalRows].sort(
    (left, right) => thaiDateValue($, right) - thaiDateValue($, left),
  );
  const changed = sortedRows.some((row, index) => row !== originalRows[index]);
  if (changed) {
    sortedRows.forEach((row) => tbody.append(row));
  }

  return changed;
}

function applyProcurementPriceRows(record: WpContentRecord): WpContentRecord {
  const $ = cheerio.load(record.contentHtml, null, false);
  const sourceTbody = findYearTable($, YEAR_2569);
  const hasYear2570 = findYearTable($, YEAR_2570).length > 0;
  const targetTbody = ensureYearTable($, YEAR_2570);
  if (targetTbody.length === 0) return record;

  let changed = !hasYear2570;
  for (const spec of procurementPriceRows) {
    const rowsInPreviousYear = sourceTbody
      .find("tr")
      .filter((_, row) => rowText($, row).includes(spec.matchText));
    if (rowsInPreviousYear.length > 0) {
      rowsInPreviousYear.remove();
      changed = true;
    }

    const matchingRowsInTargetYear = targetTbody
      .find("tr")
      .filter((_, row) => rowText($, row).includes(spec.matchText))
      .toArray();
    matchingRowsInTargetYear.slice(1).forEach((row) => {
      $(row).remove();
      changed = true;
    });

    changed = upsertRows($, targetTbody, [spec]) || changed;
  }

  changed = renumberRows($, sourceTbody) || changed;
  return changed ? { ...record, contentHtml: $.html() } : record;
}

function applyProcurementSummaryRows(record: WpContentRecord): WpContentRecord {
  const $ = cheerio.load(record.contentHtml, null, false);
  const previousYear = findYearTable($, YEAR_2569);
  if (previousYear.length === 0) return record;

  const hasYear2570 = findYearTable($, YEAR_2570).length > 0;
  const currentYear = ensureYearTable($, YEAR_2570);
  const [latest, ...currentYearRows] = summaryRows;
  const previousRows = currentYearRows.slice(1);
  const rowsForCurrentYear = [latest, currentYearRows[0]].filter(
    (row): row is TableRowSpec => row !== undefined,
  );
  let changed = !hasYear2570;
  const misplaced = previousYear
    .find("tr")
    .filter((_, row) =>
      rowsForCurrentYear.some(
        (spec) =>
          $(row).find("td").eq(1).text().trim() === spec.cells[0] &&
          $(row).find("td").eq(2).text().trim() === spec.cells[1],
      ),
    );
  if (misplaced.length) {
    misplaced.remove();
    changed = true;
  }
  changed = upsertRows($, previousYear, previousRows) || changed;
  changed = sortRowsByThaiDateDescending($, previousYear) || changed;
  changed = renumberRows($, previousYear) || changed;
  changed = upsertRows($, currentYear, rowsForCurrentYear) || changed;
  changed = sortRowsByThaiDateDescending($, currentYear) || changed;
  changed = renumberRows($, currentYear) || changed;
  return changed ? { ...record, contentHtml: $.html() } : record;
}

function applyCancelWinnerRows(record: WpContentRecord): WpContentRecord {
  const $ = cheerio.load(record.contentHtml, null, false);
  ensureYearTable($, YEAR_2569);
  const tbody = ensureYearTable($, YEAR_2570);
  if (tbody.length === 0) return record;
  upsertRows($, tbody, cancelWinnerRows);
  return { ...record, contentHtml: $.html() };
}

function applyProcurementDraftYearTable(record: WpContentRecord): WpContentRecord {
  const $ = cheerio.load(record.contentHtml, null, false);
  if (findYearTable($, YEAR_2569).length === 0) return record;

  const hasYear2570 = findYearTable($, YEAR_2570).length > 0;
  const year2570 = ensureYearTable($, YEAR_2570);
  if (year2570.length === 0) return record;

  let changed = !hasYear2570;
  changed = upsertRows($, year2570, procurementDraftRows2570) || changed;
  changed = renumberRows($, year2570, true) || changed;

  return changed ? { ...record, contentHtml: $.html() } : record;
}

function applyProcurementInvitationYearTable(record: WpContentRecord): WpContentRecord {
  const $ = cheerio.load(record.contentHtml, null, false);
  if (findYearTable($, YEAR_2569).length === 0) return record;

  const hasYear2570 = findYearTable($, YEAR_2570).length > 0;
  const year2570 = ensureYearTable($, YEAR_2570);
  if (year2570.length === 0) return record;

  let changed = !hasYear2570;
  changed = upsertRows($, year2570, procurementInvitationRows2570) || changed;
  changed = sortRowsByThaiDateDescending($, year2570) || changed;
  changed = renumberRows($, year2570) || changed;

  return changed ? { ...record, contentHtml: $.html() } : record;
}

function quarterNumber($: cheerio.CheerioAPI, row: AnyNode): number {
  const match = rowText($, row).match(/ไตรมาสที่\s*(\d+)/);
  return match ? Number(match[1]) : Number.MAX_SAFE_INTEGER;
}

function sortQuarterlyRowsDescending(
  $: cheerio.CheerioAPI,
  tbody: Cheerio<AnyNode>,
): boolean {
  const originalRows = tbody.find("tr").toArray();
  const sortedRows = [...originalRows].sort(
    (left, right) => quarterNumber($, right) - quarterNumber($, left),
  );
  const changed = sortedRows.some((row, index) => row !== originalRows[index]);
  if (changed) {
    sortedRows.forEach((row) => tbody.append(row));
  }
  return changed;
}

function applyQuarterlyWinnerRows(record: WpContentRecord): WpContentRecord {
  const $ = cheerio.load(record.contentHtml, null, false);
  const hasYear2569 = findYearTable($, YEAR_2569).length > 0;
  const hasYear2570 = findYearTable($, YEAR_2570).length > 0;
  const year2569 = ensureYearTable($, YEAR_2569);
  const year2570 = ensureYearTable($, YEAR_2570);
  if (year2569.length === 0 || year2570.length === 0) return record;

  let changed = !hasYear2569 || !hasYear2570;
  changed = upsertRows($, year2569, quarterlyRows) || changed;
  changed = sortQuarterlyRowsDescending($, year2569) || changed;
  const quarterlyRowsInDisplayOrder = year2569.find("tr").toArray();
  quarterlyRowsInDisplayOrder.forEach((row, index) => {
    const first = $(row).find("td").first();
    const nextNumber = String(quarterlyRowsInDisplayOrder.length - index);
    if (first.text().trim() !== nextNumber) {
      first.text(nextNumber);
      changed = true;
    }
  });
  return changed ? { ...record, contentHtml: $.html() } : record;
}

function applyWinnerRows(record: WpContentRecord): WpContentRecord {
  const $ = cheerio.load(record.contentHtml, null, false);
  const hasYear2570 = findYearTable($, YEAR_2570).length > 0;
  const year2570 = ensureYearTable($, YEAR_2570);
  if (year2570.length === 0) return record;

  const tbody = findYearTable($, YEAR_2569);
  let changed = !hasYear2570;
  changed = upsertRows($, tbody, winnerRows, { numberBottomUp: true }) || changed;

  changed = sortRowsByThaiDateDescending($, tbody) || changed;
  changed = renumberRows($, tbody, true) || changed;

  changed = upsertRows($, year2570, winnerRows2570, { numberBottomUp: true }) || changed;
  changed = sortRowsByThaiDateDescending($, year2570) || changed;
  changed = renumberRows($, year2570, true) || changed;

  return changed ? { ...record, contentHtml: $.html() } : record;
}

function buildRailComponentCard(
  $: cheerio.CheerioAPI,
  doc: { code: string; title: string; href: string; image: string },
): Cheerio<AnyNode> {
  const column = $("<article></article>").addClass(
    "rtrda-rail-component-card wp-block-column is-vertically-aligned-top is-layout-flow wp-block-column-is-layout-flow",
  );
  const image = $("<div></div>")
    .addClass("wp-block-image is-style-vk-image-shadow")
    .append(
      $("<figure></figure>")
        .addClass("aligncenter size-full is-resized")
        .append(
          $("<img>")
            .attr("loading", "lazy")
            .attr("decoding", "async")
            .attr("width", "600")
            .attr("height", "852")
            .attr("src", doc.image)
            .attr("alt", doc.title),
        ),
    );

  const heading = $("<h6></h6>").addClass(
    "wp-block-heading has-text-align-center is-style-vk-heading-default",
  );
  heading.append($("<strong></strong>").text(doc.title));

  const readMore = $("<div></div>").addClass(
    "wp-block-buttons is-content-justification-center is-layout-flex wp-container-core-buttons-is-layout-16018d1d wp-block-buttons-is-layout-flex",
  );
  readMore.append(
    $("<div></div>")
      .addClass("wp-block-button detail-btn")
      .append(
        $("<a></a>")
          .addClass("wp-block-button__link wp-element-button")
          .attr("href", doc.href)
          .text("อ่านเพิ่มเติม"),
      ),
  );

  const download = $("<p></p>").addClass("simple-download-counter");
  download.append(
    $("<a></a>")
      .addClass("simple-download-counter-link")
      .attr("data-pdf-reader-ignore", "true")
      .attr("download", "")
      .attr("href", doc.href)
      .text("ดาวน์โหลดไฟล์"),
  );

  column.append(image);
  column.append(heading);
  column.append(readMore);
  column.append(download);
  return column;
}

function buildRailComponentFiles($: cheerio.CheerioAPI): Cheerio<AnyNode> {
  const group = $("<div></div>").addClass(
    "rtrda-rail-component-standards-files wp-block-columns is-layout-flex wp-block-columns-is-layout-flex",
  );
  railComponentDocuments.forEach((doc) => group.append(buildRailComponentCard($, doc)));
  return group;
}

function applyRailComponentStandards(record: WpContentRecord): WpContentRecord {
  const $ = cheerio.load(record.contentHtml, null, false);
  if ($(".rtrda-rail-component-standards-files").length > 0) return record;
  $(".rtrda-rail-component-standards-table").remove();
  const accordion = $(".lightweight-accordion")
    .filter((_, element) =>
      $(element)
        .find("summary")
        .first()
        .text()
        .replace(/\s+/g, " ")
        .trim()
        .includes("มาตรฐานชิ้นส่วนระบบราง"),
    )
    .first();
  const body = accordion.find(".lightweight-accordion-body").first();
  if (body.length === 0) return record;
  body.prepend(buildRailComponentFiles($));
  return { ...record, contentHtml: $.html() };
}

type RailDocumentCard = {
  title: string;
  image: string;
  previewHref: string;
  downloadHref: string;
};

function buildRailDocumentCards(
  $: cheerio.CheerioAPI,
  markerClass: string,
  documents: RailDocumentCard[],
): Cheerio<AnyNode> {
  const cards = $("<div></div>").addClass(
    [
      markerClass,
      "wp-block-columns",
      "is-layout-flex",
      "wp-block-columns-is-layout-flex",
      documents.length === 1 ? "rtrda-rail-standards-files--single" : "",
    ]
      .filter(Boolean)
      .join(" "),
  );
  documents.forEach((document) => cards.append(buildRailDocumentCard($, document)));
  return cards;
}

function buildRailDocumentCard(
  $: cheerio.CheerioAPI,
  document: RailDocumentCard,
): Cheerio<AnyNode> {
  const column = $("<div></div>").addClass(
    "wp-block-column is-vertically-aligned-top is-layout-flow wp-block-column-is-layout-flow",
  );
  const image = $("<div></div>")
    .addClass("wp-block-image is-style-vk-image-shadow")
    .append(
      $("<figure></figure>")
        .addClass("aligncenter size-full is-resized")
        .append(
          $("<img>")
            .attr("loading", "lazy")
            .attr("decoding", "async")
            .attr("width", "600")
            .attr("height", "852")
            .attr("src", document.image)
            .attr("alt", document.title),
        ),
    );
  const title = $("<h6></h6>")
    .addClass("wp-block-heading has-text-align-center is-style-vk-heading-default")
    .append($("<strong></strong>").text(document.title));
  const readMore = $("<div></div>")
    .addClass(
      "wp-block-buttons is-content-justification-center is-layout-flex wp-container-core-buttons-is-layout-16018d1d wp-block-buttons-is-layout-flex",
    )
    .append(
      $("<div></div>")
        .addClass("wp-block-button detail-btn")
        .append(
          $("<a></a>")
            .addClass("wp-block-button__link wp-element-button")
            .attr("href", document.previewHref)
            .text("อ่านเพิ่มเติม"),
        ),
    );
  const download = $("<p></p>")
    .addClass("simple-download-counter")
    .append(
      $("<a></a>")
        .addClass("simple-download-counter-link")
        .attr("data-pdf-reader-ignore", "true")
        .attr("download", "")
        .attr("href", document.downloadHref)
        .text("ดาวน์โหลดไฟล์"),
    );

  return column.append(image, title, readMore, download);
}

function applyRailDocumentCards(
  record: WpContentRecord,
  accordionTitle: string,
  markerClass: string,
  documents: RailDocumentCard[],
): WpContentRecord {
  const $ = cheerio.load(record.contentHtml, null, false);
  if ($(`.${markerClass}`).length > 0) return record;
  const body = $(".lightweight-accordion")
    .filter((_, element) =>
      $(element)
        .find("summary")
        .first()
        .text()
        .replace(/\s+/g, " ")
        .trim()
        .includes(accordionTitle),
    )
    .first()
    .find(".lightweight-accordion-body")
    .first();
  if (body.length === 0) return record;

  body.empty().append(buildRailDocumentCards($, markerClass, documents));
  return { ...record, contentHtml: $.html() };
}

function buildRailStandardsCard(
  $: cheerio.CheerioAPI,
  document: { title: string; href: string; image: string },
): Cheerio<AnyNode> {
  const column = $("<div></div>").addClass(
    "wp-block-column is-vertically-aligned-top is-layout-flow wp-block-column-is-layout-flow",
  );
  const image = $("<div></div>")
    .addClass("wp-block-image is-style-vk-image-shadow")
    .append(
      $("<figure></figure>")
        .addClass("aligncenter size-full is-resized")
        .append(
          $("<img>")
            .attr("loading", "lazy")
            .attr("decoding", "async")
            .attr("width", "600")
            .attr("height", "848")
            .attr("src", document.image)
            .attr("alt", document.title)
            .attr(
              "style",
              "aspect-ratio:0.7075471698113207;object-fit:cover;width:165px;height:auto",
            ),
        ),
    );
  const title = $("<h6></h6>")
    .addClass("wp-block-heading has-text-align-center is-style-vk-heading-default")
    .append($("<strong></strong>").text(document.title));
  const readMore = $("<div></div>")
    .addClass(
      "wp-block-buttons is-content-justification-center is-layout-flex wp-container-core-buttons-is-layout-16018d1d wp-block-buttons-is-layout-flex",
    )
    .append(
      $("<div></div>")
        .addClass("wp-block-button detail-btn")
        .append(
          $("<a></a>")
            .addClass("wp-block-button__link wp-element-button")
            .attr("href", document.href)
            .attr("target", "_blank")
            .attr("rel", "noreferrer noopener")
            .text("อ่านเพิ่มเติม"),
        ),
    );
  const download = $("<p></p>")
    .addClass("simple-download-counter")
    .append(
      $("<a></a>")
        .addClass("simple-download-counter-link")
        .attr("data-pdf-reader-ignore", "true")
        .attr("download", document.href.split("/").pop() ?? "")
        .attr("href", document.href)
        .text("ดาวน์โหลดไฟล์"),
    );

  column.append(image, title, readMore, download);
  return column;
}

function buildRailStandardsCards(
  $: cheerio.CheerioAPI,
  documents: Array<{ title: string; href: string; image: string }>,
): Cheerio<AnyNode> {
  const cards = $("<div></div>").addClass(
    [
      "rtrda-rail-standards-files",
      documents.length === 1 ? "rtrda-rail-standards-files--single" : "",
      "wp-block-columns",
      "is-layout-flex",
      "wp-block-columns-is-layout-flex",
    ]
      .filter(Boolean)
      .join(" "),
  );
  documents.forEach((document) => cards.append(buildRailStandardsCard($, document)));
  return cards;
}

function buildRailStandardsAccordion(
  $: cheerio.CheerioAPI,
  title: string,
  documents: Array<{ title: string; href: string; image: string }>,
): Cheerio<AnyNode> {
  const accordion = $("<div></div>").addClass("lightweight-accordion");
  const details = $("<details></details>");
  details.append(
    $("<summary></summary>")
      .addClass("lightweight-accordion-title")
      .append($("<strong></strong>").text(title)),
  );
  details.append(
    $("<div></div>")
      .addClass("lightweight-accordion-body")
      .append(buildRailStandardsCards($, documents)),
  );
  accordion.append(details);
  return accordion;
}

function applyRailStandardsTables(record: WpContentRecord): WpContentRecord {
  const $ = cheerio.load(record.contentHtml, null, false);
  if ($(".rtrda-rail-standards-files").length > 0) return record;

  const tables = [
    buildRailStandardsAccordion(
      $,
      "แผนพัฒนามาตรฐานระบบขนส่งทางราง",
      railDevelopmentPlanDocuments,
    ),
    buildRailStandardsAccordion(
      $,
      "ประมวลมาตรฐานระบบขนส่งทางราง",
      railStandardsCompilationDocuments,
    ),
  ];
  const highSpeedRailAccordion = $(".lightweight-accordion")
    .filter((_, element) =>
      $(element)
        .find("summary")
        .first()
        .text()
        .replace(/\s+/g, " ")
        .trim()
        .includes("มาตรฐานโครงการรถไฟความเร็วสูง"),
    )
    .first();

  if (highSpeedRailAccordion.length > 0) {
    tables.forEach((table) => highSpeedRailAccordion.before(table));
  } else {
    tables.forEach((table) => $.root().append(table));
  }
  return { ...record, contentHtml: $.html() };
}

function closeRailStandardsAccordions(record: WpContentRecord): WpContentRecord {
  const $ = cheerio.load(record.contentHtml, null, false);
  $("details").removeAttr("open");
  return { ...record, contentHtml: $.html() };
}

function applyRailSafetyStandards(record: WpContentRecord): WpContentRecord {
  const $ = cheerio.load(record.contentHtml, null, false);
  const accordions = $(".lightweight-accordion");
  const byTitle = (title: string) =>
    accordions.filter(
      (_, element) => $(element).find("summary").first().text().trim() === title,
    );
  if (byTitle(railSafetyTitle).length > 0) return record;

  const welding = byTitle("มาตรฐานงานเชื่อม").first();
  if (welding.length === 0) return record;
  welding.before(
    buildRailStandardsAccordion($, railSafetyTitle, railSafetyDocuments).addClass(
      "rtrda-rail-safety-standards",
    ),
  );
  return { ...record, contentHtml: $.html() };
}

export function applyProcurementTableOverrides(record: WpContentRecord): WpContentRecord {
  const path = normalized(record.path);
  if (path === QUARTERLY_WINNER_PATH || path === `/en${QUARTERLY_WINNER_PATH}`) {
    return applyQuarterlyWinnerRows(record);
  }
  if (path === PROCUREMENT_PRICE_PATH || path === `/en${PROCUREMENT_PRICE_PATH}`) {
    return applyProcurementPriceRows(record);
  }
  if (path === PROCUREMENT_DRAFT_PATH || path === `/en${PROCUREMENT_DRAFT_PATH}`) {
    return applyProcurementDraftYearTable(record);
  }
  if (
    path === PROCUREMENT_INVITATION_PATH ||
    path === `/en${PROCUREMENT_INVITATION_PATH}`
  ) {
    return applyProcurementInvitationYearTable(record);
  }
  if (path === PROCUREMENT_SUMMARY_PATH || path === `/en${PROCUREMENT_SUMMARY_PATH}`) {
    return applyProcurementSummaryRows(record);
  }
  if (path === PROCUREMENT_WINNER_PATH || path === `/en${PROCUREMENT_WINNER_PATH}`) {
    return applyWinnerRows(record);
  }
  if (
    path === PROCUREMENT_CANCEL_WINNER_PATH ||
    path === `/en${PROCUREMENT_CANCEL_WINNER_PATH}`
  ) {
    return applyCancelWinnerRows(record);
  }
  if (path === RAIL_STANDARDS_PATH || path === `/en${RAIL_STANDARDS_PATH}`) {
    const standards = closeRailStandardsAccordions(
      applyRailStandardsTables(
        applyRailDocumentCards(
          applyRailDocumentCards(
            applyRailComponentStandards(record),
            "มาตรฐานงานเชื่อม",
            "rtrda-rail-welding-files",
            railWeldingDocuments,
          ),
          "อื่นๆ",
          "rtrda-other-rail-standard-files",
          otherRailStandardDocuments,
        ),
      ),
    );
    return applyRailSafetyStandards(standards);
  }
  return record;
}
