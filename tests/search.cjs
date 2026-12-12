const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const html = fs.readFileSync('_site/search/index.html', 'utf8');
const code = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)]
  .map(match => match[1]).find(script => script.includes('function runSearch'));
const requests = [];
const scope = { value: 'posts' };
const retry = { addEventListener(_, fn) { this.run = fn; } };
const input = { setAttribute() {}, addEventListener(_, fn) { this.run = fn; } };
const results = { querySelector: () => retry };
vm.runInNewContext(code, {
  fetch: url => new Promise(resolve => requests.push({url, resolve})),
  window: { addEventListener() {} },
  document: {
    getElementById: id => id === 'results' ? results : input,
    querySelector: () => scope,
    querySelectorAll: () => []
  }
});
function search(value) {
  input.value = value;
  return input.run();
}
function reply(index, title) {
  requests[index].resolve({ok: true, json: () => [{title, url:'/test',date:'2026'}]});
}
(async () => {
  const first = search('d');
  const second = search(' DNS    resolver ');
  assert.equal(requests.length, 1);
  assert.match(results.innerHTML, /Loading/);
  reply(0, 'DNS Resolver');
  await Promise.all([first, second]);
  assert.match(results.innerHTML, /DNS Resolver<\/mark>/);
  scope.value = 'notes';
  const slow = search('note');
  scope.value = 'bookmarks';
  const failure = search('test');
  requests[2].resolve({ok:false});
  await failure;
  assert.match(results.innerHTML, /Retry/);
  const retrying = retry.run();
  reply(3, 'test');
  await retrying;
  const before = results.innerHTML;
  assert.match(before, /is-bookmark/);
  reply(1, 'note');
  await slow;
  assert.equal(results.innerHTML, before);
  await search('');
  assert.equal(results.innerHTML, '');
  console.log('Search passed: shared request, spaces, error, retry, stale response, clear');
})();
