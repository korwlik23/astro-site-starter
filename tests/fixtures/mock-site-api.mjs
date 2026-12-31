import { createServer } from "node:http";
import process from "node:process";
import { URL } from "node:url";

const locales = [
  {
    id: "locale-en",
    code: "en",
    name: "English",
    direction: "ltr",
    enabled: true,
    selectable: true,
    default: true,
  },
  {
    id: "locale-th",
    code: "th",
    name: "ไทย",
    direction: "ltr",
    enabled: true,
    selectable: true,
    default: false,
  },
  {
    id: "locale-ar",
    code: "ar",
    name: "العربية",
    direction: "rtl",
    enabled: true,
    selectable: true,
    default: false,
  },
];

const catalogs = {
  common: {
    brand: "Go Lang Starter",
    language: "ภาษา",
    skip_to_content: "ข้ามไปยังเนื้อหา",
  },
  navigation: {
    primary_label: "เมนูหลัก",
    features: "ความสามารถ",
    architecture: "สถาปัตยกรรม",
    faq: "คำถามที่พบบ่อย",
  },
  marketing: {
    headline: "พัฒนาระบบหลายภาษาอย่างปลอดภัยได้เร็วขึ้น",
    summary: "ฐานระบบที่พร้อมต่อยอด",
  },
};

const arabicCatalogs = {
  common: {
    brand: "Go Lang Starter",
    language: "اللغة",
    menu: "القائمة",
    home: "الرئيسية",
    breadcrumbs_label: "مسار التنقل",
    footer_note: "مصمم لينمو مع منتجك.",
    skip_to_content: "الانتقال إلى المحتوى",
  },
  navigation: {
    primary_label: "التنقل الرئيسي",
    home: "الرئيسية",
    features: "الميزات",
    architecture: "البنية",
    faq: "الأسئلة الشائعة",
    docs: "الوثائق",
    contact: "تواصل معنا",
  },
  marketing: {
    eyebrow: "بداية جاهزة للإنتاج",
    headline: "أنشئ منتجات آمنة ومتعددة اللغات بسرعة أكبر",
    summary: "أساس قابل لإعادة الاستخدام مبني على Go وVue وAstro مع ترجمة ديناميكية وإدارة قائمة على الصلاحيات.",
    primary_cta: "استكشف الأساس",
    features_eyebrow: "الأساس",
    features_title: "ثلاثة تطبيقات مركزة في حزمة موثوقة واحدة",
    features_summary: "يحتفظ كل تطبيق بسجل إصداراته مع مشاركة عقود API ثابتة وإصدارات محددة.",
    feature_api_title: "نواة API آمنة",
    feature_api_body: "Go وGin مع صلاحيات دقيقة وترجمة ديناميكية وحدود قواعد بيانات قابلة للنقل.",
    feature_admin_title: "لوحة تشغيل عملية",
    feature_admin_body: "إدارة مبنية بـVue حول جلسات آمنة وصلاحيات دقيقة ومسارات عمل سهلة الوصول.",
    feature_site_title: "موقع عام جاهز للبحث",
    feature_site_body: "Astro SSR مع روابط حسب اللغة وعناصر دلالية وروابط canonical وhreflang وبيانات منظمة.",
    architecture_eyebrow: "البنية",
    architecture_title: "مستودعات مستقلة وعقود واضحة وإصدارات متوقعة.",
    architecture_api_title: "Go API",
    architecture_api_body: "Gin · PostgreSQL · MariaDB/MySQL",
    architecture_admin_title: "إدارة Vue",
    architecture_admin_body: "لوحة خلفية قائمة على الصلاحيات",
    architecture_site_title: "موقع Astro",
    architecture_site_body: "SSR · SEO · GEO · AEO",
    faq_eyebrow: "الأسئلة الشائعة",
    faq_title: "أسئلة يجيب عنها المشروع منذ البداية",
    faq_language_question: "هل يمكن للنظام إضافة وتعديل أكثر من لغتين؟",
    faq_language_answer: "نعم. تأتي اللغات والقيم المترجمة من API أثناء التشغيل، لذلك يمكن للمشغلين إضافة اللغات وتصحيح النصوص دون تغيير الكود.",
    faq_database_question: "ما قواعد البيانات التي يستهدفها المشروع؟",
    faq_database_answer: "PostgreSQL هي القاعدة الأساسية، وMariaDB بما في ذلك سير عمل XAMPP هدف مدعوم لقابلية النقل.",
    footer_note: "أساس عملي لأنظمة CMS ولوحات الإدارة ومنتجات SaaS المستقبلية.",
  },
};

