import type { L } from "../localized";
import type { TemplateMediaId } from "../media";

export interface ClinicService {
  id: string;
  name: L;
  description: L;
  duration: L;
  price: number;
  from?: boolean;
}

export interface ClinicPackage {
  name: L;
  price: number;
  period: L;
  summary: L;
  includes: readonly L[];
  featured?: boolean;
}

export const servicesBrand: L = { en: "Clearwater Dental", th: "เคลียร์วอเตอร์ เดนทัล" };

export const servicesCopy = {
  nav: {
    label: { en: "Clinic", th: "คลินิก" },
    services: { en: "Treatments", th: "บริการ" },
    team: { en: "Dentists", th: "ทันตแพทย์" },
    pricing: { en: "Packages", th: "แพ็กเกจ" },
    faq: { en: "FAQ", th: "คำถามที่พบบ่อย" },
  },
  action: { en: "Book an appointment", th: "นัดหมาย" },
  hero: {
    eyebrow: { en: "Family dental clinic · Thonglor", th: "คลินิกทันตกรรมครอบครัว · ทองหล่อ" },
    title: { en: "Calm, careful dentistry with prices you know up front", th: "ทำฟันแบบสบายใจ รู้ราคาก่อนเริ่มรักษา" },
    summary: {
      en: "Check-ups, whitening, aligners and implants by specialists, with a written quote before any treatment.",
      th: "ตรวจฟัน ฟอกสีฟัน จัดฟันใส และรากฟันเทียม โดยทันตแพทย์เฉพาะทาง พร้อมใบเสนอราคาก่อนเริ่มทุกครั้ง",
    },
    secondary: { en: "See treatments and prices", th: "ดูบริการและราคา" },
    slotLabel: { en: "Next available", th: "คิวว่างถัดไป" },
    slot: { en: "Tomorrow, 10:30", th: "พรุ่งนี้ 10:30 น." },
    rating: { en: "4.9 from 860 patient reviews", th: "4.9 จากรีวิวคนไข้ 860 รีวิว" },
    stats: [
      { value: "15", label: { en: "years in Thonglor", th: "ปีในทองหล่อ" } },
      { value: "6", label: { en: "specialist dentists", th: "ทันตแพทย์เฉพาะทาง" } },
      { value: "0", label: { en: "surprise fees", th: "ค่าใช้จ่ายแอบแฝง" } },
    ],
  },
  services: {
    eyebrow: { en: "Treatments", th: "บริการ" },
    title: { en: "Treatments and prices", th: "บริการและอัตราค่ารักษา" },
    from: { en: "from", th: "เริ่มต้น" },
    note: { en: "Final prices depend on your check-up; you approve a written quote first.", th: "ราคาสุดท้ายขึ้นกับผลตรวจ คุณจะได้ใบเสนอราคาเป็นลายลักษณ์อักษรก่อนเริ่มรักษา" },
  },
  process: {
    eyebrow: { en: "How it works", th: "ขั้นตอนการรับบริการ" },
    title: { en: "From first visit to follow-up", th: "ตั้งแต่ครั้งแรกจนถึงการติดตามผล" },
    steps: [
      { title: { en: "Book online or by LINE", th: "จองออนไลน์หรือทาง LINE" }, body: { en: "Pick a time; we confirm within an hour.", th: "เลือกเวลาที่สะดวก เรายืนยันภายในหนึ่งชั่วโมง" } },
      { title: { en: "Check-up and X-ray", th: "ตรวจและเอกซเรย์" }, body: { en: "A dentist explains what they see, on screen.", th: "ทันตแพทย์อธิบายผลตรวจให้ดูบนจอ" } },
      { title: { en: "Written quote", th: "ใบเสนอราคา" }, body: { en: "Options and prices, with no pressure to decide today.", th: "ทางเลือกและราคา ไม่ต้องตัดสินใจทันที" } },
      { title: { en: "Treatment and follow-up", th: "รักษาและติดตามผล" }, body: { en: "A reminder for your next check-up, by LINE or SMS.", th: "แจ้งเตือนนัดครั้งถัดไปทาง LINE หรือ SMS" } },
    ],
  },
  team: {
    eyebrow: { en: "Dentists", th: "ทันตแพทย์" },
    title: { en: "Specialists who take their time", th: "ทันตแพทย์เฉพาะทางที่ใส่ใจทุกขั้นตอน" },
  },
  pricing: {
    eyebrow: { en: "Packages", th: "แพ็กเกจ" },
    title: { en: "Care plans for the whole year", th: "แผนดูแลสุขภาพฟันตลอดปี" },
    choose: { en: "Choose plan", th: "เลือกแพ็กเกจนี้" },
    popular: { en: "Most popular", th: "ยอดนิยม" },
  },
  testimonials: {
    eyebrow: { en: "Patients", th: "คนไข้ของเรา" },
    title: { en: "In their words", th: "เสียงจากคนไข้" },
    items: [
      { quote: { en: "I avoided dentists for years. Here they explained every step and it didn't hurt.", th: "เลี่ยงหาหมอฟันมาหลายปี ที่นี่อธิบายทุกขั้นตอนและไม่เจ็บเลย" }, name: { en: "Pim, 34", th: "พิม 34 ปี" } },
      { quote: { en: "The quote matched the bill to the baht. That never happened to me before.", th: "ราคาในใบเสนอตรงกับบิลทุกบาท ไม่เคยเจอแบบนี้มาก่อน" }, name: { en: "James, 41", th: "เจมส์ 41 ปี" } },
      { quote: { en: "Both my kids now ask when they can go back. That says enough.", th: "ลูกสองคนถามว่าเมื่อไหร่จะได้มาอีก แค่นี้ก็พอแล้ว" }, name: { en: "Fah, mother of two", th: "ฟ้า คุณแม่ลูกสอง" } },
    ],
  },
  faq: {
    eyebrow: { en: "FAQ", th: "คำถามที่พบบ่อย" },
    title: { en: "Before your first visit", th: "ก่อนมาครั้งแรก" },
    items: [
      { q: { en: "Do you accept insurance?", th: "ใช้ประกันได้ไหม" }, a: { en: "Yes, most Thai and international insurers. We claim directly where the policy allows.", th: "ได้ รองรับประกันส่วนใหญ่ทั้งไทยและต่างประเทศ เราเคลมให้โดยตรงหากกรมธรรม์รองรับ" } },
      { q: { en: "Can I use social security for a cleaning?", th: "ใช้สิทธิประกันสังคมขูดหินปูนได้ไหม" }, a: { en: "Yes, up to ฿900 a year is covered; bring your ID card.", th: "ได้ ใช้สิทธิได้ปีละไม่เกิน ฿900 นำบัตรประชาชนมาด้วย" } },
      { q: { en: "How long is a first visit?", th: "มาครั้งแรกใช้เวลานานแค่ไหน" }, a: { en: "About 45 minutes including X-rays and a cleaning.", th: "ประมาณ 45 นาที รวมเอกซเรย์และขูดหินปูน" } },
      { q: { en: "Is there parking?", th: "มีที่จอดรถไหม" }, a: { en: "Free parking for 2 hours in the building, 3 minutes from Thong Lo BTS.", th: "จอดฟรี 2 ชั่วโมงในอาคาร ห่างบีทีเอสทองหล่อ 3 นาที" } },
    ],
  },
  booking: {
    eyebrow: { en: "Appointments", th: "นัดหมาย" },
    title: { en: "Book an appointment", th: "นัดหมายล่วงหน้า" },
    body: { en: "Open every day 09:00–20:00. Emergencies are seen the same day.", th: "เปิดทุกวัน 09:00–20:00 น. กรณีฉุกเฉินรับในวันเดียวกัน" },
    treatment: { en: "Treatment", th: "บริการที่ต้องการ" },
    dentist: { en: "Dentist", th: "ทันตแพทย์" },
    anyDentist: { en: "No preference", th: "ไม่ระบุ" },
    date: { en: "Preferred date", th: "วันที่สะดวก" },
    name: { en: "Full name", th: "ชื่อ-นามสกุล" },
    phone: { en: "Phone or LINE ID", th: "เบอร์โทรหรือ LINE ID" },
    submit: { en: "Request appointment", th: "ส่งคำขอนัดหมาย" },
  },
  utility: { en: "Open daily 09:00–20:00 · 02 000 0199 · LINE @clearwater", th: "เปิดทุกวัน 09:00–20:00 · 02 000 0199 · LINE @clearwater" },
  table: {
    treatment: { en: "Treatment", th: "บริการ" },
    time: { en: "Time", th: "ระยะเวลา" },
    price: { en: "Price", th: "ราคา" },
  },
  tour: {
    title: { en: "A clinic that does not feel like one", th: "คลินิกที่ไม่รู้สึกเหมือนคลินิก" },
    body: { en: "Daylight in every room, a screen at every chair so you see what the dentist sees, and no waiting-room television.", th: "ทุกห้องมีแสงธรรมชาติ ทุกเก้าอี้มีจอให้คุณเห็นสิ่งที่ทันตแพทย์เห็น และไม่มีทีวีเสียงดังในห้องรอ" },
  },
  footer: {
    note: { en: "Licensed dental clinic. Open daily 09:00–20:00.", th: "สถานพยาบาลได้รับอนุญาต เปิดทุกวัน 09:00–20:00 น." },
    visit: { en: "Visit", th: "ที่ตั้ง" },
    contact: { en: "Contact", th: "ติดต่อ" },
    phone: { en: "02 000 0199", th: "02 000 0199" },
    line: { en: "LINE @clearwater", th: "LINE @clearwater" },
    address: { en: "5th floor, 55 Thong Lo Road, Watthana, Bangkok", th: "ชั้น 5 เลขที่ 55 ถนนทองหล่อ วัฒนา กรุงเทพฯ" },
  },
} as const;

