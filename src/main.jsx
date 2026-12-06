import ServiceDetailPage, { detailPages } from './service-detail';
import React, { useRef, useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { motion, AnimatePresence, MotionConfig, useReducedMotion } from 'framer-motion';
import { ArrowRight, ChevronRight, ChevronDown, Menu, X, Download, MapPin, Mail, Phone, ShieldCheck, Clock, Building2 } from 'lucide-react';
import { BrowserRouter, Routes, Route, Link, useLocation, useNavigate } from 'react-router-dom';
import { ExpertiseSection } from './expertise';
import { expertiseServices } from './expertise-data';
import BusinessStructuringPage from './business-structuring';
import WhyGlowBizPage from './why-glowbiz';
import { ServicesSection, ServicePage, ServicesHero } from './services';
import ContactPage from './contact';
import ProcessSection from './process';
import InsightsPage from './insights';
import InsightDetailPage from './insight-detail';
import './styles.css';

const details = {
  Services: { eyebrow: 'BUILT AROUND YOUR AMBITION', title: 'Expertise for your next chapter.', text: 'Explore advisory support for establishing, managing and growing your presence in the UAE.', items: ['UAE business establishment', 'Business management & growth', 'Wealth advisory for global clients'] },
  'Why GlowBiz': { eyebrow: 'YOUR GROWTH PARTNER IN THE UAE', title: 'A local perspective. A global outlook.', text: 'GlowBiz Solutions helps entrepreneurs, investors and international families establish, manage and grow with confidence in the UAE.' },
  About: { eyebrow: 'YOUR GROWTH PARTNER IN THE UAE', title: 'A local perspective. A global outlook.', text: 'GlowBiz Solutions helps entrepreneurs, investors and international families establish, manage and grow with confidence in the UAE.' },
  Insights: { eyebrow: 'A CLEARER PERSPECTIVE', title: 'Start with the right questions.', text: 'Your goals deserve a considered conversation. Explore the topics that matter to your next step in the UAE.', items: ['What do I need to establish a UAE business?', 'How can I plan for long-term growth?', 'What should international families consider?'] },
};

function Button({ children, secondary = false, className = '', ...props }) {
  return <button className={`button ${secondary ? 'button-secondary' : 'button-primary'} ${className}`} {...props}>{children}{!secondary && <ChevronRight size={20} strokeWidth={1.7} aria-hidden="true" />}</button>;
}

function Header({ onOpen }) {
  const location = useLocation();
  const route = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [servicesDropdownOpen, setServicesDropdownOpen] = useState(false);
  const [mobileServicesOpen, setMobileServicesOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 15);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (menuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [menuOpen]);

  useEffect(() => {
    const close = e => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
        setServicesDropdownOpen(false);
      }
    };
    window.addEventListener('keydown', close);
    return () => window.removeEventListener('keydown', close);
  }, []);

  const navigate = page => {
    setMenuOpen(false);
    setServicesDropdownOpen(false);
    if (page === 'Home') route('/');
    else if (page === 'Contact') route('/contact');
    else if (page === 'Why GlowBiz') route('/why-glowbiz');
    else if (page === 'Services') route('/services');
    else if (page === 'Insights') route('/insights');
    else onOpen(page);
  };

  const navigateToServiceSection = id => {
    setMenuOpen(false);
    setServicesDropdownOpen(false);
    if (location.pathname === '/services') {
      const target = document.getElementById(id);
      if (target) {
        const header = document.querySelector('.site-header');
        const headerHeight = header ? header.getBoundingClientRect().height : 78;
        const top = target.getBoundingClientRect().top + window.scrollY - (Math.max(headerHeight, 68) + 24);
        window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
      }
      if (window.history?.replaceState) {
        window.history.replaceState(null, '', `#${id}`);
      }
    } else {
      route(`/services#${id}`);
    }
  };

  const navItems = ['Home', 'Services', 'Why GlowBiz', 'Insights', 'Contact'];

  return (
    <>
      <header className={`site-header sticky top-0 z-50 transition-all duration-300 ${scrolled ? 'scrolled' : ''}`}>
        <div className="header-inner flex items-center justify-between">
          <Link to="/" className="brand-logo-link shrink-0" aria-label="GlowBiz Solutions home">
            <img src="/logo.png" alt="GlowBiz Solutions" className="brand-logo-img" />
          </Link>
          <nav className="desktop-nav flex items-center" aria-label="Main navigation">
            {navItems.map(page => {
              const active = page === 'Home'
                ? location.pathname === '/'
                : page === 'Services'
                ? location.pathname.startsWith('/services')
                : page === 'Why GlowBiz'
                ? location.pathname === '/why-glowbiz'
                : page === 'Insights'
                ? location.pathname.startsWith('/insights')
                : page === 'Contact'
                ? location.pathname === '/contact'
                : false;
              if (page === 'Services') {
                return (
                  <div
                    key={page}
                    className="nav-dropdown-wrap"
                    onMouseEnter={() => setServicesDropdownOpen(true)}
                    onMouseLeave={() => setServicesDropdownOpen(false)}
                  >
                    <button
                      onClick={() => navigate('Services')}
                      className={`nav-link nav-dropdown-trigger ${active ? 'active' : ''}`}
                      aria-current={active ? 'page' : undefined}
                      aria-expanded={servicesDropdownOpen}
                      aria-haspopup="true"
                    >
                      <span>{page}</span>
                      <ChevronDown
                        size={15}
                        className={`nav-dropdown-chevron ${servicesDropdownOpen ? 'is-open' : ''}`}
                        aria-hidden="true"
                      />
                    </button>

                    {servicesDropdownOpen && (
                      <div className="nav-dropdown-menu" role="menu" aria-label="Services">
                        {expertiseServices.map(service => (
                          <button
                            key={service.id}
                            type="button"
                            role="menuitem"
                            className="nav-dropdown-item"
                            onClick={() => navigateToServiceSection(service.id)}
                          >
                            {service.title}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                );
              }
              return (
                <button
                  key={page}
                  onClick={() => navigate(page)}
                  className={`nav-link ${active ? 'active' : ''}`}
                  aria-current={active ? 'page' : undefined}
                >
                  {page}
                </button>
              );
            })}
          </nav>
          <div className="header-actions flex items-center gap-3">
            <Button className="header-cta" onClick={() => { setMenuOpen(false); onOpen('Consultation'); }}>
              Book Consultation
            </Button>
            <button
              className="menu-toggle p-2.5 rounded-full text-slate-900 border border-slate-300 bg-white/95 shadow-sm hover:text-royal hover:border-royal transition-all"
              onClick={() => setMenuOpen(!menuOpen)}
              aria-expanded={menuOpen}
              aria-controls="mobile-navigation"
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            >
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            id="mobile-navigation"
            initial={{ opacity: 0, y: '-100%' }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: '-100%' }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="mobile-fullscreen-nav fixed inset-0 z-[999] flex flex-col justify-between bg-white text-slate-900 p-6 sm:p-10 overflow-y-auto"
            aria-label="Mobile navigation"
          >
            {/* Top Bar */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <Link to="/" onClick={() => setMenuOpen(false)} className="brand-logo-link" aria-label="GlowBiz Solutions home">
                <img src="/logo.png" alt="GlowBiz Solutions" className="brand-logo-img h-10" />
              </Link>
              <button
                className="p-3 rounded-full bg-slate-100 text-slate-800 hover:bg-slate-200 transition-all"
                onClick={() => setMenuOpen(false)}
                aria-label="Close menu"
              >
                <X size={24} />
              </button>
            </div>

            {/* Main Links List */}
            <div className="my-auto py-8 space-y-3">
              <p className="text-xs font-bold tracking-[3px] text-sky-800 uppercase mb-4 px-2">NAVIGATION</p>
              {navItems.map((page, idx) => {
                const active = page === 'Home'
                  ? location.pathname === '/'
                  : page === 'Services'
                  ? location.pathname.startsWith('/services')
                  : page === 'Why GlowBiz'
                  ? location.pathname === '/why-glowbiz'
                  : page === 'Insights'
                  ? location.pathname.startsWith('/insights')
                  : page === 'Contact'
                  ? location.pathname === '/contact'
                  : false;
                if (page === 'Services') {
                  return (
                    <motion.div
                      key={page}
                      initial={{ opacity: 0, x: -30 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.08 + idx * 0.05, duration: 0.35 }}
                      className="space-y-1"
                    >
                      <button
                        type="button"
                        onClick={() => setMobileServicesOpen(prev => !prev)}
                        aria-expanded={mobileServicesOpen}
                        className={`group w-full flex items-center justify-between py-3.5 px-4 rounded-2xl transition-all ${
                          active ? 'bg-sky-50 text-royal font-bold' : 'text-slate-800 hover:bg-slate-50'
                        }`}
                      >
                        <div className="flex items-center gap-4">
                          <span className="text-2xl sm:text-3xl font-semibold tracking-tight">{page}</span>
                        </div>
                        <ChevronDown
                          size={22}
                          className={`transition-transform ${mobileServicesOpen ? 'rotate-180 text-royal' : 'text-slate-400'}`}
                        />
                      </button>

                      {mobileServicesOpen && (
                        <div className="pl-4 pr-2 pb-2 space-y-1">
                          <button
                            type="button"
                            onClick={() => navigate('Services')}
                            className="w-full text-left py-2 px-4 rounded-xl text-sm font-semibold text-royal hover:bg-sky-50 transition-colors"
                          >
                            All Services
                          </button>
                          {expertiseServices.map(service => (
                            <button
                              key={service.id}
                              type="button"
                              onClick={() => navigateToServiceSection(service.id)}
                              className="w-full text-left py-2.5 px-4 rounded-xl text-base font-medium text-slate-700 hover:bg-sky-50 hover:text-royal transition-colors"
                            >
                              {service.title}
                            </button>
                          ))}
                        </div>
                      )}
                    </motion.div>
                  );
                }
                return (
                  <motion.button
                    key={page}
                    initial={{ opacity: 0, x: -30 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.08 + idx * 0.05, duration: 0.35 }}
                    onClick={() => navigate(page)}
                    className={`group w-full flex items-center justify-between py-3.5 px-4 rounded-2xl transition-all ${
                      active ? 'bg-sky-50 text-royal font-bold' : 'text-slate-800 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <span className="text-2xl sm:text-3xl font-semibold tracking-tight">{page}</span>
                    </div>
                    <ChevronRight size={22} className={`transition-transform group-hover:translate-x-1 ${active ? 'text-royal' : 'text-slate-300'}`} />
                  </motion.button>
                );
              })}
            </div>

            {/* Bottom Footer Details */}
            <div className="pt-6 border-t border-slate-100 space-y-4">
              <Button className="w-full min-h-[54px] text-base justify-center shadow-xl shadow-sky-900/15" onClick={() => { setMenuOpen(false); onOpen('Consultation'); }}>
                Book Consultation
              </Button>
              <div className="flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500 pt-2 px-1">
                <span className="flex items-center gap-1.5"><MapPin size={14} className="text-royal shrink-0" /> Office 908, International Business Tower, Business Bay</span>
                <a href="tel:+971585515130" className="flex items-center gap-1.5 hover:text-royal transition"><Phone size={14} className="text-royal shrink-0" /> 0585515130</a>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function Hero({ onOpen }) {
  const reduceMotion = useReducedMotion();
  const route = useNavigate();
  const entrance = delay => ({ initial: { opacity: 0, y: reduceMotion ? 0 : 18 }, animate: { opacity: 1, y: 0 }, transition: { duration: .85, delay, ease: [.2, .65, .3, 1] } });
  return <section id="home" className="hero relative isolate overflow-hidden" aria-labelledby="hero-heading">
    <motion.picture className="hero-picture absolute inset-0 -z-20" initial={false} animate={reduceMotion ? {} : { scale: [1, 1.025] }} transition={{ duration: 24, repeat: Infinity, repeatType: 'reverse', ease: 'easeInOut' }}>
      <source type="image/webp" srcSet="/assets/dubai-1280.webp 1280w, /assets/dubai-1920.webp 1920w, /assets/dubai-2560.webp 2560w" sizes="100vw" />
      <img src="/assets/dubai-1920.webp" alt="Dubai waterfront skyline and Burj Khalifa viewed from a sunlit glass terrace, with a translucent globe in the sky" fetchPriority="high" width="2560" height="1440" />
    </motion.picture>
    <div className="hero-wash absolute inset-0 -z-10" />
    <div className="hero-inner mx-auto">
      <div className="hero-content">
        <motion.p {...entrance(.1)} className="eyebrow flex items-center"><span aria-hidden="true" />YOUR GROWTH PARTNER IN THE UAE</motion.p>
        <motion.h1 {...entrance(.23)} id="hero-heading"><span>Strategic UAE Business</span><span>&amp; Wealth Advisory</span><span><em>for Global Clients</em></span></motion.h1>
        <motion.p {...entrance(.4)} className="hero-description">Helping entrepreneurs, investors and international families establish, manage and grow with confidence in the UAE.</motion.p>
        <motion.div {...entrance(.55)} className="hero-actions flex flex-wrap"><Button onClick={() => onOpen('Consultation')}>Book Consultation</Button><Button onClick={() => route('/services')}>Explore Services</Button></motion.div>
      </div>
    </div>
  </section>;
}

const servicesCta = {
  eyebrow: 'YOUR UAE JOURNEY, STRUCTURED WITH PURPOSE',
  title: 'Build Your UAE Presence with the Right Strategy',
  description: 'Whether you are planning to establish a business in the UAE, secure residency, prepare for UAE banking, or explore investment opportunities, GlowBiz provides strategic guidance to help you make informed decisions and structure your next steps with confidence.',
  buttonText: 'Book a Consultation',
  buttonTo: '/contact',
  image: '/services/CTA.png',
};

const whyGlowbizCta = {
  eyebrow: 'STRATEGIC UAE BUSINESS & WEALTH ADVISORY',
  title: 'Partner with GlowBiz for Confident UAE Growth',
  description: 'Navigate UAE corporate setup, banking readiness, Golden Visa residency, and asset protection with an experienced strategic advisor dedicated to international entrepreneurs and global investors.',
  buttonText: 'Schedule a Consultation',
  buttonTo: '/contact',
  image: '/why-glowbiz/CTA.png',
};

function CtaSection({
  onOpen,
  eyebrow = 'READY TO ELEVATE YOUR UAE PRESENCE?',
  title = 'Start Your UAE Journey with Clarity',
  description = 'If you are considering establishing a presence in the UAE — whether through business, investment, or residency — GlowBiz can help you structure the right approach from the beginning.',
  buttonText = 'Book Consultation',
  buttonTo = null,
  image = '/CTA.png',
}) {
  const reduceMotion = useReducedMotion();
  const entrance = delay => ({
    initial: reduceMotion ? false : { opacity: 0, y: 20 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.2 },
    transition: { duration: reduceMotion ? 0 : 0.7, delay: reduceMotion ? 0 : delay, ease: [0.2, 0.65, 0.3, 1] }
  });

  return (
    <section className="cta-section relative isolate overflow-hidden" aria-labelledby="cta-heading">
      <picture className="cta-picture absolute inset-0 -z-20 pointer-events-none">
        <img src={image} alt="" className="w-full h-full object-cover object-center" />
      </picture>
      <div className="cta-wash absolute inset-0 -z-10 bg-gradient-to-r from-slate-950/70 via-slate-900/60 to-slate-950/70" />
      <div className="cta-inner mx-auto text-center relative z-10">
        <motion.p {...entrance(0.1)} className="cta-eyebrow inline-flex items-center gap-2">
          <span>{eyebrow}</span>
        </motion.p>
        <motion.h2 {...entrance(0.2)} id="cta-heading" className="cta-title">
          {title}
        </motion.h2>
        <motion.p {...entrance(0.3)} className="cta-description mx-auto">
          {description}
        </motion.p>
        <motion.div {...entrance(0.4)} className="cta-actions flex items-center justify-center flex-wrap gap-4">
          {buttonTo ? (
            <Link to={buttonTo} className="button button-primary">
              {buttonText} <ArrowRight size={18} aria-hidden="true" />
            </Link>
          ) : (
            <Button onClick={() => onOpen('Consultation')}>
              {buttonText}
            </Button>
          )}
        </motion.div>
        <motion.div {...entrance(0.5)} className="cta-highlights flex items-center justify-center flex-wrap gap-8 mt-10">
          <span className="cta-highlight-item"><ShieldCheck size={18} /> Fast-Track Company Setup</span>
          <span className="cta-highlight-item"><Clock size={18} /> 100% Confidential Advisory</span>
          <span className="cta-highlight-item"><Building2 size={18} /> Dedicated UAE Specialist</span>
        </motion.div>
      </div>
    </section>
  );
}

function Footer({ onOpen }) {
  return (
    <footer className="site-footer relative">
      <div className="footer-top max-w-7xl mx-auto px-5 sm:px-6 py-8 sm:py-11">
        <div className="footer-grid grid grid-cols-2 min-[1100px]:grid-cols-5 gap-6 sm:gap-8">
          <div className="footer-col footer-brand-col col-span-2">
            <Link to="/" className="brand-logo-link shrink-0 mb-3.5 block" aria-label="GlowBiz Solutions home">
              <img src="/logo.png" alt="GlowBiz Solutions" className="brand-logo-img" />
            </Link>
            <p className="footer-brand-desc max-w-md text-slate-600 text-sm leading-relaxed mb-4">
              GlowBiz Management Consultants FZCO provides strategic business establishment, corporate banking, tax compliance, and residency advisory for entrepreneurs, investors, and global families in the UAE.
            </p>
            <div className="footer-contact-info space-y-1.5 text-sm text-slate-600">
              <p className="flex items-start gap-2.5">
                <MapPin size={16} className="text-royal shrink-0 mt-0.5" />
                <span>Office 908, International Business Tower, Al Amal Street, Business Bay, Dubai, UAE</span>
              </p>
              <p className="flex items-center gap-2.5">
                <Mail size={16} className="text-royal shrink-0" />
                <a href="mailto:info@glowbiz.ae" className="hover:text-royal transition">info@glowbiz.ae</a>
              </p>
              <p className="flex items-center gap-2.5">
                <Phone size={16} className="text-royal shrink-0" />
                <a href="tel:+971585515130" className="hover:text-royal transition">0585515130</a>
                <span className="text-slate-400 text-xs">(+971 58 551 5130)</span>
              </p>
            </div>
          </div>

          <div className="footer-col">
            <h4 className="footer-title text-navy font-bold text-xs sm:text-sm tracking-wider uppercase mb-2.5 sm:mb-3.5">Core Services</h4>
            <ul className="footer-links space-y-1.5 sm:space-y-2 text-xs sm:text-sm text-slate-600">
              <li><Link to="/services/business-structuring" className="hover:text-royal transition">UAE Business Setup</Link></li>
              <li><Link to="/services/investment-real-estate" className="hover:text-royal transition">Investment & Real Estate</Link></li>
              <li><Link to="/services/banking-financial-structuring" className="hover:text-royal transition">Banking & Financial Structuring</Link></li>
              <li><Link to="/services/golden-visa-residency" className="hover:text-royal transition">Golden Visa & Residency</Link></li>
              <li><Link to="/services/family-protection-succession-advisory" className="hover:text-royal transition">Family Protection & Succession Advisory</Link></li>
            </ul>
          </div>

          <div className="footer-col">
            <h4 className="footer-title text-navy font-bold text-xs sm:text-sm tracking-wider uppercase mb-2.5 sm:mb-3.5">Navigation</h4>
            <ul className="footer-links space-y-1.5 sm:space-y-2 text-xs sm:text-sm text-slate-600">
              <li><Link to="/" className="hover:text-royal transition">Home</Link></li>
              <li><Link to="/services" className="hover:text-royal transition">Services</Link></li>
              <li><Link to="/why-glowbiz" className="hover:text-royal transition text-left">Why GlowBiz</Link></li>
              <li><Link to="/insights" className="hover:text-royal transition text-left">Insights</Link></li>
              <li><Link to="/contact" className="hover:text-royal transition">Contact</Link></li>
            </ul>
          </div>

          <div className="footer-col col-span-2 min-[1100px]:col-span-1">
            <h4 className="footer-title text-navy font-bold text-xs sm:text-sm tracking-wider uppercase mb-2.5 sm:mb-3.5">Governance</h4>
            <ul className="footer-links flex flex-wrap gap-x-5 gap-y-1.5 min-[1100px]:block min-[1100px]:space-y-2 text-xs sm:text-sm text-slate-600">
              <li><span className="cursor-pointer hover:text-royal transition" onClick={() => onOpen('Why GlowBiz')}>Privacy Policy</span></li>
              <li><span className="cursor-pointer hover:text-royal transition" onClick={() => onOpen('Why GlowBiz')}>Terms of Service</span></li>
              <li><span className="cursor-pointer hover:text-royal transition" onClick={() => onOpen('Why GlowBiz')}>Regulatory Disclosures</span></li>
              <li><span className="cursor-pointer hover:text-royal transition" onClick={() => onOpen('Why GlowBiz')}>Client Charter</span></li>
            </ul>
          </div>
        </div>
      </div>

      <div className="footer-bottom border-t border-slate-200 py-4 px-5 sm:px-6">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2 sm:gap-4 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} GlowBiz Management Consultants FZCO. All rights reserved.</p>
          <p className="flex items-center gap-1">Designed with precision for global clients in the UAE</p>
        </div>
      </div>
    </footer>
  );
}

function DetailDialog({ page, onClose, onOpen }) {
  const ref = useRef(null);
  const [downloaded, setDownloaded] = useState(false);
  useEffect(() => { if (page) { ref.current.showModal(); document.body.style.overflow = 'hidden'; setDownloaded(false); } else ref.current.close(); return () => { document.body.style.overflow = ''; }; }, [page]);
  const prepareInquiry = event => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const text = `GlowBiz Solutions — Consultation inquiry\n\nName: ${data.get('name')}\nEmail: ${data.get('email')}\nArea of interest: ${data.get('interest')}\n\n${data.get('message')}\n\nThis inquiry has been prepared locally. It has not been sent and no appointment has been booked.`;
    const url = URL.createObjectURL(new Blob([text], {type: 'text/plain'}));
    const link = document.createElement('a'); link.href = url; link.download = 'glowbiz-consultation-inquiry.txt'; link.click(); setTimeout(() => URL.revokeObjectURL(url), 1000); setDownloaded(true);
  };
  const detail = details[page];
  return <dialog ref={ref} onCancel={onClose} onClick={e => {if(e.target === ref.current) onClose();}} aria-labelledby="dialog-title" className="detail-dialog">
    <button className="dialog-close" onClick={onClose} aria-label="Close dialog"><X size={22} /></button>
    {page === 'Consultation' ? <><p className="dialog-eyebrow">LET’S TALK ABOUT YOUR NEXT CHAPTER</p><h2 id="dialog-title">Begin a conversation.</h2><p className="dialog-description">Prepare your consultation inquiry. Download a copy to share with your GlowBiz advisor; this form does not send a request or book an appointment.</p><form onSubmit={prepareInquiry} className="inquiry-form"><label>Full name<input autoComplete="name" name="name" required placeholder="Your name" /></label><label>Email address<input autoComplete="email" name="email" type="email" required placeholder="you@company.com" /></label><label>Area of interest<select name="interest"><option>UAE Business Setup</option><option>Banking & Financial Structuring</option><option>Investment & Real Estate</option><option>Golden Visa & Residency</option><option>Family Protection & Succession Advisory</option></select></label><label>How can we help?<textarea name="message" rows="3" placeholder="Tell us a little about your goals" required /></label><button className="button button-primary" type="submit">Prepare inquiry<Download size={18} /></button>{downloaded && <p role="status" className="form-status">Your inquiry is ready. Save and share it with your advisor. No request has been sent.</p>}</form></> : detail && <><p className="dialog-eyebrow">{detail.eyebrow}</p><h2 id="dialog-title">{detail.title}</h2><p className="dialog-description">{detail.text}</p>{detail.items && <ul className="detail-list">{detail.items.map(item => <li key={item}>{item}<ArrowRight size={18} aria-hidden="true" /></li>)}</ul>}<Button onClick={() => onOpen('Consultation')}>Book Consultation</Button></>}
  </dialog>;
}

function App() {
  const [page, setPage] = useState(null);
  const navigate = useNavigate();
  const location = useLocation();
  const onOpen = target => {
    if (target === 'Services') navigate('/services');
    else if (target === 'Insights') navigate('/insights');
    else if (target === 'Consultation' || target === 'Contact') navigate('/contact');
    else setPage(target);
  };
  useEffect(() => {
    window.scrollTo(0, 0);
    setPage(null);
    if (location.pathname === '/why-glowbiz') {
      document.title = 'Why GlowBiz | Strategic UAE Business & Wealth Advisory';
      const metaDesc = document.querySelector('meta[name="description"]');
      if (metaDesc) {
        metaDesc.setAttribute('content', 'Discover why entrepreneurs, investors and international families work with GlowBiz for strategic UAE business, banking, residency, investment and long-term planning guidance.');
      }
    } else if (location.pathname === '/insights') {
      // Let insights.jsx handle full SEO & collection schema, or fallback here
      document.title = 'UAE Business, Banking & Investment Insights | GlowBiz Solutions';
      const metaDesc = document.querySelector('meta[name="description"]');
      if (metaDesc) {
        metaDesc.setAttribute('content', 'Explore strategic insights from GlowBiz on UAE business setup, banking, residency, Golden Visa, investment, real estate and long-term planning for international clients.');
      }
    } else if (location.pathname === '/contact') {
      document.title = 'Contact GlowBiz | UAE Business & Wealth Advisory';
      const metaDesc = document.querySelector('meta[name="description"]');
      if (metaDesc) {
        metaDesc.setAttribute('content', 'Contact GlowBiz on WhatsApp to discuss UAE business setup, banking, residency, Golden Visa, investment, real estate and long-term planning requirements.');
      }
    } else if (location.pathname.startsWith('/insights/')) {
      // Let InsightDetailPage handle individual article SEO, schemas, and meta tags
      return;
    } else if (detailPages.some(data => location.pathname === `/services/${data.id}`)) {
      document.title = `${detailPages.find(data => location.pathname === `/services/${data.id}`).label} \u2014 GlowBiz Solutions`;
    } else if (location.pathname === '/services/business-structuring') {
      document.title = 'Business Structuring — GlowBiz Solutions';
    } else if (location.pathname.startsWith('/services')) {
      document.title = 'Our Services — GlowBiz Solutions';
    } else {
      document.title = 'GlowBiz Solutions — Your Growth Partner in the UAE';
    }
  }, [location.pathname]);
  return (
    <MotionConfig reducedMotion="user">
      <a className="skip-link" href="#main-content">Skip to content</a>
      <Header onOpen={onOpen} />
      <Routes>
        <Route path="/" element={<main id="main-content"><Hero onOpen={onOpen} /><ServicesSection /><ProcessSection /><CtaSection onOpen={onOpen} /></main>} />
        <Route path="/services" element={<main id="main-content"><ServicesHero /><ExpertiseSection /><CtaSection onOpen={onOpen} {...servicesCta} /></main>} />
        <Route path="/why-glowbiz" element={<main id="main-content"><WhyGlowBizPage onConsultation={() => onOpen('Consultation')} /><CtaSection onOpen={onOpen} {...whyGlowbizCta} /></main>} />
        <Route path="/insights" element={<main id="main-content"><InsightsPage onConsultation={() => onOpen('Consultation')} /><CtaSection onOpen={onOpen} {...servicesCta} /></main>} />
        <Route path="/insights/:slug" element={<main id="main-content"><InsightDetailPage onConsultation={() => onOpen('Consultation')} /></main>} />
        <Route path="/contact" element={<main id="main-content"><ContactPage /></main>} />
        <Route path="/services/business-structuring" element={<BusinessStructuringPage />} />
        {detailPages.map(data => <Route key={data.id} path={`/services/${data.id}`} element={<ServiceDetailPage data={data} />} />)}
        <Route path="/services/banking-financial-structuring" element={<ServiceDetailPage data={detailPages[0]} />} />
        <Route path="/services/banking" element={<ServiceDetailPage data={detailPages[0]} />} />
        <Route path="/banking" element={<ServiceDetailPage data={detailPages[0]} />} />
        <Route path="/services/golden-visa" element={<ServiceDetailPage data={detailPages[1]} />} />
        <Route path="/golden-visa-residency" element={<ServiceDetailPage data={detailPages[1]} />} />
        <Route path="/services/investment" element={<ServiceDetailPage data={detailPages[2]} />} />
        <Route path="/services/real-estate" element={<ServiceDetailPage data={detailPages[2]} />} />
        <Route path="/investment-real-estate" element={<ServiceDetailPage data={detailPages[2]} />} />
        <Route path="/investment" element={<ServiceDetailPage data={detailPages[2]} />} />
        <Route path="/real-estate" element={<ServiceDetailPage data={detailPages[2]} />} />
        <Route path="/services/family-protection-succession-advisory" element={<ServiceDetailPage data={detailPages[3]} />} />
        <Route path="/services/family-protection-succession" element={<ServiceDetailPage data={detailPages[3]} />} />
        <Route path="/services/family-protection" element={<ServiceDetailPage data={detailPages[3]} />} />
        <Route path="/services/family" element={<ServiceDetailPage data={detailPages[3]} />} />
        <Route path="/family-protection-succession" element={<ServiceDetailPage data={detailPages[3]} />} />
        <Route path="/family-protection-succession-advisory" element={<ServiceDetailPage data={detailPages[3]} />} />
        <Route path="/family-protection" element={<ServiceDetailPage data={detailPages[3]} />} />
        <Route path="/services/:serviceId" element={<><ServicePage onConsultation={() => onOpen('Consultation')} /><CtaSection onOpen={onOpen} {...servicesCta} /></>} />
        <Route path="*" element={<main id="main-content" className="service-detail"><h1>Page not found</h1><Link to="/">Return home</Link></main>} />
      </Routes>
      <Footer onOpen={onOpen} />
      <DetailDialog page={page} onClose={() => setPage(null)} onOpen={onOpen} />
    </MotionConfig>
  );
}

createRoot(document.getElementById('root')).render(<React.StrictMode><BrowserRouter><App /></BrowserRouter></React.StrictMode>);

