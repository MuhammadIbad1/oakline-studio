/**
 * Oakline Studio — Interactive UI & Motion Controller
 * Pure Vanilla JavaScript (zero frameworks).
 */

document.addEventListener('DOMContentLoaded', () => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    initNavbar();
    initHeroScreens();
    initLightbox();
    initProjectFilters();
    initProjectModal();
    initResearchTabs();
    initTestimonials();
    initFaqAccordion();
    initRevealObserver(reducedMotion);
    initForms();
});

/* --------------------------------------------------------------------------
   1. Sticky Navbar & Mobile Menu
   -------------------------------------------------------------------------- */
function initNavbar() {
    const nav = document.getElementById('site-navbar');
    const toggle = document.getElementById('mobile-menu-btn');
    const drawer = document.getElementById('mobile-menu-drawer');

    if (nav) {
        const updateScroll = () => {
            nav.classList.toggle('is-scrolled', window.scrollY > 48);
        };
        window.addEventListener('scroll', updateScroll, { passive: true });
        updateScroll();
    }

    if (toggle && drawer) {
        const setOpen = (open) => {
            drawer.classList.toggle('hidden', !open);
            toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
        };

        toggle.addEventListener('click', () => {
            const isOpen = toggle.getAttribute('aria-expanded') === 'true';
            setOpen(!isOpen);
        });

        drawer.querySelectorAll('a').forEach((link) => {
            link.addEventListener('click', () => setOpen(false));
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') setOpen(false);
        });
    }
}

/* --------------------------------------------------------------------------
   2. Hero 5-Screen Switcher (Manual Only — No Auto-Run Timer)
   -------------------------------------------------------------------------- */
function initHeroScreens() {
    const hero = document.getElementById('hero');
    const bgLayers = Array.from(document.querySelectorAll('[data-hero-bg]'));
    const slideLayers = Array.from(document.querySelectorAll('[data-hero-slide]'));
    const tabBtns = Array.from(document.querySelectorAll('[data-hero-tab]'));
    const prevBtn = document.getElementById('hero-prev-btn');
    const nextBtn = document.getElementById('hero-next-btn');
    const slideBackBtn = document.getElementById('hero-panel-back');

    if (!hero || slideLayers.length === 0) return;

    let current = 0;

    const goToSlide = (nextIdx) => {
        current = (nextIdx + slideLayers.length) % slideLayers.length;

        bgLayers.forEach((el, i) => el.classList.toggle('is-active', i === current));
        slideLayers.forEach((el, i) => {
            const active = i === current;
            el.classList.toggle('is-active', active);
            el.setAttribute('aria-hidden', active ? 'false' : 'true');
        });

        tabBtns.forEach((btn, i) => {
            const active = i === current;
            btn.setAttribute('aria-selected', active ? 'true' : 'false');
            btn.className = active
                ? 'rounded-full bg-offwhite px-3.5 py-1.5 text-xs font-semibold text-ink shadow-sm transition duration-300'
                : 'rounded-full px-3.5 py-1.5 text-xs font-medium text-offwhite/85 transition duration-300 hover:bg-white/15 hover:text-offwhite';
        });
    };

    prevBtn?.addEventListener('click', () => goToSlide(current - 1));
    nextBtn?.addEventListener('click', () => goToSlide(current + 1));
    slideBackBtn?.addEventListener('click', () => goToSlide(0));

    tabBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
            const idx = Number(btn.dataset.heroTab);
            if (!Number.isNaN(idx)) goToSlide(idx);
        });
    });

    document.addEventListener('keydown', (e) => {
        const activeTag = document.activeElement?.tagName;
        if (activeTag === 'INPUT' || activeTag === 'TEXTAREA' || activeTag === 'SELECT') return;
        if (window.scrollY > window.innerHeight * 0.85) return;

        if (e.key === 'ArrowRight') {
            goToSlide(current + 1);
        } else if (e.key === 'ArrowLeft') {
            goToSlide(current - 1);
        }
    });

    goToSlide(0);
}

/* --------------------------------------------------------------------------
   3. Interior Lightbox Modal (Slide 2 Thumbnail)
   -------------------------------------------------------------------------- */
