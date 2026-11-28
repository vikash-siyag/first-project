/**
 * RAJSSO CMS 2.0 - Rule-based SEO & Link Integrity Linter
 * Performs strict pre-deployment automated checks
 */

const fs = require('fs');
const path = require('path');

function lintSeo(outputDir) {
  const issues = [];
  const titles = new Map();
  const descriptions = new Map();
  const validFiles = new Set(['/sitemap.xml', '/robots.txt', '/ads.txt', '/CNAME', 'sitemap.xml', 'robots.txt']);

  const IGNORE_DIRS = new Set(['node_modules', '.git', 'admin', 'templates', '.antigravity', 'worker']);

  function scanDir(dir) {
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
      if (entry.isDirectory()) {
        if (!IGNORE_DIRS.has(entry.name)) {
          scanDir(path.join(dir, entry.name));
        }
      } else if (entry.isFile()) {
        const fullPath = path.join(dir, entry.name);
        const rel = path.relative(outputDir, fullPath).replace(/\\/g, '/');
        validFiles.add('/' + rel);
        validFiles.add(rel);
        if (rel.endsWith('/index.html')) {
          validFiles.add('/' + rel.replace(/\/index\.html$/, ''));
          validFiles.add('/' + rel.replace(/\/index\.html$/, '/'));
        }
      }
    }
  }

  scanDir(outputDir);

  function auditHtml(filePath) {
    const rel = path.relative(outputDir, filePath).replace(/\\/g, '/');
    const html = fs.readFileSync(filePath, 'utf-8');

    // Skip redirect files (<meta http-equiv="refresh")
    if (html.includes('http-equiv="refresh"') || html.includes("http-equiv='refresh'")) {
      return;
    }

    // 1. Title check
    const titleMatch = html.match(/<title>(.*?)<\/title>/i);
    if (!titleMatch || !titleMatch[1].trim()) {
      issues.push({ file: rel, severity: 'ERROR', message: 'Missing <title> tag' });
    } else {
      const t = titleMatch[1].trim();
      if (titles.has(t)) {
        issues.push({ file: rel, severity: 'WARNING', message: `Duplicate title: "${t}" (also in ${titles.get(t)})` });
      } else {
        titles.set(t, rel);
      }
      if (t.length < 25) {
        issues.push({ file: rel, severity: 'INFO', message: `Short title (${t.length} chars): "${t}"` });
      }
    }

    // 2. Meta description check
    const descMatch = html.match(/<meta\s+name=["']description["']\s+content=["'](.*?)["']/i);
    if (!descMatch || !descMatch[1].trim()) {
      issues.push({ file: rel, severity: 'ERROR', message: 'Missing meta description' });
    } else {
      const d = descMatch[1].trim();
      if (descriptions.has(d)) {
        issues.push({ file: rel, severity: 'WARNING', message: `Duplicate description with ${descriptions.get(d)}` });
      } else {
        descriptions.set(d, rel);
      }
    }

    // 3. Canonical check
    const canonicalMatch = html.match(/<link\s+rel=["']canonical["']\s+href=["'](.*?)["']/i);
    if (!canonicalMatch || !canonicalMatch[1].trim()) {
      issues.push({ file: rel, severity: 'WARNING', message: 'Missing canonical URL link' });
    }

    // 4. H1 check
    const h1Matches = html.match(/<h1[^>]*>.*?<\/h1>/gi) || [];
    if (h1Matches.length === 0) {
      issues.push({ file: rel, severity: 'ERROR', message: 'Missing <h1> heading' });
    } else if (h1Matches.length > 1) {
      issues.push({ file: rel, severity: 'WARNING', message: `Multiple (${h1Matches.length}) <h1> headings detected` });
    }

    // 5. Image Alt attributes check
    const imgMatches = html.matchAll(/<img\s+([^>]*?)>/gi);
    for (const img of imgMatches) {
      if (!img[1].includes('alt=') || img[1].includes('alt=""') || img[1].includes("alt=''")) {
        issues.push({ file: rel, severity: 'WARNING', message: `Image tag missing descriptive alt attribute: ${img[0].slice(0, 50)}...` });
      }
    }

    // 6. Internal links validation
    const linkMatches = html.matchAll(/href=["'](\/[^"'#?]+)["']/gi);
    for (const lm of linkMatches) {
      const linkPath = lm[1];
      if (linkPath.startsWith('/admin') || linkPath.startsWith('/api') || linkPath.startsWith('/assets')) continue;
      const normalized = linkPath.endsWith('/') ? linkPath + 'index.html' : linkPath;
      const directExists = validFiles.has(linkPath) || validFiles.has(normalized) || validFiles.has(linkPath.slice(1));
      if (!directExists) {
        issues.push({ file: rel, severity: 'WARNING', message: `Broken internal link detected: href="${linkPath}"` });
      }
    }
  }

  function auditDir(dir) {
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
      if (entry.isDirectory()) {
        if (!IGNORE_DIRS.has(entry.name)) {
          auditDir(path.join(dir, entry.name));
        }
      } else if (entry.isFile() && entry.name.endsWith('.html')) {
        auditHtml(path.join(dir, entry.name));
      }
    }
  }

  auditDir(outputDir);

  const errors = issues.filter(i => i.severity === 'ERROR');
  const warnings = issues.filter(i => i.severity === 'WARNING');
  const infos = issues.filter(i => i.severity === 'INFO');

  console.log(`\n========================================`);
  console.log(`🔎 RAJSSO SEO Audit Report`);
  console.log(`   Checked files: ${validFiles.size}`);
  console.log(`   Errors:   ${errors.length}`);
  console.log(`   Warnings: ${warnings.length}`);
  console.log(`   Notes:    ${infos.length}`);
  console.log(`========================================`);

  if (issues.length > 0) {
    issues.slice(0, 15).forEach(i => {
      console.log(` [${i.severity}] ${i.file}: ${i.message}`);
    });
    if (issues.length > 15) {
      console.log(` ... and ${issues.length - 15} more issues.`);
    }
  }

  return {
    valid: errors.length === 0,
    totalIssues: issues.length,
    errors,
    warnings,
    infos
  };
}

if (require.main === module) {
  const targetDir = process.argv[2] || path.join(__dirname, '../../');
  const res = lintSeo(targetDir);
  if (!res.valid) {
    console.error('\n❌ SEO Linting failed with critical errors!');
    process.exit(1);
  } else {
    console.log('\n✅ SEO Linting passed successfully with zero critical errors.');
  }
}

module.exports = { lintSeo };
