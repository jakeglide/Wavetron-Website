document.addEventListener('DOMContentLoaded', () => {
  const header = document.querySelector('.site-header');
  const navToggle = document.querySelector('.nav-toggle');
  const nav = document.querySelector('.site-nav');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Footer year
  document.querySelectorAll('.js-year').forEach(el => { el.textContent = new Date().getFullYear(); });

  // Header: transparent over the hero photo, solid white once scrolled (or while the mobile menu is open)
  const updateHeader = () => {
    const menuOpen = nav && nav.classList.contains('is-open');
    header.classList.toggle('is-solid', window.scrollY > 40 || menuOpen);
  };
  if (header) {
    updateHeader();
    window.addEventListener('scroll', updateHeader, { passive: true });
  }

  // Mobile navigation
  if (navToggle && nav) {
    const setOpen = open => {
      nav.classList.toggle('is-open', open);
      navToggle.setAttribute('aria-expanded', String(open));
      updateHeader();
    };
    navToggle.addEventListener('click', () => setOpen(!nav.classList.contains('is-open')));
    nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => setOpen(false)));
    document.addEventListener('keydown', e => { if (e.key === 'Escape') setOpen(false); });
  }

  // Home hero slideshow
  const slider = document.querySelector('.hero-slider');
  if (slider) {
    const slides = [...slider.querySelectorAll('.slide')];
    const dotsWrap = slider.querySelector('.slider-dots');
    const caption = slider.querySelector('.slide-caption');
    const INTERVAL = 6000;
    let current = 0;
    let timer = null;
    let paused = false;

    // Load the remaining photos after the page has rendered (first slide is set in the HTML)
    const loadSlide = slide => {
      if (slide.dataset.bg && !slide.style.backgroundImage) {
        slide.style.backgroundImage = `url('${slide.dataset.bg}')`;
      }
    };
    window.addEventListener('load', () => slides.forEach(loadSlide));

    const dots = slides.map((slide, i) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.setAttribute('aria-label', `Show photo ${i + 1}: ${slide.dataset.caption || ''}`);
      dot.addEventListener('click', () => { goTo(i); restart(); });
      dotsWrap.appendChild(dot);
      return dot;
    });

    const goTo = index => {
      current = (index + slides.length) % slides.length;
      loadSlide(slides[current]);
      slides.forEach((s, i) => {
        const active = i === current;
        s.classList.toggle('is-active', active);
        s.setAttribute('aria-hidden', String(!active));
      });
      dots.forEach((d, i) => d.setAttribute('aria-current', String(i === current)));
      if (caption) caption.textContent = slides[current].dataset.caption || '';
    };

    const stop = () => { clearInterval(timer); timer = null; };
    const start = () => {
      if (reduceMotion || paused || timer || slides.length < 2) return;
      timer = setInterval(() => goTo(current + 1), INTERVAL);
    };
    const restart = () => { stop(); start(); };

    slider.querySelector('.slider-prev').addEventListener('click', () => { goTo(current - 1); restart(); });
    slider.querySelector('.slider-next').addEventListener('click', () => { goTo(current + 1); restart(); });

    // Pause while the visitor is hovering or using the controls, and when the tab is hidden
    slider.addEventListener('mouseenter', () => { paused = true; stop(); });
    slider.addEventListener('mouseleave', () => { paused = false; start(); });
    slider.addEventListener('focusin', () => { paused = true; stop(); });
    slider.addEventListener('focusout', () => { paused = false; start(); });
    document.addEventListener('visibilitychange', () => { document.hidden ? stop() : start(); });

    slider.addEventListener('keydown', e => {
      if (e.key === 'ArrowLeft') { goTo(current - 1); }
      if (e.key === 'ArrowRight') { goTo(current + 1); }
    });

    // Swipe on touch screens
    let touchX = null;
    slider.addEventListener('touchstart', e => { touchX = e.touches[0].clientX; }, { passive: true });
    slider.addEventListener('touchend', e => {
      if (touchX === null) return;
      const dx = e.changedTouches[0].clientX - touchX;
      if (Math.abs(dx) > 50) { goTo(current + (dx < 0 ? 1 : -1)); restart(); }
      touchX = null;
    });

    goTo(0);
    start();
  }

  // Fade sections in as they scroll into view
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) { entry.target.classList.add('is-visible'); io.unobserve(entry.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach(el => io.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('is-visible'));
  }

  // Contact form: open the visitor's email app with a pre-filled subject and body.
  // A plain mailto: POST is unreliable across browsers, so build the link ourselves.
  const contactForm = document.querySelector('.contact-form[data-mailto]');
  if (contactForm) {
    contactForm.addEventListener('submit', e => {
      e.preventDefault();
      const val = name => (contactForm.elements[name]?.value || '').trim();
      const name = val('Name');
      const company = val('Company');
      const subject = `Website inquiry from ${name}${company ? ` (${company})` : ''}`;
      const body = [
        `Name: ${name}`,
        `Email: ${val('Email')}`,
        company ? `Company: ${company}` : null,
        '',
        val('Message')
      ].filter(line => line !== null).join('\n');
      window.location.href = `mailto:${contactForm.dataset.mailto}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    });
  }
});
