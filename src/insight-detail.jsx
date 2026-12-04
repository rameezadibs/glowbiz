import React, { useEffect, useState, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Clock,
  ChevronDown,
  List
} from 'lucide-react';
import {
  getInsightBySlug,
  getRelatedInsights,
  RELATED_ARTICLE_LINK_MAP,
  slugifyHeading
} from './insights-data';
import {
  updatePageSeo,
  buildArticleSchema,
  buildBreadcrumbSchema,
  buildFaqSchema,
  setJsonLd,
  removeJsonLd
} from './seo-utils';
import './insights.css';

function isNumericCell(value) {
  const str = String(value).trim();
  return /^(\(?AED\s[\d,.]+\)?|\(?[\d,.]+\)?|[\d,.]+%)$/i.test(str);
}

function isSummaryRow(firstCell) {
  const str = String(firstCell).trim().toLowerCase();
  return (
    str.startsWith('total ') ||
    str.startsWith('estimated net') ||
    str.startsWith('gross rental yield') ||
    str.startsWith('indicative protection gap') ||
    str.startsWith('estimated accumulated')
  );
}

function renderInlineRelatedParagraph(text) {
  const prefix = 'Related article: ';
  if (!text.startsWith(prefix)) return text;
  const rest = text.slice(prefix.length);
  const hasTrailingDot = rest.endsWith('.');
  const cleanTitle = (hasTrailingDot ? rest.slice(0, -1) : rest).trim();
  const targetUrl = RELATED_ARTICLE_LINK_MAP[cleanTitle];
  if (!targetUrl) return text;
  return (
    <>
      {prefix}
      <Link to={targetUrl} className="ins-inline-related-link">
        {hasTrailingDot ? `${cleanTitle}.` : cleanTitle}
      </Link>
    </>
  );
}

function renderListItemContent(text, inRelatedSection) {
  if (!inRelatedSection) return text;
  const trimmed = text.trim();
  const targetUrl = RELATED_ARTICLE_LINK_MAP[trimmed];
  if (!targetUrl) {
    return <span>{text}</span>;
  }
  return (
    <Link to={targetUrl} className="ins-related-list-link">
      {text}
    </Link>
  );
}

