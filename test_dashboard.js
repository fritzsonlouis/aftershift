// Exercise the generated script without a browser or external packages.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
class Element {
  constructor() { this.children = []; this.style = {}; }
  append(node) { this.children.push(node); }
  replaceChildren() { this.children = []; }
  setAttribute(name,value) { this[name] = value; }
  focus() {}
  scrollIntoView() {}
}
const html = fs.readFileSync('docs/index.html', 'utf8');
const ids = [...html.matchAll(/ id="([^"]+)"/g)].map(match => match[1]);
assert.equal(new Set(ids).size, ids.length);
const elements = Object.fromEntries(ids.map(id => [id, new Element()]));
const el = id => {
  assert.ok(elements[id], 'Missing element ' + id);
  return elements[id];
};
const document = {createElement: () => new Element(), getElementById: el};
el('limit').value = '4';
el('filter').value = 'All cases';
vm.runInNewContext(html.split('<script>')[1].split('</script>')[0],
                   {document, window: {scrollTo() {}}});

assert.equal(el('picker').value, 'AS-02');
assert.match(el('events').children[0].children[1].children[0].textContent, /analyst to auditor/);
assert.equal(el('result').children.length, 0);
el('no').onclick();
assert.match(el('result').children[2].textContent, /differs/);
el('yes').onclick();
assert.match(el('result').children[2].textContent, /matches/);
assert.equal(el('done').value, 1);
for (let i = 1; i < 12; i++) {
  el('unseen').onclick();
  assert.equal(el('result').children.length, 0);
  el('yes').onclick();
  assert.equal(el('done').value, i + 1);
}
el('unseen').onclick();
assert.equal(el('rules').hidden, false);
for (const [limit,count,miss,noise,recall] of [
  [0,12,0,7,'100%'], [3,7,0,2,'100%'], [4,4,2,1,'60%'], [5,2,3,0,'40%'], [10,0,5,0,'0%']
]) {
  el('limit').value = String(limit);
  el('limit').oninput();
  assert.deepEqual(el('stats').children.map(cell => cell.children[0].textContent),
                   [count,miss,noise,recall]);
  for (const [filter,n] of Object.entries({'Missed':miss,'Alerts':count,'Below cutoff':12-count,
                                           'False alarms':noise,'All cases':12})) {
    el('filter').value = filter;
    el('filter').onchange();
    assert.equal(el('list').children.filter(row => row.onclick).length, n);
  }
}
el('compare').onclick();
assert.equal(el('limit').value, '3');
assert.match(el('trade').textContent, /All 5 cases/);
el('compare').onclick();
assert.equal(el('limit').value, '4');
el('list').children[1].onclick();
assert.equal(el('work').hidden, false);
assert.equal(el('picker').value, 'AS-02');
assert.equal(el('yes')['aria-pressed'], 'true');
el('prev').onclick();
el('next').onclick();
assert.equal(el('picker').value, 'AS-02');
console.log('All 12 decisions, navigation, scoring, filtering and comparison passed.');
