const http = require('http');
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const { URL } = require('url');

const PORT = process.env.PORT || 3000;
const PUBLIC_DIR = path.join(__dirname, 'public');
const DATA_FILE = path.join(__dirname, 'store-data.json');
const ORDERS_FILE = path.join(__dirname, 'orders.json');
const COBOL_EXEC = path.join(__dirname, 'backend', 'order');

const FLOWERS = [
  {
    id: 'blue-tulip-bud',
    name: 'Blue Tulip Bud',
    type: 'small',
    displayType: 'Small Flower',
    preview: 'Tulip-style bud for soft bouquets.',
    colors: [
      { name: 'Sky Blue', hex: '#8fc8ff' },
      { name: 'Baby Pink', hex: '#f8bedb' },
      { name: 'Lilac', hex: '#c7b3ff' }
    ]
  },
  {
    id: 'blush-rosebud',
    name: 'Blush Rosebud',
    type: 'small',
    displayType: 'Small Flower',
    preview: 'Classic rounded bud with a soft romantic look.',
    colors: [
      { name: 'Blush Pink', hex: '#f6c4d6' },
      { name: 'Cream White', hex: '#f8f4ea' },
      { name: 'Peach', hex: '#f5c1a7' }
    ]
  },
  {
    id: 'lavender-bloom',
    name: 'Lavender Bloom',
    type: 'small',
    displayType: 'Small Flower',
    preview: 'Cute floral accent with gentle petal layering.',
    colors: [
      { name: 'Lavender', hex: '#c7a7ff' },
      { name: 'Soft Violet', hex: '#af9df6' },
      { name: 'Pastel Pink', hex: '#f7bfd6' }
    ]
  },
  {
    id: 'white-calla',
    name: 'White Calla',
    type: 'small',
    displayType: 'Small Flower',
    preview: 'Simple and elegant bloom for minimalist bouquets.',
    colors: [
      { name: 'Ivory', hex: '#f8f3e6' },
      { name: 'Butter Yellow', hex: '#f7e993' },
      { name: 'Soft Green', hex: '#d9f1cc' }
    ]
  },
  {
    id: 'mini-sakura-cluster',
    name: 'Mini Sakura Cluster',
    type: 'filler',
    displayType: 'Filler',
    preview: 'Tiny clustered petals for a fuller arrangement.',
    colors: [
      { name: 'Coral Pink', hex: '#ff9cad' },
      { name: 'Cotton Pink', hex: '#ffd1dc' },
      { name: 'Sunset Orange', hex: '#ffbf91' }
    ]
  },
  {
    id: 'pearl-daisy-spray',
    name: 'Pearl Daisy Spray',
    type: 'filler',
    displayType: 'Filler',
    preview: 'Bead-like tiny blooms that brighten the bouquet.',
    colors: [
      { name: 'Pearl White', hex: '#f8f7f2' },
      { name: 'Baby Blue', hex: '#bfe3ff' },
      { name: 'Soft Pink', hex: '#ffd0e6' }
    ]
  },
  {
    id: 'pink-bellflower',
    name: 'Pink Bellflower',
    type: 'filler',
    displayType: 'Filler',
    preview: 'Bell-like accent flower for a dainty touch.',
    colors: [
      { name: 'Pink', hex: '#f6b2d6' },
      { name: 'Lilac', hex: '#d1befc' },
      { name: 'Periwinkle', hex: '#b7c5ff' }
    ]
  },
  {
    id: 'lavender-sprig',
    name: 'Lavender Sprig',
    type: 'filler',
    displayType: 'Filler',
    preview: 'Tall accent stem that adds texture and height.',
    colors: [
      { name: 'Lavender Purple', hex: '#a58cf0' },
      { name: 'Pastel Yellow', hex: '#f3eb88' },
      { name: 'Mint Green', hex: '#cceec5' }
    ]
  },
  {
    id: 'pastel-peony-cluster',
    name: 'Pastel Peony Cluster',
    type: 'big',
    displayType: 'Big Flower',
    preview: 'Full layered petals for a grand centerpiece.',
    colors: [
      { name: 'Pink Mix', hex: '#f3b2df' },
      { name: 'Blue Mix', hex: '#b5d4ff' },
      { name: 'Cotton Candy', hex: '#ffcef0' }
    ]
  },
  {
    id: 'blue-lotus-bloom',
    name: 'Blue Lotus Bloom',
    type: 'big',
    displayType: 'Big Flower',
    preview: 'A clean bloom with statement petals.',
    colors: [
      { name: 'Blue', hex: '#79b9ff' },
      { name: 'Icy Blue', hex: '#cae8ff' },
      { name: 'Lilac Blue', hex: '#b8c5ff' }
    ]
  },
  {
    id: 'red-lotus-bloom',
    name: 'Red Lotus Bloom',
    type: 'big',
    displayType: 'Big Flower',
    preview: 'Bold vibrant flower for standout bouquets.',
    colors: [
      { name: 'Cherry Red', hex: '#eb5a67' },
      { name: 'Coral Red', hex: '#f17d7d' },
      { name: 'Rose Red', hex: '#d85f7e' }
    ]
  },
  {
    id: 'pink-sakura-bloom',
    name: 'Pink Sakura Bloom',
    type: 'big',
    displayType: 'Big Flower',
    preview: 'Elegant sakura-inspired layered bloom.',
    colors: [
      { name: 'Cherry Blossom Pink', hex: '#f4aac7' },
      { name: 'Rose Quartz', hex: '#efb7d1' },
      { name: 'Milky Pink', hex: '#ffdce8' }
    ]
  },
  {
    id: 'ivory-rose-bloom',
    name: 'Ivory Rose Bloom',
    type: 'big',
    displayType: 'Big Flower',
    preview: 'Refined rose-style focal flower.',
    colors: [
      { name: 'Ivory', hex: '#fcf8ee' },
      { name: 'Champagne', hex: '#e9dbbf' },
      { name: 'Soft Sage', hex: '#d7ebd1' }
    ]
  },
  {
    id: 'sun-daisy-pair',
    name: 'Sun Daisy Pair',
    type: 'big',
    displayType: 'Big Flower',
    preview: 'Twin daisy look that adds cheerful charm.',
    colors: [
      { name: 'Sunny Yellow', hex: '#f7d852' },
      { name: 'Buttercream', hex: '#f8eb92' },
      { name: 'Pink Center', hex: '#f4d56f' }
    ]
  },
  {
    id: 'violet-bloom-solo',
    name: 'Violet Bloom Solo',
    type: 'big',
    displayType: 'Big Flower',
    preview: 'A sweet, compact statement flower.',
    colors: [
      { name: 'Violet', hex: '#b37ef4' },
      { name: 'Plum', hex: '#9662dd' },
      { name: 'Lilac Pink', hex: '#d4b0f9' }
    ]
  }
];