function initLightbox() {
    const modal = document.getElementById('film-lightbox');
    const closeBtn = document.getElementById('lightbox-close');
    const openBtns = document.querySelectorAll('[data-open-lightbox]');
    if (!modal) return;

    const openModal = () => {
        modal.classList.remove('hidden');
        modal.classList.add('flex');
        document.body.style.overflow = 'hidden';
        closeBtn?.focus();
    };

    const closeModal = () => {
        modal.classList.add('hidden');
        modal.classList.remove('flex');
        document.body.style.overflow = '';
    };

    openBtns.forEach((b) => b.addEventListener('click', openModal));
    closeBtn?.addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => {
        if (e.target === modal) closeModal();
    });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !modal.classList.contains('hidden')) closeModal();
    });
}

/* --------------------------------------------------------------------------
   4. Featured Projects Category Filter
   -------------------------------------------------------------------------- */
function initProjectFilters() {
    const buttons = Array.from(document.querySelectorAll('.project-filter-btn'));
    const cards = Array.from(document.querySelectorAll('.project-card'));
    if (!buttons.length || !cards.length) return;

    buttons.forEach((btn) => {
        btn.addEventListener('click', () => {
            const filter = btn.dataset.filter || 'all';

            buttons.forEach((b) => {
                const active = b === btn;
                b.setAttribute('aria-pressed', active ? 'true' : 'false');
                b.className = active
                    ? 'project-filter-btn rounded-full bg-[#0E0E0E] px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#F7F4EF] transition duration-300'
                    : 'project-filter-btn rounded-full border border-[#0E0E0E]/15 bg-white/60 px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#0E0E0E]/75 transition duration-300 hover:border-[#0E0E0E] hover:text-[#0E0E0E]';
            });

            cards.forEach((card) => {
                const match = filter === 'all' || card.dataset.category === filter;
                card.classList.toggle('hidden', !match);
            });
        });
    });
}

/* --------------------------------------------------------------------------
   5. Featured Project Case Study Modal Screen
   -------------------------------------------------------------------------- */