export const clinicServices: readonly ClinicService[] = [
  { id: "checkup", name: { en: "Check-up and cleaning", th: "ตรวจและขูดหินปูน" }, description: { en: "Exam, two X-rays, scaling and polish.", th: "ตรวจฟัน เอกซเรย์ 2 ฟิล์ม ขูดหินปูนและขัดฟัน" }, duration: { en: "45 min", th: "45 นาที" }, price: 1200 },
  { id: "whitening", name: { en: "In-clinic whitening", th: "ฟอกสีฟันในคลินิก" }, description: { en: "One session, up to eight shades brighter.", th: "หนึ่งครั้ง ขาวขึ้นได้ถึงแปดระดับ" }, duration: { en: "90 min", th: "90 นาที" }, price: 6500 },
  { id: "aligners", name: { en: "Clear aligners", th: "จัดฟันแบบใส" }, description: { en: "Scan, plan and all aligners until you finish.", th: "สแกน วางแผน และชุดอุปกรณ์จนจบการรักษา" }, duration: { en: "6–18 months", th: "6–18 เดือน" }, price: 45000, from: true },
  { id: "implants", name: { en: "Dental implants", th: "รากฟันเทียม" }, description: { en: "Implant, abutment and crown by a specialist.", th: "รากเทียม แกนต่อ และครอบฟัน โดยทันตแพทย์เฉพาะทาง" }, duration: { en: "3–6 months", th: "3–6 เดือน" }, price: 39000, from: true },
  { id: "kids", name: { en: "Children's dentistry", th: "ทันตกรรมสำหรับเด็ก" }, description: { en: "Gentle check-ups and fluoride for ages 3–12.", th: "ตรวจฟันอย่างอ่อนโยนและเคลือบฟลูออไรด์ อายุ 3–12 ปี" }, duration: { en: "30 min", th: "30 นาที" }, price: 900 },
  { id: "emergency", name: { en: "Same-day emergency", th: "ฉุกเฉินภายในวัน" }, description: { en: "Toothache, broken teeth and lost fillings.", th: "ปวดฟัน ฟันแตก อุดฟันหลุด" }, duration: { en: "30–60 min", th: "30–60 นาที" }, price: 800, from: true },
];