const RIBBONS = [
  { name: 'Blush Pink', hex: '#f6bfd3' },
  { name: 'Cherry Red', hex: '#b42743' },
  { name: 'Powder Blue', hex: '#bfdcf4' },
  { name: 'Lavender', hex: '#ccb8ff' },
  { name: 'Ivory', hex: '#f7f0df' },
  { name: 'Butter Yellow', hex: '#f6e278' }
];

function slugify(value) {
  return String(value).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

function initialStoreData() {
  const flowerStock = {};
  FLOWERS.forEach((flower) => {
    flower.colors.forEach((color) => {
      flowerStock[`${flower.id}::${slugify(color.name)}`] = 12;
    });
  });

  const ribbonStock = {};
  RIBBONS.forEach((ribbon) => {
    ribbonStock[ribbon.name] = 25;
  });

  return {
    flowerStock,
    ribbonStock,
    claspStock: 50,
    wrapStock: 50,
    lastOrderNumber: 1000
  };
}

function ensureFiles() {
  if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, JSON.stringify(initialStoreData(), null, 2));
  }
  if (!fs.existsSync(ORDERS_FILE)) {
    fs.writeFileSync(ORDERS_FILE, JSON.stringify([], null, 2));
  }
}

ensureFiles();

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

function writeJson(filePath, value) {
  fs.writeFileSync(filePath, JSON.stringify(value, null, 2));
}

function sendJson(res, status, payload) {
  res.writeHead(status, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*'
  });
  res.end(JSON.stringify(payload));
}

function sendFile(res, filePath) {
  const ext = path.extname(filePath).toLowerCase();
  const mimeTypes = {
    '.html': 'text/html; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.js': 'application/javascript; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.png': 'image/png',
    '.svg': 'image/svg+xml',
    '.ico': 'image/x-icon'
  };

  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not found');
      return;
    }
    res.writeHead(200, { 'Content-Type': mimeTypes[ext] || 'application/octet-stream' });
    res.end(data);
  });
}

