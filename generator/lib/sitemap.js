/**
 * RAJSSO CMS 2.0 - Sitemap & Robots Generator
 * Generates standards-compliant XML sitemaps and robots.txt
 */

const fs = require('fs');
const path = require('path');

function generateSitemap(urls, siteUrl, outputDir) {
  const xmlUrls = urls
    .filter(u => u.status === 'published' && u.robots_index !== 0)
    .map(u => {
      const loc = u.canonical_url || `${siteUrl}${u.path}`;
      const lastmod = u.updated_at ? u.updated_at.split('T')[0] : new Date().toISOString().split('T')[0];
      const priority = u.priority || (u.path === '/' ? '1.0' : (u.path.startsWith('/blog') ? '0.9' : '0.8'));
      const changefreq = u.changefreq || (u.path === '/' ? 'daily' : 'weekly');

      return `  <url>
    <loc>${loc}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>${changefreq}</changefreq>
    <priority>${priority}</priority>
  </url>`;
    }).join('\n');

  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${xmlUrls}
</urlset>`;

  fs.writeFileSync(path.join(outputDir, 'sitemap.xml'), sitemapXml, 'utf-8');
  console.log(`[SSG] Generated sitemap.xml with ${urls.length} published URLs`);

  // Generate robots.txt
  const robotsTxt = `User-agent: *
Allow: /
Disallow: /admin/
Disallow: /api/

Sitemap: ${siteUrl}/sitemap.xml
`;
  fs.writeFileSync(path.join(outputDir, 'robots.txt'), robotsTxt, 'utf-8');
  console.log(`[SSG] Generated robots.txt pointing to ${siteUrl}/sitemap.xml`);
}

module.exports = { generateSitemap };