export const clinicTeam: readonly { name: L; role: L; note: L; photo: TemplateMediaId }[] = [
  { name: { en: "Dr. Napat Srisuk", th: "ทพ.ณภัทร ศรีสุข" }, role: { en: "Implants and oral surgery", th: "รากฟันเทียมและศัลยกรรมช่องปาก" }, note: { en: "15 years · Chulalongkorn University", th: "ประสบการณ์ 15 ปี · จุฬาลงกรณ์มหาวิทยาลัย" }, photo: "services/dentist-1" },
  { name: { en: "Dr. Kanya Wongsa", th: "ทพญ.กัญญา วงศา" }, role: { en: "Orthodontics and aligners", th: "ทันตกรรมจัดฟันและจัดฟันใส" }, note: { en: "11 years · Mahidol University", th: "ประสบการณ์ 11 ปี · มหาวิทยาลัยมหิดล" }, photo: "services/dentist-2" },
  { name: { en: "Dr. Pawin Rattanakul", th: "ทพ.ภาวิน รัตนกุล" }, role: { en: "Children's dentistry", th: "ทันตกรรมสำหรับเด็ก" }, note: { en: "8 years · Chiang Mai University", th: "ประสบการณ์ 8 ปี · มหาวิทยาลัยเชียงใหม่" }, photo: "services/dentist-3" },
];