function getCatalogWithStock() {
  const store = readJson(DATA_FILE);
  return {
    brand: 'Trinketopia',
    pricing: {
      basePrice: 130,
      includedFlowers: 8,
      namePerLetter: 5,
      extraSmallOrFiller: 10,
      extraBig: 15,
      currency: 'PHP'
    },
    ribbons: RIBBONS.map((ribbon) => ({
      ...ribbon,
      stock: store.ribbonStock[ribbon.name] || 0
    })),
    flowers: FLOWERS.map((flower) => ({
      ...flower,
      colors: flower.colors.map((color) => ({
        ...color,
        stock: store.flowerStock[`${flower.id}::${slugify(color.name)}`] || 0
      }))
    })),
    supplies: {
      claspStock: store.claspStock,
      wrapStock: store.wrapStock
    }
  };
}

function collectBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk;
      if (body.length > 1e7) {
        reject(new Error('Request body too large.'));
      }
    });
    req.on('end', () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch (error) {
        reject(new Error('Invalid JSON body.'));
      }
    });
    req.on('error', reject);
  });
}

function sanitizeNameLetters(nameText) {
  return String(nameText || '').replace(/\s+/g, '').length;
}

function normalizeSelectedFlowers(selectedFlowers) {
  if (!Array.isArray(selectedFlowers)) return [];
  const map = new Map(FLOWERS.map((flower) => [flower.id, flower]));
  return selectedFlowers
    .map((item) => {
      if (!item || !item.flowerId || !item.color) return null;
      const flower = map.get(item.flowerId);
      if (!flower) return null;
      const color = flower.colors.find((entry) => entry.name === item.color);
      if (!color) return null;
      return {
        flowerId: flower.id,
        flowerName: flower.name,
        type: flower.type,
        color: color.name,
        hex: color.hex
      };
    })
    .filter(Boolean);
}

function computeBreakdown(customization) {
  const selected = normalizeSelectedFlowers(customization.selectedFlowers);
  const includedFlowers = 8;
  let extraSmallCount = 0;
  let extraBigCount = 0;

  selected.forEach((flower, index) => {
    if (index >= includedFlowers) {
      if (flower.type === 'big') {
        extraBigCount += 1;
      } else {
        extraSmallCount += 1;
      }
    }
  });

  return {
    normalizedFlowers: selected,
    totalFlowers: selected.length,
    includedFlowers,
    extraSmallCount,
    extraBigCount,
    nameLetters: sanitizeNameLetters(customization.nameText),
    nameText: String(customization.nameText || '').trim(),
    ribbonColor: String(customization.ribbonColor || '').trim()
  };
}

function callCobolPricing({ totalFlowers, extraSmallCount, extraBigCount, nameLetters }) {
  if (!fs.existsSync(COBOL_EXEC)) {
    throw new Error('COBOL executable not found. Run npm run build first.');
  }

  const result = spawnSync(
    COBOL_EXEC,
    [String(totalFlowers), String(extraSmallCount), String(extraBigCount), String(nameLetters)],
    { encoding: 'utf8' }
  );

  if (result.error) throw result.error;
  if (result.status !== 0) {
    const errText = (result.stderr || result.stdout || 'COBOL calculation failed.').trim();
    throw new Error(errText);
  }

  const lines = String(result.stdout || '').trim().split(/\r?\n/).filter(Boolean);
  const parsed = {};
  lines.forEach((line) => {
    const [key, ...rest] = line.trim().split(/\s+/);
    parsed[key] = rest.join(' ');
  });

  if (parsed.ERROR) {
    throw new Error(parsed.ERROR.replace(/_/g, ' '));
  }

  return {
    basePrice: Number(parsed.BASE || 0),
    extraFlowersFee: Number(parsed.EXTRA || 0),
    nameFee: Number(parsed.NAME || 0),
    total: Number(parsed.TOTAL || 0)
  };
}

function validateOrder(payload, isPlacingOrder = false) {
  const store = readJson(DATA_FILE);
  const breakdown = computeBreakdown(payload.customization || {});
  const errors = [];

  if (breakdown.totalFlowers < 8) {
    errors.push('Please choose at least 8 flowers for the base bouquet keychain.');
  }

  if (!breakdown.ribbonColor) {
    errors.push('Please choose a ribbon color.');
  }

  const ribbon = RIBBONS.find((entry) => entry.name === breakdown.ribbonColor);
  if (!ribbon) {
    errors.push('Selected ribbon color is invalid.');
  }

  if (!Array.isArray(payload.customization?.selectedFlowers) || payload.customization.selectedFlowers.length !== breakdown.totalFlowers || breakdown.totalFlowers > 100) errors.push("Invalid flower selection (maximum 100). ");
  if (!/^[a-zA-Z ]{0,12}$/.test(breakdown.nameText)) errors.push("Name must contain up to 12 letters and spaces.");
  const requested = {};
  breakdown.normalizedFlowers.forEach((flower) => {
    const key = `${flower.flowerId}::${slugify(flower.color)}`;
    const available = store.flowerStock[key] || 0;
    requested[key] = (requested[key] || 0) + 1;
    if (available < requested[key]) {
      errors.push(`Not enough stock for ${flower.flowerName} (${flower.color}).`);
    }
  });

  if (breakdown.ribbonColor && (store.ribbonStock[breakdown.ribbonColor] || 0) < 1) {
    errors.push(`${breakdown.ribbonColor} ribbon is out of stock.`);
  }

  if (store.claspStock < 1) errors.push('Keychain clasp stock is unavailable.');
  if (store.wrapStock < 1) errors.push('Bouquet wrap stock is unavailable.');

  let pricing = null;
  if (errors.length === 0) {
    pricing = callCobolPricing(breakdown);
  }

  return {
    errors,
    breakdown,
    pricing,
    store
  };
}

