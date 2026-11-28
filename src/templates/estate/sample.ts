import type { L } from "../localized";
import type { TemplateMediaId } from "../media";

export type EstateDeal = "sale" | "rent";
export type EstateType = "condo" | "house" | "townhouse" | "villa";

export interface EstateListing {
  slug: string;
  deal: EstateDeal;
  type: EstateType;
  title: L;
  area: L;
  price: number;
  beds: number;
  baths: number;
  sqm: number;
  floor?: number;
  built: number;
  summary: L;
  description: L;
  features: readonly L[];
  nearby: readonly L[];
  agent: number;
  photo: TemplateMediaId;
  featured?: boolean;
}

export interface EstateAgent {
  name: L;
  role: L;
  languages: L;
  phone: string;
  deals: number;
  photo: TemplateMediaId;
}

export const estateBrand: L = { en: "Riverside Homes", th: "ริเวอร์ไซด์ โฮมส์" };

export const estateCopy = {
  nav: {
    label: { en: "Property", th: "อสังหาฯ" },
    buy: { en: "Buy", th: "ซื้อ" },
    rent: { en: "Rent", th: "เช่า" },
    areas: { en: "Areas", th: "ทำเล" },
    agents: { en: "Agents", th: "นายหน้า" },
  },
  action: { en: "List your property", th: "ฝากขาย/ปล่อยเช่า" },
  hero: {
    eyebrow: { en: "Bangkok · Chiang Mai · Hua Hin", th: "กรุงเทพฯ · เชียงใหม่ · หัวหิน" },
    title: { en: "Find a home you will want to stay in", th: "หาบ้านที่คุณอยากอยู่ไปนาน ๆ" },
    summary: {
      en: "Verified listings with real photos, honest prices and an agent who answers on the same day.",
      th: "ประกาศที่ตรวจสอบแล้ว ราคาตรงไปตรงมา และนายหน้าที่ตอบกลับภายในวันเดียว",
    },
  },
  search: {
    label: { en: "Search properties", th: "ค้นหาทรัพย์" },
    deal: { en: "Looking to", th: "ต้องการ" },
    any: { en: "Any", th: "ทั้งหมด" },
    type: { en: "Property type", th: "ประเภททรัพย์" },
    area: { en: "Area", th: "ทำเล" },
    beds: { en: "Bedrooms", th: "ห้องนอน" },
    bedsMin: { en: "{n}+ bedrooms", th: "{n} ห้องขึ้นไป" },
    submit: { en: "Search", th: "ค้นหา" },
    reset: { en: "Clear filters", th: "ล้างตัวกรอง" },
  },
  deals: {
    sale: { en: "Buy", th: "ซื้อ" },
    rent: { en: "Rent", th: "เช่า" },
  },
  dealBadge: {
    sale: { en: "For sale", th: "ขาย" },
    rent: { en: "For rent", th: "เช่า" },
  },
  types: {
    condo: { en: "Condo", th: "คอนโด" },
    house: { en: "House", th: "บ้านเดี่ยว" },
    townhouse: { en: "Townhouse", th: "ทาวน์เฮาส์" },
    villa: { en: "Pool villa", th: "พูลวิลล่า" },
  },
  results: {
    eyebrow: { en: "Listings", th: "ประกาศ" },
    title: { en: "Homes available now", th: "ทรัพย์ที่ว่างตอนนี้" },
    count: { en: "{n} homes match", th: "พบ {n} รายการ" },
    empty: { en: "No homes match these filters yet. Try another area or fewer bedrooms.", th: "ยังไม่มีทรัพย์ตรงกับตัวกรองนี้ ลองเปลี่ยนทำเลหรือลดจำนวนห้องนอน" },
    perMonth: { en: "/mo", th: "/เดือน" },
    beds: { en: "{n} bed", th: "{n} ห้องนอน" },
    baths: { en: "{n} bath", th: "{n} ห้องน้ำ" },
    sqm: { en: "{n} m²", th: "{n} ตร.ม." },
    featured: { en: "Featured", th: "แนะนำ" },
  },
  areas: {
    eyebrow: { en: "Areas", th: "ทำเล" },
    title: { en: "Neighbourhoods we know street by street", th: "ทำเลที่เรารู้จักทุกซอย" },
    count: { en: "Homes available: {n}", th: "ทรัพย์ที่ว่าง: {n}" },
  },
  why: {
    eyebrow: { en: "Why Riverside", th: "ทำไมต้องริเวอร์ไซด์" },
    title: { en: "Fewer surprises after you sign", th: "เซอร์ไพรส์น้อยที่สุดหลังเซ็นสัญญา" },
    items: [
      { title: { en: "Every listing visited", th: "ทุกประกาศลงพื้นที่จริง" }, body: { en: "An agent has been inside each home and checked the title deed.", th: "นายหน้าเข้าไปดูทุกหลังและตรวจโฉนดแล้ว" } },
      { title: { en: "Prices with fees shown", th: "ราคารวมค่าธรรมเนียม" }, body: { en: "Transfer fees, common fees and deposits are listed up front.", th: "แสดงค่าโอน ค่าส่วนกลาง และเงินมัดจำให้เห็นตั้งแต่แรก" } },
      { title: { en: "Thai, English and Chinese", th: "ไทย อังกฤษ และจีน" }, body: { en: "Contracts explained in the language you read best.", th: "อธิบายสัญญาในภาษาที่คุณถนัด" } },
    ],
  },
  agents: {
    eyebrow: { en: "Agents", th: "นายหน้า" },
    title: { en: "Talk to someone who lives there", th: "คุยกับคนที่อยู่ในพื้นที่จริง" },
    deals: { en: "{n} homes closed", th: "ปิดการขายแล้ว {n} หลัง" },
    call: { en: "Call", th: "โทร" },
  },
  listing: {
    back: { en: "All listings", th: "ประกาศทั้งหมด" },
    facts: { en: "Key facts", th: "ข้อมูลหลัก" },
    type: { en: "Type", th: "ประเภท" },
    size: { en: "Size", th: "พื้นที่" },
    floor: { en: "Floor", th: "ชั้น" },
    built: { en: "Built", th: "ปีที่สร้าง" },
    bedrooms: { en: "Bedrooms", th: "ห้องนอน" },
    bathrooms: { en: "Bathrooms", th: "ห้องน้ำ" },
    about: { en: "About this home", th: "รายละเอียดทรัพย์" },
    features: { en: "Features", th: "สิ่งอำนวยความสะดวก" },
    location: { en: "Location", th: "ทำเลที่ตั้ง" },
    nearby: { en: "Nearby", th: "สถานที่ใกล้เคียง" },
    mapLabel: { en: "Map of {area}", th: "แผนที่ {area}" },
    loan: { en: "Estimated monthly payment", th: "ประมาณการค่างวดต่อเดือน" },
    loanTerms: {
      en: "10% down, 30 years at 6.0% interest. An estimate only; your bank sets the actual rate.",
      th: "ดาวน์ 10% ผ่อน 30 ปี ดอกเบี้ย 6.0% เป็นตัวเลขประมาณการ ธนาคารเป็นผู้กำหนดอัตราจริง",
    },
    deposit: { en: "Two months' deposit and one month in advance.", th: "มัดจำ 2 เดือน และจ่ายล่วงหน้า 1 เดือน" },
    contact: { en: "Ask about this home", th: "สอบถามทรัพย์นี้" },
    name: { en: "Your name", th: "ชื่อของคุณ" },
    phone: { en: "Phone", th: "เบอร์โทร" },
    message: { en: "Message", th: "ข้อความ" },
    messageDefault: { en: "I would like to arrange a viewing.", th: "ต้องการนัดดูทรัพย์ครับ/ค่ะ" },
    send: { en: "Request a viewing", th: "ขอนัดดูทรัพย์" },
    similar: { en: "Similar homes", th: "ทรัพย์ใกล้เคียง" },
  },
  market: {
    title: { en: "Prices by area", th: "ราคาตามทำเล" },
    summary: { en: "Average asking prices from our listings this quarter.", th: "ราคาเสนอขายเฉลี่ยจากประกาศของเราในไตรมาสนี้" },
    area: { en: "Area", th: "ทำเล" },
    price: { en: "Average ฿ per m²", th: "ราคาเฉลี่ย ฿ ต่อ ตร.ม." },
    yield: { en: "Rental yield", th: "ผลตอบแทนค่าเช่า" },
    homes: { en: "Homes listed", th: "ทรัพย์ที่ลงประกาศ" },
    view: { en: "View homes", th: "ดูทรัพย์" },
  },
  sell: {
    title: { en: "Selling or letting? Get a valuation within 48 hours.", th: "อยากขายหรือปล่อยเช่า? รับราคาประเมินภายใน 48 ชั่วโมง" },
    body: { en: "An agent visits, checks recent sales on your street and sends a written price range. No fee unless we close.", th: "นายหน้าลงพื้นที่ ดูราคาซื้อขายล่าสุดในซอยของคุณ แล้วส่งช่วงราคาเป็นลายลักษณ์อักษร ไม่มีค่าใช้จ่ายจนกว่าจะปิดการขาย" },
    address: { en: "Property address or project name", th: "ที่อยู่ทรัพย์หรือชื่อโครงการ" },
    phone: { en: "Phone", th: "เบอร์โทร" },
    submit: { en: "Request a valuation", th: "ขอราคาประเมิน" },
  },
  footer: {
    note: { en: "Licensed property brokerage, est. 2012.", th: "บริษัทนายหน้าอสังหาฯ ที่ได้รับอนุญาต ก่อตั้งปี 2012" },
    office: { en: "Office", th: "สำนักงาน" },
    hours: { en: "Mon–Sat, 09:00–18:00", th: "จันทร์–เสาร์ 09:00–18:00" },
    contact: { en: "Contact", th: "ติดต่อ" },
    phone: { en: "+66 2 000 0100", th: "02 000 0100" },
    line: { en: "LINE @riversidehomes", th: "LINE @riversidehomes" },
    address: { en: "88 Charoen Krung Road, Bang Rak, Bangkok", th: "88 ถนนเจริญกรุง บางรัก กรุงเทพฯ" },
  },
} as const;

