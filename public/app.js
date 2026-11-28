const state = {
  catalog: null,
  selectedRibbon: '',
  nameText: '',
  selectedFlowers: [],
  pricing: {
    basePrice: 130,
    extraFlowersFee: 0,
    nameFee: 0,
    total: 130
  },
  flowerSelections: {}
};

const $ = (id) => document.getElementById(id);
const pesos = (value) => `₱${Number(value || 0).toFixed(2)}`;

function getPayload() {
  return {
    customization: {
      ribbonColor: state.selectedRibbon,
      nameText: state.nameText,
      selectedFlowers: state.selectedFlowers.map(({ flowerId, color }) => ({ flowerId, color }))
    }
  };
}

async function request(url, options = {}) {
  const response = await fetch(url, options);
  const data = await response.json();
  if (!response.ok) throw data;
  return data;
}

async function loadCatalog() {
  state.catalog = await request('/api/catalog');
  if (!state.catalog.ribbons.some(r=>r.name===state.selectedRibbon && r.stock>0) && state.catalog.ribbons.length) {
    const availableRibbon = state.catalog.ribbons.find((item) => item.stock > 0) || state.catalog.ribbons[0];
    state.selectedRibbon = availableRibbon.name;
  }
  renderRibbonOptions();
  renderFlowerCards();
  renderSummary();
}

function renderRibbonOptions() {
  const wrap = $('ribbonOptions');
  wrap.innerHTML = '';
  $('ribbonStockNote').textContent = 'Ribbon stock updates after each order';

  state.catalog.ribbons.forEach((ribbon) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `ribbon-option ${state.selectedRibbon === ribbon.name ? 'active' : ''}`;
    button.innerHTML = `
      <span class="color-dot" style="background:${ribbon.hex}"></span>
      <span class="option-copy">
        <strong>${ribbon.name}</strong>
        <span>${ribbon.stock} available</span>
      </span>
    `;
    button.disabled = ribbon.stock < 1;
    button.addEventListener('click', () => {
      state.selectedRibbon = ribbon.name;
      renderRibbonOptions();
      renderLiveBouquet();
      updatePricing();
    });
    wrap.appendChild(button);
  });
}

function flowerArt(flower, color) {
  const id = flower.id;
  const c = color.hex;
  const petal = (x,y,rx,ry,angle=0) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" transform="rotate(${angle} ${x} ${y})" fill="${c}" fill-opacity=".83" stroke="#fff" stroke-opacity=".9" stroke-width="2"/><ellipse cx="${x-2}" cy="${y-3}" rx="${rx*.35}" ry="${ry*.35}" fill="white" opacity=".55"/>`;
  let heads='';
  const bloom=(x,y,r,n)=>{let out=''; for(let i=0;i<n;i++){let t=i*2*Math.PI/n;out+=petal(x+Math.sin(t)*r*.72,y-Math.cos(t)*r*.72,r*.43,r*.72,i*360/n);}return out+`<circle cx="${x}" cy="${y}" r="${r*.24}" fill="#e8bd54" stroke="#fff6bb" stroke-width="2"/>`;};
  let stems='<path d="M80 153 Q76 98 80 55" stroke="#80934b" stroke-width="5" fill="none"/><path d="M80 153 Q76 98 80 55" stroke="#c0c982" stroke-width="1.5" fill="none"/><ellipse cx="92" cy="102" rx="16" ry="6" transform="rotate(-35 92 102)" fill="#a3b56d" opacity=".85"/>';
  if(flower.type==='filler'){for(let i=0;i<5;i++){let x=48+i*16,y=40+Math.abs(2-i)*12;stems+=`<path d="M80 150 Q80 100 ${x} ${y}" stroke="#91a360" stroke-width="3" fill="none"/>`;heads+=bloom(x,y, id.includes('sprig')?8:11,5);}}
  else if(id.includes('tulip')||id.includes('calla')||id.includes('rosebud')){heads=petal(65,51,13,25,-24)+petal(94,51,13,25,24)+petal(80,48,14,27,0);}
  else if(id.includes('pair')||id.includes('cluster')){stems+='<path d="M80 150 L48 64 M80 150 L110 64" stroke="#91a360" stroke-width="3" fill="none"/>';heads=bloom(48,62,17,6)+bloom(110,62,17,6)+bloom(80,42,22,6);}
  else {let r=flower.type==='big'?33:23;heads=bloom(80,55,r,id.includes('sakura')?5:6);if(flower.type==='big'&&!id.includes('daisy'))heads+=bloom(80,55,r*.53,5);}
  return `<svg viewBox="0 0 160 165" role="img" aria-label="Illustration of ${flower.name} in ${color.name}" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="bg-${id}" x2="1" y2="1"><stop stop-color="#fff9e7"/><stop offset="1" stop-color="#f1e9f8"/></linearGradient></defs><rect width="160" height="165" rx="18" fill="url(#bg-${id})"/>${stems}${heads}</svg>`;
}

