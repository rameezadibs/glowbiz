import fs from 'node:fs';
import path from 'node:path';
import { insightsArticles } from '../src/insights-data.js';

const BASE_URL = 'https://glowbizsolutions.ae';
const distDir = path.resolve('dist');
const templatePath = path.join(distDir, 'index.html');
const templateHtml = fs.readFileSync(templatePath, 'utf8');

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderBlocksToHtml(article) {
  const parts = [`<article><h1>${escapeHtml(article.title)}</h1>`];
  for (const block of article.blocks) {
    if (block.type === 'heading') {
      const tag = block.style === 'Heading 1' ? 'h2' : 'h3';
      parts.push(`<${tag}>${escapeHtml(block.text)}</${tag}>`);
    } else if (block.type === 'paragraph') {
      const tag = block.style === 'FAQ Question' ? 'h3' : 'p';
      parts.push(`<${tag}>${escapeHtml(block.text)}</${tag}>`);
    } else if (block.type === 'list-item') {
      parts.push(`<p>• ${escapeHtml(block.text)}</p>`);
    } else if (block.type === 'table') {
      const [header, ...rows] = block.rows;
      parts.push('<table><thead><tr>');
      for (const cell of header) parts.push(`<th>${escapeHtml(cell)}</th>`);
      parts.push('</tr></thead><tbody>');
      for (const row of rows) {
        parts.push('<tr>');
        for (const cell of row) parts.push(`<td>${escapeHtml(cell)}</td>`);
        parts.push('</tr>');
      }
      parts.push('</tbody></table>');
    }
  }
  parts.push('</article>');
  return parts.join('\n');
}

function injectHeadAndBody(html, headTags, noscriptContent) {
  let out = html.replace(/<title>.*?<\/title>/s, '');
  out = out.replace(/<meta name="description"[^>]*>/i, '');
  out = out.replace('</head>', `${headTags}\n  </head>`);
  out = out.replace('<div id="root"></div>', `<div id="root"></div><noscript>${noscriptContent}</noscript>`);
  return out;
}

// 1. Prerender /insights listing
const listingDir = path.join(distDir, 'insights');
fs.mkdirSync(listingDir, { recursive: true });
const listingTitle = 'UAE Business, Banking & Investment Insights | GlowBiz Solutions';
const listingDesc = 'Explore strategic insights from GlowBiz on UAE business setup, banking, residency, Golden Visa, investment, real estate and succession planning for international clients.';
const listingHead = `
    <title>${escapeHtml(listingTitle)}</title>
    <meta name="description" content="${escapeHtml(listingDesc)}" />
    <link rel="canonical" href="${BASE_URL}/insights" />
    <meta property="og:title" content="${escapeHtml(listingTitle)}" />
    <meta property="og:description" content="${escapeHtml(listingDesc)}" />
    <meta property="og:url" content="${BASE_URL}/insights" />
    <meta property="og:type" content="website" />
`;
const listingNoscript = `<main><h1>Insights</h1><ul>${insightsArticles.map(a => `<li><a href="/insights/${a.slug}">${escapeHtml(a.title)}</a></li>`).join('')}</ul></main>`;
fs.writeFileSync(path.join(listingDir, 'index.html'), injectHeadAndBody(templateHtml, listingHead, listingNoscript), 'utf8');

// 2. Prerender each article route
for (const article of insightsArticles) {
  const articleDir = path.join(listingDir, article.slug);
  fs.mkdirSync(articleDir, { recursive: true });
  const fullUrl = `${BASE_URL}/insights/${article.slug}`;
  const fullImageUrl = `${BASE_URL}${article.featuredImage}`;
  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: article.title,
    description: article.seoDescription,
    image: [fullImageUrl],
    mainEntityOfPage: { '@type': 'WebPage', '@id': fullUrl },
    wordCount: article.wordCount,
    author: { '@type': 'Organization', name: 'GlowBiz Management Consultants FZCO', url: BASE_URL },
    publisher: { '@type': 'Organization', name: 'GlowBiz Management Consultants FZCO', url: BASE_URL, logo: { '@type': 'ImageObject', url: `${BASE_URL}/logo.png` } },
    articleSection: article.category,
    inLanguage: 'en-GB',
    ...(article.isoModifiedDate ? { dateModified: article.isoModifiedDate } : {})
  };
  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${BASE_URL}/` },
      { '@type': 'ListItem', position: 2, name: 'Insights', item: `${BASE_URL}/insights` },
      { '@type': 'ListItem', position: 3, name: article.title, item: fullUrl }
    ]
  };
  const faqSchema = article.faqs?.length
    ? {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: article.faqs.map(f => ({
          '@type': 'Question',
          name: f.question,
          acceptedAnswer: { '@type': 'Answer', text: f.answer }
        }))
      }
    : null;

  const headTags = `
    <title>${escapeHtml(article.seoTitle)}</title>
    <meta name="description" content="${escapeHtml(article.seoDescription)}" />
    <link rel="canonical" href="${fullUrl}" />
    <meta property="og:title" content="${escapeHtml(article.seoTitle)}" />
    <meta property="og:description" content="${escapeHtml(article.seoDescription)}" />
    <meta property="og:url" content="${fullUrl}" />
    <meta property="og:type" content="article" />
    <meta property="og:image" content="${fullImageUrl}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escapeHtml(article.seoTitle)}" />
    <meta name="twitter:description" content="${escapeHtml(article.seoDescription)}" />
    <meta name="twitter:image" content="${fullImageUrl}" />
    <script type="application/ld+json">${JSON.stringify(articleSchema)}</script>
    <script type="application/ld+json">${JSON.stringify(breadcrumbSchema)}</script>
    ${faqSchema ? `<script type="application/ld+json">${JSON.stringify(faqSchema)}</script>` : ''}
  `;

  fs.writeFileSync(
    path.join(articleDir, 'index.html'),
    injectHeadAndBody(templateHtml, headTags, renderBlocksToHtml(article)),
    'utf8'
  );
}

console.log(`Prerendered /insights and ${insightsArticles.length} article pages.`);