export const estateAgents: readonly EstateAgent[] = [
  { name: { en: "Siriporn Chaiyo", th: "ศิริพร ไชยโย" }, role: { en: "Riverside and Sathorn", th: "ริมน้ำและสาทร" }, languages: { en: "Thai, English", th: "ไทย อังกฤษ" }, phone: "+66 2 000 0101", deals: 214, photo: "estate/agent-1" },
  { name: { en: "Daniel Wu", th: "แดเนียล อู๋" }, role: { en: "Sukhumvit and Ari", th: "สุขุมวิทและอารีย์" }, languages: { en: "English, Chinese, Thai", th: "อังกฤษ จีน ไทย" }, phone: "+66 2 000 0102", deals: 167, photo: "estate/agent-2" },
  { name: { en: "Arthit Kaewmanee", th: "อาทิตย์ แก้วมณี" }, role: { en: "Chiang Mai and Hua Hin", th: "เชียงใหม่และหัวหิน" }, languages: { en: "Thai, English", th: "ไทย อังกฤษ" }, phone: "+66 2 000 0103", deals: 98, photo: "estate/agent-3" },
];

const area = {
  riverside: { en: "Riverside, Bangkok", th: "ริมน้ำ กรุงเทพฯ" },
  sathorn: { en: "Sathorn, Bangkok", th: "สาทร กรุงเทพฯ" },
  ari: { en: "Ari, Bangkok", th: "อารีย์ กรุงเทพฯ" },
  sukhumvit: { en: "Sukhumvit, Bangkok", th: "สุขุมวิท กรุงเทพฯ" },
  nimman: { en: "Nimman, Chiang Mai", th: "นิมมาน เชียงใหม่" },
  huahin: { en: "Hua Hin", th: "หัวหิน" },
} as const satisfies Record<string, L>;

