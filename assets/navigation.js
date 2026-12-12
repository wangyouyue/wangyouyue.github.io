(() => {
  const header = document.querySelector('header');
  const more = document.querySelector('#more-trigger');
  const compact = matchMedia('(max-width: 900px)');
  const hover = matchMedia('(hover: hover) and (pointer: fine)');
  let active, timeout;

  function close(restore = false) {
    clearTimeout(timeout);
    if (!active) return;
    const { trigger, panel } = active;
    active = null;
    panel.hidden = true;
    trigger.setAttribute('aria-expanded', 'false');
    if (restore) trigger.focus();
  }

  function open(trigger, panel, pinned) {
    close();
    active = { trigger, panel, pinned };
    trigger.setAttribute('aria-expanded', 'true');
    panel.hidden = false;
    const box = trigger.getBoundingClientRect();
    const middle = box.left + (box.width - panel.offsetWidth) / 2;
    panel.style.left = Math.max(10, Math.min(middle, header.clientWidth - panel.offsetWidth - 10)) + 'px';
  }

  for (const trigger of [document.querySelector('#research-trigger'), more]) {
    const panel = document.getElementById(trigger.getAttribute('aria-controls'));
    trigger.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey) return;
      event.preventDefault();
      if (active?.trigger === trigger && active.pinned) return close(true);
      open(trigger, panel, true);
      if (event.detail === 0) panel.querySelector('a').focus();
    });
    trigger.addEventListener('keydown', event => {
      if (event.key !== 'ArrowDown' && event.key !== ' ') return;
      event.preventDefault();
      open(trigger, panel, true);
      panel.querySelector('a').focus();
    });
    trigger.addEventListener('pointerenter', e => {
      if (hover.matches && e.pointerType === 'mouse' && trigger !== more && active?.trigger !== trigger) {
        open(trigger, panel, false);
      }
    });
    for (const node of [trigger, panel]) {
      node.addEventListener('pointerenter', () => clearTimeout(timeout));
      node.addEventListener('pointerleave', () => {
        if (active?.trigger === trigger && !active.pinned) timeout = setTimeout(close, 240);
      });
    }
    panel.addEventListener('click', () => close());
  }
  function dismiss(event) {
    if (active && !active.panel.contains(event.target) && !active.trigger.contains(event.target)) close();
  }
  document.addEventListener('pointerdown', dismiss);
  document.addEventListener('focusin', dismiss);
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') close(true);
  });
  function resize() {
    close();
    more.hidden = !compact.matches;
    header.classList.toggle('compact', compact.matches);
  }
  window.addEventListener('resize', resize);
  resize();
})();
