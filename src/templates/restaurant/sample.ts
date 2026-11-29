import type { L } from "../localized";
import type { TemplateMediaId } from "../media";

export type DishTag = "vegetarian" | "spicy" | "signature";

export interface Dish {
  name: L;
  description: L;
  price: number;
  tags?: readonly DishTag[];
}

export interface MenuCourse {
  id: string;
  name: L;
  dishes: readonly Dish[];
}

export const restaurantBrand: L = { en: "Baan Saeng Kitchen", th: "ครัวบ้านแสง" };

export const restaurantCopy = {
  nav: {
    label: { en: "Restaurant", th: "ร้านอาหาร" },
    menu: { en: "Menu", th: "เมนู" },
    story: { en: "Our story", th: "เรื่องของเรา" },
    visit: { en: "Hours & location", th: "เวลาเปิดและแผนที่" },
    reviews: { en: "Reviews", th: "รีวิว" },
  },
  action: { en: "Book a table", th: "จองโต๊ะ" },
  hero: {
    eyebrow: { en: "Northern Thai kitchen & coffee bar", th: "ครัวอาหารเหนือและบาร์กาแฟ" },
    title: { en: "Recipes from grandmother's kitchen, cooked over charcoal", th: "สูตรจากครัวคุณยาย ปรุงบนเตาถ่าน" },
    summary: {
      en: "Khao soi, grilled sai ua and slow-cooked curries in an old teak house in Chiang Mai's old town.",
      th: "ข้าวซอย ไส้อั่วย่าง และแกงเคี่ยวไฟอ่อน ในเรือนไม้สักเก่ากลางเมืองเชียงใหม่",
    },
    open: { en: "Open today 11:00–21:30", th: "วันนี้เปิด 11:00–21:30" },
    menu: { en: "See the menu", th: "ดูเมนู" },
  },
  story: {
    eyebrow: { en: "Our story", th: "เรื่องของเรา" },
    title: { en: "Three generations, one charcoal stove", th: "สามรุ่น หนึ่งเตาถ่าน" },
    body: {
      en: "Mae Saeng opened a noodle stall here in 1978. Her granddaughter runs the kitchen today with the same curry pastes, pounded by hand every morning, and vegetables from farms in Mae Rim.",
      th: "แม่แสงเปิดร้านก๋วยเตี๋ยวที่นี่ตั้งแต่ปี 2521 วันนี้หลานสาวดูแลครัวต่อ ใช้พริกแกงตำมือทุกเช้าสูตรเดิม และผักจากฟาร์มในแม่ริม",
    },
    facts: [
      { value: "1978", label: { en: "First bowl of khao soi", th: "ข้าวซอยชามแรก" } },
      { value: "12", label: { en: "Curry pastes made in-house", th: "พริกแกงที่ตำเองในร้าน" } },
      { value: "40", label: { en: "Seats in the teak house", th: "ที่นั่งในเรือนไม้สัก" } },
    ],
  },
  menu: {
    eyebrow: { en: "Menu", th: "เมนู" },
    title: { en: "Cooked to order, made to share", th: "ปรุงตามสั่ง เหมาะกับการแบ่งกันทาน" },
    courses: { en: "Menu sections", th: "หมวดเมนู" },
    tags: {
      vegetarian: { en: "Vegetarian", th: "มังสวิรัติ" },
      spicy: { en: "Spicy", th: "เผ็ด" },
      signature: { en: "Signature", th: "เมนูแนะนำ" },
    },
    note: { en: "Prices include VAT. Tell us about allergies when you order.", th: "ราคารวมภาษีมูลค่าเพิ่มแล้ว แจ้งอาการแพ้อาหารได้ตอนสั่ง" },
  },
  gallery: { en: "From the kitchen", th: "จากในครัว" },
  visit: {
    eyebrow: { en: "Visit", th: "มาที่ร้าน" },
    title: { en: "Hours and location", th: "เวลาเปิดและที่ตั้ง" },
    hours: { en: "Opening hours", th: "เวลาเปิดทำการ" },
    address: { en: "27 Ratchadamnoen Road, Phra Sing, Chiang Mai", th: "27 ถนนราชดำเนิน ตำบลพระสิงห์ เชียงใหม่" },
    parking: { en: "Parking for 6 cars behind the house. 3 minutes' walk from Wat Phra Singh.", th: "จอดรถได้ 6 คันหลังร้าน เดินจากวัดพระสิงห์ 3 นาที" },
    mapLabel: { en: "Map of the old town, Chiang Mai", th: "แผนที่เขตเมืองเก่า เชียงใหม่" },
    closed: { en: "Closed", th: "ปิด" },
    days: [
      { day: { en: "Monday", th: "วันจันทร์" }, hours: null },
      { day: { en: "Tuesday – Friday", th: "อังคาร – ศุกร์" }, hours: "11:00–21:30" },
      { day: { en: "Saturday – Sunday", th: "เสาร์ – อาทิตย์" }, hours: "09:00–22:00" },
    ],
  },
  reserve: {
    eyebrow: { en: "Reservations", th: "จองโต๊ะ" },
    title: { en: "Book a table", th: "จองโต๊ะล่วงหน้า" },
    body: { en: "We hold tables for 15 minutes. Groups over 8, please call us.", th: "เราเก็บโต๊ะไว้ให้ 15 นาที มากกว่า 8 ท่านกรุณาโทรจอง" },
    date: { en: "Date", th: "วันที่" },
    time: { en: "Time", th: "เวลา" },
    guests: { en: "Guests", th: "จำนวนท่าน" },
    guestsValue: { en: "{n} guests", th: "{n} ท่าน" },
    name: { en: "Name", th: "ชื่อ" },
    phone: { en: "Phone", th: "เบอร์โทร" },
    note: { en: "Requests (optional)", th: "คำขอเพิ่มเติม (ไม่บังคับ)" },
    submit: { en: "Request booking", th: "ส่งคำขอจอง" },
  },
  reviews: {
    eyebrow: { en: "Reviews", th: "รีวิว" },
    title: { en: "Guests on the khao soi", th: "ลูกค้าพูดถึงข้าวซอย" },
    items: [
      { quote: { en: "The best khao soi we had in Chiang Mai, and we tried nine.", th: "ข้าวซอยที่ดีที่สุดที่กินในเชียงใหม่ ลองมาเก้าร้านแล้ว" }, name: { en: "Anna & Tom, Melbourne", th: "แอนนาและทอม เมลเบิร์น" } },
      { quote: { en: "Tastes like my grandmother's cooking. The sai ua is properly smoky.", th: "รสชาติเหมือนฝีมือยาย ไส้อั่วหอมควันถ่านแบบที่ควรเป็น" }, name: { en: "Kanokwan, Lampang", th: "กนกวรรณ ลำปาง" } },
      { quote: { en: "Booked a birthday table for twelve and they handled it perfectly.", th: "จองโต๊ะวันเกิด 12 คน ร้านดูแลดีมาก" }, name: { en: "Somchai, Chiang Mai", th: "สมชาย เชียงใหม่" } },
    ],
  },
  footer: {
    note: { en: "Northern Thai cooking since 1978.", th: "อาหารเหนือตำรับดั้งเดิม ตั้งแต่ปี 2521" },
    find: { en: "Find us", th: "ที่ตั้งร้าน" },
    contact: { en: "Reservations", th: "จองโต๊ะ" },
    phone: { en: "+66 53 000 0177", th: "053 000 0177" },
    line: { en: "LINE @baansaeng", th: "LINE @baansaeng" },
  },
} as const;

