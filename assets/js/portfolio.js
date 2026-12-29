const header = document.querySelector('.site-header');
const menuButton = header?.querySelector('.menu-toggle');
const nav = header?.querySelector('.nav-links');

if (menuButton && nav) {
  const narrow = window.matchMedia('(max-width: 42rem)');
  function updateMenu(open) {
    nav.hidden = narrow.matches && !open;
    menuButton.setAttribute('aria-expanded', String(narrow.matches && open));
  }

  header.dataset.menuReady = '';
  updateMenu(false);
  narrow.addEventListener('change', () => updateMenu(false));
  menuButton.addEventListener('click', () => updateMenu(nav.hidden));
  header.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menuButton.getAttribute('aria-expanded') === 'true') {
      updateMenu(false);
      menuButton.focus();
    }
  });
  nav.querySelectorAll('a[href*="#"]').forEach((link) => link.addEventListener('click', () => {
    if (!narrow.matches) return;
    updateMenu(false);
    const target = new URL(link.href);
    if (target.pathname !== location.pathname) return;
    const section = document.getElementById(target.hash.slice(1));
    section?.setAttribute('tabindex', '-1');
    section?.focus({ preventScroll: true });
  }));
}

document.querySelectorAll('[data-walkthrough]').forEach((walkthrough) => {
  const panels = Array.from(walkthrough.querySelectorAll('.walkthrough-panel'));
  const tablist = document.createElement('div');
  tablist.setAttribute('role', 'tablist');
  tablist.setAttribute('aria-label', 'Workflow views');
  const tabs = panels.map((panel) => {
    const tab = document.createElement('button');
    tab.type = 'button';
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
    tabs.forEach((tab, position) => {
      const active = position === index;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
      panels[position].hidden = !active;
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
  select(0);
});
