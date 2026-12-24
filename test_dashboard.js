// Run the generated dashboard logic against a small DOM stand-in.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
class Element {
  constructor() { this.children = []; }
  append(node) { this.children.push(node); }
  replaceChildren() { this.children = []; }
  setAttribute(name,value) { this[name] = value; }
}
const elements = {};
const document = {
  createElement: () => new Element(),
  getElementById: id => elements[id] ??= new Element()
};
const el = document.getElementById;
el('limit').value = '4';
el('filter').value = 'All';
const html = fs.readFileSync('docs/index.html','utf8');
vm.runInNewContext(html.split('<script>')[1].split('</script>')[0], {document});
for (const [limit,count,miss,noise,recall] of [
  [0,12,0,7,'100%'], [3,7,0,2,'100%'], [4,4,2,1,'60%'], [5,2,3,0,'40%'], [10,0,5,0,'0%']
]) {
  el('limit').value = String(limit);
  el('limit').oninput();
  assert.equal(el('alerts').textContent,count+' / 12');
  assert.equal(el('miss').textContent,miss);
  assert.equal(el('false').textContent,noise);
  assert.equal(el('recall').textContent,recall);
  for(const [filter,n] of Object.entries({'Missed':miss,'Alerts':count,'Below threshold':12-count,'False alarms':noise,'All':12})){
    el('filter').value=filter;
    el('filter').onchange();
    assert.equal(el('list').children.length,n);
  }
}
el('list').children[1].onclick();
assert.match(el('detail').children[0].children[0].textContent,/AS-02/);
console.log('Thresholds, filters and case selection passed.');
