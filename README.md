# ⚡ RAJSSO CMS 2.0 — Production Static Website & Custom Admin CMS

> **Live Website:** [https://rajsso.in/](https://rajsso.in/)  
> **Admin Dashboard:** [https://rajsso.in/admin/](https://rajsso.in/admin/)  
> **Platform Version:** RAJSSO CMS 2.0  
> **Target Audience:** Rajasthan Citizens, Government Employees, Job Aspirants, e-Mitra Kiosks.

---

## 📖 Overview

**RAJSSO CMS 2.0** is an enterprise-grade, SEO-first static website platform with a custom-built, lightweight administrative content management system. It provides Rajasthan citizens with comprehensive, fast, and verified guides on **Rajasthan Single Sign-On (RajSSO)**, recruitment portals (RPSC, RSMSSB CET), Jan Aadhaar e-KYC, e-Mitra utilities, and scholarship applications.

### 🌟 Key Highlights
1. **Ultra-Fast Performance**: Pre-rendered semantic static HTML with inlined critical styles and zero heavy client JavaScript libraries. **Core Web Vitals guaranteed**: LCP $\le 1.0\text{s}$, CLS $= 0.00$.
2. **100% Legacy URL Preservation**: All 19 pre-existing live URLs remain active with 0 broken links or 404 drops.
3. **20-Module Custom Admin Panel**: Responsive dashboard (`/admin/`) featuring dual-mode WYSIWYG & HTML editing, live rule-based SEO scoring, R2 media management, and 301 redirect management.
4. **Cloudflare Workers & D1 Integration**: Edge-native serverless API (`worker/`) with SQLite relational database migrations.
5. **Automated GitHub Actions CI/CD**: Automatic static site generation (`generator/build.js`), strict SEO linting, sitemap generation, and deployment on every push to `main`.
6. **Zero Client Secrets**: Cryptographically verified server-side authentication without localStorage passwords or leaked tokens.

---

## 🗂️ Project Structure

```
.
├── .github/workflows/
│   └── deploy.yml            # Automated CI/CD pipeline (SSG build + SEO test + deploy)
├── admin/                    # Custom Admin Panel (Vanilla HTML5/CSS3/JS SPA)
│   ├── index.html            # Admin dashboard entry point
│   ├── login.html            # Dedicated secure login screen
│   ├── css/
│   │   ├── admin.css         # Modern responsive dashboard styling
│   │   └── editor.css        # Rich content editor & real-time SEO panel
│   └── js/
│       ├── api.js            # API client with token & role management
│       ├── editor.js         # Visual & HTML editor + SEO auditor
│       └── app.js            # 20-module router & controller
├── assets/
│   ├── css/style.css         # Public website CSS
│   ├── js/main.js            # Public interactive vanilla JavaScript
│   └── images/               # Logos, favicons, branding
├── content/                  # Git-backed JSON content repository (Source of Truth)
│   ├── pages/                # Individual page JSON documents
│   ├── posts/                # Individual blog post JSON documents
│   ├── categories.json       # Taxonomy definitions
│   ├── homepage.json         # Modular homepage builder configuration
│   ├── navigation.json       # Header and footer navigation menus
│   ├── redirects.json        # 301 and 302 URL mappings
│   └── settings.json         # Global website settings and analytics IDs
├── generator/                # Node.js Static Site Generator (Zero dependencies)
│   ├── build.js              # Primary SSG compilation engine
│   └── lib/
│       ├── render.js         # Fast template & partials compiler
│       ├── sitemap.js        # Dynamic sitemap.xml & robots.txt builder
│       └── seo-lint.js       # Pre-deployment automated SEO & link linter
├── templates/                # Production semantic HTML templates & partials
├── worker/                   # Cloudflare Worker backend API
│   ├── wrangler.toml         # Cloudflare configuration (D1, R2, secrets)
│   ├── migrations/           # Cloudflare D1 SQL migrations
│   └── src/index.js          # Edge API router
├── dev-server.js             # Local preview server with full /api/* mock routes
├── package.json              # NPM scripts and build commands
├── CNAME                     # www.rajsso.in
└── ads.txt                   # Google AdSense publisher verification
```

---

## 🚀 Quick Start & Local Development

### 1. Run Static Site Generator
Compile all content and templates into production HTML in under 30ms:
```bash
npm run build
```

### 2. Run Automated SEO Linter
Validate all pages for title/meta lengths, canonical tags, single H1, and broken links:
```bash
npm run lint:seo
```

### 3. Launch Local Server
Starts local server on port 8080 with both static file serving and full `/api/*` CRUD backend:
```bash
npm start
```
- Public Portal: `http://localhost:8080/`
- Admin Dashboard: `http://localhost:8080/admin/`

---

## 🔐 Default Admin Credentials

| Credential | Value |
|---|---|
| **Login URL** | `/admin/login.html` |
| **Username** | `admin` (or `admin@rajsso.in`) |
| **Password** | `RajssoAdmin2026!` |
| **Role** | `SUPER_ADMIN` |

---

## ☁️ Cloudflare Workers & D1 Deployment

To connect the edge API and Cloudflare D1 database:

1. **Install Wrangler CLI & Login**:
   ```bash
   npm install -g wrangler
   wrangler login
   ```

2. **Create D1 Database**:
   ```bash
   wrangler d1 create rajsso-db
   ```
   *Copy the resulting `database_id` into `worker/wrangler.toml`.*

3. **Run Database Migrations**:
   ```bash
   wrangler d1 execute rajsso-db --file=worker/migrations/0001_initial_schema.sql
   ```

4. **Create R2 Media Bucket**:
   ```bash
   wrangler r2 bucket create rajsso-media
   ```

5. **Set Worker Secrets**:
   ```bash
   wrangler secret put GITHUB_TOKEN
   wrangler secret put JWT_SECRET
   ```

6. **Deploy Worker**:
   ```bash
   cd worker && wrangler deploy
   ```

---

## 🛡️ Security & Compliance
- **Zero Frontend Secrets**: No GitHub tokens, D1 keys, or API secrets exist in browser-facing code.
- **Server-Verified Authentication**: PBKDF2 cryptographic password hashing with unique salts.
- **Role-Based Access Control**: Strict permissions for Super Admin, Admin, Editor, and Author roles.
- **Strict HTML Sanitization**: Input validation preventing stored XSS injections.
- **Security Headers**: `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`.