export const restaurantCourses: readonly MenuCourse[] = [
  {
    id: "small-plates",
    name: { en: "Small plates", th: "ของทานเล่น" },
    dishes: [
      { name: { en: "Grilled sai ua", th: "ไส้อั่วย่าง" }, description: { en: "Herb sausage over charcoal, sticky rice, chilli dip.", th: "ไส้อั่วสมุนไพรย่างเตาถ่าน ข้าวเหนียว น้ำพริก" }, price: 160, tags: ["signature", "spicy"] },
      { name: { en: "Nam prik ong", th: "น้ำพริกอ่อง" }, description: { en: "Tomato and pork relish, fresh vegetables, pork crackling.", th: "น้ำพริกมะเขือเทศหมูสับ ผักสด แคบหมู" }, price: 140 },
      { name: { en: "Banana blossom salad", th: "ยำหัวปลี" }, description: { en: "Toasted coconut, lime, crispy shallots.", th: "มะพร้าวคั่ว มะนาว หอมเจียว" }, price: 120, tags: ["vegetarian"] },
    ],
  },
  {
    id: "mains",
    name: { en: "Mains", th: "อาหารจานหลัก" },
    dishes: [
      { name: { en: "Khao soi with braised chicken", th: "ข้าวซอยไก่ตุ๋น" }, description: { en: "Mae Saeng's curry paste, egg noodles, pickled mustard greens.", th: "พริกแกงสูตรแม่แสง เส้นบะหมี่ไข่ ผักกาดดอง" }, price: 180, tags: ["signature"] },
      { name: { en: "Gaeng hung lay", th: "แกงฮังเล" }, description: { en: "Pork belly braised for four hours with ginger and tamarind.", th: "หมูสามชั้นเคี่ยวสี่ชั่วโมงกับขิงและมะขาม" }, price: 220 },
      { name: { en: "Mushroom larb", th: "ลาบเห็ด" }, description: { en: "Northern spices, mint, roasted rice.", th: "เครื่องเทศเหนือ สะระแหน่ ข้าวคั่ว" }, price: 150, tags: ["vegetarian", "spicy"] },
    ],
  },
  {
    id: "sweets",
    name: { en: "Sweets", th: "ของหวาน" },
    dishes: [
      { name: { en: "Mango sticky rice", th: "ข้าวเหนียวมะม่วง" }, description: { en: "Nam dok mai mango, salted coconut cream.", th: "มะม่วงน้ำดอกไม้ กะทิราดเค็มมัน" }, price: 130, tags: ["vegetarian"] },
      { name: { en: "Coconut custard", th: "สังขยามะพร้าวอ่อน" }, description: { en: "Steamed in young coconut, palm sugar.", th: "นึ่งในลูกมะพร้าวอ่อน น้ำตาลโตนด" }, price: 110, tags: ["vegetarian"] },
    ],
  },
  {
    id: "drinks",
    name: { en: "Coffee & drinks", th: "กาแฟและเครื่องดื่ม" },
    dishes: [
      { name: { en: "Doi Saket pour-over", th: "กาแฟดริปดอยสะเก็ด" }, description: { en: "Single origin, washed, notes of cocoa.", th: "ซิงเกิลออริจิน โพรเซสแบบเปียก กลิ่นโกโก้" }, price: 95 },
      { name: { en: "Lemongrass iced tea", th: "ชาตะไคร้เย็น" }, description: { en: "Brewed daily, lightly sweet.", th: "ต้มสดทุกวัน หวานน้อย" }, price: 60, tags: ["vegetarian"] },
    ],
  },
];

export const restaurantGallery: readonly { photo: TemplateMediaId; caption: L }[] = [
  { photo: "restaurant/khao-soi", caption: { en: "Khao soi with braised chicken", th: "ข้าวซอยไก่ตุ๋น" } },
  { photo: "restaurant/sai-ua", caption: { en: "Grilled sai ua", th: "ไส้อั่วย่าง" } },
  { photo: "restaurant/hung-lay", caption: { en: "Gaeng hung lay", th: "แกงฮังเล" } },
  { photo: "restaurant/mango-sticky-rice", caption: { en: "Mango sticky rice", th: "ข้าวเหนียวมะม่วง" } },
];

export const reservationTimes = ["11:30", "12:00", "12:30", "13:00", "18:00", "18:30", "19:00", "19:30", "20:00"] as const;