export type EstateAreaId = keyof typeof area;

export const estateAreas: readonly { id: EstateAreaId; name: L; avgPrice: number; yieldPct: number }[] = [
  { id: "riverside", name: area.riverside, avgPrice: 165000, yieldPct: 4.6 },
  { id: "sukhumvit", name: area.sukhumvit, avgPrice: 182000, yieldPct: 5.1 },
  { id: "ari", name: area.ari, avgPrice: 138000, yieldPct: 5.4 },
  { id: "nimman", name: area.nimman, avgPrice: 72000, yieldPct: 6.2 },
  { id: "huahin", name: area.huahin, avgPrice: 88000, yieldPct: 6.8 },
];

export const estateListings: readonly (EstateListing & { areaId: EstateAreaId })[] = [
  {
    slug: "river-view-condo-charoen-krung",
    areaId: "riverside",
    deal: "sale",
    type: "condo",
    title: { en: "River-view condo on Charoen Krung", th: "คอนโดวิวแม่น้ำ เจริญกรุง" },
    area: area.riverside,
    price: 8_900_000,
    beds: 2,
    baths: 2,
    sqm: 82,
    floor: 24,
    built: 2019,
    summary: { en: "Corner unit with a long balcony over the Chao Phraya.", th: "ห้องมุม ระเบียงยาวมองเห็นแม่น้ำเจ้าพระยา" },
    description: {
      en: "A bright corner unit on the 24th floor with floor-to-ceiling windows on two sides. The kitchen was refitted in 2023, both bedrooms have built-in wardrobes, and the building has a 40 m pool and a free shuttle boat to Saphan Taksin BTS.",
      th: "ห้องมุมชั้น 24 แสงธรรมชาติดี กระจกสูงจรดฝ้าสองด้าน รีโนเวทครัวใหม่ปี 2023 ห้องนอนทั้งสองมีตู้บิวท์อิน อาคารมีสระว่ายน้ำ 40 เมตร และเรือรับส่งฟรีไปบีทีเอสสะพานตากสิน",
    },
    features: [{ en: "River view", th: "วิวแม่น้ำ" }, { en: "40 m pool", th: "สระว่ายน้ำ 40 ม." }, { en: "Shuttle boat", th: "เรือรับส่ง" }, { en: "One parking space", th: "ที่จอดรถ 1 คัน" }],
    nearby: [{ en: "Saphan Taksin BTS, 6 min by boat", th: "บีทีเอสสะพานตากสิน 6 นาทีโดยเรือ" }, { en: "ICONSIAM, 10 min", th: "ไอคอนสยาม 10 นาที" }],
    agent: 0,
    photo: "estate/river-view-condo",
    featured: true,
  },
  {
    slug: "garden-house-nimman",
    areaId: "nimman",
    deal: "sale",
    type: "house",
    title: { en: "Garden house near Nimman", th: "บ้านสวนใกล้นิมมาน" },
    area: area.nimman,
    price: 12_500_000,
    beds: 3,
    baths: 3,
    sqm: 220,
    built: 2016,
    summary: { en: "Teak and concrete house on a quiet soi, 160 sq. wah of garden.", th: "บ้านไม้สักผสมปูนในซอยเงียบ ที่ดิน 160 ตร.วา" },
    description: {
      en: "Designed by a local architect around a mango tree. Open living space downstairs, three bedrooms upstairs and a separate studio that works as an office or guest room. Ten minutes on foot to Nimman Road.",
      th: "ออกแบบโดยสถาปนิกท้องถิ่น วางผังรอบต้นมะม่วง ชั้นล่างเป็นพื้นที่นั่งเล่นเปิดโล่ง ชั้นบนสามห้องนอน และมีสตูดิโอแยกใช้เป็นห้องทำงานหรือห้องรับแขกได้ เดินไปถนนนิมมานเหมินท์ 10 นาที",
    },
    features: [{ en: "Private garden", th: "สวนส่วนตัว" }, { en: "Separate studio", th: "สตูดิโอแยก" }, { en: "Solar panels", th: "แผงโซลาร์" }, { en: "Two parking spaces", th: "ที่จอดรถ 2 คัน" }],
    nearby: [{ en: "Chiang Mai University, 5 min", th: "มหาวิทยาลัยเชียงใหม่ 5 นาที" }, { en: "Maya mall, 8 min", th: "ห้างเมญ่า 8 นาที" }],
    agent: 2,
    photo: "estate/garden-house-nimman",
    featured: true,
  },
  {
    slug: "ari-townhouse",
    areaId: "ari",
    deal: "rent",
    type: "townhouse",
    title: { en: "Renovated townhouse in Ari", th: "ทาวน์เฮาส์รีโนเวทใหม่ ย่านอารีย์" },
    area: area.ari,
    price: 55_000,
    beds: 3,
    baths: 3,
    sqm: 180,
    built: 2002,
    summary: { en: "Three floors, roof terrace, five minutes from Ari BTS.", th: "สามชั้น มีดาดฟ้า ห่างบีทีเอสอารีย์ 5 นาที" },
    description: {
      en: "A shophouse-style townhouse rebuilt inside with polished concrete, new wiring and a roof terrace. Pets considered. Available from the first of next month on a one-year lease.",
      th: "ทาวน์เฮาส์สไตล์ตึกแถวที่รีโนเวทภายในใหม่ทั้งหมด พื้นขัดมัน เดินไฟใหม่ มีดาดฟ้า พิจารณาสัตว์เลี้ยงได้ เข้าอยู่ได้ต้นเดือนหน้า สัญญาหนึ่งปี",
    },
    features: [{ en: "Roof terrace", th: "ดาดฟ้า" }, { en: "Pets considered", th: "พิจารณาสัตว์เลี้ยง" }, { en: "Fully furnished", th: "เฟอร์นิเจอร์ครบ" }],
    nearby: [{ en: "Ari BTS, 5 min walk", th: "บีทีเอสอารีย์ เดิน 5 นาที" }, { en: "La Villa Ari, 7 min", th: "ลาวิลล่า อารีย์ 7 นาที" }],
    agent: 1,
    photo: "estate/ari-townhouse",
  },
  {
    slug: "sukhumvit-studio",
    areaId: "sukhumvit",
    deal: "rent",
    type: "condo",
    title: { en: "Furnished one-bedroom on Sukhumvit 31", th: "คอนโด 1 ห้องนอน สุขุมวิท 31" },
    area: area.sukhumvit,
    price: 28_000,
    beds: 1,
    baths: 1,
    sqm: 45,
    floor: 12,
    built: 2021,
    summary: { en: "Ready to move in, gym and co-working space in the building.", th: "พร้อมเข้าอยู่ มีฟิตเนสและโคเวิร์กกิ้งในอาคาร" },
    description: {
      en: "A compact unit with a separate bedroom, washing machine and a balcony facing the garden side, away from traffic noise. Phrom Phong BTS is a short walk.",
      th: "ห้องขนาดกะทัดรัด ห้องนอนแยก มีเครื่องซักผ้า ระเบียงหันฝั่งสวน ไม่โดนเสียงรถ เดินไปบีทีเอสพร้อมพงษ์ได้",
    },
    features: [{ en: "Gym", th: "ฟิตเนส" }, { en: "Co-working space", th: "โคเวิร์กกิ้งสเปซ" }, { en: "Washing machine", th: "เครื่องซักผ้า" }],
    nearby: [{ en: "Phrom Phong BTS, 9 min walk", th: "บีทีเอสพร้อมพงษ์ เดิน 9 นาที" }, { en: "Benjakitti Park, 10 min", th: "สวนเบญจกิติ 10 นาที" }],
    agent: 1,
    photo: "estate/sukhumvit-studio",
  },
  {
    slug: "hua-hin-pool-villa",
    areaId: "huahin",
    deal: "sale",
    type: "villa",
    title: { en: "Pool villa five minutes from the beach", th: "พูลวิลล่า ห่างทะเล 5 นาที" },
    area: area.huahin,
    price: 15_900_000,
    beds: 4,
    baths: 4,
    sqm: 310,
    built: 2020,
    summary: { en: "Single-storey villa with a 10 m salt-water pool.", th: "วิลล่าชั้นเดียว สระเกลือยาว 10 เมตร" },
    description: {
      en: "All four bedrooms open onto the pool terrace. Sold with furniture and a rental history, managed by a local team if you want to let it out when you are away.",
      th: "ทั้งสี่ห้องนอนเปิดออกสู่ระเบียงสระ ขายพร้อมเฟอร์นิเจอร์และประวัติการปล่อยเช่า มีทีมท้องถิ่นช่วยดูแลปล่อยเช่าเมื่อคุณไม่อยู่",
    },
    features: [{ en: "Salt-water pool", th: "สระน้ำเกลือ" }, { en: "Sold furnished", th: "ขายพร้อมเฟอร์นิเจอร์" }, { en: "Rental management", th: "บริการดูแลปล่อยเช่า" }],
    nearby: [{ en: "Khao Takiab beach, 5 min", th: "หาดเขาตะเกียบ 5 นาที" }, { en: "Hua Hin night market, 15 min", th: "ตลาดโต้รุ่งหัวหิน 15 นาที" }],
    agent: 2,
    photo: "estate/hua-hin-pool-villa",
    featured: true,
  },
  {
    slug: "sathorn-family-condo",
    areaId: "sathorn",
    deal: "sale",
    type: "condo",
    title: { en: "Three-bedroom family condo in Sathorn", th: "คอนโดครอบครัว 3 ห้องนอน สาทร" },
    area: area.sathorn,
    price: 18_500_000,
    beds: 3,
    baths: 3,
    sqm: 156,
    floor: 18,
    built: 2014,
    summary: { en: "Low-density building with a playground and two parking spaces.", th: "อาคาร low-density มีสนามเด็กเล่น และที่จอดรถ 2 คัน" },
    description: {
      en: "One of four units on the floor, with a maid's room, a closed kitchen and views over Lumphini Park from the master bedroom. International schools are within a 15-minute drive.",
      th: "ชั้นละสี่ห้อง มีห้องแม่บ้าน ครัวปิด และมองเห็นสวนลุมพินีจากห้องนอนใหญ่ โรงเรียนนานาชาติอยู่ในระยะขับรถ 15 นาที",
    },
    features: [{ en: "Maid's room", th: "ห้องแม่บ้าน" }, { en: "Playground", th: "สนามเด็กเล่น" }, { en: "Two parking spaces", th: "ที่จอดรถ 2 คัน" }],
    nearby: [{ en: "Lumphini MRT, 8 min", th: "เอ็มอาร์ทีลุมพินี 8 นาที" }, { en: "International schools, 15 min", th: "โรงเรียนนานาชาติ 15 นาที" }],
    agent: 0,
    photo: "estate/sathorn-family-condo",
  },
];

export function findEstateListing(slug: string): (typeof estateListings)[number] | undefined {
  return estateListings.find((listing) => listing.slug === slug);
}

/** Monthly payment for 90% financing over 30 years at 6% a year, rounded to the baht. */
export function estimateMonthlyPayment(price: number): number {
  const principal = price * 0.9;
  const rate = 0.06 / 12;
  const months = 30 * 12;
  return Math.round((principal * rate) / (1 - (1 + rate) ** -months));
}
