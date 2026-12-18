export function formatSize(width, height, notation) {
  const dimension = n => {
    if (notation === 'inch') return n + '″';
    const ft = Math.floor(n / 12);
    return notation === 'feet' ? ft + '′ ' + n % 12 + '″' : ft + '/' + n % 12;
  };
  return dimension(width) + ' × ' + dimension(height);
}

export function compareShipment(source, saved) {
  return Object.keys(source).filter(key => source[key] !== saved[key]);
}

export function drawing(es) {
  const axis = (name, label, value, min, max) =>
    '<div class="dimension"><label for="' + name + '">' + label + '</label><output for="' + name + '">' + value + '″</output>' +
    '<input id="' + name + '" type="range" min="' + min + '" max="' + max + '" value="' + value + '"></div>';
  return `<div class="lab-grid">
    <div class="controls">
      <fieldset><legend>${es ? 'Formato de la orden' : 'Order notation'}</legend>
        <div class="choices">
          <button data-unit="slash" aria-pressed="true">${es ? 'Barras' : 'Slashes'}</button>
          <button data-unit="feet" data-try aria-pressed="false">${es ? 'Pies y pulgadas' : 'Feet and inches'}</button>
          <button data-unit="inch" aria-pressed="false">${es ? 'Pulgadas' : 'Inches'}</button>
        </div>
      </fieldset>
      ${axis('width', es ? 'Ancho en pulgadas' : 'Width in inches', 36, 24, 60)}
      ${axis('height', es ? 'Alto en pulgadas' : 'Height in inches', 84, 60, 96)}
      <p class="note">${es ? 'Cambia el formato sin mover los controles de medida. ¿Qué lector conserva el dibujo?' : 'Change notation without moving the sliders. Which reader keeps the sketch?'}</p>
    </div>
    <div class="readout blueprint">
      <svg viewBox="0 0 310 246" aria-hidden="true" fill="none" stroke="currentColor">
        <defs><pattern id="grid" width="14" height="14" patternUnits="userSpaceOnUse"><path d="M14 0H0V14" stroke-opacity=".13"/></pattern></defs>
        <rect width="310" height="246" fill="url(#grid)" stroke="none"/>
        <g data-frame>
          <rect data-outer fill="currentColor" fill-opacity=".06" stroke-width="2"/>
          <rect data-inner/><path data-brace stroke-dasharray="4 4"/>
          <path data-dimensions stroke-width="1"/>
          <g fill="currentColor" stroke="none" text-anchor="middle">
            <text data-wide y="15"></text><text data-tall y="133"></text>
          </g>
        </g>
      </svg>
      <div data-out aria-live="polite">
        <p class="result" data-size>3/0 × 7/0</p>
        <p class="note" data-readers></p>
      </div>
    </div>
  </div>`;
}

export function initDrawing(root, es, format) {
  const find = s => root.querySelector(s);
  const width = find('#width'), height = find('#height');
  const options = root.querySelectorAll('[data-unit]');
  let unit = 'slash';
  function render() {
    const w = Number(width.value), h = Number(height.value);
    const left = 140 - w, right = 140 + w, top = 130 - h, bottom = 130 + h;
    for (const [attr, inset] of [['outer', 0], ['inner', 6]]) {
      const rect = find('[data-' + attr + ']');
      for (const [k, v] of Object.entries({x:left+inset,y:top+inset,width:2*w-inset*2,height:2*h-inset*2})) rect.setAttribute(k,v);
    }
    find('[data-brace]').setAttribute('d', 'M'+(right-6)+' '+(top+6)+' L'+(left+6)+' 130 L'+(right-6)+' '+(bottom-6));
    const guide = 'M'+left+' '+(top-4)+'V20 M'+right+' '+(top-4)+'V20 M'+(left-5)+' 25H'+(right+5);
    find('[data-dimensions]').setAttribute('d',guide+' M'+(right+4)+' '+top+'h24 M'+(right+4)+' '+bottom+'h24 M'+(right+21)+' '+(top-4)+'V'+(bottom+4));
    find('[data-wide]').setAttribute('x',140);
    find('[data-tall]').setAttribute('x',right+48);
    find('[data-wide]').textContent = w+'″';
    find('[data-tall]').textContent = h+'″';
    for (const input of [width,height]) {
      find('output[for="'+input.id+'"]').textContent = input.value+'″';
      input.setAttribute('aria-valuetext',input.value+(es?' pulgadas':' inches'));
    }
    find('[data-size]').textContent = format(w, h, unit);
    find('[data-readers]').textContent = unit === 'slash'
      ? (es ? 'Ambos lectores generan el dibujo.' : 'Both readers produce the drawing.')
      : (es ? 'El lector anterior solo muestra el texto. El nuevo genera el dibujo.' : 'The old reader shows text only. The updated reader produces the drawing.');
  }
  for (const option of options) option.addEventListener('click', () => {
    unit = option.dataset.unit;
    for (const other of options) other.setAttribute('aria-pressed', String(other === option));
    render();
  });
  root.addEventListener('input',render);
  render();
}