const catalogEntriesByLocale = {
  en: { common: {}, navigation: {}, marketing: {} },
  th: catalogs,
  ar: arabicCatalogs,
};

const platformGuide = {
  aeo: {},
  alternates: [],
  blocks: [{
    type: "text",
    data: {
      text: "A deterministic publishing workflow keeps draft, review, scheduling, revision, and public delivery states explicit. This long-form example verifies that readable content wraps safely across compact screens without creating horizontal overflow.",
    },
  }],
  content_id: "content-platform",
  content_key: "platform-guide",
  content_status: "published",
  content_version: 2,
  excerpt: "A practical guide to the platform publishing workflow.",
  geo: {},
  kind: "page",
  locale_id: "locale-en",
  path: "guides/platform",
  published_at: "2026-08-09T00:00:00Z",
  seo: {
    description: "A practical guide to the platform publishing workflow.",
    title: "Platform guide",
  },
  slug: "platform",
  title: "Platform guide",
  translation_id: "translation-platform-en",
  translation_status: "published",
  translation_version: 1,
  updated_at: "2026-08-09T00:00:00Z",
};

const localizedPlatformGuide = (locale, title, excerpt, text) => ({
  ...platformGuide,
  blocks: [{ type: "text", data: { text } }],
  excerpt,
  locale_id: `locale-${locale}`,
  seo: { description: excerpt, title },
  title,
  translation_id: `translation-platform-${locale}`,
});

const platformGuides = {
  en: platformGuide,
  th: localizedPlatformGuide(
    "th",
    "คู่มือแพลตฟอร์ม",
    "คู่มือการเผยแพร่เนื้อหาบนแพลตฟอร์ม",
    "เวิร์กโฟลว์การเผยแพร่ที่ชัดเจนช่วยกำหนดสถานะฉบับร่าง การตรวจทาน การตั้งเวลา การแก้ไข และการเผยแพร่สู่สาธารณะ ตัวอย่างเนื้อหาฉบับยาวนี้ใช้ตรวจสอบว่าข้อความอ่านง่ายและตัดบรรทัดได้บนหน้าจอขนาดเล็ก โดยไม่ทำให้หน้าเว็บล้นในแนวนอน",
  ),
  ar: localizedPlatformGuide(
    "ar",
    "دليل المنصة",
    "دليل عملي لسير نشر المحتوى على المنصة.",
    "يساعد سير النشر الواضح على تحديد حالات المسودة والمراجعة والجدولة والتحرير والإتاحة العامة. يتحقق هذا المثال الطويل من التفاف النص بسهولة على الشاشات الصغيرة دون إنشاء تمرير أفقي.",
  ),
};

const contentDocument = (locale, fields) => ({
  ...platformGuide,
  aeo: {},
  alternates: [],
  geo: {},
  locale_id: `locale-${locale}`,
  seo: { description: fields.excerpt, title: fields.title },
  translation_id: `translation-${fields.slug}-${locale}`,
  content_id: `content-${fields.slug}`,
  content_key: fields.slug,
  ...fields,
});

/** One block of every type, written the way the back office saves them. */
const allBlocks = [
  { type: "text", data: { text: "Every block type on one page.\nA second line." } },
  { type: "callout", data: { heading: "Before you start", body: "Make a backup of the database first." } },
  { type: "steps", data: { title: "Set it up", steps: ["Install the tools", { title: "Start the stack", body: "One command starts all three applications." }] } },
  { type: "comparison", data: { title: "Plans", columns: ["Free", "Pro"], rows: [{ label: "Users", values: ["1", "Unlimited"] }, { label: "Support", values: ["", "Every day"] }] } },
  { type: "answer", data: { question: "Is it free?", answer: "Yes, the starter is free to use." } },
  { type: "image", data: { asset_id: "asset-chart", alt: "A chart of visits", width: 640, height: 320, caption: "Visits this month" } },
];

