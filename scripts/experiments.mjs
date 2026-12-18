function selector(title, labels, demo = 1) {
  const buttons = labels.map((label, i) =>
    `<button type="button" data-choice="${i}" aria-pressed="${i === 0}"${i === demo ? ' data-try' : ''}>${label}</button>`
  );
  return `<fieldset><legend>${title}</legend><div class="choices">${buttons.join('')}</div></fieldset>`;
}

function outcome() {
  return '<div class="note lab-verdict" aria-live="polite" aria-atomic="true" data-out></div>';
}

function customerDesk(es) {
  const records = [
    ['Orbe Ind.', 'Orbe Industrial', 'A-14', 'A-14',
      es ? 'El directorio reconoce la abreviatura y coincide la sucursal.' : 'The directory recognizes the abbreviation and the branch matches.'],
    ['Nival Norte', 'Nival Sur', 'N-09', 'S-09',
      es ? 'Los nombres se parecen, pero las sucursales son distintas. Conviene revisar la ficha.' : 'The names look alike, but the branches differ. Flag this record for review.'],
    ['Taller Marea', 'Marea Works', 'M-32', 'M-32',
      es ? 'Un cambio de nombre documentado vincula ambos nombres a la misma sucursal.' : 'A documented name change ties both names to the same branch.'],
  ];
  const pairs = records.map(([source, target, a, b, clue], i) => `
    <div data-view data-summary="${source}" ${i ? 'hidden' : ''}>
      <dl class="lab-pair">
        <dt>${es ? 'Ficha histórica' : 'Historical record'}</dt>
        <dd>${source} <code>${a}</code></dd>
        <dt>${es ? 'Empresa sugerida' : 'Suggested company'}</dt>
        <dd>${target} <code>${b}</code></dd>
      </dl>
      <p class="note">${clue}</p>
    </div>`);
  const queue = records.map(([name]) => `<li>${name}<strong data-status></strong></li>`);
  return `<div class="lab-grid">
    <div class="controls">
      ${selector(es ? 'Compara los nombres y las sucursales' : 'Compare names and branches', ['A-14', 'N-09', 'M-32'])}
      ${pairs.join('')}
      <div class="choices">
        <button type="button" data-decision="link" aria-pressed="false">${es ? 'Vincular' : 'Link company'}</button>
        <button type="button" data-decision="hold" aria-pressed="false">${es ? 'Dejar en revisión' : 'Hold for review'}</button>
      </div>
    </div>
    <div class="readout">
      <p class="result">${es ? 'Historiales de clientes' : 'Customer histories'}</p>
      <ul class="lab-queue">${queue.join('')}</ul>
      ${outcome()}
    </div>
  </div>`;
}

function scanner(es) {
  const fields = es ? ['Orden', 'Pieza', 'Lote', 'Unidades'] : ['Order', 'Part', 'Batch', 'Units'];
  const values = ['B-024', 'AX-17', 'R-108', '12'];
  const modes = [
    [es ? 'Rápida' : 'Fast', 2, null, es ? 'Falta la línea del lote.' : 'The batch line is missing.'],
    [es ? 'Alto contraste' : 'High contrast', 2, 'R-188', es ? 'El lote tiene un dígito incorrecto.' : 'One digit in the batch code is wrong.'],
    [es ? 'Con detalle' : 'Fine detail', -1, null, es ? 'Puedes revisar el documento completo.' : 'You can review the complete document.'],
  ];
  const slip = (error, reading) => fields.map((label, i) => {
    const value = i !== error ? values[i] : reading ?? (es ? 'Sin leer' : 'Missing');
    return `<li${i === error ? ' class="lab-flag"' : ''}><span>${label}</span><strong>${value}</strong></li>`;
  }).join('');
  const views = modes.map(([, error, reading, clue], i) => {
    const count = error === -1 ? 4 : 3;
    const summary = es ? `${count} de 4 campos coinciden. ${clue}` : `${count} of 4 fields match. ${clue}`;
    return `<ul class="lab-slip" data-view data-summary="${summary}"${i ? ' hidden' : ''}>${slip(error, reading)}</ul>`;
  });
  return `${selector(es ? 'Elige cómo leer el comprobante' : 'Choose how to read the slip', modes.map(mode => mode[0]))}
  <div class="lab-grid lab-doc">
    <div class="controls">
      <p class="result">${es ? 'Comprobante original' : 'Original slip'}</p>
      <ul class="lab-slip">${slip()}</ul>
    </div>
    <div class="readout">
      <p class="result">${es ? 'Texto extraído' : 'Extracted text'}</p>
      ${views.join('')}
    </div>
  </div>
  ${outcome()}`;
}

function callDesk(es) {
  const steps = es ? [
    ['Agente', '«Te voy a pasar con soporte».'],
    ['Sistema', 'Solicita la transferencia a soporte.'],
    ['Interrupción', 'La persona vuelve a hablar.'],
    ['Central', 'Transferencia sin confirmar.', 'Llamada conectada con soporte.'],
  ] : [
    ['Agent', '“I’ll put you through to support.”'],
    ['System', 'Requests a transfer to support.'],
    ['Interruption', 'The caller starts speaking again.'],
    ['Switch', 'Transfer unconfirmed.', 'Call connected to support.'],
  ];
  const events = steps.map(([label, line, safe = line], i) => `
    <li data-stage data-line="${line}" data-safe="${safe}">
      <strong>${label}</strong><span data-message>${i === 0 ? line : '…'}</span>
    </li>`);
  return `<div class="lab-grid">
    <div class="controls">
      ${selector(es ? 'Modo de transferencia' : 'Transfer mode',
        es ? ['Interrumpible', 'Protegida'] : ['Interruptible', 'Protected'], -1)}
      <p class="note">${es ? 'Avanza por la llamada. Cambia de modo para ver qué ocurre si la persona habla durante la transferencia.' : 'Step through the call. Switch modes to see what happens when the caller speaks during the transfer.'}</p>
      <button type="button" data-step data-try>${es ? 'Siguiente evento' : 'Next event'}</button>
    </div>
    <div class="readout">
      <ol class="lab-track">${events.join('')}</ol>
      ${outcome()}
    </div>
  </div>`;
}

