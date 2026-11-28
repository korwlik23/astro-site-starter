import type { L } from "../localized";
import type { TemplateMediaId } from "../media";

export type ShopCategoryId = "ceramics" | "textiles" | "lighting" | "kitchen";

export interface ShopCategory {
  id: ShopCategoryId;
  name: L;
  blurb: L;
  photo: TemplateMediaId;
}

export interface ShopProduct {
  slug: string;
  category: ShopCategoryId;
  name: L;
  short: L;
  description: L;
  price: number;
  compareAt?: number;
  rating: number;
  reviews: number;
  badge?: "new" | "bestseller";
  photo: TemplateMediaId;
  colors: readonly L[];
  details: readonly L[];
}

export interface ShopReview {
  quote: L;
  name: L;
  product: string;
}

export const shopBrand: L = { en: "Thread & Clay", th: "เธรด แอนด์ เคลย์" };

export const shopCopy = {
  nav: {
    label: { en: "Shop", th: "ร้านค้า" },
    products: { en: "Shop all", th: "สินค้าทั้งหมด" },
    categories: { en: "Categories", th: "หมวดสินค้า" },
    reviews: { en: "Reviews", th: "รีวิว" },
    help: { en: "Delivery", th: "การจัดส่ง" },
  },
  cart: { en: "Cart", th: "ตะกร้า" },
  announcement: {
    en: "Free delivery on orders over ฿1,500 · 30-day returns",
    th: "ส่งฟรีเมื่อซื้อครบ ฿1,500 · คืนสินค้าได้ภายใน 30 วัน",
  },
  hero: {
    eyebrow: { en: "New season edit", th: "คอลเลกชันใหม่ประจำฤดู" },
    title: { en: "Objects made slowly, for homes that are lived in", th: "ของใช้ที่ทำอย่างตั้งใจ สำหรับบ้านที่ใช้ชีวิตจริง" },
    summary: {
      en: "Ceramics, linen and light from small studios in Chiang Mai and Lampang. Made in short runs, packed without plastic.",
      th: "เซรามิก ผ้าลินิน และโคมไฟ จากสตูดิโอเล็ก ๆ ในเชียงใหม่และลำปาง ผลิตทีละน้อย แพ็กโดยไม่ใช้พลาสติก",
    },
    primary: { en: "Shop the collection", th: "เลือกซื้อคอลเลกชัน" },
    secondary: { en: "Browse categories", th: "ดูหมวดสินค้า" },
  },
  categories: {
    eyebrow: { en: "Categories", th: "หมวดสินค้า" },
    title: { en: "Shop by room and ritual", th: "เลือกตามมุมของบ้าน" },
  },
  products: {
    eyebrow: { en: "The collection", th: "คอลเลกชัน" },
    title: { en: "Everything in stock", th: "สินค้าพร้อมส่งทั้งหมด" },
    all: { en: "All", th: "ทั้งหมด" },
    filterLabel: { en: "Filter by category", th: "กรองตามหมวด" },
    count: { en: "{n} products", th: "{n} รายการ" },
    new: { en: "New", th: "ใหม่" },
    bestseller: { en: "Bestseller", th: "ขายดี" },
    sale: { en: "Sale", th: "ลดราคา" },
    reviews: { en: "{n} reviews", th: "{n} รีวิว" },
    rating: { en: "Rated {r} out of 5", th: "คะแนน {r} จาก 5" },
  },
  promo: {
    eyebrow: { en: "Bundle and save", th: "ซื้อเป็นเซ็ตคุ้มกว่า" },
    title: { en: "Any three ceramics, 15% off", th: "เซรามิก 3 ชิ้นใดก็ได้ ลด 15%" },
    body: { en: "Mix mugs, bowls and lamps. The discount applies at checkout.", th: "เลือกผสมแก้ว ชาม หรือโคมไฟได้ ส่วนลดคำนวณตอนชำระเงิน" },
    action: { en: "Shop ceramics", th: "ดูเซรามิก" },
  },
  perks: [
    { title: { en: "Free delivery over ฿1,500", th: "ส่งฟรีเมื่อครบ ฿1,500" }, body: { en: "Kerry or Flash, 1–3 working days nationwide.", th: "ส่งด้วย Kerry หรือ Flash ทั่วประเทศ 1–3 วันทำการ" } },
    { title: { en: "30-day returns", th: "คืนได้ใน 30 วัน" }, body: { en: "Unused items in their box, refunded in full.", th: "สินค้าที่ยังไม่ใช้และอยู่ในกล่อง คืนเงินเต็มจำนวน" } },
    { title: { en: "Pay your way", th: "ชำระได้หลายช่องทาง" }, body: { en: "PromptPay, cards and cash on delivery.", th: "พร้อมเพย์ บัตร และเก็บเงินปลายทาง" } },
    { title: { en: "Made by Thai makers", th: "ฝีมือช่างไทย" }, body: { en: "Every piece is traceable to its studio.", th: "ทุกชิ้นบอกได้ว่ามาจากสตูดิโอไหน" } },
  ],
  reviews: {
    eyebrow: { en: "Reviews", th: "รีวิว" },
    title: { en: "What customers keep coming back for", th: "เหตุผลที่ลูกค้ากลับมาซื้อซ้ำ" },
    average: { en: "4.8 average from 1,240 reviews", th: "คะแนนเฉลี่ย 4.8 จาก 1,240 รีวิว" },
  },
  newsletter: {
    title: { en: "First look at new pieces", th: "รู้ก่อนใครเมื่อมีของใหม่" },
    body: { en: "One email a month. No discounts spam.", th: "เดือนละหนึ่งฉบับ ไม่ส่งโปรโมชันรัว ๆ" },
    label: { en: "Email address", th: "อีเมล" },
    action: { en: "Subscribe", th: "สมัครรับข่าว" },
  },
  product: {
    breadcrumb: { en: "Shop", th: "ร้านค้า" },
    color: { en: "Colour", th: "สี" },
    quantity: { en: "Quantity", th: "จำนวน" },
    addToCart: { en: "Add to cart", th: "ใส่ตะกร้า" },
    inStock: { en: "In stock, ships within 24 hours", th: "มีสินค้า จัดส่งภายใน 24 ชั่วโมง" },
    details: { en: "Details", th: "รายละเอียด" },
    delivery: { en: "Delivery and returns", th: "การจัดส่งและการคืนสินค้า" },
    deliveryBody: {
      en: "Free delivery over ฿1,500, otherwise ฿60. Return unused items within 30 days for a full refund.",
      th: "ส่งฟรีเมื่อครบ ฿1,500 ไม่ถึงคิดค่าส่ง ฿60 คืนสินค้าที่ยังไม่ใช้ได้ภายใน 30 วัน คืนเงินเต็มจำนวน",
    },
    related: { en: "You may also like", th: "สินค้าที่คุณอาจชอบ" },
    save: { en: "Save {amount}", th: "ประหยัด {amount}" },
  },
  story: {
    eyebrow: { en: "The studios", th: "สตูดิโอของเรา" },
    title: { en: "Thrown, woven and folded by hand in the north", th: "ปั้น ทอ และพับด้วยมือ จากภาคเหนือ" },
    body: {
      en: "We work with fourteen family studios in Lampang, Nan and Chiang Mai. Each piece is made in a short run, so glazes and weaves vary a little from batch to batch. That is the point.",
      th: "เราทำงานกับสตูดิโอครอบครัว 14 แห่งในลำปาง น่าน และเชียงใหม่ ทุกชิ้นผลิตทีละน้อย สีเคลือบและลายทอจึงต่างกันเล็กน้อยในแต่ละรอบ และนั่นคือเสน่ห์ของมัน",
    },
    link: { en: "Meet the makers", th: "รู้จักช่างฝีมือ" },
    facts: [
      { value: "14", label: { en: "family studios", th: "สตูดิโอครอบครัว" } },
      { value: "3", label: { en: "northern provinces", th: "จังหวัดภาคเหนือ" } },
      { value: "0", label: { en: "plastic in our packing", th: "พลาสติกในกล่องพัสดุ" } },
    ],
  },
  footer: {
    note: { en: "Homeware from small Thai studios, since 2019.", th: "ของแต่งบ้านจากสตูดิโอไทยขนาดเล็ก ตั้งแต่ปี 2019" },
    address: { en: "12 Nimman Soi 9, Chiang Mai", th: "12 นิมมานซอย 9 เชียงใหม่" },
    visit: { en: "Showroom", th: "หน้าร้าน" },
    hours: { en: "Tue–Sun, 10:00–18:00", th: "อังคาร–อาทิตย์ 10:00–18:00" },
    help: { en: "Help", th: "ช่วยเหลือ" },
    contact: { en: "LINE @threadandclay", th: "LINE @threadandclay" },
  },
} as const;