const posts = {
  en: [
    { slug: "release-notes-0-1", title: "What shipped in the first release", excerpt: "Identity, publishing and four business templates.", updated_at: "2026-11-20T09:00:00Z", text: "The first release brings sign-in with roles, a publishing workflow with review and scheduling, and four business templates for the public site." },
    { slug: "choosing-a-database", title: "PostgreSQL or MariaDB: which one to run", excerpt: "How the starter keeps both databases supported.", updated_at: "2026-10-02T09:00:00Z", text: "PostgreSQL is the primary target. MariaDB, including XAMPP, is supported through portable migrations and a shared query layer." },
  ],
  th: [
    { slug: "release-notes-0-1", title: "มีอะไรใหม่ในรุ่นแรก", excerpt: "ระบบล็อกอิน การเผยแพร่ และเทมเพลตธุรกิจ 4 แบบ", updated_at: "2026-11-20T09:00:00Z", text: "รุ่นแรกมีระบบล็อกอินพร้อมสิทธิ์ เวิร์กโฟลว์เผยแพร่ที่มีการตรวจทานและตั้งเวลา และเทมเพลตธุรกิจ 4 แบบสำหรับหน้าเว็บ" },
  ],
};

const postDocument = (locale, post) => contentDocument(locale, {
  kind: "post",
  slug: post.slug,
  path: `blog/${post.slug}`,
  title: post.title,
  excerpt: post.excerpt,
  published_at: post.updated_at,
  updated_at: post.updated_at,
  blocks: [{ type: "text", data: { text: post.text } }],
});

const docs = {
  "getting-started": { en: ["Getting started", "Run the API, admin and site on your machine.", "Install Go, Node 24 and Docker, then start the stack with one command. The site listens on port 4321."], th: ["เริ่มต้นใช้งาน", "รัน API แอดมิน และเว็บไซต์บนเครื่องของคุณ", "ติดตั้ง Go, Node 24 และ Docker แล้วเริ่มทั้งระบบด้วยคำสั่งเดียว เว็บไซต์จะเปิดที่พอร์ต 4321"] },
  deploy: { en: ["Deploy", "Ship a release with pinned images.", "Every release pins the API, admin and site to exact commits so a deploy can always be rolled back."], th: ["ดีพลอย", "ออกรุ่นด้วย image ที่ปักเวอร์ชันไว้", "ทุกรุ่นปักเวอร์ชัน API แอดมิน และเว็บไซต์ไว้ที่ commit แน่นอน จึงย้อนกลับได้เสมอ"] },
};

const docsMenu = (locale) => ({
  id: "menu-docs",
  key: "docs",
  name: "Docs",
  locale_id: `locale-${locale}`,
  version: 1,
  items: [
    { id: "docs-1", label: docs["getting-started"][locale][0], position: 1, target: "getting-started", target_kind: "internal_path" },
    { id: "docs-2", label: docs.deploy[locale][0], position: 2, target: "deploy", target_kind: "internal_path" },
    { id: "docs-3", label: "Unresolved key", position: 3, target: "about", target_kind: "content_key" },
  ],
});

/** Posts and docs whose title or text contains the words; "many" fills more than one page. */
const searchAnswer = (locale, query) => {
  const text = (query.get("q") ?? "").trim().toLowerCase();
  const offset = Number(query.get("offset") ?? "0");
  const limit = Number(query.get("limit") ?? "10");
  if (Array.from(text).length < 2) return [400, { code: "invalid_search" }];
  if (text === "limited") return [429, { code: "rate_limited" }];
  if (text === "broken") return [500, { code: "search_failed" }];
  const hit = (kind, slug, path, title, summary) => ({ content_id: `content-${slug}`, kind, slug, path, title, summary, updated_at: "2026-12-01T09:00:00Z" });
  const all = [
    ...(posts[locale] ?? []).map((post) => [hit("post", post.slug, `/blog/${post.slug}`, post.title, post.excerpt), post.text]),
    ...Object.entries(docs).flatMap(([slug, byLocale]) => byLocale[locale] ? [[hit("page", slug, `/${slug}`, byLocale[locale][0], byLocale[locale][1]), byLocale[locale][2]]] : []),
  ];
  const found = text === "many"
    ? Array.from({ length: 12 }, (_, index) => hit("page", `many-${index + 1}`, `/many-${index + 1}`, `Many ${index + 1}`, ""))
    : all.filter(([item, body]) => `${item.title} ${item.summary} ${body}`.toLowerCase().includes(text)).map(([item]) => item);
  return [200, { items: found.slice(offset, offset + limit), has_more: found.length > offset + limit }];
};