function initProjectModal() {
    const modal = document.getElementById('project-detail-modal');
    const closeBtn = document.getElementById('pm-close');
    const triggers = document.querySelectorAll('[data-project-key]');
    if (!modal || !triggers.length) return;

    const specs = {
        alder: {
            title: 'Alder Creek Pavilion',
            category: 'Residential',
            meta: 'Hood River, Oregon · 2026',
            area: '3,400 sq ft',
            carbon: 'Net-Positive (-18 kgCO2e/m2)',
            system: 'Glulam Douglas Fir + Basalt Plinth',
            image: 'assets/images/project-01.jpg',
            alt: 'Meadow Timber Pavilion overlooking a planted courtyard pond',
            summary: 'Anchored lightly beside a spring-fed bioswale pond, deep timber overhangs shelter seamless floor-to-ceiling glazing while passive stack ventilation cools the living volume naturally.',
        },
        fernhill: {
            title: 'Fernhill Civic Library',
            category: 'Cultural',
            meta: 'Bellingham, WA · 2025',
            area: '18,200 sq ft',
            carbon: 'ILFI Zero Carbon Certified',
            system: 'FSC Cross-Laminated Timber + Living Roof',
            image: 'assets/images/project-02.jpg',
            alt: 'Hillside Timber and Glass Public Library with green roof',
            summary: 'A public reading room tucked under an accessible native meadow roof that captures 92% of winter storm runoff and frames panoramic views across the valley.',
        },
        solstice: {
            title: 'Solstice Cliff House',
            category: 'Residential',
            meta: 'Big Sur, California · 2025',
            area: '4,850 sq ft',
            carbon: 'Passive House Plus',
            system: 'Dry-Stacked Limestone + Cantilevered Steel/Timber',
            image: 'assets/images/project-03.jpg',
            alt: 'Cantilevered dry-stone villa overlooking coastal horizon at sunset',
            summary: 'Quarried coastal stone thermal walls temper salt-air temperature swings while an infinity catchment basin acts as both fire reserve and evening sky mirror.',
        },
        kestrel: {
            title: 'Kestrel Timber Commons',
            category: 'Commercial',
            meta: 'Portland, Oregon · 2024',
            area: '46,000 sq ft',
            carbon: '58% Lower Embodied Carbon',
            system: '5-Story Mass Timber Post-and-Beam',
            image: 'assets/images/project-04.jpg',
            alt: 'Mass timber and glass office building with landscaped rooftop terraces',
            summary: 'A multi-tenant creative workplace crowned by terraced native gardens, acoustic cedar baffles, and automated exterior timber louvers.',
        },
        juniper: {
            title: 'Juniper Atrium Residence',
            category: 'Residential',
            meta: 'Santa Fe, New Mexico · 2024',
            area: '3,120 sq ft',
            carbon: '100% Off-Grid Microgrid',
            system: 'Lime-Plastered Adobe + Red Cedar Louvers',
            image: 'assets/images/project-05.jpg',
            alt: 'Sun-drenched minimalist courtyard with mature olive tree and timber louvers',
            summary: 'Organized inward around a sheltered olive tree atrium, deep slatted cedar screens filter high desert glare into calm diurnal light patterns.',
        },
        basalt: {
            title: 'Basalt Basin Gallery',
            category: 'Cultural',
            meta: 'Bend, Oregon · 2023',
            area: '11,400 sq ft',
            carbon: 'LEED Platinum Target',
            system: 'Honed Travertine + North-Lit Sawtooth Roof',
            image: 'assets/images/project-06.jpg',
            alt: 'Minimalist travertine limestone and warm oak art museum pavilion',
            summary: 'North-facing clerestory monitors bathe raw stone walls in museum-grade diffused daylight without direct UV exposure on exhibited works.',
        },
    };

    const open = (key) => {
        const p = specs[key];
        if (!p) return;
        document.getElementById('pm-category').textContent = p.category;
        document.getElementById('pm-title').textContent = p.title;
        document.getElementById('pm-meta').textContent = p.meta;
        document.getElementById('pm-area').textContent = p.area;
        document.getElementById('pm-carbon').textContent = p.carbon;
        document.getElementById('pm-system').textContent = p.system;
        document.getElementById('pm-summary').textContent = p.summary;
        const img = document.getElementById('pm-img');
        img.src = p.image;
        img.alt = p.alt;

        modal.classList.remove('hidden');
        modal.classList.add('flex');
        document.body.style.overflow = 'hidden';
        closeBtn?.focus();
    };

    const close = () => {
        modal.classList.add('hidden');
        modal.classList.remove('flex');
        document.body.style.overflow = '';
    };

    triggers.forEach((btn) => {
        btn.addEventListener('click', () => open(btn.dataset.projectKey));
    });
    closeBtn?.addEventListener('click', close);
    modal.addEventListener('click', (e) => {
        if (e.target === modal) close();
    });
    modal.querySelector('[data-pm-cta]')?.addEventListener('click', close);
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !modal.classList.contains('hidden')) close();
    });
}

/* --------------------------------------------------------------------------
   6. Research Specification Tabs (Envelope / Timber / Solar Loop)
   -------------------------------------------------------------------------- */
function initResearchTabs() {
    const tabs = Array.from(document.querySelectorAll('[data-spec-tab]'));
    const panels = Array.from(document.querySelectorAll('[data-spec-panel]'));
    if (!tabs.length || !panels.length) return;

    tabs.forEach((tab) => {
        tab.addEventListener('click', () => {
            const target = tab.dataset.specTab;
            tabs.forEach((t) => {
                const active = t === tab;
                t.setAttribute('aria-selected', active ? 'true' : 'false');
                t.className = active
                    ? 'rounded-full bg-ink px-4 py-2 text-xs font-semibold text-offwhite transition'
                    : 'rounded-full border border-ink/15 bg-offwhite/70 px-4 py-2 text-xs font-semibold text-ink/75 transition hover:border-ink';
            });
            panels.forEach((p) => {
                p.classList.toggle('hidden', p.dataset.specPanel !== target);
            });
        });
    });
}

/* --------------------------------------------------------------------------
   7. Testimonials Carousel
   -------------------------------------------------------------------------- */