export default function InsightDetailPage() {
  const { slug } = useParams();
  const article = getInsightBySlug(slug);
  const [activeHeadingId, setActiveHeadingId] = useState('');
  const [mobileTocOpen, setMobileTocOpen] = useState(false);

  const toc = useMemo(() => (article ? article.tableOfContents || [] : []), [article]);

  useEffect(() => {
    window.scrollTo(0, 0);
    setMobileTocOpen(false);

    if (article) {
      updatePageSeo({
        title: article.seoTitle || `${article.title} | GlowBiz Solutions`,
        description: article.seoDescription || article.excerpt,
        canonicalPath: `/insights/${article.slug}`,
        ogImage: article.featuredImage,
        ogType: 'article',
        publishedTime: article.isoPublishedDate,
        modifiedTime: article.isoModifiedDate,
        section: article.category
      });

      setJsonLd('schema-article', buildArticleSchema(article));

      const breadcrumbs = [
        { name: 'Home', url: '/' },
        { name: 'Insights', url: '/insights' },
        { name: article.title, url: `/insights/${article.slug}` }
      ];
      setJsonLd('schema-breadcrumbs', buildBreadcrumbSchema(breadcrumbs));

      if (article.faqs && article.faqs.length > 0) {
        setJsonLd('schema-faq', buildFaqSchema(article.faqs));
      } else {
        removeJsonLd('schema-faq');
      }
    }

    return () => {
      removeJsonLd('schema-article');
      removeJsonLd('schema-breadcrumbs');
      removeJsonLd('schema-faq');
    };
  }, [article, slug]);

  useEffect(() => {
    if (!toc.length) return;
    setActiveHeadingId(toc[0].id);

    const handleScroll = () => {
      const scrollPos = window.scrollY + 140;
      let current = toc[0].id;
      for (const item of toc) {
        const el = document.getElementById(item.id);
        if (el && el.offsetTop <= scrollPos) {
          current = item.id;
        }
      }
      setActiveHeadingId(current);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [toc]);

  const handleTocClick = (event, id) => {
    event.preventDefault();
    const target = document.getElementById(id);
    if (target) {
      const top = target.getBoundingClientRect().top + window.scrollY - 104;
      window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
      setMobileTocOpen(false);
    }
  };

  if (!article) {
    return (
      <main className="insight-detail-page py-32 text-center">
        <div className="ins-shell">
          <h1 className="text-3xl font-serif text-navy mb-4">Article Not Found</h1>
          <p className="text-slate-600 mb-8">The article you are looking for does not exist or may have been relocated.</p>
          <Link to="/insights" className="button button-primary">
            Return to All Articles
          </Link>
        </div>
      </main>
    );
  }

  const related = getRelatedInsights(article.slug, 3);

  // Build grouped renderable nodes from raw blocks without altering any text or order
  const renderArticleContent = () => {
    const elements = [];
    const blocks = article.blocks;
    const seenIds = new Map();
    let inRelatedSection = false;
    let inDisclaimerSection = false;
    let i = 0;

    while (i < blocks.length) {
      const block = blocks[i];

      // Group consecutive list-item blocks into a semantic <ul>
      if (block.type === 'list-item') {
        const listItems = [];
        while (i < blocks.length && blocks[i].type === 'list-item') {
          listItems.push(blocks[i]);
          i++;
        }
        elements.push(
          <ul
            key={`ul-${i}`}
            className={inRelatedSection ? 'ins-article-related-list' : 'ins-article-list'}
          >
            {listItems.map((li, idx) => (
              <li key={`li-${i}-${idx}`}>
                {renderListItemContent(li.text, inRelatedSection)}
              </li>
            ))}
          </ul>
        );
        continue;
      }

      if (block.type === 'heading') {
        const trimmedLower = block.text.trim().toLowerCase();

        if (trimmedLower === 'disclaimer') {
          inRelatedSection = false;
          inDisclaimerSection = true;
          const disclaimerNodes = [
            <h2 key={`h-disc-${i}`} className="ins-disclaimer-heading">
              {block.text}
            </h2>
          ];
          i++;
          while (i < blocks.length) {
            const nextBlock = blocks[i];
            if (nextBlock.type === 'paragraph') {
              disclaimerNodes.push(
                <p key={`p-disc-${i}`} className="ins-disclaimer-text">
                  {nextBlock.text}
                </p>
              );
              i++;
            } else {
              break;
            }
          }
          elements.push(
            <aside key={`disc-box-${i}`} className="ins-disclaimer-box" aria-label="Disclaimer">
              {disclaimerNodes}
            </aside>
          );
          continue;
        }

        if (trimmedLower === 'related articles') {
          inRelatedSection = true;
          elements.push(
            <h2 key={`h-rel-${i}`} className="ins-article-h2 ins-related-inline-heading">
              {block.text}
            </h2>
          );
          i++;
          continue;
        }

        inRelatedSection = false;

        if (block.style === 'Heading 1') {
          const base = slugifyHeading(block.text);
          const count = seenIds.get(base) || 0;
          seenIds.set(base, count + 1);
          const headingId = count === 0 ? base : `${base}-${count}`;
          elements.push(
            <h2 key={`h2-${i}`} id={headingId} className="ins-article-h2">
              {block.text}
            </h2>
          );
        } else {
          elements.push(
            <h3 key={`h3-${i}`} className="ins-article-h3">
              {block.text}
            </h3>
          );
        }
        i++;
        continue;
      }

      if (block.type === 'table') {
        inRelatedSection = false;
        const [headerRow, ...bodyRows] = block.rows;
        elements.push(
          <div
            key={`tbl-${i}`}
            className="ins-comparison-table-wrapper"
            tabIndex={0}
            role="region"
            aria-label={headerRow.join(' — ')}
          >
            <table className="ins-comparison-table">
              <thead>
                <tr>
                  {headerRow.map((cell, cIdx) => (
                    <th
                      key={cIdx}
                      scope="col"
                      className={cIdx > 0 && bodyRows.every(r => isNumericCell(r[cIdx])) ? 'ins-cell-num' : ''}
                    >
                      {cell}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {bodyRows.map((row, rIdx) => {
                  const totalRow = isSummaryRow(row[0]);
                  return (
                    <tr key={rIdx} className={totalRow ? 'ins-table-total-row' : ''}>
                      <th scope="row" className="font-semibold text-navy">
                        {row[0]}
                      </th>
                      {row.slice(1).map((cell, cIdx) => (
                        <td
                          key={cIdx}
                          className={isNumericCell(cell) ? 'ins-cell-num' : ''}
                        >
                          {cell}
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        );
        i++;
        continue;
      }

      if (block.type === 'paragraph') {
        const trimmedLower = block.text.trim().toLowerCase();

        if (trimmedLower === 'related articles' || trimmedLower === 'related articles:') {
          inRelatedSection = true;
          elements.push(
            <h2 key={`p-rel-${i}`} className="ins-article-h2 ins-related-inline-heading">
              {block.text}
            </h2>
          );
          i++;
          continue;
        }

        if (block.text.startsWith('Disclaimer:') || inDisclaimerSection) {
          inRelatedSection = false;
          const discParagraphs = [];
          while (i < blocks.length && blocks[i].type === 'paragraph') {
            discParagraphs.push(
              <p key={`p-disc-inline-${i}`} className="ins-disclaimer-text">
                {blocks[i].text}
              </p>
            );
            i++;
          }
          elements.push(
            <aside key={`disc-inline-box-${i}`} className="ins-disclaimer-box" aria-label="Disclaimer">
              {discParagraphs}
            </aside>
          );
          continue;
        }

        if (block.style === 'FAQ Question') {
          inRelatedSection = false;
          elements.push(
            <h3 key={`faq-q-${i}`} className="ins-faq-static-q">
              {block.text}
            </h3>
          );
          i++;
          continue;
        }

        inRelatedSection = false;
        elements.push(
          <p
            key={`p-${i}`}
            className="ins-article-p"
            style={block.text.includes('\n') ? { whiteSpace: 'pre-line' } : undefined}
          >
            {renderInlineRelatedParagraph(block.text)}
          </p>
        );
        i++;
        continue;
      }

      i++;
    }

    return elements;
  };

  return (
    <article className="insight-detail-page" itemScope itemType="https://schema.org/Article">
      <meta itemProp="headline" content={article.title} />
      <meta itemProp="description" content={article.seoDescription || article.excerpt} />
      <meta itemProp="image" content={article.featuredImage} />
      {article.isoModifiedDate && (
        <meta itemProp="dateModified" content={article.isoModifiedDate} />
      )}

      {/* Semantic Breadcrumbs */}
      <nav aria-label="Breadcrumb" className="ins-breadcrumb-nav">
        <div className="ins-shell">
          <ol className="ins-breadcrumb-list">
            <li>
              <Link to="/">Home</Link>
              <span className="ins-bc-separator" aria-hidden="true">/</span>
            </li>
            <li>
              <Link to="/insights">Insights</Link>
              <span className="ins-bc-separator" aria-hidden="true">/</span>
            </li>
            <li aria-current="page">
              <span>{article.title}</span>
            </li>
          </ol>
        </div>
      </nav>

      {/* Article Header */}
      <header className="ins-detail-header-section">
        <div className="ins-shell">
          <div className="max-w-[920px]">
            <Link to="/insights" className="ins-back-btn">
              <ArrowLeft size={16} aria-hidden="true" />
              <span>Back to All Articles</span>
            </Link>

            <div className="ins-featured-meta-row">
              <span className="ins-badge">{article.category}</span>
              <span className="ins-meta-item">
                <Clock size={13} aria-hidden="true" />
                <span>{article.readingTime}</span>
              </span>
              {article.lastUpdated && (
                <span className="ins-meta-item">
                  <Calendar size={13} aria-hidden="true" />
                  <span>Last updated: {article.lastUpdated}</span>
                </span>
              )}
            </div>

            <h1 className="ins-article-h1" itemProp="name">
              {article.title}
            </h1>
          </div>
        </div>
      </header>

      {/* Main Content Area with Sticky Desktop TOC Sidebar & Collapsible Mobile TOC */}
      <div className="ins-shell py-10">
        <div className="ins-article-hero-img-wrap">
          <img
            src={article.featuredImage}
            alt={article.imageAlt}
            width="1280"
            height="720"
            fetchPriority="high"
          />
        </div>

        {/* Mobile Collapsible Table of Contents */}
        {toc.length > 0 && (
          <div className="ins-mobile-toc-wrap">
            <button
              type="button"
              className="ins-mobile-toc-toggle"
              onClick={() => setMobileTocOpen(prev => !prev)}
              aria-expanded={mobileTocOpen}
              aria-controls="mobile-toc-list"
            >
              <span className="flex items-center gap-2">
                <List size={17} className="text-royal" aria-hidden="true" />
                <span>Table of Contents</span>
              </span>
              <ChevronDown
                size={18}
                className={`transition-transform ${mobileTocOpen ? 'rotate-180' : ''}`}
                aria-hidden="true"
              />
            </button>
            {mobileTocOpen && (
              <nav id="mobile-toc-list" className="ins-mobile-toc-nav" aria-label="Table of Contents">
                <ul className="ins-toc-list">
                  {toc.map(item => (
                    <li key={item.id}>
                      <a
                        href={`#${item.id}`}
                        className={activeHeadingId === item.id ? 'is-active' : ''}
                        onClick={e => handleTocClick(e, item.id)}
                      >
                        {item.title}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            )}
          </div>
        )}

        <div className="ins-article-layout-grid">
          <div className="ins-article-body-text" itemProp="articleBody">
            {renderArticleContent()}
          </div>

          {toc.length > 0 && (
            <aside className="ins-toc-sidebar" aria-label="Table of Contents">
              <div className="ins-toc-sticky-card">
                <div className="ins-toc-header">
                  <List size={17} className="text-royal" aria-hidden="true" />
                  <span className="ins-toc-title">Table of Contents</span>
                </div>
                <ul className="ins-toc-list">
                  {toc.map(item => (
                    <li key={item.id}>
                      <a
                        href={`#${item.id}`}
                        className={activeHeadingId === item.id ? 'is-active' : ''}
                        onClick={e => handleTocClick(e, item.id)}
                      >
                        {item.title}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </aside>
          )}
        </div>
      </div>

      {/* More Articles in This Knowledge Centre */}
      {related.length > 0 && (
        <section className="ins-related-section" aria-labelledby="more-articles-heading">
          <div className="ins-shell">
            <div className="ins-section-header">
              <p className="ins-eyebrow">CONTINUE READING</p>
              <h2 id="more-articles-heading" className="ins-section-heading">
                Explore More Articles
              </h2>
            </div>

            <div className="ins-library-grid">
              {related.map(rel => (
                <Link
                  key={rel.id}
                  to={`/insights/${rel.slug}`}
                  className="ins-library-card"
                >
                  <div className="ins-library-card-img-wrap">
                    <img
                      src={rel.featuredImage}
                      alt={rel.imageAlt}
                      loading="lazy"
                      decoding="async"
                    />
                  </div>
                  <div className="ins-library-card-body">
                    <div className="flex items-center gap-3">
                      <span className="ins-badge">{rel.category}</span>
                      <span className="ins-meta-item">
                        <Clock size={12} aria-hidden="true" /> {rel.readingTime}
                      </span>
                    </div>

                    <h3 className="ins-library-card-title">{rel.title}</h3>
                    <p className="ins-library-card-excerpt line-clamp-3">{rel.excerpt}</p>

                    <div className="ins-library-card-footer">
                      <span className="ins-read-link text-sm font-semibold">
                        Read Full Article <ArrowRight size={15} aria-hidden="true" />
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Website-Level Consultation CTA (Separate from original article content) */}
      <section className="ins-cta-section" aria-labelledby="detail-cta-heading">
        <picture className="ins-cta-bg-picture pointer-events-none" aria-hidden="true">
          <img
            src="/insights/cta-strategy-transition.jpg"
            alt=""
            loading="lazy"
          />
        </picture>
        <div className="ins-cta-wash" aria-hidden="true" />

        <div className="ins-shell">
          <div className="ins-cta-inner">
            <h2 id="detail-cta-heading" className="ins-cta-title">
              Need Clarity on Your UAE Journey?
            </h2>

            <p className="ins-cta-body">
              Connect with GlowBiz to discuss your requirements and understand the right next steps.
            </p>

            <div className="ins-cta-btn-group">
              <Link to="/contact" className="ins-cta-primary-btn">
                Book Consultation <ArrowRight size={18} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </article>
  );
}
