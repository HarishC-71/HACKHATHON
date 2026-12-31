'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { createApp } = require('../src/app');

const config = {
  nodeEnv: 'test',
  port: 0,
  corsOrigins: ['http://localhost:5173'],
  maxRequestChars: 500,
  enforceHttps: false,
};

let server;
let base;

test.before(async () => {
  await new Promise((resolve) => {
    server = createApp(config).listen(0, '127.0.0.1', resolve);
  });
  base = `http://127.0.0.1:${server.address().port}`;
});
test.after(() => server.close());

const post = async (body, headers = { 'Content-Type': 'application/json' }) => {
  const res = await fetch(`${base}/api/analyze`, {
    method: 'POST',
    headers,
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
  return { status: res.status, headers: res.headers, body: await res.json() };
};

/** Analyse text and check the invariants that must hold for every response. */
const analyze = async (requestText) => {
  const res = await post({ requestText });
  assert.equal(res.status, 200);
  const { data } = res.body;
  assert.equal(data.originalRequest, requestText);
  for (const r of [...data.requirements.confirmed, ...data.requirements.unclear]) {
    assert.ok(requestText.includes(r.sourceText), `evidence not in original: ${r.sourceText}`);
  }
  for (const r of data.requirements.missing) assert.equal(r.sourceText, 'To be confirmed');
  return data;
};

const titles = (list) => list.map((r) => r.title);
const find = (list, title) => list.find((r) => r.title === title);
const allQuestions = (q) => [...q.high, ...q.medium, ...q.low];

test('1. clear requirement is confirmed with evidence', async () => {
  const data = await analyze('Build a website.');
  const website = find(data.requirements.confirmed, 'Website development');
  assert.equal(website.sourceText, 'Build a website');
  assert.equal(website.status, 'confirmed');
  assert.deepEqual(data.deliverables, ['Website development']);
});

test('2. optional requirement is unclear, never confirmed', async () => {
  for (const text of ['Maybe add online payments.', 'Maybe add payment gateway.', 'Add online payments if possible.']) {
    const data = await analyze(text);
    assert.ok(find(data.requirements.unclear, 'Online payments'), text);
    assert.ok(!titles(data.requirements.confirmed).includes('Online payments'), text);
    assert.ok(data.questions.high.includes('Should online payments be included in this project?'), text);
    assert.deepEqual(data.generatedBrief.functionalRequirements, ['To be confirmed']);
  }
});

test('3. missing deadline is reported without an invented quote', async () => {
  const data = await analyze('Build a website.');
  const deadline = find(data.requirements.missing, 'Deadline');
  assert.equal(deadline.sourceText, 'To be confirmed');
  assert.equal(deadline.status, 'missing');
  assert.ok(data.questions.high.includes('What is the deadline?'));
  assert.equal(data.generatedBrief.timeline, 'To be confirmed');

  const dated = await analyze('Build a website by 15 March.');
  assert.ok(!find(dated.requirements.missing, 'Deadline'));
  assert.match(dated.generatedBrief.timeline, /by 15 March/);
});

test('4. negated requirement is a confirmed exclusion', async () => {
  for (const text of ['Do not include a blog.', 'Don’t add a blog.', 'No blog.', 'A blog is not needed.', 'Exclude the blog.']) {
    const data = await analyze(text);
    assert.ok(find(data.requirements.confirmed, 'Exclusion: Blog'), text);
    assert.ok(!titles(data.requirements.confirmed).includes('Blog'), text);
    assert.ok(!data.deliverables.includes('Blog'), text);
  }
  const data = await analyze('Build a website without a blog or chat.');
  assert.deepEqual(titles(data.requirements.confirmed), ['Website development', 'Exclusion: Blog', 'Exclusion: Chat support']);
});

test('5. multiple requirements in one sentence are separated', async () => {
  const data = await analyze('Build a website with a contact form, photo gallery and search.');
  assert.deepEqual(titles(data.requirements.confirmed), ['Website development', 'Contact form', 'Gallery', 'Search']);
});

test('6. vague design terms are unclear', async () => {
  const data = await analyze('Make it modern and user-friendly.');
  assert.deepEqual(titles(data.requirements.unclear), ['Design style: "modern"', 'Usability expectation: "user-friendly"']);
  assert.equal(data.requirements.confirmed.length, 0);
});

test('7. empty, invalid and oversized input is rejected', async () => {
  for (const body of [{}, { requestText: '' }, { requestText: '  \n\t ' }, { requestText: 42 }, { requestText: ['a'] }]) {
    const res = await post(body);
    assert.equal(res.status, 400, JSON.stringify(body));
    assert.equal(res.body.success, false);
  }
  assert.equal((await post({ requestText: 'a'.repeat(501) })).status, 413);
  assert.equal((await post({ requestText: 'x'.repeat(10000) })).status, 413);

  const broken = await post('{"requestText": "secret client words');
  assert.equal(broken.status, 400);
  assert.equal(broken.body.error.code, 'INVALID_JSON');
  assert.ok(!JSON.stringify(broken.body).includes('secret'));

  assert.equal((await post('hello', { 'Content-Type': 'text/plain' })).status, 415);
});

test('8. unsupported text is "Not categorised", not forced into a label', async () => {
  for (const text of ['Our cat likes fish.', 'We had a blog last year.', 'Our competitor has online payments.']) {
    const data = await analyze(text);
    assert.equal(data.requirements.confirmed.length, 0, text);
    assert.equal(data.requirements.unclear[0].title, 'Not categorised', text);
    assert.equal(data.generatedBrief.overview, 'To be confirmed', text);
  }
  const data = await analyze('Add a contact form and loyalty points.');
  assert.equal(find(data.requirements.unclear, 'Not categorised').sourceText, 'loyalty points');
});

test('9. duplicate questions are prevented', async () => {
  const data = await analyze('Maybe add payments. Perhaps online payments. Make it modern. Keep it modern.');
  const questions = allQuestions(data.questions);
  assert.equal(new Set(questions).size, questions.length);
  assert.equal(questions.filter((q) => q.includes('online payments')).length, 1);
  assert.equal(questions.filter((q) => q.includes('"modern"')).length, 1);
});

test('10. mixed confirmed and unclear requirements', async () => {
  const data = await analyze('Build a modern website. Maybe add online payments. Do not include a blog.');
  assert.deepEqual(titles(data.requirements.confirmed), ['Website development', 'Exclusion: Blog']);
  assert.deepEqual(titles(data.requirements.unclear), ['Design style: "modern"', 'Online payments']);
  assert.equal(find(data.requirements.confirmed, 'Website development').sourceText, 'Build a modern website');
  assert.equal(data.summary, 'Website project requiring clarification.');
});

test('safeguard: a keyword alone never confirms', async () => {
  for (const text of [
    'Blog.',
    'I love the gallery on their site.',
    'Online payments are popular.',
    'We are a payment company.',
    'Can you add chat?',
    "We can't launch without a blog.",
    'Users should be able to check out without creating an account.',
  ]) {
    const data = await analyze(text);
    for (const t of ['Blog', 'Online payments', 'Chat support', 'Gallery', 'Website development', 'User login and accounts', 'Exclusion: Blog']) {
      assert.ok(!titles(data.requirements.confirmed).includes(t), `${text} -> ${t}`);
    }
  }
});

test('safeguard: problem reports and current gaps are not exclusions', async () => {
  for (const text of ["Our users can't log in.", "We don't have a logo.", 'Currently there is no booking system.']) {
    const data = await analyze(text);
    assert.equal(data.requirements.confirmed.length, 0, text);
  }
});

test('safeguard: conditions and "neither ... nor" are respected', async () => {
  const conditional = await analyze('If we get funding, add a mobile app.');
  assert.ok(find(conditional.requirements.unclear, 'Mobile app development'));
  assert.equal(conditional.requirements.confirmed.length, 0);

  const neither = await analyze('Add neither a blog nor a chat.');
  assert.deepEqual(titles(neither.requirements.confirmed), ['Exclusion: Blog', 'Exclusion: Chat support']);

  const optional = await analyze("We would love a gallery but it's not essential.");
  assert.ok(find(optional.requirements.unclear, 'Gallery'));
});

test('safeguard: reminders still count as requests', async () => {
  for (const text of ['Please do not forget to add a contact form.', 'We would love a contact form.']) {
    const data = await analyze(text);
    assert.ok(find(data.requirements.confirmed, 'Contact form'), text);
  }
  const data = await analyze('Make sure there is no blog.');
  assert.ok(find(data.requirements.confirmed, 'Exclusion: Blog'));
});

test('safeguard: conflicting or later-doubted statements become unclear', async () => {
  for (const text of ['Add a blog. Do not include a blog.', 'Add a blog. Not sure about that.', 'We need a blog, but not sure yet.']) {
    const data = await analyze(text);
    assert.ok(find(data.requirements.unclear, 'Blog'), text);
    assert.equal(data.requirements.confirmed.length, 0, text);
  }
});

test('safeguard: bullet lists inherit their heading', async () => {
  const data = await analyze('We need:\n- a website\n- a gallery\nDo not include:\n- blog');
  assert.deepEqual(titles(data.requirements.confirmed), ['Website development', 'Gallery', 'Exclusion: Blog']);
});

test('response matches the agreed schema', async () => {
  const res = await post({
    projectName: 'Northstar Learning Website',
    requestText: 'Build a website. The goal is to attract students. We will provide the content.',
  });
  const { data } = res.body;
  assert.deepEqual(Object.keys(res.body), ['success', 'data']);
  assert.deepEqual(Object.keys(data), ['originalRequest', 'summary', 'requirements', 'deliverables', 'questions', 'generatedBrief']);
  assert.deepEqual(Object.keys(data.requirements), ['confirmed', 'unclear', 'missing']);
  assert.deepEqual(Object.keys(data.questions), ['high', 'medium', 'low']);
  assert.deepEqual(Object.keys(data.generatedBrief), [
    'overview', 'objectives', 'deliverables', 'functionalRequirements', 'designRequirements',
    'technicalRequirements', 'timeline', 'contentResponsibilities', 'acceptanceCriteria',
  ]);
  for (const r of Object.values(data.requirements).flat()) {
    assert.deepEqual(Object.keys(r), ['id', 'title', 'description', 'sourceText', 'status', 'priority', 'explanation']);
  }
  const ids = Object.values(data.requirements).flat().map((r) => r.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.match(data.generatedBrief.overview, /^Northstar Learning Website\./);
  assert.deepEqual(data.generatedBrief.objectives, ['The goal is to attract students']);
  assert.equal(data.generatedBrief.contentResponsibilities, 'We will provide the content');
});

test('health, info, CORS, headers and unknown routes', async () => {
  assert.equal((await fetch(`${base}/api/health`)).status, 200);
  const info = await (await fetch(`${base}/api/info`)).json();
  assert.equal(info.data.maxRequestChars, 500);
  assert.equal((await fetch(`${base}/api/nope`)).status, 404);
  assert.equal((await fetch(`${base}/api/analyze`)).status, 405);

  const allowed = await fetch(`${base}/api/health`, { headers: { Origin: 'http://localhost:5173' } });
  assert.equal(allowed.headers.get('access-control-allow-origin'), 'http://localhost:5173');
  assert.equal(allowed.headers.get('x-content-type-options'), 'nosniff');
  const denied = await fetch(`${base}/api/health`, { headers: { Origin: 'https://evil.example' } });
  assert.equal(denied.headers.get('access-control-allow-origin'), null);
});

test('HTML is returned as inert plain text inside JSON', async () => {
  const text = '<script>alert(1)</script> Build a website.';
  const res = await post({ requestText: text });
  assert.match(res.headers.get('content-type'), /application\/json/);
  assert.equal(res.body.data.originalRequest, text);
});
