// Runs the real content.js inside a jsdom "Amazon product page" with a stubbed
// chrome API, and checks the EMI block disappears while the price stays.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const { JSDOM } = require('jsdom');

const contentSource = fs.readFileSync(path.join(__dirname, '..', 'content.js'), 'utf8');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function loadPage(bodyHtml, prefs) {
  const dom = new JSDOM(`<!DOCTYPE html><html><head></head><body>${bodyHtml}</body></html>`, {
    url: 'https://www.amazon.in/dp/B000TEST',
    runScripts: 'outside-only',
  });
  const { window } = dom;
  window.console.log = () => {};
  window.chrome = {
    storage: { sync: { get: (_keys, cb) => cb(prefs) } },
    runtime: { onMessage: { addListener: () => {} } },
  };
  window.eval(contentSource);
  return window;
}

const PRODUCT = `
  <span id="price" class="a-price">₹49,999</span>
  <div id="inemi_feature_div"><span class="a-size-extra-large inemi-amount">₹2,431/mo</span></div>`;

test('removes the EMI section instantly when animations are off', async () => {
  const window = loadPage(PRODUCT, { animationsEnabled: false, speedModeEnabled: false });
  try {
    await sleep(250);
    assert.strictEqual(window.document.getElementById('inemi_feature_div'), null);
    assert.ok(window.document.getElementById('price'), 'real price must stay');
  } finally {
    window.close();
  }
});

test('speed mode strips EMI amount/tenure fragments anywhere on the page', async () => {
  const window = loadPage(
    `${PRODUCT}<div class="other"><span class="a-size-medium inemi-tenure">24 months</span></div>`,
    { animationsEnabled: true, speedModeEnabled: true }
  );
  try {
    await sleep(250);
    const doc = window.document;
    assert.strictEqual(doc.querySelector('.inemi-amount, .inemi-tenure, #inemi_feature_div'), null);
    assert.ok(doc.getElementById('price'));
  } finally {
    window.close();
  }
});

test('catches an EMI block injected later inside a wrapper element', async () => {
  const window = loadPage('<span id="price">₹999</span>', { animationsEnabled: false, speedModeEnabled: false });
  try {
    await sleep(150);
    const wrapper = window.document.createElement('div');
    wrapper.innerHTML = '<div id="inemi_feature_div">No Cost EMI</div>';
    window.document.body.appendChild(wrapper);
    await sleep(50);
    assert.strictEqual(window.document.getElementById('inemi_feature_div'), null);
  } finally {
    window.close();
  }
});
