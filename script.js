document.addEventListener('DOMContentLoaded', () => {
  const navToggle = document.querySelector('.nav-toggle');
  const nav = document.querySelector('.site-nav');
  const yearSpan = document.getElementById('year');
  if (yearSpan) yearSpan.textContent = new Date().getFullYear();

  if (navToggle && nav) {
    const setOpen = open => {
      nav.classList.toggle('is-open', open);
      navToggle.setAttribute('aria-expanded', String(open));
    };
    navToggle.addEventListener('click', () => setOpen(!nav.classList.contains('is-open')));
    nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => setOpen(false)));
    document.addEventListener('keydown', e => { if (e.key === 'Escape') setOpen(false); });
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
