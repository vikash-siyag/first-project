/**
 * RAJSSO CMS 2.0 - Rich Content Editor & Real-time Rule-based SEO Engine
 */

const Editor = {
  currentMode: 'visual', // 'visual' | 'source'
  visualEl: null,
  sourceEl: null,
  titleInput: null,
  descInput: null,
  keywordInput: null,

  init(containerEl) {
    this.visualEl = containerEl.querySelector('#visualEditor');
    this.sourceEl = containerEl.querySelector('#sourceEditor');
    this.titleInput = document.querySelector('#contentTitle');
    this.descInput = document.querySelector('#contentMetaDesc');
    this.keywordInput = document.querySelector('#contentFocusKeyword');

    // Attach toolbar listeners
    containerEl.querySelectorAll('[data-command]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const cmd = btn.dataset.command;
        const val = btn.dataset.value || null;
        this.executeCommand(cmd, val);
      });
    });

    // Attach mode switch
    const visualBtn = containerEl.querySelector('#modeVisualBtn');
    const sourceBtn = containerEl.querySelector('#modeSourceBtn');

    if (visualBtn && sourceBtn) {
      visualBtn.addEventListener('click', () => this.setMode('visual'));
      sourceBtn.addEventListener('click', () => this.setMode('source'));
    }

    // Attach live SEO analysis triggers
    const triggerAudit = () => this.runSeoAnalysis();
    this.visualEl.addEventListener('input', triggerAudit);
    this.sourceEl.addEventListener('input', triggerAudit);
    if (this.titleInput) this.titleInput.addEventListener('input', triggerAudit);
    if (this.descInput) this.descInput.addEventListener('input', triggerAudit);
    if (this.keywordInput) this.keywordInput.addEventListener('input', triggerAudit);

    this.runSeoAnalysis();
  },

  setMode(mode) {
    if (this.currentMode === mode) return;
    this.currentMode = mode;

    const visualBtn = document.querySelector('#modeVisualBtn');
    const sourceBtn = document.querySelector('#modeSourceBtn');

    if (mode === 'visual') {
      this.visualEl.innerHTML = this.sourceEl.value;
      this.visualEl.style.display = 'block';
      this.sourceEl.style.display = 'none';
      if (visualBtn) visualBtn.classList.add('active');
      if (sourceBtn) sourceBtn.classList.remove('active');
    } else {
      this.sourceEl.value = this.visualEl.innerHTML;
      this.visualEl.style.display = 'none';
      this.sourceEl.style.display = 'block';
      if (sourceBtn) sourceBtn.classList.add('active');
      if (visualBtn) visualBtn.classList.remove('active');
    }
  },

  getContent() {
    return this.currentMode === 'visual' ? this.visualEl.innerHTML : this.sourceEl.value;
  },

  setContent(html) {
    if (this.visualEl) this.visualEl.innerHTML = html || '';
    if (this.sourceEl) this.sourceEl.value = html || '';
    this.runSeoAnalysis();
  },

  executeCommand(command, value = null) {
    if (this.currentMode !== 'visual') {
      alert('Formatting commands apply in Visual Mode. Please switch to Visual Mode.');
      return;
    }

    this.visualEl.focus();

    if (command === 'createLink') {
      const url = prompt('Enter the link URL (e.g. /p/sso-login.html or https://...):', 'https://');
      if (url) document.execCommand('createLink', false, url);
    } else if (command === 'insertCallout') {
      const calloutHtml = `
        <div class="callout callout-info editor-callout">
          <h4>💡 महत्वपूर्ण बिंदु (Important Notice)</h4>
          <p>यहां अपनी आवश्यक जानकारी या हेल्पलाइन निर्देश दर्ज करें...</p>
        </div><p></p>
      `;
      document.execCommand('insertHTML', false, calloutHtml);
    } else if (command === 'insertFaq') {
      const faqHtml = `
        <div class="faq-accordion-block">
          <details class="faq-item" open>
            <summary class="faq-question">नया प्रश्न यहां दर्ज करें (FAQ Question)?</summary>
            <div class="faq-answer"><p>प्रश्न का स्पष्ट उत्तर यहां लिखें...</p></div>
          </details>
        </div><p></p>
      `;
      document.execCommand('insertHTML', false, faqHtml);
    } else if (command === 'insertTable') {
      const tableHtml = `
        <table class="data-table" border="1" style="width:100%; margin: 1rem 0;">
          <thead>
            <tr><th>सेवा का नाम (Service)</th><th>पात्रता (Eligibility)</th><th>पोर्टल लिंक (Action)</th></tr>
          </thead>
          <tbody>
            <tr><td>जन आधार ई-केवाईसी</td><td>राजस्थान निवासी</td><td>लिंक करें</td></tr>
            <tr><td>छात्रवृत्ति आवेदन</td><td>10वीं/12वीं उत्तीर्ण</td><td>आवेदन करें</td></tr>
          </tbody>
        </table><p></p>
      `;
      document.execCommand('insertHTML', false, tableHtml);
    } else if (command === 'insertToc') {
      // Generate Table of Contents from H2/H3 headings
      const headings = Array.from(this.visualEl.querySelectorAll('h2, h3'));
      if (headings.length === 0) {
        alert('Table of Contents: No H2 or H3 headings found in document yet.');
        return;
      }
      let tocList = '<div class="toc-wrapper callout" style="background:#f8fafc; border:1px solid #e2e8f0; padding:1rem; margin-bottom:1.5rem;">';
      tocList += '<h4>📑 विषय सूची (Table of Contents)</h4><ul>';
      headings.forEach((h, i) => {
        const anchor = 'section-' + (i + 1);
        h.id = anchor;
        const indent = h.tagName.toLowerCase() === 'h3' ? 'margin-left:1.5rem;' : '';
        tocList += `<li style="${indent}"><a href="#${anchor}">${h.textContent}</a></li>`;
      });
      tocList += '</ul></div><p></p>';
      document.execCommand('insertHTML', false, tocList);
    } else {
      document.execCommand(command, false, value);
    }

    this.runSeoAnalysis();
  },

  // Transparent Rule-Based Real-Time SEO Scoring
  runSeoAnalysis() {
    const title = this.titleInput ? this.titleInput.value.trim() : '';
    const desc = this.descInput ? this.descInput.value.trim() : '';
    const keyword = this.keywordInput ? this.keywordInput.value.trim().toLowerCase() : '';
    const html = this.getContent();

    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = html;
    const text = tempDiv.textContent || tempDiv.innerText || '';
    const wordCount = text.split(/\s+/).filter(Boolean).length;

    let score = 100;
    const rules = [];

    // Rule 1: Title Length (40 - 65 chars ideal)
    if (!title) {
      score -= 25;
      rules.push({ pass: false, text: 'Title: Missing title tag (-25 pts)' });
    } else if (title.length < 30) {
      score -= 10;
      rules.push({ warn: true, text: `Title: Too short (${title.length} chars). Ideal: 40-65 chars.` });
    } else if (title.length > 70) {
      score -= 5;
      rules.push({ warn: true, text: `Title: Too long (${title.length} chars). May truncate in Google.` });
    } else {
      rules.push({ pass: true, text: `Title: Optimal length (${title.length} characters)` });
    }

    // Rule 2: Meta Description (120 - 165 chars ideal)
    if (!desc) {
      score -= 20;
      rules.push({ pass: false, text: 'Meta Description: Missing (-20 pts)' });
    } else if (desc.length < 100) {
      score -= 8;
      rules.push({ warn: true, text: `Meta Description: Short (${desc.length} chars). Ideal: 130-160.` });
    } else if (desc.length > 175) {
      score -= 5;
      rules.push({ warn: true, text: `Meta Description: Long (${desc.length} chars). May truncate.` });
    } else {
      rules.push({ pass: true, text: `Meta Description: Optimal length (${desc.length} chars)` });
    }

    // Rule 3: Focus Keyword Usage
    if (keyword) {
      const inTitle = title.toLowerCase().includes(keyword);
      const inDesc = desc.toLowerCase().includes(keyword);
      const occurrences = (text.toLowerCase().match(new RegExp(keyword, 'g')) || []).length;

      if (inTitle) rules.push({ pass: true, text: `Keyword in Title: "${keyword}" found` });
      else {
        score -= 10;
        rules.push({ warn: true, text: `Keyword in Title: "${keyword}" missing (-10 pts)` });
      }

      if (inDesc) rules.push({ pass: true, text: `Keyword in Description: Found` });
      else {
        score -= 5;
        rules.push({ warn: true, text: `Keyword in Description: Not found` });
      }

      if (occurrences >= 2) {
        rules.push({ pass: true, text: `Keyword Density: Mentioned ${occurrences} times in body` });
      } else {
        score -= 5;
        rules.push({ warn: true, text: `Keyword Density: Mentioned only ${occurrences} time(s)` });
      }
    } else {
      rules.push({ warn: true, text: 'Focus Keyword: No focus keyword assigned' });
    }

    // Rule 4: Heading Hierarchy Check
    const h1s = tempDiv.querySelectorAll('h1').length;
    if (h1s > 0) {
      score -= 10;
      rules.push({ warn: true, text: `Heading check: Found ${h1s} <h1> in body. (The page title is already H1)` });
    } else {
      rules.push({ pass: true, text: 'Heading hierarchy: Proper H2/H3 structure' });
    }

    // Rule 5: Content Depth (Word Count)
    if (wordCount < 150) {
      score -= 15;
      rules.push({ warn: true, text: `Thin Content: Only ${wordCount} words. Aim for 300+ words.` });
    } else {
      rules.push({ pass: true, text: `Content depth: Comprehensive (${wordCount} words)` });
    }

    // Render in UI
    const scoreValEl = document.querySelector('#seoScoreVal');
    const scoreMeterEl = document.querySelector('#seoScoreMeter');
    const ruleListEl = document.querySelector('#seoRuleList');

    score = Math.max(0, Math.min(100, score));

    if (scoreValEl) scoreValEl.textContent = score;
    if (scoreMeterEl) {
      scoreMeterEl.style.setProperty('--score', score);
    }

    if (ruleListEl) {
      ruleListEl.innerHTML = rules.map(r => {
        const icon = r.pass ? '✅' : (r.warn ? '⚠️' : '❌');
        const cls = r.pass ? 'seo-rule-pass' : (r.warn ? 'seo-rule-warn' : 'seo-rule-fail');
        return `<li class="seo-rule-item ${cls}"><span class="seo-rule-icon">${icon}</span><span>${r.text}</span></li>`;
      }).join('');
    }
  }
};
