import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowRight, Building2, Box, Globe2, LayoutGrid, Settings2 } from 'lucide-react';
import { expertiseServices } from './expertise-data';
import './expertise.css';

const areaIcons = [Building2, Box, Globe2, LayoutGrid, Settings2];

export function ExpertiseSection() {
  const { hash } = useLocation();

  function scrollToElement(id) {
    const target = document.getElementById(id);
    if (!target) return;
    const header = document.querySelector('.site-header');
    const headerHeight = header ? header.getBoundingClientRect().height : 78;
    const offset = Math.max(headerHeight, 68) + 24;
    const top = target.getBoundingClientRect().top + window.scrollY - offset;
    const prefersReduced = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
    window.scrollTo({
      top: Math.max(0, top),
      behavior: prefersReduced ? 'auto' : 'smooth'
    });
  }

  useEffect(() => {
    if (!hash) return;
    const id = hash.replace(/^#/, '');
    if (id === 'services' || expertiseServices.some(item => item.id === id)) {
      const timer = setTimeout(() => scrollToElement(id), 60);
      return () => clearTimeout(timer);
    }
  }, [hash]);

  function handleAnchorClick(event, id) {
    event.preventDefault();
    scrollToElement(id);
    if (typeof window !== 'undefined' && window.history?.replaceState) {
      window.history.replaceState(null, '', `#${id}`);
    }
  }

  return (
    <section id="services" className="expertise-section" aria-labelledby="expertise-heading">
      <div className="expertise-container">
        <div className="expertise-intro">
          <p id="expertise-heading" className="strategy-eyebrow"><span aria-hidden="true" />OUR EXPERTISE</p>
          <p className="expertise-lead">
            Your business structure, banking, residency, investments and long-term family planning should not be treated as separate decisions. GlowBiz brings these areas together, helping you build a more coordinated approach to your UAE presence.
          </p>

          <nav className="expertise-anchor-nav" aria-label="Our expertise services">
            {expertiseServices.map(item => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className="expertise-anchor-link"
                onClick={event => handleAnchorClick(event, item.id)}
              >
                {item.title}
              </a>
            ))}
          </nav>
        </div>

        <div className="expertise-list">
          {expertiseServices.map(item => (
            <article
              key={item.id}
              id={item.id}
              className="expertise-service-item"
              aria-labelledby={`expertise-title-${item.id}`}
            >
              <div className="expertise-service-copy">
                <p className="expertise-label">{item.label}</p>
                <h2 id={`expertise-title-${item.id}`} className="expertise-service-heading">
                  {item.heading[0]} <span>{item.heading[1]}</span>
                </h2>

                <div className="expertise-service-description">
                  {item.paragraphs.map(text => (
                    <p key={text}>{text}</p>
                  ))}
                </div>

                <div className="expertise-areas">
                  <p className="expertise-label">KEY AREAS INCLUDE</p>
                  <ul>
                    {item.areas.map((area, areaIndex) => {
                      const Icon = areaIcons[areaIndex % areaIcons.length];
                      return (
                        <li key={area}>
                          <span className="expertise-icon">
                            <Icon size={22} strokeWidth={1.4} aria-hidden="true" />
                          </span>
                          <span>{area}</span>
                        </li>
                      );
                    })}
                  </ul>
                </div>

                <Link className="expertise-cta" to={`/services/${item.id}`}>
                  Learn More<ArrowRight size={18} aria-hidden="true" />
                </Link>
              </div>

              <div className="expertise-service-media">
                <img src={item.image} alt={item.alt} loading="lazy" decoding="async" />
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function ExpertiseDetail({ service, onConsultation }) {
  const isBanking = service.id === 'banking';
  const isVisa = service.id === 'golden-visa-residency';
  const isRealEstate = service.id === 'investment-real-estate' || service.id === 'real-estate' || service.id === 'investment';
  const isFamily = service.id === 'family-protection-succession' || service.id === 'family-protection-succession-advisory' || service.id === 'family';
  const isStandalone = isBanking || isVisa || isRealEstate || isFamily;
  const imageSrc = isBanking
    ? '/business/banking.png'
    : isVisa
    ? '/business/visa.png'
    : isRealEstate
    ? '/business/real%20estate.png'
    : isFamily
    ? '/business/family.png'
    : service.image;
  return <main id="main-content" className="expertise-detail">
    <Link to="/services#services" className="service-back">← All services</Link>
    <div className="expertise-detail-grid"><div><p className="expertise-label">{service.label}</p><h1>{service.heading[0]} <span>{service.heading[1]}</span></h1>{service.paragraphs.map(text => <p key={text}>{text}</p>)}<h2>Key Areas Include</h2><ul>{service.areas.map(area => <li key={area}>{area}</li>)}</ul><button className="expertise-cta" onClick={onConsultation}>Book a Consultation<ArrowRight size={20} /></button></div><div className={`expertise-detail-image ${isStandalone ? 'expertise-standalone-image' : ''}`}><img src={imageSrc} alt={service.alt} /></div></div>
  </main>;
}
