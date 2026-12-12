(() => {
  'use strict';
  const dialog = document.getElementById('citation-dialog');
  const code = document.getElementById('citation-text');
  const title = document.getElementById('citation-paper-title');
  const download = document.getElementById('download-citation');
  const copy = document.getElementById('copy-citation');
  const status = document.getElementById('citation-status');
  const heading = dialog?.querySelector('#citation-title');
  const hint = dialog?.querySelector('.citation-hint');
  if (!dialog || !code || !title || !download || !copy || !status) return;

  const papers = {
    software: { file: 'assets/citations/yin2026software.bib', doi: '10.5281/zenodo.20659293', type: 'misc', title: 'SCALE-SDM super-droplet tracking suite with forward/backward tracking and TPHT' },
    agu26: { file: 'assets/citations/yin2026agu.bib', type: 'misc', reference: 'AGU26 · A43B-04', title: document.getElementById('agu26-title')?.textContent.trim() },
    tpht: { file: 'assets/citations/yin2026tpht.bib', doi: '10.5194/gmd-19-9993-2026', title: 'A Lagrangian particle tracking framework for the super-droplet method in SCALE-SDM 5.2.6-2.3.1: implementation and computational evaluation' },
    entrainment: { file: 'assets/citations/yin2026entrainment.bib', doi: '10.1007/s00376-025-5043-z', title: 'Resolving Entrainment–Mixing in Marine Stratocumulus: The Role of LES Grid Resolution and Super-Droplet Number' },
    convergence: { file: 'assets/citations/yin2024convergence.bib', doi: '10.5194/gmd-17-5167-2024', title: 'Simulation of marine stratocumulus using the super-droplet method: numerical convergence and comparison to a double-moment bulk scheme using SCALE-SDM 5.2.6-2.3.1' }
  };
  const root = new URL('../', document.currentScript.src);
  const cache = new Map();
  let activeTrigger = null;
  let requestNumber = 0;
  const message = (key) => {
    const lang = document.documentElement.dataset.language || 'en';
    return window.researchUpdatesCopy?.[lang]?.[key] || window.researchUpdatesCopy?.en?.[key] || '';
  };

  function updateDialogLabels() {
    const conference = activeTrigger?.dataset.citation === 'agu26';
    if (activeTrigger?.dataset.citation === 'software') {
      heading.textContent = message('softwareCitationTitle');
      hint.textContent = message('softwareCitationHint');
      return;
    }
    if (heading) heading.textContent = message(conference ? 'aguCitationTitle' : 'citationTitle');
    if (hint) hint.textContent = message(conference ? 'aguCitationHint' : 'citationHint');
  }

  document.querySelectorAll('[data-citation]').forEach((button) => {
    const paper = papers[button.dataset.citation];
    if (!paper) return;
    button.addEventListener('click', async () => {
      activeTrigger = button;
      const request = ++requestNumber;
      title.textContent = paper.title;
      updateDialogLabels();
      code.textContent = paper.reference || `DOI: ${paper.doi}`;
      download.href = new URL(paper.file, root).href;
      copy.disabled = true;
      status.textContent = '';
      dialog.showModal();
      try {
        let text = cache.get(paper.file);
        if (!text) {
          const response = await fetch(new URL(paper.file, root));
          if (!response.ok) throw new Error('Citation unavailable');
          text = await response.text();
          const entry = text.trim().match(/^@(article|misc)\s*\{/i);
          if (entry?.[1].toLowerCase() !== (paper.type || 'article')) throw new Error('Invalid citation');
          cache.set(paper.file, text);
        }
        if (request !== requestNumber || !dialog.open) return;
        code.textContent = text;
        copy.disabled = false;
      } catch {
        if (request === requestNumber && dialog.open) status.textContent = message('citationDownload');
      }
    });
  });

  copy.addEventListener('click', async () => {
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
      await navigator.clipboard.writeText(code.textContent);
      status.textContent = message('citationCopied');
    } catch {
      const selection = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents(code);
      selection?.removeAllRanges();
      selection?.addRange(range);
      status.textContent = message('citationCopyFailed');
    }
  });

  dialog.addEventListener('close', () => {
    requestNumber += 1;
    status.textContent = '';
    activeTrigger?.focus();
  });
  document.addEventListener('site:languagechange', () => {
    status.textContent = '';
    if (dialog.open) updateDialogLabels();
  });
})();
