const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const drawer = document.getElementById('mobileMenu');
const drawerButton = document.querySelector('[aria-controls="mobileMenu"]');

if (drawer && drawerButton && window.bootstrap?.Offcanvas) {
  const offcanvas = bootstrap.Offcanvas.getOrCreateInstance(drawer);
  drawer.addEventListener('show.bs.offcanvas', () => drawerButton.setAttribute('aria-expanded', 'true'));
  drawer.addEventListener('hidden.bs.offcanvas', () => drawerButton.setAttribute('aria-expanded', 'false'));
  drawer.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (event) => {
      const target = document.getElementById(link.hash.slice(1));
      if (!target || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      drawer.addEventListener('hidden.bs.offcanvas', () => {
        if (location.hash !== link.hash) history.pushState(null, '', link.hash);
        target.setAttribute('tabindex', '-1');
        queueMicrotask(() => {
          target.focus({ preventScroll: true });
          target.scrollIntoView({ behavior: reducedMotion.matches ? 'instant' : 'smooth' });
        });
      }, { once: true });
      offcanvas.hide();
    });
  });
}

if (document.body.classList.contains('portfolio-home')) {
  const links = [...document.querySelectorAll('[data-section-link], .site-jump a[href="#contact"], .drawer-links a[href="#contact"]')];
  const sections = [...document.querySelectorAll('main > .page-section, #contact')];
  let updatePending = false;

  function updateCurrentSection() {
    const header = document.querySelector('.navbar');
    const readingLine = header.offsetHeight + Math.min(150, innerHeight / 4);
    const current = sections.filter((section) => section.getBoundingClientRect().top <= readingLine).at(-1);
    const atBottom = Math.ceil(scrollY + innerHeight) >= document.documentElement.scrollHeight - 2;
    links.forEach((link) => {
      const section = atBottom ? 'contact' : current?.id;
      const about = section === 'skills' && link.hash === '#about';
      const work = section === 'projects' && link.hash === '#selected-work' && link.closest('.site-jump');
      if (link.hash === '#' + section || about || work) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
    updatePending = false;
  }

  function requestSectionUpdate() {
    if (updatePending) return;
    updatePending = true;
    requestAnimationFrame(updateCurrentSection);
  }

  window.addEventListener('scroll', requestSectionUpdate, { passive: true });
  window.addEventListener('resize', requestSectionUpdate);
  window.addEventListener('pageshow', requestSectionUpdate);

  if ('IntersectionObserver' in window) {
    const reveal = new IntersectionObserver((entries) => {
      entries.filter((entry) => entry.isIntersecting).forEach(({ target }) => {
        reveal.unobserve(target);
        if (reducedMotion.matches) return;
        target.classList.add('is-revealed');
        const card = target.querySelector('.timeline-card') || target;
        card.animate(
          [{ opacity: 0.68, translate: '0 0.45rem' }, { opacity: 1, translate: '0 0' }],
          { duration: 410, easing: 'cubic-bezier(0.2, 0.75, 0.25, 1)' },
        );
      });
    }, { threshold: 0.18 });
    document.querySelectorAll('.timeline-item, .portfolio-skill-card').forEach((item) => reveal.observe(item));
  }
}

document.querySelectorAll('.gallery-carousel').forEach((gallery) => {
  if (!window.bootstrap?.Carousel) return;
  const slides = [...gallery.querySelectorAll('.carousel-item')];
  const indicators = [...gallery.querySelectorAll('.carousel-indicators button')];
  const count = document.createElement('p');
  count.className = 'gallery-count';
  count.setAttribute('aria-live', 'polite');
  gallery.append(count);
  const counterLabel = (index) => 'Slide ' + (index + 1) + ' of ' + slides.length;

  function syncGallery(index) {
    slides.forEach((slide, position) => {
      slide.inert = position !== index;
      slide.setAttribute('aria-hidden', String(position !== index));
    });
    count.textContent = counterLabel(index);
  }

  indicators.forEach((indicator, index) => {
    const title = slides[index].querySelector('.gallery-slide-title')?.textContent.trim();
    indicator.setAttribute('aria-label', title ? counterLabel(index) + ' — ' + title : counterLabel(index));
  });
  gallery.addEventListener('slide.bs.carousel', (event) => {
    const outgoing = slides[event.from];
    if (outgoing.contains(document.activeElement)) gallery.focus({ preventScroll: true });
    outgoing.querySelectorAll('video').forEach((video) => video.pause());
  });
  gallery.addEventListener('slid.bs.carousel', (event) => syncGallery(event.to));
  syncGallery(slides.findIndex((slide) => slide.classList.contains('active')));
  gallery.dataset.enhanced = '';
  bootstrap.Carousel.getOrCreateInstance(gallery, { interval: false, touch: true });
});

document.querySelectorAll('[data-walkthrough]').forEach((walkthrough) => {
  const panels = Array.from(walkthrough.querySelectorAll('.walkthrough-panel'));
  const tablist = document.createElement('div');
  tablist.setAttribute('role', 'tablist');
  tablist.setAttribute('aria-label', 'Workflow views');
  const tabs = panels.map((panel) => {
    const tab = document.createElement('button');
    tab.type = 'button';
    tab.className = 'btn btn-outline-primary';
    tab.id = panel.id + '-tab';
    tab.textContent = panel.dataset.label;
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', panel.id);
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', tab.id);
    panel.tabIndex = 0;
    tablist.append(tab);
    return tab;
  });

  function select(index, focus = false) {
    const changed = tabs[index].getAttribute('aria-selected') === 'false';
    tabs.forEach((tab, position) => {
      const active = position === index;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
      panels[position].hidden = !active;
      panels[position].classList.toggle('is-switching', active && changed);
    });
    if (focus) tabs[index].focus();
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => select(index));
    tab.addEventListener('keydown', (event) => {
      const last = tabs.length - 1;
      const positions = {
        ArrowLeft: index === 0 ? last : index - 1,
        ArrowRight: index === last ? 0 : index + 1,
        Home: 0,
        End: last,
      };
      if (!Object.hasOwn(positions, event.key)) return;
      event.preventDefault();
      select(positions[event.key], true);
    });
  });

  walkthrough.prepend(tablist);
  walkthrough.dataset.ready = '';
  select(0);
});
