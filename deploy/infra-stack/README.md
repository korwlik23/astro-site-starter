# deploy/infra-stack — ติดตั้งเว็บนี้ด้วย InfraStack

```bash
infra new shop cms-go      # ทั้งชุด: shop-api + shop-admin + shop.<โดเมน> (ตัวนี้)
infra deploy shop
```

หรือเฉพาะเว็บ: `infra new shop-site cms-site` แล้ว `infra env shop-site` ตั้ง `APP_DOMAIN`,
`SITE_API_BASE_URL`, `PUBLIC_SITE_URL` เอง · คู่มือเต็ม: InfraStack `docs/32-starters.md`

| | |
|---|---|
| **URL ของ API** | `SITE_API_BASE_URL` = API ผ่าน network ภายใน (`http://shop-api:8080/api/v1`) — ชื่อ `shop-api` คือ network alias ของ API (ไม่ใช้ชื่อ service `api` เพราะชนกันเมื่อมีหลาย suite) · API อยู่คนละเครื่อง → ใช้ URL สาธารณะ |
| **rolling deploy** | healthcheck ด้วย `node` ที่ `/healthz` (image node slim ไม่มี `wget`) + `/tmp/drain` · `/healthz` ไม่เรียก API — API ช้า เว็บไม่ถูกถอดตาม |
| **read-only rootfs** | เขียนได้เฉพาะ `/tmp` (tmpfs) · session ของ Astro อยู่ในหน่วยความจำ (`lruCache`) |