export function experiment(slug, es) {
  if (slug === 'migration') return customerDesk(es);
  if (slug === 'documents') return scanner(es);
  if (slug === 'voice') return callDesk(es);
  throw new Error('Unknown experiment');
}

// This function is serialized into the offline page. All inputs come from its fixed controls.
export function initExperiment(root, slug, es) {
  const all = key => Array.from(root.querySelectorAll('[data-' + key + ']'));
  const [output] = all('out');
  const choices = all('choice');
  const views = all('view');
  const decisions = all('decision');
  const stages = all('stage');
  const [advance] = all('step');
  let selected = 0;
  let step = 0;
  let history = views.map(() => -1);

  function customers() {
    const labels = es ? ['Vinculada', 'En revisión', 'Pendiente'] : ['Linked', 'In review', 'Pending'];
    const label = i => labels[history[i]] ?? labels[2];
    all('status').forEach((node, i) => { node.textContent = label(i); });
    decisions.forEach((btn, i) => btn.setAttribute('aria-pressed', history[selected] === i));
    const count = history.filter(state => state === 0).length;
    const measure = es ? 'fichas vinculadas' : 'records linked';
    output.textContent = `${views[selected].dataset.summary} · ${label(selected)}. ${count} / ${history.length} ${measure}.`;
  }

  function transfer() {
    const mode = selected ? 'safe' : 'line';
    const messages = all('message');
    stages.forEach((node, i) => {
      node.setAttribute('aria-current', i === step ? 'step' : 'false');
      messages[i].textContent = i <= step ? node.dataset[mode] : '…';
    });
    const last = step === stages.length - 1;
    advance.textContent = last ? (es ? 'Repetir llamada' : 'Replay call') : (es ? 'Siguiente evento' : 'Next event');
    const hints = es ? [
      'El agente anuncia la transferencia.',
      'La central aún no ha confirmado la conexión.',
      selected ? 'La acción sigue en curso.' : 'La interrupción detiene la acción.',
    ] : [
      'The agent announces the transfer.',
      'The switch has yet to confirm the connection.',
      selected ? 'The action continues.' : 'The interruption stops the action.',
    ];
    const hint = last ? stages[step].dataset[mode] : hints[step];
    output.textContent = `${step + 1} / ${stages.length} · ${hint}`;
  }

  function refresh() {
    choices.forEach((btn, i) => btn.setAttribute('aria-pressed', i === selected));
    views.forEach((node, i) => { node.hidden = i !== selected; });
    if (slug === 'migration') customers();
    if (slug === 'voice') transfer();
    if (slug === 'documents') output.textContent = views[selected].dataset.summary;
  }

  choices.forEach((btn, i) => btn.addEventListener('click', () => {
    selected = i;
    refresh();
  }));
  decisions.forEach((btn, i) => btn.addEventListener('click', () => {
    history = history.map((value, index) => index === selected ? i : value);
    refresh();
  }));
  if (advance) advance.addEventListener('click', () => {
    step = (step + 1) % stages.length;
    refresh();
  });
  refresh();
}

export const experimentStyles = `
.lab [hidden] { display: none !important; }
.lab .lab-verdict { margin-block-start: 1.25rem; color: var(--ink); }
.lab .lab-pair, .lab .lab-queue, .lab .lab-slip, .lab .lab-track { margin: 0; padding: 0; list-style: none; }
.lab .lab-pair dt { color: var(--muted); font-size: .875rem; }
.lab .lab-pair dd, .lab .lab-queue li, .lab .lab-slip li {
  display: flex; flex-wrap: wrap; justify-content: space-between; align-items: baseline; gap: .25rem .75rem;
}
.lab .lab-pair dd { margin: 0; font-weight: 650; }
.lab .lab-pair dd + dt { margin-block-start: .875rem; }
.lab .lab-pair code { color: var(--accent); font-family: var(--mono); }
.lab .lab-pair + .note { margin-block-start: .875rem; }
.lab .lab-queue li { padding-block: .75rem; border-block-end: 1px solid var(--line); }
.lab .lab-queue strong { color: var(--accent); }
.lab .lab-doc { margin-block-start: 1.5rem; }
.lab .lab-slip {
  padding-block: .75rem; border-block: 1px dashed var(--line); font-family: var(--mono);
}
.lab .lab-slip li { padding: .5rem .25rem; }
.lab .lab-slip strong { letter-spacing: .025em; }
.lab .lab-slip .lab-flag { color: var(--accent); outline: 1px dashed currentColor; }
.lab .lab-track { padding-inline-start: .5rem; }
.lab .lab-track li {
  position: relative; padding: 0 0 1.125rem 1.75rem; border-inline-start: 1px solid var(--line);
}
.lab .lab-track li:last-child { padding-bottom: 0; border-color: transparent; }
.lab .lab-track li::before {
  content: ''; position: absolute; inset: .4rem auto auto -.375rem; width: .75rem; height: .75rem;
  border-radius: 50%; background: var(--paper); border: 2px solid var(--muted); box-sizing: border-box;
}
.lab .lab-track li[aria-current="step"]::before { background: var(--accent); border-color: var(--accent); }
.lab .lab-track li[aria-current="step"] strong { color: var(--accent); }
.lab .lab-track span { display: block; color: var(--muted); }
`;