function renderFlowerCards() {
  const wrap = $('flowerGrid');
  wrap.innerHTML = '';

  state.catalog.flowers.filter(f => !state.filter || state.filter === "all" || f.type === state.filter).forEach((flower) => {
    if (!state.flowerSelections[flower.id]) {
      state.flowerSelections[flower.id] = flower.colors[0].name;
    }
    const selectedColorName = state.flowerSelections[flower.id];
    const selectedColor = flower.colors.find((item) => item.name === selectedColorName) || flower.colors[0];

    const card = document.createElement('div');
    card.className = 'flower-card';
    card.innerHTML = `
      <div class="flower-art">${flowerArt(flower, selectedColor)}</div>
      <div class="flower-top">
        <div class="flower-meta">
          <h4>${flower.name}</h4>
          <p>${flower.preview}</p>
        </div>
        <span class="badge">${flower.displayType}</span>
      </div>
      <div class="color-swatches"></div>
      <div class="color-caption">
        <span>${selectedColor.name}</span>
        <span>${selectedColor.stock} in stock</span>
      </div>
      <button class="secondary-btn" type="button">Add to bouquet</button>
    `;

    const swatches = card.querySelector('.color-swatches');
    flower.colors.forEach((color) => {
      const swatch = document.createElement('button');
      swatch.type = 'button';
      swatch.className = `color-swatch ${selectedColorName === color.name ? 'active' : ''}`;
      swatch.style.background = color.hex;
      swatch.title = `${color.name} · ${color.stock} available`;
      swatch.disabled = color.stock < 1;
      swatch.addEventListener('click', () => {
        state.flowerSelections[flower.id] = color.name;
        renderFlowerCards();
      });
      swatches.appendChild(swatch);
    });

    const addBtn = card.querySelector('.secondary-btn');
    addBtn.disabled = selectedColor.stock < 1;
    addBtn.addEventListener('click', () => addFlowerToBouquet(flower.id, selectedColor.name));

    wrap.appendChild(card);
  });
}

function getFlowerMeta(flowerId, colorName) {
  const flower = state.catalog.flowers.find((item) => item.id === flowerId);
  const color = flower.colors.find((item) => item.name === colorName);
  return {
    flowerId: flower.id,
    flowerName: flower.name,
    type: flower.type,
    color: color.name,
    hex: color.hex
  };
}

function addFlowerToBouquet(flowerId, colorName) {
  const available = state.catalog.flowers.find(f=>f.id===flowerId).colors.find(c=>c.name===colorName).stock;
  if(state.selectedFlowers.filter(f=>f.flowerId===flowerId && f.color===colorName).length >= available){showMessage("No more of this color available.", "error"); return;}
  if(state.selectedFlowers.length >= 100) return;
  state.selectedFlowers.push(getFlowerMeta(flowerId, colorName));
  renderSummary();
  updatePricing();
}

function removeFlower(index) {
  state.selectedFlowers.splice(index, 1);
  renderSummary();
  updatePricing();
}

function clearBouquet() {
  state.selectedFlowers = [];
  renderSummary();
  updatePricing();
}

function renderSummary() {
  renderLiveBouquet();
  const list = $('bouquetList');
  const selectedCount = state.selectedFlowers.length;
  const extras = state.selectedFlowers.slice(8);
  const extraSmall = extras.filter((item) => item.type !== 'big').length;
  const extraBig = extras.filter((item) => item.type === 'big').length;

  $('selectedFlowersCount').textContent = String(selectedCount);
  $('extraSmallCount').textContent = String(extraSmall);
  $('extraBigCount').textContent = String(extraBig);

  if (!selectedCount) {
    list.className = 'bouquet-list empty';
    list.innerHTML = 'No flowers selected yet.';
    return;
  }

  list.className = 'bouquet-list';
  list.innerHTML = '';
  state.selectedFlowers.forEach((item, index) => {
    const chip = document.createElement('div');
    chip.className = 'bouquet-chip';
    chip.innerHTML = `
      <span class="mini-dot" style="background:${item.hex}"></span>
      <span>${index < 8 ? 'Included' : 'Extra'} · ${item.flowerName} (${item.color})</span>
      <button class="remove-chip" type="button" aria-label="Remove flower">×</button>
    `;
    chip.querySelector('.remove-chip').addEventListener('click', () => removeFlower(index));
    list.appendChild(chip);
  });
}

let quoteVersion=0;
async function updatePricing() {
  const version=++quoteVersion;
  $("placeOrderBtn").disabled=true;
  state.nameText = $('nameText').value;
  const chargedLetters = state.nameText.replace(/\s+/g, '').length;
  $('nameChargeNote').textContent = `${chargedLetters} letter${chargedLetters === 1 ? '' : 's'} · ${pesos(chargedLetters * 5)} add-on`;

  try {
    const data = await request('/api/orders/calculate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(getPayload())
    });
    if(version!==quoteVersion) return;
    state.pricing = data.pricing;
    $("placeOrderBtn").disabled=false;
    showMessage('', '');
  } catch (error) {
    if(version!==quoteVersion) return;
    state.pricing = {
      basePrice: 130,
      extraFlowersFee: 0,
      nameFee: chargedLetters * 5,
      total: 130 + chargedLetters * 5
    };
    if (error && error.errors) {
      showMessage(error.errors[0], 'error');
    }
  }

  $('extraFlowersFee').textContent = pesos(state.pricing.extraFlowersFee);
  $('nameFee').textContent = pesos(state.pricing.nameFee);
  $('grandTotal').textContent = pesos(state.pricing.total);
}