function initTestimonials() {
    const slides = Array.from(document.querySelectorAll('[data-testimonial]'));
    const dots = Array.from(document.querySelectorAll('[data-testimonial-dot]'));
    const prev = document.getElementById('testimonial-prev');
    const next = document.getElementById('testimonial-next');
    if (!slides.length) return;

    let idx = 0;

    const show = (nextIdx) => {
        idx = (nextIdx + slides.length) % slides.length;
        slides.forEach((el, i) => el.classList.toggle('hidden', i !== idx));
        dots.forEach((dot, i) => {
            const active = i === idx;
            dot.setAttribute('aria-current', active ? 'true' : 'false');
            dot.className = active
                ? 'h-2 w-8 rounded-full bg-[#0E0E0E] transition-all duration-300'
                : 'h-2 w-2 rounded-full bg-[#B8A590]/60 transition-all duration-300 hover:bg-[#0E0E0E]/60';
        });
    };

    prev?.addEventListener('click', () => show(idx - 1));
    next?.addEventListener('click', () => show(idx + 1));
    dots.forEach((dot, i) => dot.addEventListener('click', () => show(i)));
    show(0);
}

/* --------------------------------------------------------------------------
   8. Commission Scope FAQ Accordion
   -------------------------------------------------------------------------- */
function initFaqAccordion() {
    const buttons = Array.from(document.querySelectorAll('[data-faq-btn]'));
    if (!buttons.length) return;

    buttons.forEach((btn) => {
        btn.addEventListener('click', () => {
            const expanded = btn.getAttribute('aria-expanded') === 'true';
            const panelId = btn.getAttribute('aria-controls');
            const panel = panelId ? document.getElementById(panelId) : null;
            const icon = btn.querySelector('[data-faq-icon]');
            btn.setAttribute('aria-expanded', expanded ? 'false' : 'true');
            panel?.classList.toggle('hidden', expanded);
            if (icon) icon.textContent = expanded ? '+' : '−';
        });
    });
}

/* --------------------------------------------------------------------------
   9. Reveal-on-Scroll via IntersectionObserver
   -------------------------------------------------------------------------- */
function initRevealObserver(reducedMotion) {
    const els = document.querySelectorAll('[data-reveal]');
    if (!els.length) return;

    if (reducedMotion || !('IntersectionObserver' in window)) {
        els.forEach((el) => el.classList.add('is-revealed'));
        return;
    }

    const observer = new IntersectionObserver(
        (entries, obs) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                entry.target.classList.add('is-revealed');
                obs.unobserve(entry.target);
            });
        },
        { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    els.forEach((el) => observer.observe(el));
}

/* --------------------------------------------------------------------------
   10. Contact & Newsletter Form Validation
   -------------------------------------------------------------------------- */
function initForms() {
    const contactForm = document.getElementById('oakline-contact-form');
    const contactStatus = document.getElementById('oakline-contact-status');

    if (contactForm && contactStatus) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const name = contactForm.querySelector('#c-name')?.value.trim() || '';
            const email = contactForm.querySelector('#c-email')?.value.trim() || '';
            const message = contactForm.querySelector('#c-message')?.value.trim() || '';

            const show = (ok, txt) => {
                contactStatus.className = ok
                    ? 'mb-6 rounded-2xl border border-[#B9793A]/40 bg-[#D9CBB8]/40 px-4 py-3 text-sm font-medium text-[#0E0E0E]'
                    : 'mb-6 rounded-2xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm font-medium text-rose-800';
                contactStatus.textContent = txt;
                contactStatus.classList.remove('hidden');
            };

            if (name.length < 2) {
                show(false, 'Please enter your full name.');
                return;
            }
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
                show(false, 'Please enter a valid email address.');
                return;
            }
            if (message.length < 10) {
                show(false, 'Please tell us a little about your site and scope (at least 10 characters).');
                return;
            }

            show(true, 'Thank you. Our studio directors have logged your inquiry (portfolio demo mode).');
            contactForm.reset();
        });
    }

    const newsForm = document.getElementById('oakline-newsletter-form');
    const newsStatus = document.getElementById('oakline-newsletter-status');
    if (newsForm && newsStatus) {
        newsForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const email = newsForm.querySelector('#n-email')?.value.trim() || '';
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
                newsStatus.textContent = 'Please provide a valid email address.';
                newsStatus.className = 'mt-2 text-xs text-rose-400';
                return;
            }
            newsStatus.textContent = 'Subscribed to Oakline Research notes (demo).';
            newsStatus.className = 'mt-2 text-xs text-[#D9CBB8]';
            newsForm.reset();
        });
    }
}
