const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const html = fs.readFileSync('_site/search/index.html', 'utf8');
const code = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)]
  .map(match => match[1]).find(script => script.includes('function runSearch'));
const requests = [];
const scopes = ['all','posts','notes','bookmarks'].map(value => ({value, checked: value === 'posts', addEventListener() {}}));
const count = {};
const location = {href: 'https://example.com/search/?scope=posts'};
const handlers = {};
const retry = { addEventListener(_, fn) { this.run = fn; } };
const input = { setAttribute() {}, addEventListener(_, fn) { this.run = fn; } };
const results = { querySelector: () => retry };
vm.runInNewContext(code, {
  fetch: url => new Promise(resolve => requests.push({url, resolve})),
  URL,
  window: { location, history: {replaceState(_, __, url) { location.href = url.href; }}, addEventListener(name, fn) {handlers[name] = fn;} },
  document: {
    getElementById: id => id === 'results' ? results : id === 'resultCount' ? count : input,
    querySelector: () => scopes.find(s=>s.checked),
    querySelectorAll: () => scopes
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
  assert.equal(requests.length, 0);
  assert.ok(scopes[1].checked);
  const first = search('d');
  const second = search(' DNS    resolver ');
  assert.equal(requests.length, 1);
  assert.match(count.textContent, /Loading/);
  requests[0].resolve({ok:true, json: () => [
    {title:'DNS Resolver',url:'/dns',content:'negotiating'},
    {title:'Golang',url:'/golang'},
    {title:'Go plugins',url:'/go'},
    {title:'<script> & Go',url:'/escape'}
  ]});
  await Promise.all([first, second]);
  assert.match(results.innerHTML, /DNS Resolver<\/mark>/);
  assert.equal(new URL(location.href).searchParams.get('q'), 'DNS resolver');
  scopes[1].checked = false;
  scopes[2].checked = true;
  const slow = search('note');
  scopes[2].checked = false;
  scopes[3].checked = true;
  const failure = search('test');
  assert.deepEqual(requests.map(request => request.url), ['/posts.json', '/notes.json', '/bookmarks.json']);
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
  location.href = 'https://example.com/search/?q=Go';
  await handlers.pageshow({ persisted: false });
  assert.equal(input.value, '');
  await handlers.pageshow({ persisted: true });
  assert.equal(input.value,'Go');
  assert.equal(scopes[0].checked,true);
  assert.equal(requests.length,4);
  assert.match(results.innerHTML,/href="\/go"/);
  assert.match(results.innerHTML,/href="\/golang"/);
  assert.ok(results.innerHTML.indexOf('/go"') < results.innerHTML.indexOf('/golang"'));
  assert.doesNotMatch(results.innerHTML,/negotiating|href="\/dns"|<script>/);
  assert.match(results.innerHTML,/&lt;script&gt;/);
  await search('note');
  assert.match(results.innerHTML,/is-note/);
  location.href = 'https://example.com/search/?scope=bookmarks&q=note';
  await handlers.popstate();
  assert.match(count.textContent,/No results/);
  await search('');
  assert.equal(location.href,'https://example.com/search/?scope=bookmarks');
  console.log('Search passed: cache, spacing, retry, stale responses, ranking, escaping, filters and URL restoration');
})();