function showMessage(message, type) {
  const box = $('formMessage');
  if (!message) {
    box.className = 'form-message hidden';
    box.textContent = '';
    return;
  }
  box.className = `form-message ${type}`;
  box.textContent = message;
}

function openConfirmation(order) {
  $('confirmTracking').textContent = order.trackingNumber;
  $('confirmTotal').textContent = pesos(order.pricing.grandTotal);
  $('confirmationModal').classList.remove('hidden');
}

function closeConfirmation() {
  $('confirmationModal').classList.add('hidden');
}

function resetCustomizerAfterOrder() {
  state.selectedFlowers = [];
  state.nameText = '';
  $('nameText').value = '';
  renderSummary();
}

async function placeOrder() {
  const button = $('placeOrderBtn');
  button.disabled = true;
  button.textContent = 'Placing order...';
  showMessage('', '');

  try {
    const data = await request('/api/orders/place', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(getPayload())
    });

    showMessage(data.message, 'success');
    openConfirmation(data.order);
    resetCustomizerAfterOrder();
    await loadCatalog();
    await updatePricing();
  } catch (error) {
    if (error && error.errors) {
      showMessage(error.errors.join(' '), 'error');
    } else {
      showMessage(error.error || 'Unable to place your order right now.', 'error');
    }
  } finally {
    button.disabled = state.selectedFlowers.length < 8;
    button.textContent = 'Proceed to Checkout';
  }
}

function registerEvents() {
  $('nameText').addEventListener('input', () => {renderLiveBouquet(); updatePricing();});
  $('flowerFilters').addEventListener('click', e => {if (!e.target.dataset.filter) return; state.filter=e.target.dataset.filter; for(const b of $('flowerFilters').querySelectorAll('button')) b.classList.toggle('active',b===e.target); renderFlowerCards();});
  $('clearBouquetBtn').addEventListener('click', clearBouquet);
  $('placeOrderBtn').addEventListener('click', placeOrder);
  $('closeModalBtn').addEventListener('click', closeConfirmation);
  $('continueShoppingBtn').addEventListener('click', closeConfirmation);
  $('confirmationModal').addEventListener('click', (event) => {
    if (event.target.id === 'confirmationModal') closeConfirmation();
  });
}

(async function init() {
  registerEvents();
  await loadCatalog();
  await updatePricing();
})();

function renderLiveBouquet(){
 const list=state.selectedFlowers.slice(0,100); const ribbon=state.catalog?.ribbons.find(r=>r.name===state.selectedRibbon)?.hex || '#f6bfd3';
 const stem=(f,i)=>{let angle=(i%9-4)*9; let row=Math.floor(i/9)%3; let petals=''; const r=f.type==='big'?15:f.type==='filler'?7:11;for(let j=0;j<5;j++){const a=j*Math.PI*2/5;petals+=`<ellipse cx="${100+Math.sin(a)*r}" cy="${85-row*12+Math.cos(a)*r}" rx="${r*.7}" ry="${r*.9}" fill="${f.hex}" stroke="white" stroke-width="1.5"/>`;}return `<g transform="rotate(${angle} 100 210)"><path d="M100 240 L100 ${85-row*12}" stroke="#779445" stroke-width="4"/>${petals}<circle cx="100" cy="${85-row*12}" r="4" fill="#e6b941"/></g>`;};
 const letters=($('nameText').value.match(/[a-z]/gi)||[]).slice(0,12);const beads=letters.map((l,i)=>`<circle cx="172" cy="${70+i*13}" r="8" fill="white" stroke="#d8cbb3"/><text x="172" y="${74+i*13}" font-size="10" text-anchor="middle">${l.toUpperCase()}</text>`).join('');
 $('liveBouquet').innerHTML=`<svg viewBox="0 0 200 270" role="img" aria-label="Your illustrative bouquet"><rect x="84" y="5" width="32" height="48" rx="15" fill="none" stroke="#92928a" stroke-width="7"/><circle cx="100" cy="58" r="12" fill="none" stroke="#92928a" stroke-width="5"/>${list.map(stem).join('')}${list.length?`<path d="M85 185 L115 185 L111 230 L89 230Z" fill="#f4efe5"/><path d="M100 200 Q40 157 42 200 Q50 225 100 202 Q160 157 158 200 Q150 225 100 202 L130 245 L112 249 L100 207 L85 249 L69 245Z" fill="${ribbon}" stroke="#fff"/><circle cx="100" cy="202" r="8" fill="${ribbon}"/>`:''}${beads}</svg>`;
}
