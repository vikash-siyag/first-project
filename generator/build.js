/**
 * RAJSSO CMS 2.0 - Static Site Generator (SSG) Engine
 * Compiles content/ + templates/ into production static HTML files
 */

const fs = require('fs');
const path = require('path');
const TemplateRenderer = require('./lib/render');
const { generateSitemap } = require('./lib/sitemap');
const { lintSeo } = require('./lib/seo-lint');

const ROOT_DIR = path.resolve(__dirname, '..');
const CONTENT_DIR = path.join(ROOT_DIR, 'content');
const TEMPLATES_DIR = path.join(ROOT_DIR, 'templates');
const OUTPUT_DIR = ROOT_DIR; // Outputs in root for direct GitHub Pages & local preview serving

function build() {
  console.log(`\n==============================================`);
  console.log(`🚀 Starting RAJSSO CMS 2.0 Static Site Build`);
  console.log(`==============================================\n`);

  const startTime = Date.now();
  const renderer = new TemplateRenderer(TEMPLATES_DIR);

  // 1. Load Configurations
  const settings = JSON.parse(fs.readFileSync(path.join(CONTENT_DIR, 'settings.json'), 'utf-8'));
  const navigation = JSON.parse(fs.readFileSync(path.join(CONTENT_DIR, 'navigation.json'), 'utf-8'));
  const categories = JSON.parse(fs.readFileSync(path.join(CONTENT_DIR, 'categories.json'), 'utf-8'));
  const homepage = JSON.parse(fs.readFileSync(path.join(CONTENT_DIR, 'homepage.json'), 'utf-8'));
  const redirects = fs.existsSync(path.join(CONTENT_DIR, 'redirects.json'))
    ? JSON.parse(fs.readFileSync(path.join(CONTENT_DIR, 'redirects.json'), 'utf-8'))
    : [];

  const categoryMap = new Map(categories.map(c => [c.id, c]));

  // 2. Load Blog Posts
  const posts = [];
  const postsDir = path.join(CONTENT_DIR, 'posts');
  if (fs.existsSync(postsDir)) {
    const postFiles = fs.readdirSync(postsDir);
    for (const file of postFiles) {
      if (file.endsWith('.json')) {
        const postData = JSON.parse(fs.readFileSync(path.join(postsDir, file), 'utf-8'));
        posts.push(postData);
      }
    }
  }

  // Sort posts by published_at or title
  posts.sort((a, b) => new Date(b.published_at || 0) - new Date(a.published_at || 0));

  // 3. Load Pages
  const pages = [];
  const pagesDir = path.join(CONTENT_DIR, 'pages');
  if (fs.existsSync(pagesDir)) {
    const pageFiles = fs.readdirSync(pagesDir);
    for (const file of pageFiles) {
      if (file.endsWith('.json')) {
        const pageData = JSON.parse(fs.readFileSync(path.join(pagesDir, file), 'utf-8'));
        pages.push(pageData);
      }
    }
  }

  const layoutTemplate = fs.readFileSync(path.join(TEMPLATES_DIR, 'layout.html'), 'utf-8');
  const pageTemplate = fs.readFileSync(path.join(TEMPLATES_DIR, 'page.html'), 'utf-8');
  const postTemplate = fs.readFileSync(path.join(TEMPLATES_DIR, 'post.html'), 'utf-8');

  const sitemapUrls = [];

  // 4. Build Homepage (index.html)
  console.log(`[SSG] Building Homepage: index.html...`);
  const recentPosts = posts.slice(0, 6).map(p => {
    const cat = categoryMap.get(p.category_id) || { name: 'SSO Guide' };
    return {
      title: p.title,
      url: '/' + p.output_path,
      excerpt: p.meta_description || p.excerpt || 'राजस्थान SSO पोर्टल उपयोगी गाइड पढ़ें...',
      category_name: cat.name,
      reading_time: p.reading_time_min || 5,
      date: p.published_at ? p.published_at.split('T')[0] : '2026'
    };
  });

  // Render homepage hero and sections
  let homepageContent = `
  <section class="hero-section">
    <div class="container hero-container">
      <span class="hero-badge">★ राजस्थान सरकार SSO पोर्टल गाइड 2026</span>
      <h1 class="hero-title">${homepage.title}</h1>
      <p class="hero-subheading">राजस्थान सरकार की 100+ जन कल्याणकारी योजनाओं, सरकारी नौकरियों (RPSC / RSMSSB), ई-मित्र एवं छात्रवृत्ति सेवाओं का एक ही डिजिटल पहचान से उपयोग करें।</p>
      
      <div class="hero-cta-group">
        <a href="https://sso.rajasthan.gov.in/" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-lg">
          SSO पोर्टल में लॉगिन करें &rarr;
        </a>
        <a href="/2026/02/sso-id-kaise-banaye-2026.html" class="btn btn-secondary btn-lg">
          नया SSO ID बनाएं
        </a>
      </div>

      <div class="hero-stats-row">
        <div class="stat-item"><span class="stat-number">100+</span><span class="stat-label">सरकारी पोर्टल ऐप्स</span></div>
        <div class="stat-item"><span class="stat-number">100%</span><span class="stat-label">सत्यापित गाइड 2026</span></div>
        <div class="stat-item"><span class="stat-number">24x7</span><span class="stat-label">हेल्पलाइन गाइडेंस</span></div>
      </div>
    </div>
  </section>

  <section class="quick-tools-section">
    <div class="container">
      <div class="section-header text-center">
        <h2 class="section-title">त्वरित पोर्टल सेवाएं (Quick Portal Actions)</h2>
        <p class="section-subtitle">राजस्थान SSO पोर्टल से संबंधित महत्वपूर्ण कार्य सीधे यहां से शुरू करें</p>
      </div>
      <div class="direct-buttons-grid">
        <a href="/p/sso-login.html" class="action-card">
          <div class="action-icon">🔑</div>
          <h3 class="action-title">SSO लॉगिन गाइड</h3>
          <p class="action-desc">आधिकारिक पोर्टल पर सुरक्षित लॉगिन करने का तरीका</p>
          <span class="action-link-text">विस्तार से जानें &rarr;</span>
        </a>
        <a href="/2026/02/sso-id-kaise-banaye-2026.html" class="action-card">
          <div class="action-icon">📝</div>
          <h3 class="action-title">नया रजिस्ट्रेशन</h3>
          <p class="action-desc">जन आधार या गूगल से 5 मिनट में SSO ID बनाएं</p>
          <span class="action-link-text">पंजीकरण करें &rarr;</span>
        </a>
        <a href="/p/sso-forget-id.html" class="action-card">
          <div class="action-icon">🔄</div>
          <h3 class="action-title">पासवर्ड भूल गए?</h3>
          <p class="action-desc">भूले हुए SSO ID और पासवर्ड को तुरंत रिकवर करें</p>
          <span class="action-link-text">रीसेट करें &rarr;</span>
        </a>
        <a href="/blog/sso-admit-card-download-2026.html" class="action-card">
          <div class="action-icon">🎟️</div>
          <h3 class="action-title">एडमिट कार्ड डाउनलोड</h3>
          <p class="action-desc">RPSC, RSMSSB CET व अन्य भर्तियों के प्रवेश पत्र</p>
          <span class="action-link-text">डाउनलोड गाइड &rarr;</span>
        </a>
      </div>
    </div>
  </section>

  <section class="popular-guides-section">
    <div class="container">
      <div class="section-header text-center">
        <h2 class="section-title">नवीनतम SSO गाइड्स एवं सूचनाएं (Latest Updates)</h2>
        <p class="section-subtitle">राजस्थान सरकार की नवीनतम योजनाओं एवं भर्ती परीक्षाओं के विस्तृत लेख</p>
      </div>
      <div class="articles-grid">
        ${recentPosts.map(p => `
          <article class="article-card">
            <div class="article-meta">
              <span class="category-badge">${p.category_name}</span>
              <span class="reading-time">⏱ ${p.reading_time} मिनट</span>
            </div>
            <h3 class="article-title"><a href="${p.url}">${p.title}</a></h3>
            <p class="article-excerpt">${p.excerpt}</p>
            <div class="article-footer">
              <a href="${p.url}" class="read-more-link">पूरा पढ़ें &rarr;</a>
            </div>
          </article>
        `).join('')}
      </div>
    </div>
  </section>

  <section class="faq-section-block">
    <div class="container">
      <div class="section-header text-center">
        <h2 class="section-title">अक्सर पूछे जाने वाले प्रश्न (FAQ 2026)</h2>
        <p class="section-subtitle">राजस्थान SSO पोर्टल उपयोग से जुड़े प्रमुख सवालों के उत्तर</p>
      </div>
      <div class="faq-accordion-wrap">
        <details class="faq-item" open>
          <summary class="faq-question">राजस्थान SSO ID क्या है और यह क्यों जरूरी है?</summary>
          <div class="faq-answer">
            <p>राजस्थान SSO (Single Sign-On) राजस्थान सरकार का एक एकीकृत डिजिटल पहचान पोर्टल है। इसके माध्यम से नागरिक केवल एक यूजरनेम और पासवर्ड से राजस्थान की 100+ सरकारी सेवाओं, ई-मित्र, छात्रवृत्ति, और भर्ती परीक्षाओं के लिए आवेदन कर सकते हैं।</p>
          </div>
        </details>
        <details class="faq-item">
          <summary class="faq-question">SSO ID बनाने के लिए किन दस्तावेजों की आवश्यकता होती है?</summary>
          <div class="faq-answer">
            <p>राजस्थान के निवासियों के लिए जन आधार कार्ड (Jan Aadhaar) सबसे महत्वपूर्ण दस्तावेज है। इसके अलावा गूगल अकाउंट (Gmail ID) या उद्योग रजिस्ट्रेशन नंबर (BRN) से भी पंजीकरण किया जा सकता है।</p>
          </div>
        </details>
        <details class="faq-item">
          <summary class="faq-question">अगर मैं अपना SSO पासवर्ड या यूजरनेम भूल गया हूँ तो क्या करूं?</summary>
          <div class="faq-answer">
            <p>पोर्टल के लॉगिन पेज पर 'Forgot Password' या 'I Forgot my SSOID' विकल्प पर क्लिक करें। अपने पंजीकृत मोबाइल नंबर पर ओटीपी या जन आधार के माध्यम से तुरंत पासवर्ड रीसेट कर सकते हैं।</p>
          </div>
        </details>
        <details class="faq-item">
          <summary class="faq-question">SSO हेल्पलाइन नंबर और आधिकारिक संपर्क क्या है?</summary>
          <div class="faq-answer">
            <p>SSO हेल्पडेस्क टोल-फ्री/फोन नंबर: 0141-5123717, 0141-5153222 है और आधिकारिक ईमेल helpdesk.sso@rajasthan.gov.in है।</p>
          </div>
        </details>
      </div>
    </div>
  </section>
  `;

  const homeDoc = {
    page: {
      slug: 'home',
      title: homepage.title,
      seo_title: homepage.meta_title,
      meta_description: homepage.meta_description,
      canonical_url: settings.site_url + '/',
      robots_index: 1,
      robots_follow: 1,
      focus_keyword: 'SSO ID Login Rajasthan'
    },
    settings,
    navigation,
    is_home: true,
    content: homepageContent
  };

  const renderedHome = renderer.render(layoutTemplate, homeDoc);
  fs.writeFileSync(path.join(OUTPUT_DIR, 'index.html'), renderedHome, 'utf-8');
  sitemapUrls.push({
    canonical_url: settings.site_url + '/',
    path: '/',
    status: 'published',
    robots_index: 1,
    priority: '1.0',
    changefreq: 'daily',
    updated_at: new Date().toISOString()
  });

  // 5. Build Pages
  for (const page of pages) {
    console.log(`[SSG] Building Page: ${page.output_path}...`);
    const pageHtml = renderer.render(pageTemplate, { page, settings });
    const pageDoc = {
      page,
      settings,
      navigation,
      is_page: true,
      breadcrumbs: [
        { name: page.title, url: '/' + page.output_path, position: 2, is_last: true }
      ],
      content: pageHtml
    };
    const renderedPage = renderer.render(layoutTemplate, pageDoc);
    const destPath = path.join(OUTPUT_DIR, page.output_path);
    fs.mkdirSync(path.dirname(destPath), { recursive: true });
    fs.writeFileSync(destPath, renderedPage, 'utf-8');

    if (page.status === 'published') {
      sitemapUrls.push({
        canonical_url: page.canonical_url,
        path: '/' + page.output_path,
        status: page.status,
        robots_index: page.robots_index,
        priority: '0.8',
        changefreq: 'monthly',
        updated_at: page.updated_at
      });
    }
  }

  // 6. Build Blog Posts
  for (const post of posts) {
    console.log(`[SSG] Building Post: ${post.output_path}...`);
    const cat = categoryMap.get(post.category_id) || { name: 'SSO Guide' };
    const postHtml = renderer.render(postTemplate, { page: post, category: cat, settings });
    const postDoc = {
      page: post,
      category: cat,
      settings,
      navigation,
      is_post: true,
      breadcrumbs: [
        { name: 'ब्लॉग', url: '/blog/', position: 2 },
        { name: post.title, url: '/' + post.output_path, position: 3, is_last: true }
      ],
      content: postHtml
    };
    const renderedPost = renderer.render(layoutTemplate, postDoc);
    const destPath = path.join(OUTPUT_DIR, post.output_path);
    fs.mkdirSync(path.dirname(destPath), { recursive: true });
    fs.writeFileSync(destPath, renderedPost, 'utf-8');

    if (post.status === 'published') {
      sitemapUrls.push({
        canonical_url: post.canonical_url,
        path: '/' + post.output_path,
        status: post.status,
        robots_index: post.robots_index,
        priority: '0.9',
        changefreq: 'weekly',
        updated_at: post.updated_at
      });
    }
  }

  // 7. Build Blog Index (/blog/index.html)
  console.log(`[SSG] Building Blog Archive: blog/index.html...`);
  const blogListHtml = `
  <div class="blog-archive-container container">
    <header class="archive-header text-center">
      <h1 class="archive-title">राजस्थान SSO पोर्टल ब्लॉग एवं मार्गदर्शिका 2026</h1>
      <p class="archive-subtitle">SSO लॉगिन, जन आधार लिंकिंग, छात्रवृत्ति, ई-मित्र एवं भर्ती परीक्षाओं की विस्तृत मार्गदर्शिका</p>
    </header>

    <div class="articles-grid">
      ${posts.map(p => {
        const cat = categoryMap.get(p.category_id) || { name: 'SSO Guide' };
        return `
        <article class="article-card">
          <div class="article-meta">
            <span class="category-badge">${cat.name}</span>
            <span class="reading-time">⏱ ${p.reading_time_min || 5} मिनट</span>
          </div>
          <h2 class="article-title"><a href="/${p.output_path}">${p.title}</a></h2>
          <p class="article-excerpt">${p.meta_description || p.excerpt || 'विस्तृत जानकारी के लिए लेख पढ़ें...'}</p>
          <div class="article-footer">
            <a href="/${p.output_path}" class="read-more-link">पूरा गाइड पढ़ें &rarr;</a>
          </div>
        </article>
        `;
      }).join('')}
    </div>
  </div>
  `;

  const blogDoc = {
    page: {
      slug: 'blog-index',
      title: 'राजस्थान SSO ब्लॉग एवं गाइड्स 2026 | RajSSO.in',
      seo_title: 'राजस्थान SSO ब्लॉग एवं गाइड्स 2026 | RajSSO.in',
      meta_description: 'राजस्थान SSO आईडी, रिक्रूटमेंट पोर्टल, एडमिट कार्ड, जन आधार ई-केवाईसी और छात्रवृत्ति से संबंधित सभी लेख और गाइड्स।',
      canonical_url: settings.site_url + '/blog/',
      robots_index: 1,
      robots_follow: 1,
      focus_keyword: 'Rajasthan SSO Blog Guides'
    },
    settings,
    navigation,
    breadcrumbs: [
      { name: 'ब्लॉग', url: '/blog/', position: 2, is_last: true }
    ],
    content: blogListHtml
  };
  const renderedBlogIndex = renderer.render(layoutTemplate, blogDoc);
  fs.mkdirSync(path.join(OUTPUT_DIR, 'blog'), { recursive: true });
  fs.writeFileSync(path.join(OUTPUT_DIR, 'blog', 'index.html'), renderedBlogIndex, 'utf-8');

  // 8. Generate Sitemap and Robots
  generateSitemap(sitemapUrls, settings.site_url, OUTPUT_DIR);

  // 9. Generate Static Redirect Files (for GitHub Pages compatibility)
  for (const redir of redirects) {
    const cleanSrc = redir.source.startsWith('/') ? redir.source.slice(1) : redir.source;
    const redirFilePath = cleanSrc.endsWith('.html') ? path.join(OUTPUT_DIR, cleanSrc) : path.join(OUTPUT_DIR, cleanSrc, 'index.html');
    fs.mkdirSync(path.dirname(redirFilePath), { recursive: true });
    const redirectHtml = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Redirecting...</title>
  <link rel="canonical" href="${redir.target}">
  <meta http-equiv="refresh" content="0; url=${redir.target}">
  <script>window.location.replace("${redir.target}");</script>
</head>
<body>
  <p>Redirecting to <a href="${redir.target}">${redir.target}</a>...</p>
</body>
</html>`;
    fs.writeFileSync(redirFilePath, redirectHtml, 'utf-8');
    console.log(`[SSG] Created 301 static redirect: ${redir.source} -> ${redir.target}`);
  }

  const duration = Date.now() - startTime;
  console.log(`\n✨ SSG Build completed successfully in ${duration}ms!`);
  console.log(`   Total Pages compiled: ${pages.length + posts.length + 2}`);
  console.log(`   Output Directory: ${OUTPUT_DIR}\n`);
}

if (require.main === module) {
  build();
}

module.exports = { build };