export const clinicPackages: readonly ClinicPackage[] = [
  {
    name: { en: "Essential", th: "เบสิก" },
    price: 2200,
    period: { en: "/year", th: "/ปี" },
    summary: { en: "For healthy teeth that need upkeep.", th: "สำหรับฟันแข็งแรงที่ต้องการดูแลต่อเนื่อง" },
    includes: [{ en: "Two check-ups and cleanings", th: "ตรวจและขูดหินปูน 2 ครั้ง" }, { en: "Yearly X-rays", th: "เอกซเรย์ปีละครั้ง" }, { en: "10% off fillings", th: "ลดค่าอุดฟัน 10%" }],
  },
  {
    name: { en: "Family", th: "ครอบครัว" },
    price: 7900,
    period: { en: "/year, up to 4 people", th: "/ปี สูงสุด 4 ท่าน" },
    summary: { en: "One plan for parents and children.", th: "แพ็กเกจเดียวสำหรับพ่อแม่และลูก" },
    includes: [{ en: "Two check-ups each", th: "ตรวจฟันคนละ 2 ครั้ง" }, { en: "Fluoride for children", th: "เคลือบฟลูออไรด์สำหรับเด็ก" }, { en: "15% off all treatments", th: "ลดค่ารักษาทุกรายการ 15%" }, { en: "Priority booking", th: "จองคิวก่อน" }],
    featured: true,
  },
  {
    name: { en: "Smile", th: "สไมล์" },
    price: 9900,
    period: { en: "one-off", th: "จ่ายครั้งเดียว" },
    summary: { en: "Before a wedding, photos or a new job.", th: "ก่อนงานแต่ง ถ่ายรูป หรือเริ่มงานใหม่" },
    includes: [{ en: "Check-up and cleaning", th: "ตรวจและขูดหินปูน" }, { en: "In-clinic whitening", th: "ฟอกสีฟันในคลินิก" }, { en: "Take-home whitening kit", th: "ชุดฟอกสีฟันที่บ้าน" }],
  },
];
