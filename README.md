# 粹學文理官方網站

靜態網站，部署在 GitHub Pages：https://erudition.tw/
文章後台使用 Supabase，網址是 `/admin/login.html`。

## 改內容要動哪裡

| 想改什麼 | 檔案 |
| --- | --- |
| 地址、電話、營業時間、社群連結、考試日期 | `data/site.json` |
| 居仁校營業時間 | `data/site.json` 的 `juren.hours`，格式比照 `mingdao.hours` |
| 老師 | `data/teachers.json`，填入後「師資」頁和選單自動出現 |
| 課程頁文字 | `src/courses.mjs` |
| 升學指南 | `src/guides/*.md` |
| 首頁、關於、分校、聯絡頁 | `src/pages.mjs` |
| 最新消息、私中專欄、學習園地 | 後台，不用改程式 |

`data/teachers.json` 的格式（照片放 `assets/teachers/`，沒有照片就省略 `photo`）：

```json
[{ "name": "王老師", "subject": "國中數學", "bio": "一到兩句介紹", "photo": "wang.webp" }]
```

push 之後 GitHub Actions 會自動產生並部署。每小時也會自動重跑一次，把後台新文章做成獨立頁面。

## 本機預覽

```bash
npm install
npm run preview   # 產生到 _site/ 並開啟 http://localhost:4000
npm run check     # 檢查標題、描述、h1、連結、圖片替代文字
```

## SEO 設定

- 每個課程、分校、文章都有獨立網址、標題、描述、canonical 和結構化資料。
- `sitemap.xml` 自動產生。後台文章內文少於 300 字會加上 noindex，不列入 sitemap。
- Google Search Console 的 HTML 標記驗證碼填在 `data/site.json` 的 `googleSiteVerification`，再提交 `sitemap.xml`。
- 網域 `erudition.tw` 在 HiNet 管理，A 紀錄指向 GitHub Pages，`www` 用 CNAME 指向 `czpeanut.github.io`。要換網域時，改 `data/site.json` 的 `url` 和 GitHub 的 Settings → Pages。

## 每年要更新

- `data/site.json` 的 `exams`，以及 `src/guides/116-exam-dates.md`（建議新增 117 年的檔案，不要覆蓋舊的）。

## Supabase

1. 新專案先執行 `supabase/schema.sql`。
2. 執行 `supabase/admins.sql`，把裡面的 email 換成後台登入帳號。
3. Authentication → Sign In / Providers，關閉「Allow new users to sign up」。

`js/supabase-config.js` 裡的 anon key 可以公開，權限由資料庫規則控制。`service_role` key 不可以放進來。

GitHub 會停用超過 60 天沒有任何 commit 的排程。如果後台文章的獨立頁面不再更新，到 Actions 頁面重新啟用「Deploy to GitHub Pages」。
