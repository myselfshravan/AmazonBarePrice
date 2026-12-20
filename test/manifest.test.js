const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'manifest.json'), 'utf8'));

test('manifest is MV3 and every referenced file exists', () => {
  assert.strictEqual(manifest.manifest_version, 3);
  const files = [
    manifest.background.service_worker,
    manifest.action.default_popup,
    ...Object.values(manifest.icons),
    ...manifest.content_scripts.flatMap((cs) => cs.js),
  ];
  for (const f of files) {
    assert.ok(fs.existsSync(path.join(root, f)), `missing ${f}`);
  }
});

test('content script matches exactly the declared host permissions', () => {
  const matches = manifest.content_scripts.flatMap((cs) => cs.matches).sort();
  assert.deepStrictEqual(matches, [...manifest.host_permissions].sort());
});