export const shopCategories: readonly ShopCategory[] = [
  { id: "ceramics", name: { en: "Ceramics", th: "เซรามิก" }, blurb: { en: "Mugs, bowls and plates", th: "แก้ว ชาม และจาน" }, photo: "shop/serving-bowl" },
  { id: "textiles", name: { en: "Textiles", th: "ผ้า" }, blurb: { en: "Linen and hand-woven cotton", th: "ลินินและผ้าฝ้ายทอมือ" }, photo: "shop/linen-throw" },
  { id: "lighting", name: { en: "Lighting", th: "โคมไฟ" }, blurb: { en: "Paper, rattan and clay", th: "กระดาษ หวาย และดินเผา" }, photo: "shop/paper-pendant" },
  { id: "kitchen", name: { en: "Kitchen", th: "ครัว" }, blurb: { en: "Wood, coffee and serving", th: "ไม้ กาแฟ และของเสิร์ฟ" }, photo: "shop/pour-over-set" },
];

const handmadeNote: L = { en: "Handmade, so each piece varies slightly", th: "ทำมือ แต่ละชิ้นจึงต่างกันเล็กน้อย" };

export const shopProducts: readonly ShopProduct[] = [
  {
    slug: "stoneware-mug",
    category: "ceramics",
    name: { en: "Stoneware mug", th: "แก้วมัคสโตนแวร์" },
    short: { en: "Speckled glaze, 350 ml", th: "เคลือบลายจุด 350 มล." },
    description: {
      en: "Thrown on the wheel in Lampang and fired twice for a glaze that holds up to daily use. Comfortable handle, wide base, generous size.",
      th: "ขึ้นรูปบนแป้นหมุนที่ลำปาง เผาสองครั้งให้ผิวเคลือบทนการใช้ทุกวัน หูจับถนัดมือ ฐานกว้าง ขนาดกำลังดี",
    },
    price: 490,
    rating: 4.9,
    reviews: 412,
    badge: "bestseller",
    photo: "shop/stoneware-mug",
    colors: [{ en: "Oat", th: "สีข้าวโอ๊ต" }, { en: "Charcoal", th: "สีถ่าน" }, { en: "Sage", th: "สีเสจ" }],
    details: [{ en: "350 ml, 9 × 8 cm", th: "350 มล. ขนาด 9 × 8 ซม." }, { en: "Microwave and dishwasher safe", th: "เข้าไมโครเวฟและเครื่องล้างจานได้" }, handmadeNote],
  },
  {
    slug: "linen-throw",
    category: "textiles",
    name: { en: "Washed linen throw", th: "ผ้าคลุมลินินฟอก" },
    short: { en: "130 × 170 cm, fringed", th: "130 × 170 ซม. ขอบพู่" },
    description: {
      en: "Heavyweight linen, stone-washed until soft. Light enough for Bangkok evenings, warm enough for the north in December.",
      th: "ผ้าลินินเนื้อหนา ฟอกหินจนนุ่ม บางพอสำหรับค่ำคืนในกรุงเทพฯ และอุ่นพอสำหรับภาคเหนือช่วงธันวาคม",
    },
    price: 1890,
    compareAt: 2290,
    rating: 4.7,
    reviews: 186,
    photo: "shop/linen-throw",
    colors: [{ en: "Natural", th: "สีธรรมชาติ" }, { en: "Rust", th: "สีสนิม" }],
    details: [{ en: "100% linen, 130 × 170 cm", th: "ลินิน 100% ขนาด 130 × 170 ซม." }, { en: "Machine wash cold", th: "ซักเครื่องด้วยน้ำเย็นได้" }],
  },
  {
    slug: "paper-pendant",
    category: "lighting",
    name: { en: "Mulberry paper pendant", th: "โคมไฟกระดาษสา" },
    short: { en: "Ø 45 cm, E27 fitting", th: "Ø 45 ซม. ขั้ว E27" },
    description: {
      en: "Saa paper stretched over a bamboo frame by a family workshop in Bo Sang. Gives a soft, even light over a dining table.",
      th: "กระดาษสาขึงบนโครงไม้ไผ่ โดยโรงงานครอบครัวในบ่อสร้าง ให้แสงนุ่มทั่วถึง เหมาะแขวนเหนือโต๊ะอาหาร",
    },
    price: 2450,
    rating: 4.8,
    reviews: 94,
    photo: "shop/paper-pendant",
    colors: [{ en: "White", th: "สีขาว" }, { en: "Natural", th: "สีธรรมชาติ" }],
    details: [{ en: "Ø 45 cm, 1.5 m cord", th: "Ø 45 ซม. สายยาว 1.5 ม." }, { en: "Bulb not included", th: "ไม่รวมหลอดไฟ" }],
  },
  {
    slug: "serving-bowl",
    category: "ceramics",
    name: { en: "Celadon serving bowl", th: "ชามเสิร์ฟเซลาดอน" },
    short: { en: "Ø 24 cm, crackle glaze", th: "Ø 24 ซม. เคลือบราน" },
    description: {
      en: "Classic northern celadon in a modern shallow form. Large enough for a salad for four or a whole fish.",
      th: "เซลาดอนแบบล้านนาในทรงตื้นร่วมสมัย ใหญ่พอสำหรับสลัดสี่ที่หรือปลาทั้งตัว",
    },
    price: 890,
    rating: 4.9,
    reviews: 58,
    badge: "new",
    photo: "shop/serving-bowl",
    colors: [{ en: "Celadon", th: "สีเซลาดอน" }],
    details: [{ en: "Ø 24 cm, 7 cm deep", th: "Ø 24 ซม. ลึก 7 ซม." }, { en: "Dishwasher safe", th: "เข้าเครื่องล้างจานได้" }, handmadeNote],
  },
  {
    slug: "oak-tray",
    category: "kitchen",
    name: { en: "Oak serving tray", th: "ถาดเสิร์ฟไม้โอ๊ค" },
    short: { en: "45 × 30 cm, oiled finish", th: "45 × 30 ซม. เคลือบน้ำมัน" },
    description: {
      en: "Solid oak with carved handles, finished with food-safe oil. Carries breakfast to bed or bottles to the table.",
      th: "ไม้โอ๊คจริงพร้อมหูจับแกะเว้า เคลือบน้ำมันปลอดภัยต่ออาหาร ใช้ยกอาหารเช้าหรือเครื่องดื่มขึ้นโต๊ะ",
    },
    price: 1290,
    rating: 4.6,
    reviews: 71,
    photo: "shop/oak-tray",
    colors: [{ en: "Oak", th: "สีไม้โอ๊ค" }],
    details: [{ en: "45 × 30 × 4 cm", th: "45 × 30 × 4 ซม." }, { en: "Hand wash, re-oil yearly", th: "ล้างด้วยมือ ทาน้ำมันปีละครั้ง" }],
  },
  {
    slug: "woven-cushion",
    category: "textiles",
    name: { en: "Hand-woven cushion", th: "หมอนอิงผ้าทอมือ" },
    short: { en: "50 × 50 cm, cover and insert", th: "50 × 50 ซม. ปลอกพร้อมไส้" },
    description: {
      en: "Cotton woven on a backstrap loom in Nan, with a hidden zip and a feather-free insert.",
      th: "ผ้าฝ้ายทอกี่เอวจากน่าน ซิปซ่อน ไส้หมอนไม่ใช้ขนนก",
    },
    price: 790,
    rating: 4.7,
    reviews: 133,
    photo: "shop/woven-cushion",
    colors: [{ en: "Indigo", th: "สีคราม" }, { en: "Sand", th: "สีทราย" }, { en: "Terracotta", th: "สีอิฐ" }],
    details: [{ en: "50 × 50 cm", th: "50 × 50 ซม." }, { en: "Cover is machine washable", th: "ปลอกซักเครื่องได้" }, handmadeNote],
  },
  {
    slug: "clay-table-lamp",
    category: "lighting",
    name: { en: "Clay table lamp", th: "โคมไฟตั้งโต๊ะดินเผา" },
    short: { en: "42 cm, linen shade", th: "สูง 42 ซม. โป๊ะผ้าลินิน" },
    description: {
      en: "A terracotta base thrown in Dan Kwian with a pleated linen shade. Warm light for a bedside or reading corner.",
      th: "ฐานดินเผาด่านเกวียนกับโป๊ะผ้าลินินจับจีบ ให้แสงอุ่นสำหรับข้างเตียงหรือมุมอ่านหนังสือ",
    },
    price: 3290,
    rating: 4.9,
    reviews: 27,
    badge: "new",
    photo: "shop/clay-table-lamp",
    colors: [{ en: "Terracotta", th: "สีอิฐ" }, { en: "Black clay", th: "ดินดำ" }],
    details: [{ en: "42 cm tall, Ø 28 cm shade", th: "สูง 42 ซม. โป๊ะ Ø 28 ซม." }, { en: "Inline switch, E27", th: "สวิตช์บนสาย ขั้ว E27" }],
  },
  {
    slug: "pour-over-set",
    category: "kitchen",
    name: { en: "Pour-over coffee set", th: "ชุดดริปกาแฟ" },
    short: { en: "Dripper and 600 ml carafe", th: "ดริปเปอร์และโถ 600 มล." },
    description: {
      en: "A ceramic dripper that holds heat well and a glass carafe for two cups. Pairs with beans from Doi Chaang.",
      th: "ดริปเปอร์เซรามิกเก็บความร้อนได้ดี พร้อมโถแก้วสำหรับสองแก้ว เข้ากับเมล็ดกาแฟดอยช้าง",
    },
    price: 1590,
    compareAt: 1890,
    rating: 4.8,
    reviews: 165,
    photo: "shop/pour-over-set",
    colors: [{ en: "White", th: "สีขาว" }, { en: "Charcoal", th: "สีถ่าน" }],
    details: [{ en: "Fits size 02 filters", th: "ใช้กับกระดาษกรองเบอร์ 02" }, { en: "Carafe is heat-resistant glass", th: "โถเป็นแก้วทนความร้อน" }],
  },
];