function buildOrderResponse(orderRecord) {
  return {
    success: true,
    message: 'Order request saved. Contact Trinketopia to confirm.',
    order: orderRecord
  };
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const pathname = decodeURIComponent(url.pathname);

  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type'
    });
    res.end();
    return;
  }

  try {
    if (req.method === 'GET' && pathname === '/api/catalog') {
      sendJson(res, 200, getCatalogWithStock());
      return;
    }

    if (req.method === 'POST' && pathname === '/api/orders/calculate') {
      const payload = await collectBody(req);
      const { errors, breakdown, pricing } = validateOrder(payload, false);

      if (errors.length) {
        sendJson(res, 400, { success: false, errors });
        return;
      }

      sendJson(res, 200, {
        success: true,
        customization: breakdown,
        pricing,
        note: 'First 8 flowers are included in the base price of ₱130. Extra flowers added after the first 8 are charged based on type.'
      });
      return;
    }

    if (req.method === 'POST' && pathname === '/api/orders/place') {
      const payload = await collectBody(req);
      const { errors, breakdown, pricing, store } = validateOrder(payload, true);

      if (errors.length) {
        sendJson(res, 400, { success: false, errors });
        return;
      }

      breakdown.normalizedFlowers.forEach((flower) => {
        const key = `${flower.flowerId}::${slugify(flower.color)}`;
        store.flowerStock[key] -= 1;
      });
      store.ribbonStock[breakdown.ribbonColor] -= 1;
      store.claspStock -= 1;
      store.wrapStock -= 1;
      store.lastOrderNumber += 1;

      writeJson(DATA_FILE, store);

      const orders = readJson(ORDERS_FILE);
      const trackingNumber = `TT-${store.lastOrderNumber}-${Date.now().toString().slice(-5)}`;
      const orderRecord = {
        trackingNumber,
        orderNumber: store.lastOrderNumber,
        storeName: 'Trinketopia',
        status: 'Awaiting confirmation',
        placedAt: new Date().toISOString(),
        customization: {
          nameText: breakdown.nameText,
          nameLetters: breakdown.nameLetters,
          ribbonColor: breakdown.ribbonColor,
          selectedFlowers: breakdown.normalizedFlowers,
          totalFlowers: breakdown.totalFlowers,
          extraSmallCount: breakdown.extraSmallCount,
          extraBigCount: breakdown.extraBigCount
        },
        pricing: {
          ...pricing,
          grandTotal: pricing.total
        }
      };

      orders.unshift(orderRecord);
      writeJson(ORDERS_FILE, orders);

      sendJson(res, 200, buildOrderResponse(orderRecord));
      return;
    }

    if (req.method === 'GET' && pathname.startsWith('/api/orders/')) {
      const trackingNumber = pathname.split('/').pop();
      const orders = readJson(ORDERS_FILE);
      const order = orders.find((entry) => entry.trackingNumber === trackingNumber);
      if (!order) {
        sendJson(res, 404, { success: false, error: 'Order not found.' });
        return;
      }
      sendJson(res, 200, { success: true, order: { trackingNumber: order.trackingNumber, status: order.status } });
      return;
    }

    let filePath = path.join(PUBLIC_DIR, pathname === '/' ? 'index.html' : pathname);
    if (filePath !== PUBLIC_DIR && !filePath.startsWith(PUBLIC_DIR + path.sep)) {
      res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Forbidden');
      return;
    }

    fs.stat(filePath, (err, stats) => {
      if (!err && stats.isDirectory()) {
        filePath = path.join(filePath, 'index.html');
      }
      sendFile(res, filePath);
    });
  } catch (error) {
    sendJson(res, 500, { success: false, error: error.message || 'Server error.' });
  }
});

server.listen(PORT, () => {
  console.log(`Trinketopia server running on http://localhost:${PORT}`);
});
