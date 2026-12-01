const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const path = require('node:path');

const html = fs.readFileSync(path.join(__dirname, 'A06_Code.html'), 'utf8');
const output = { dataset: {}, textContent: '' };
const handlers = {};
const form = {
  elements: { start: {}, duration: {}, blocked: {} },
  querySelector: () => output,
  addEventListener: (event, handler) => { handlers[event] = handler; }
};
const context = vm.createContext({ document: { querySelector: () => form } });
for (const match of html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)) {
  vm.runInContext(match[1], context);
}
const snapshot = () => vm.runInContext('JSON.stringify(booking)', context);
const original = snapshot();
const cases = [
  [720, 0, false, 'DURATION'], [720, 120, false, 'FREE'],
  [630, 30, false, 'OVERLAP'], [720, 30, true, 'BLOCKED'],
  [570, 30, false, 'FREE'], [660, 30, false, 'FREE'],
  [540, 121, false, 'START'], [1439, 2, false, 'DURATION'],
  [720, 121, false, 'DURATION'], [720, 180, false, 'DURATION']
];
for (const [start, duration, blocked, expected] of cases) {
  form.elements.start.valueAsNumber = start;
  form.elements.duration.valueAsNumber = duration;
  form.elements.blocked.checked = blocked;
  handlers.submit({ preventDefault() {} });
  assert.equal(output.dataset.code, expected);
  assert.equal(output.dataset.available, String(expected === 'FREE'));
  const special = output.textContent.includes('Maximum duration is 120 minutes. Shorten your request to 120 minutes or less.');
  assert.equal(special, expected === 'DURATION' && duration > 120, output.textContent);
  assert.equal(snapshot(), original);
  console.log('PASS', start, duration, blocked, expected);
}