export const shopReviews: readonly ShopReview[] = [
  {
    quote: { en: "The mug is heavier than it looks and keeps coffee warm. I bought three more as gifts.", th: "แก้วหนักกว่าที่คิด เก็บความร้อนดีมาก ซื้อเพิ่มอีกสามใบไว้เป็นของขวัญ" },
    name: { en: "Ploy, Bangkok", th: "พลอย กรุงเทพฯ" },
    product: "stoneware-mug",
  },
  {
    quote: { en: "Delivered in two days in recycled paper, not a single bit of plastic.", th: "ได้ของในสองวัน แพ็กด้วยกระดาษรีไซเคิล ไม่มีพลาสติกเลย" },
    name: { en: "Mark, Phuket", th: "มาร์ค ภูเก็ต" },
    product: "linen-throw",
  },
  {
    quote: { en: "The paper pendant changed our dining room. Soft light, no glare.", th: "โคมกระดาษสาเปลี่ยนห้องทานข้าวไปเลย แสงนุ่ม ไม่แยงตา" },
    name: { en: "Nok, Khon Kaen", th: "นก ขอนแก่น" },
    product: "paper-pendant",
  },
];

export function findShopProduct(slug: string): ShopProduct | undefined {
  return shopProducts.find((product) => product.slug === slug);
}