export function freight(es) {
  const labels = es ? ['Referencia','Remitente','Destinatario','Peso'] : ['Reference','Shipper','Consignee','Weight'];
  const fields = ['ref','sender','receiver','weight'];
  return `<div class="lab-grid shipment">
    <div class="controls">
      <fieldset><legend>${es ? 'Elige una importación' : 'Choose an import'}</legend>
        <div class="choices">
          <button data-file="swap" aria-pressed="true">${es ? 'Roles invertidos' : 'Swapped roles'}</button>
          <button data-file="mass" aria-pressed="false" data-try>${es ? 'Peso incorrecto' : 'Wrong weight'}</button>
          <button data-file="clean" aria-pressed="false">${es ? 'Copia fiel' : 'Exact copy'}</button>
        </div>
      </fieldset>
      <p class="note">${es ? 'La referencia coincide en los tres escenarios. Revisa qué campos cambiaron al guardar el envío.' : 'The reference matches in all three scenarios. Check which fields changed when the shipment was saved.'}</p>
      <button data-repair>${es ? 'Corregir con el original' : 'Restore source values'}</button>
    </div>
    <div class="readout">
      <table><thead><tr><th>${es ? 'Campo' : 'Field'}</th><th>${es ? 'Origen' : 'Source'}</th><th>${es ? 'Guardado' : 'Saved'}</th></tr></thead>
      <tbody>${fields.map((key,i)=>'<tr data-field="'+key+'"><th scope="row">'+labels[i]+'</th><td></td><td></td></tr>').join('')}</tbody></table>
      <div data-out aria-live="polite"><p class="result"></p><p class="note"></p></div>
    </div>
  </div>`;
}

export function initFreight(root, es, compare) {
  const source = {ref:'PX-41',sender:'Marea',receiver:'Orbe',weight:'820 kg'};
  const files = {
    swap:{...source, sender:source.receiver, receiver:source.sender},
    mass:{...source,weight:'280 kg'},
    clean:{...source}
  };
  const repair = root.querySelector('[data-repair]');
  const options = root.querySelectorAll('[data-file]');
  const render = (key, fixed) => {
    const saved = fixed ? source : files[key];
    const changes = compare(source, saved);
    for (const option of options) option.setAttribute('aria-pressed',String(option.dataset.file === key));
    for (const row of root.querySelectorAll('[data-field]')) {
      const field = row.dataset.field;
      const cells = row.querySelectorAll('td');
      cells[0].textContent = source[field];
      cells[1].textContent = saved[field] + (changes.includes(field) ? ' ≠' : '');
      row.classList.toggle('mismatch',changes.includes(field));
    }
    repair.disabled = !changes.length;
    const status = es ? ['Los cuatro campos coinciden','El peso cambió','Dos roles invertidos'] : ['All four fields match','The weight changed','Two roles are reversed'];
    root.querySelector('.result').textContent = status[changes.length];
    root.querySelector('[data-out] .note').textContent = changes.length
      ? (es ? 'Retén el envío para revisión.' : 'Hold for review.')
      : (es ? 'El registro coincide. La vinculación al directorio comercial se revisa por separado.' : 'Record verified. Sales directory matching is a separate check.');
  };
  for (const option of options) option.addEventListener('click',()=>render(option.dataset.file,false));
  repair.addEventListener('click',()=>render(root.querySelector('[data-file][aria-pressed="true"]').dataset.file,true));
  render('swap',false);
}
