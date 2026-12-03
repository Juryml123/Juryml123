import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, Route, Routes, useLocation, useParams } from 'react-router-dom';
import portfolio from './data/portfolio.json';
import projects from './data/projectDetails.json';

const {
  certificatePage,
  certificates,
  featuredProjectIds,
  home,
  navigation,
  pageContent,
  profile,
  stats,
  ui,
} = portfolio;
const PROJECTS = projects;

function ArrowRight() {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M3 8h10M9 4l4 4-4 4"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function BackArrow() {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M13 8H3M7 4l-4 4 4 4"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function usePageEffects() {
  const location = useLocation();

  useEffect(() => {
    document.documentElement.classList.add('js-loaded');
    const items = document.querySelectorAll('.reveal, .project-card, .cert-card');

    if (!('IntersectionObserver' in window)) {
      items.forEach((item) => item.classList.add('visible'));
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -30px 0px' },
    );

    items.forEach((item, index) => {
      item.style.transitionDelay = `${index * 0.04}s`;
      item.classList.add('reveal');
      observer.observe(item);
    });

    return () => observer.disconnect();
  }, [location.pathname]);

  useEffect(() => {
    const updateNavigation = () => {
      const nav = document.querySelector('.nav');
      if (nav) {
        nav.style.background =
          window.scrollY > 20 ? 'rgba(13,15,20,0.97)' : 'rgba(13,15,20,0.88)';
      }
    };

    window.addEventListener('scroll', updateNavigation, { passive: true });
    updateNavigation();
    return () => window.removeEventListener('scroll', updateNavigation);
  }, []);

  return location;
}

function Navigation() {
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => setMenuOpen(false), [location.pathname]);

  return (
    <nav className="nav" aria-label={ui.mainNavigationLabel}>
      <Link
        to="/"
        className="nav-logo"
        aria-label={`${profile.name} ${ui.homeLinkLabelSuffix}`}
      >
        {profile.logo}<span>{profile.logoMark}</span>
      </Link>
      <ul className={`nav-links${menuOpen ? ' open' : ''}`} role="list">
        {navigation.map((item) => (
          <li key={item.path}>
            <Link
              to={item.path}
              className={
                location.pathname === item.path ||
                (item.path === '/' && location.pathname === '/')
                  ? 'active'
                  : ''
              }
            >
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
      <button
        className={`nav-toggle${menuOpen ? ' open' : ''}`}
        aria-label={menuOpen ? ui.closeNavigationLabel : ui.openNavigationLabel}
        aria-expanded={menuOpen}
        onClick={() => setMenuOpen((open) => !open)}
        type="button"
      >
        <span />
        <span />
        <span />
      </button>
    </nav>
  );
}

function Footer() {
  return (
    <footer>
      <div className="footer-inner">
        <div className="footer-name">{profile.name}</div>
        <div className="footer-role">{profile.role}</div>
        <nav className="footer-links" aria-label={ui.footerNavigationLabel}>
          {navigation.map((item) => (
            <Link key={item.path} to={item.path}>
              {item.label}
            </Link>
          ))}
        </nav>
        <p className="footer-copy">
          {ui.footerCopyrightTemplate
            .replace('{year}', String(new Date().getFullYear()))
            .replace('{name}', profile.name)}
        </p>
      </div>
    </footer>
  );
}

function ProjectCard({ project }) {
  return (
    <article className="project-card" data-category={project.filters?.join(' ')}>
      <div className="card-img">
        <div className="card-img-placeholder">
          {project.image ? (
            <img
              src={project.image}
              alt={project.imageAlt || project.title}
              className="card-img-real"
              loading="lazy"
            />
          ) : (
            <svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
              <rect x="8" y="12" width="48" height="40" rx="4" stroke="currentColor" strokeWidth="2" />
              <path d="M8 23h48M18 34h12M18 42h24" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          )}
        </div>
        <span className={`card-badge ${project.badgeClass}`}>{project.badge}</span>
      </div>
      <div className="card-body">
        <h2 className="card-title">{project.title}</h2>
        <p className="card-desc">{project.description}</p>
        <div className="card-tags">
          {project.tags.map((tag) => (
            <span className="card-tag" key={tag}>
              {tag}
            </span>
          ))}
        </div>
        <div className="card-footer">
          <Link to={`/project/${project.id}`} className="card-link">
            {ui.viewProjectLabel} <ArrowRight />
          </Link>
        </div>
      </div>
    </article>
  );
}

function PageHeader({ eyebrow, title, description }) {
  return (
    <header className="page-header">
      <div className="section-inner page-header-inner">
        <p className="section-label">{eyebrow}</p>
        <h1 className="section-title">{title}</h1>
        <p className="section-desc">{description}</p>
      </div>
    </header>
  );
}

function FilteredProjectPage({ type }) {
  const content = pageContent[type];
  const [filter, setFilter] = useState('all');
  const visibleProjects = useMemo(
    () =>
      content.projects.filter(
        (project) => filter === 'all' || project.filters?.includes(filter),
      ),
    [content.projects, filter],
  );

  useEffect(() => {
    document.title = `${content.eyebrow}${ui.titleSeparator}${profile.name}`;
  }, [content.eyebrow]);

  return (
    <>
      <PageHeader {...content} />
      <main>
        <div className="section-inner">
          {content.filters && (
            <div className="filter-bar" role="group" aria-label={ui.filterProjectsLabel}>
              {content.filters.map((option) => (
                <button
                  className={`filter-btn${filter === option.value ? ' active' : ''}`}
                  key={option.value}
                  onClick={() => setFilter(option.value)}
                  aria-pressed={filter === option.value}
                  type="button"
                >
                  {option.label}
                </button>
              ))}
            </div>
          )}
          {type === 'academic' && (
            <>
              <p className="section-label reveal">{ui.academicProjectsLabel}</p>
              <h2 className="section-title reveal">{ui.academicProjectsTitle}</h2>
            </>
          )}
          <div className={`cards-grid${type === 'academic' ? ' academic-projects' : ''}`}>
            {visibleProjects.map((project) => (
              <ProjectCard project={project} key={project.id} />
            ))}
          </div>
          {type === 'academic' && (
            <>
              <div className="divider academic-divider" />
              <p className="section-label reveal">{ui.certificationsLabel}</p>
              <h2 className="section-title reveal">{ui.professionalDevelopmentTitle}</h2>
              <p className="section-desc reveal">{ui.certificationsDescription}</p>
              <Link to="/certificates" className="btn btn-ghost certificate-gallery-link">
                {certificatePage.viewCertificatesLinkLabel}
              </Link>
              <div className="certs-grid">
                {certificates.map((certificate) => (
                  <article className="cert-card" key={certificate.name}>
                    <div className="cert-icon" aria-hidden="true">
                      <CertificateIcon />
                    </div>
                    <div className="cert-info">
                      <h3 className="cert-name">{certificate.name}</h3>
                      <p className="cert-issuer">{certificate.issuer}</p>
                    </div>
                  </article>
                ))}
              </div>
            </>
          )}
        </div>
      </main>
    </>
  );
}

function CertificateIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M9 12h6M9 8h6M9 16h4"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <rect x="3" y="3" width="18" height="18" rx="3" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

function CertificatesPage() {
  const [selectedCertificate, setSelectedCertificate] = useState(null);
  const closeButtonRef = useRef(null);
  const triggerRef = useRef(null);

  useEffect(() => {
    document.title = `${certificatePage.title}${ui.titleSeparator}${profile.name}`;
  }, []);

  useEffect(() => {
    if (!selectedCertificate) {
      triggerRef.current?.focus();
      return undefined;
    }

    closeButtonRef.current?.focus();
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') setSelectedCertificate(null);
    };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [selectedCertificate]);

  const openCertificate = (certificate, trigger) => {
    triggerRef.current = trigger;
    setSelectedCertificate(certificate);
  };

  return (
    <>
      <PageHeader {...certificatePage} />
      <main>
        <div className="section-inner">
          <div className="certificate-gallery-grid">
            {certificates.map((certificate) => {
              const canViewImage = Boolean(certificate.image);
              const openWithKeyboard = (event) => {
                if (canViewImage && (event.key === 'Enter' || event.key === ' ')) {
                  event.preventDefault();
                  openCertificate(certificate, event.currentTarget);
                }
              };

              return (
              <article
                className="certificate-view-card"
                key={certificate.name}
                role={canViewImage ? 'button' : undefined}
                tabIndex={canViewImage ? 0 : undefined}
                aria-label={
                  canViewImage
                    ? certificatePage.viewImageAriaLabelTemplate.replace(
                        '{name}',
                        certificate.name,
                      )
                    : undefined
                }
                onClick={
                  canViewImage
                    ? (event) => openCertificate(certificate, event.currentTarget)
                    : undefined
                }
                onKeyDown={openWithKeyboard}
              >
                {certificate.image ? (
                  <div className="certificate-preview">
                    <img
                      src={certificate.image}
                      alt={certificatePage.imageAltTemplate.replace(
                        '{name}',
                        certificate.name,
                      )}
                      loading="lazy"
                    />
                    <span>{certificatePage.viewImageLabel}</span>
                  </div>
                ) : (
                  <div className="certificate-preview certificate-preview-empty">
                    <CertificateIcon />
                    <span>{certificatePage.noImageLabel}</span>
                  </div>
                )}
                <div className="certificate-view-info">
                  <h2 className="cert-name">{certificate.name}</h2>
                  <p className="cert-issuer">{certificate.issuer}</p>
                </div>
              </article>
              );
            })}
          </div>
        </div>
      </main>
      {selectedCertificate && (
        <div
          className="certificate-lightbox"
          role="dialog"
          aria-modal="true"
          aria-labelledby="certificate-viewer-title"
          onClick={(event) => {
            if (event.target === event.currentTarget) setSelectedCertificate(null);
          }}
        >
          <div className="certificate-lightbox-content">
            <button
              ref={closeButtonRef}
              className="certificate-lightbox-close"
              type="button"
              onClick={() => setSelectedCertificate(null)}
              aria-label={certificatePage.closeImageLabel}
            >
              {certificatePage.closeImageLabel}
            </button>
            <img
              className="certificate-lightbox-image"
              src={selectedCertificate.image}
              alt={certificatePage.imageAltTemplate.replace(
                '{name}',
                selectedCertificate.name,
              )}
            />
            <h2 id="certificate-viewer-title">{selectedCertificate.name}</h2>
            <p>{selectedCertificate.issuer}</p>
          </div>
        </div>
      )}
    </>
  );
}

function HomePage() {
  const allProjects = Object.values(pageContent).flatMap((page) => page.projects);
  const featuredProjects = featuredProjectIds.map((id) =>
    allProjects.find((project) => project.id === id),
  );

  useEffect(() => {
    document.title = `${profile.name}${ui.titleSeparator}${ui.portfolioTitle}`;
  }, []);

  return (
    <>
      <main>
        <section className="hero">
          <div className="hero-inner">
            <div className="hero-eyebrow">
              <svg viewBox="0 0 16 16" width="12" fill="currentColor" aria-hidden="true">
                <circle cx="8" cy="8" r="4" />
              </svg>
              {home.hero.availableLabel}
            </div>
            <h1 className="hero-title">
              {home.hero.titleLines.map((line, index) => (
                <React.Fragment key={line}>
                  {index > 0 && <br />}
                  {index === home.hero.titleLines.length - 1 ? (
                    <span className="accent">{line}</span>
                  ) : (
                    line
                  )}
                </React.Fragment>
              ))}
            </h1>
            <p className="hero-sub">{home.hero.description}</p>
            <div className="hero-tags">
              {home.hero.tags.map((tag) => (
                <span className="hero-tag" key={tag}>
                  {tag}
                </span>
              ))}
            </div>
            <div className="hero-cta">
              <Link to={home.primaryAction.path} className="btn btn-primary">
                {home.primaryAction.label}
              </Link>
              <a
                href={`#${home.secondaryAction.target}`}
                className="btn btn-ghost"
                onClick={(event) => {
                  event.preventDefault();
                  document
                    .getElementById(home.secondaryAction.target)
                    ?.scrollIntoView({ behavior: 'smooth' });
                }}
              >
                {home.secondaryAction.label}
              </a>
            </div>
          </div>
        </section>

        <div className="stats-strip">
          <div className="stats-inner">
            {stats.map((stat) => (
              <div className="stat-item" key={stat.label}>
                <div className="stat-num">{stat.value}</div>
                <div className="stat-label">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>

        <section id="about">
          <div className="section-inner">
            <div className="about-grid reveal">
              <div className="about-photo">
                <img
                  src={home.about.image}
                  alt={home.about.imageAlt}
                  className="about-img"
                />
              </div>
              <div className="about-content">
                <p className="section-label">{home.about.label}</p>
                <h2 className="section-title">
                  {home.about.titleLines.map((line, index) => (
                    <React.Fragment key={line}>
                      {index > 0 && <br />}
                      {line}
                    </React.Fragment>
                  ))}
                </h2>
                {home.about.paragraphs.map((paragraph) => (
                  <p className="about-text" key={paragraph}>
                    {paragraph}
                  </p>
                ))}
                <div className="skills-list">
                  {profile.skills.map((skill) => (
                    <span className="skill-pill" key={skill}>
                      {skill}
                    </span>
                  ))}
                </div>
                <Link to={home.about.linkPath} className="btn btn-ghost">
                  {home.about.linkLabel}
                </Link>
              </div>
            </div>
          </div>
        </section>

        <div className="divider" />

        <section>
          <div className="section-inner">
            <p className="section-label reveal">{home.featured.label}</p>
            <h2 className="section-title reveal">{home.featured.title}</h2>
            <p className="section-desc reveal">{home.featured.description}</p>
            <div className="cards-grid">
              {featuredProjects.map((project) => (
                <ProjectCard project={project} key={project.id} />
              ))}
            </div>
            <div className="home-project-links">
              {home.featured.links.map((link) => (
                <Link to={link.path} className="btn btn-ghost" key={link.path}>
                  {link.label}
                </Link>
              ))}
            </div>
          </div>
        </section>
      </main>
    </>
  );
}

function ProjectDetailPage() {
  const { id } = useParams();
  const project = PROJECTS.find((item) => item.id === id);
  const [activeImage, setActiveImage] = useState(0);

  useEffect(() => {
    document.title = project
      ? `${project.title}${ui.titleSeparator}${profile.name}`
      : `${ui.projectNotFoundTitle}${ui.titleSeparator}${profile.name}`;
    setActiveImage(0);
  }, [project]);

  if (!project) {
    return (
      <main className="section-inner detail-not-found">
        <h1 className="detail-title">{ui.projectNotFoundTitle}</h1>
        <p className="detail-body">{ui.projectNotFoundDescription}</p>
        <Link to="/" className="btn btn-primary">
          {ui.backHomeLabel}
        </Link>
      </main>
    );
  }

  const images = project.images || [];

  return (
    <main className="detail-page">
      <div className="section-inner">
        <Link to={project.backPath} className="back-link">
          <BackArrow />
          {ui.backToLabel} {project.categoryLabel}
        </Link>
        <div className="detail-grid">
          <div className="detail-main">
            <div className="detail-gallery">
              <div className="gallery-main">
                {images.length > 0 ? (
                  <img
                    src={images[activeImage]}
                    alt={ui.projectPreviewAltTemplate.replace('{title}', project.title)}
                    loading="lazy"
                  />
                ) : (
                  <div className="gallery-placeholder">
                    <ProjectPlaceholder />
                    <p>{ui.missingImageHint}</p>
                  </div>
                )}
              </div>
              {images.length > 1 && (
                <div className="gallery-thumbs" aria-label={ui.galleryImagesLabel}>
                  {images.map((image, index) => (
                    <button
                      type="button"
                      className={`gallery-thumb${index === activeImage ? ' active' : ''}`}
                      key={image}
                      onClick={() => setActiveImage(index)}
                      aria-label={ui.galleryImageLabelTemplate.replace(
                        '{number}',
                        String(index + 1),
                      )}
                      aria-pressed={index === activeImage}
                    >
                      <img src={image} alt="" loading="lazy" />
                    </button>
                  ))}
                </div>
              )}
            </div>
            <span className={`card-badge detail-badge ${project.badgeClass}`}>
              {project.categoryLabel}
            </span>
            <h1 className="detail-title">{project.title}</h1>
            <p className="detail-subtitle">{project.subtitle}</p>
            <h2 className="detail-section-title">{ui.overviewLabel}</h2>
            <div className="detail-body detail-description">{project.description}</div>
            <h2 className="detail-section-title">{ui.responsibilitiesLabel}</h2>
            <ul className="detail-list">
              {project.responsibilities.map((responsibility) => (
                <li key={responsibility}>{responsibility}</li>
              ))}
            </ul>
          </div>
          <aside className="detail-sidebar">
            <div className="detail-sidebar-card">
              <h2 className="sidebar-label">{ui.projectDetailsLabel}</h2>
              {Object.entries(project.meta).map(([label, value]) => (
                <div className="sidebar-meta-item" key={label}>
                  <span className="sidebar-meta-key">{label}</span>
                  <span className="sidebar-meta-val">{value}</span>
                </div>
              ))}
            </div>
            <div className="detail-sidebar-card">
              <h2 className="sidebar-label">{ui.technologiesLabel}</h2>
              <div className="tech-chips">
                {project.technologies.map((technology) => (
                  <span className="tech-chip" key={technology}>
                    {technology}
                  </span>
                ))}
              </div>
            </div>
            {project.files?.length > 0 && (
              <div className="detail-sidebar-card">
                <h2 className="sidebar-label">{ui.filesAndLinksLabel}</h2>
                {project.files.map((file) => (
                  <a
                    href={file.href}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-ghost detail-file-link"
                    key={file.href}
                  >
                    {file.label}
                  </a>
                ))}
              </div>
            )}
          </aside>
        </div>
      </div>
    </main>
  );
}

function ProjectPlaceholder() {
  return (
    <svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <rect x="8" y="14" width="48" height="36" rx="4" stroke="currentColor" strokeWidth="2" />
      <circle cx="22" cy="26" r="5" stroke="currentColor" strokeWidth="2" />
      <path
        d="M8 40l14-10 10 8 8-6 14 12"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function App() {
  usePageEffects();

  return (
    <>
      <Navigation />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/mechanical" element={<FilteredProjectPage type="mechanical" />} />
        <Route path="/software" element={<FilteredProjectPage type="software" />} />
        <Route path="/academic" element={<FilteredProjectPage type="academic" />} />
        <Route path="/certificates" element={<CertificatesPage />} />
        <Route path="/project/:id" element={<ProjectDetailPage />} />
        <Route path="*" element={<HomePage />} />
      </Routes>
      <Footer />
    </>
  );
}
