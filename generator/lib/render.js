/**
 * RAJSSO CMS 2.0 - Ultra-fast Lightweight Template Renderer
 * Zero dependencies, built with pure Node.js
 */

const fs = require('fs');
const path = require('path');

class TemplateRenderer {
  constructor(templatesDir) {
    this.templatesDir = templatesDir;
    this.partials = {};
    this.loadPartials();
  }

  loadPartials() {
    const partialsDir = path.join(this.templatesDir, 'partials');
    if (fs.existsSync(partialsDir)) {
      const files = fs.readdirSync(partialsDir);
      for (const file of files) {
        if (file.endsWith('.html')) {
          const name = path.basename(file, '.html').replace(/-/g, '_');
          this.partials[name] = fs.readFileSync(path.join(partialsDir, file), 'utf-8');
        }
      }
    }
  }

  escapeHtml(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  getVal(context, keyPath) {
    if (!keyPath) return undefined;
    const parts = keyPath.trim().split('.');
    let curr = context;
    for (const part of parts) {
      if (curr === null || curr === undefined) return undefined;
      curr = curr[part];
    }
    return curr;
  }

  render(templateStr, data) {
    let result = templateStr;

    // 1. Render Partials: {{> partial_name}}
    result = result.replace(/\{\{>\s*([a-zA-Z0-9_-]+)\s*\}\}/g, (match, pName) => {
      const cleanName = pName.replace(/-/g, '_');
      const partialContent = this.partials[cleanName];
      if (partialContent) {
        return this.render(partialContent, data);
      }
      return '';
    });

    // 2. Conditionals: {{#if expr}} ... {{else}} ... {{/if}}
    result = result.replace(/\{\{#if\s+([^}]+)\}\}([\s\S]*?)(?:\{\{else\}\}([\s\S]*?))?\{\{\/if\}\}/g, (match, expr, ifTrue, ifFalse) => {
      const val = this.getVal(data, expr.trim());
      const isTruthy = Boolean(val && (Array.isArray(val) ? val.length > 0 : true));
      return isTruthy ? this.render(ifTrue, data) : (ifFalse ? this.render(ifFalse, data) : '');
    });

    // 3. Negative Conditionals: {{#unless expr}} ... {{/unless}}
    result = result.replace(/\{\{#unless\s+([^}]+)\}\}([\s\S]*?)\{\{\/unless\}\}/g, (match, expr, block) => {
      const val = this.getVal(data, expr.trim());
      const isTruthy = Boolean(val && (Array.isArray(val) ? val.length > 0 : true));
      return !isTruthy ? this.render(block, data) : '';
    });

    // 4. Loops: {{#each expr}} ... {{/each}}
    result = result.replace(/\{\{#each\s+([^}]+)\}\}([\s\S]*?)\{\{\/each\}\}/g, (match, expr, block) => {
      const arr = this.getVal(data, expr.trim());
      if (!Array.isArray(arr) || arr.length === 0) return '';
      return arr.map((item, index) => {
        let itemContext = (typeof item === 'object' && item !== null)
          ? { ...data, ...item, this: item, '@index': index, is_first: index === 0, is_last: index === arr.length - 1 }
          : { ...data, this: item, '@index': index, is_first: index === 0, is_last: index === arr.length - 1 };
        return this.render(block, itemContext);
      }).join('');
    });

    // 5. Unescaped interpolation: {{{expr}}}
    result = result.replace(/\{\{\{\s*([^}]+)\s*\}\}\}/g, (match, expr) => {
      const val = this.getVal(data, expr.trim());
      return val !== undefined && val !== null ? String(val) : '';
    });

    // 6. Escaped interpolation: {{expr}}
    result = result.replace(/\{\{\s*([^}]+)\s*\}\}/g, (match, expr) => {
      const val = this.getVal(data, expr.trim());
      return val !== undefined && val !== null ? this.escapeHtml(val) : '';
    });

    return result;
  }
}

module.exports = TemplateRenderer;