const server = createServer((request, response) => {
  const url = new URL(request.url ?? "/", "http://127.0.0.1");
  response.setHeader("content-type", "application/json; charset=utf-8");
  if (url.pathname === "/api/v1/locales") {
    response.end(JSON.stringify({ items: locales }));
    return;
  }
  if (url.pathname === "/api/v1/public/site-settings") {
    response.end(JSON.stringify({ theme: process.env.MOCK_SITE_THEME ?? "aurora" }));
    return;
  }
  if (url.pathname === "/api/v1/public/analytics") {
    response.end(JSON.stringify({ enabled: true }));
    return;
  }
  if (url.pathname === "/api/v1/public/analytics/views" && request.method === "POST") {
    response.statusCode = 204;
    response.end();
    return;
  }
  if (url.pathname === "/api/v1/localization/catalog") {
    const category = url.searchParams.get("category");
    const locale = url.searchParams.get("locale");
    const entries = catalogEntriesByLocale[locale]?.[category];
    if (!category || !locale || entries === undefined) {
      response.statusCode = 404;
      response.end(JSON.stringify({ error: "not found" }));
      return;
    }
    response.end(
      JSON.stringify({
        locale,
        category,
        version: 1,
        entries,
      }),
    );
    return;
  }
  const platformGuideMatch = url.pathname.match(
    /^\/api\/v1\/public\/content\/(en|th|ar)\/guides\/platform$/,
  );
  if (platformGuideMatch) {
    const locale = platformGuideMatch[1];
    response.setHeader(
      "etag",
      locale === "en" ? '"content-v2"' : `"content-v2-${locale}"`,
    );
    response.setHeader("cache-control", "public, max-age=60, stale-while-revalidate=120");
    response.end(JSON.stringify(platformGuides[locale]));
    return;
  }
  const postsMatch = url.pathname.match(/^\/api\/v1\/public\/posts\/(en|th)(?:\/([a-z0-9-]+))?$/);
  if (postsMatch) {
    const [, locale, slug] = postsMatch;
    if (slug === undefined) {
      response.end(JSON.stringify({ items: posts[locale].map((post) => ({ content_id: `content-${post.slug}`, locale_id: `locale-${locale}`, path: `blog/${post.slug}`, slug: post.slug, title: post.title, translation_id: `translation-${post.slug}-${locale}`, updated_at: post.updated_at })) }));
      return;
    }
    const post = posts[locale].find((item) => item.slug === slug);
    if (post) {
      response.end(JSON.stringify(postDocument(locale, post)));
      return;
    }
  }
  const searchMatch = url.pathname.match(/^\/api\/v1\/public\/search\/(en|th|ar)$/);
  if (searchMatch && process.env.MOCK_SEARCH !== "off") {
    const [status, body] = searchAnswer(searchMatch[1], url.searchParams);
    response.statusCode = status;
    response.end(JSON.stringify(body));
    return;
  }
  if (url.pathname === "/api/v1/public/content/en/blocks") {
    response.end(JSON.stringify(contentDocument("en", { kind: "page", slug: "blocks", path: "blocks", title: "All blocks", excerpt: "", blocks: allBlocks })));
    return;
  }
  if (url.pathname === "/api/v1/public/media/translation-blocks-en/asset-chart") {
    response.setHeader("content-type", "image/svg+xml");
    response.setHeader("cache-control", "public, max-age=300");
    response.setHeader("etag", '"chart"');
    response.end('<svg xmlns="http://www.w3.org/2000/svg" width="640" height="320"><rect width="640" height="320" fill="#0c6b58"/><path d="M40 280 200 180 360 220 600 60" fill="none" stroke="#fff" stroke-width="8"/></svg>');
    return;
  }
  const docsMatch = url.pathname.match(/^\/api\/v1\/public\/content\/(en|th)\/(getting-started|deploy)$/);
  if (docsMatch) {
    const [, locale, slug] = docsMatch;
    const [title, excerpt, text] = docs[slug][locale];
    response.end(JSON.stringify(contentDocument(locale, { kind: "page", slug, path: slug, title, excerpt, blocks: [{ type: "text", data: { text } }] })));
    return;
  }
  const menuMatch = url.pathname.match(/^\/api\/v1\/public\/menus\/(en|th)\/docs$/);
  if (menuMatch) {
    response.end(JSON.stringify(docsMenu(menuMatch[1])));
    return;
  }
  response.statusCode = 404;
  response.end(JSON.stringify({ error: "not found" }));
});

server.listen(Number(process.env.MOCK_API_PORT ?? "14321"), "127.0.0.1");
