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
