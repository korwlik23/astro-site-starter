import { isThemePresetId, type ThemePresetId } from "../themes/registry";
import type { L } from "./localized";

export const templateIds = ["shop", "estate", "restaurant", "services"] as const;
export type TemplateId = (typeof templateIds)[number];

/**
 * Look of a template preview: "brand" is the template's own identity (palette, type and
 * shape tokens in src/styles/brands/<id>.css); any site style can replace it with ?style=.
 */
export type TemplateStyle = "brand" | ThemePresetId;

export interface TemplateDefinition {
  id: TemplateId;
  /** Site style the brand layer sits on, for tokens the brand does not set. */
  baseStyle: ThemePresetId;
  /** Whether the template has item pages at /templates/{id}/{slug}/. */
  hasItemPages: boolean;
  name: L;
  summary: L;
}

const templates: Record<TemplateId, TemplateDefinition> = {
  shop: {
    id: "shop",
    baseStyle: "mosaic",
    hasItemPages: true,
    name: { en: "Online shop", th: "ร้านค้าออนไลน์" },
    summary: {
      en: "Storefront with categories, product grid, product pages, reviews and delivery terms.",
      th: "หน้าร้านพร้อมหมวดสินค้า กริดสินค้า หน้ารายละเอียดสินค้า รีวิว และเงื่อนไขการจัดส่ง",
    },
  },
  estate: {
    id: "estate",
    baseStyle: "corporate",
    hasItemPages: true,
    name: { en: "Real estate", th: "อสังหาริมทรัพย์" },
    summary: {
      en: "Property search with filters, listing pages with facts and a loan estimate, and agents.",
      th: "ค้นหาทรัพย์พร้อมตัวกรอง หน้าประกาศพร้อมข้อมูลและประมาณการผ่อน และทีมนายหน้า",
    },
  },
  restaurant: {
    id: "restaurant",
    baseStyle: "editorial",
    hasItemPages: false,
    name: { en: "Restaurant & cafe", th: "ร้านอาหารและคาเฟ่" },
    summary: {
      en: "Menu by course, opening hours, location, table booking, gallery and guest reviews.",
      th: "เมนูแยกหมวด เวลาเปิดปิด แผนที่ จองโต๊ะ แกลเลอรี และรีวิวจากลูกค้า",
    },
  },
  services: {
    id: "services",
    baseStyle: "aurora",
    hasItemPages: false,
    name: { en: "Clinic & services", th: "คลินิกและธุรกิจบริการ" },
    summary: {
      en: "Services with prices, how it works, team, packages, FAQ and appointment booking.",
      th: "บริการพร้อมราคา ขั้นตอนการรับบริการ ทีมงาน แพ็กเกจ คำถามที่พบบ่อย และนัดหมาย",
    },
  },
};

export function isTemplateId(value: unknown): value is TemplateId {
  return typeof value === "string" && (templateIds as readonly string[]).includes(value);
}

export function getTemplate(id: TemplateId): TemplateDefinition {
  return templates[id];
}

export function listTemplates(): readonly TemplateDefinition[] {
  return templateIds.map((id) => templates[id]);
}

/** A valid ?style= wins; anything else keeps the template's own brand look. */
export function resolveTemplateStyle(requested: string | null): TemplateStyle {
  return isThemePresetId(requested) ? requested : "brand";
}

/** Site style applied to the document: the requested one, or the base under the brand layer. */
export function documentStyle(template: TemplateDefinition, style: TemplateStyle): ThemePresetId {
  return style === "brand" ? template.baseStyle : style;
}
