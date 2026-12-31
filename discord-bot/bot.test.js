const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('crypto');
const { REPOST, GROUPS, isFromDiscord, rolePicker, createHandler, allButtons } = require('./bot');

const names = GROUPS.flatMap((g) => g.roles);
const roles = names.map((name, n) => ({ name, id: String(100 + n) }));
const id = (name) => roles.find((r) => r.name === name).id;
const setup = (fail) => {
  const calls = [];
  const replies = [];
  const api = async (method, path, body) => {
    if (/^\/(interactions|webhooks)\//.test(path)) { replies.push({ method, path, body }); return null; }
    calls.push({ method, path, body });
    if (fail) throw Object.assign(new Error('x'), { status: fail });
    return path.endsWith('/roles') && method === 'GET' ? roles : null;
  };
  const handle = createHandler({ api, guildId: 'G', welcomeChannel: 'W', announceChannel: 'A' });
  const run = async (i) => {
    const answer = await handle({ id: 'I', token: 'T', application_id: 'APP', ...i });
    if (answer) return answer;
    assert.match(replies[0].path, /callback$/);
    return { data: replies.at(-1).body };
  };
  return { calls, replies, run };
};
const press = (custom_id, mine = [], permissions = '0', message = rolePicker(roles)) => ({ type: 3, guild_id: 'G', data: { custom_id }, message, member: { user: { id: 'U' }, roles: mine, permissions } });

test('only accepts requests signed by Discord', () => {
  const { publicKey, privateKey } = crypto.generateKeyPairSync('ed25519');
  const hex = publicKey.export({ format: 'der', type: 'spki' }).subarray(12).toString('hex');
  const timestamp = String(Math.floor(Date.now() / 1000));
  const rawBody = Buffer.from('{"type":1}');
  const signature = crypto.sign(null, Buffer.concat([Buffer.from(timestamp), rawBody]), privateKey).toString('hex');
  const good = { publicKey: hex, signature, timestamp, rawBody };
  assert.equal(isFromDiscord(good), true);
  assert.equal(isFromDiscord({ ...good, rawBody: Buffer.from('{"type":2}') }), false);
  assert.equal(isFromDiscord({ ...good, signature: undefined }), false);
  assert.equal(isFromDiscord({ ...good, now: Date.now() + 600000 }), false);
});

test('picker fits Discord limits and has every role once', () => {
  const p = rolePicker(roles);
  const count = (cs) => cs.reduce((n, c) => n + 1 + count(c.components || []), 0);
  assert.ok(count(p.components) <= 40, `components: ${count(p.components)}`);
  const ids = allButtons(p.components).map((b) => b.custom_id);
  assert.equal(new Set(ids).size, 23);
  assert.throws(() => rolePicker(roles.slice(1)), (e) => e.missing[0] === 'Producer');
});

test('tap adds, second tap removes', async () => {
  let s = setup();
  let r = await s.run(press(`role:do:${id('DJ')}`));
  assert.deepEqual(s.calls.map((c) => c.method), ['PUT']);
  assert.match(r.data.content, /DJ/);
  s = setup();
  await s.run(press(`role:do:${id('DJ')}`, [id('DJ')]));
  assert.deepEqual(s.calls.map((c) => c.method), ['DELETE']);
});

test('level keeps one only', async () => {
  const s = setup();
  await s.run(press(`role:level:${id('Released Artist')}`, [id('Just Starting'), id('DJ')]));
  assert.deepEqual(s.calls.map((c) => [c.method, c.path.split('/').pop()]), [['DELETE', id('Just Starting')], ['PUT', id('Released Artist')]]);
});

test('a role that is not on the message is refused', async () => {
  const s = setup();
  await s.run(press('role:do:999'));
  assert.equal(s.calls.length, 0);
});

test('members cannot announce or post the picker', async () => {
  const s = setup();
  for (const i of [
    { type: 2, data: { name: 'announce' } }, { type: 2, data: { name: 'rolepicker' } },
    { type: 5, data: { custom_id: 'announce:none', components: [] } }, { type: 3, data: { custom_id: 'post:everyone' }, message: { content: 'x' } },
  ]) {
    const r = await s.run({ guild_id: 'G', member: { user: { id: 'U' }, roles: [], permissions: '1024' }, ...i });
    assert.match(r.data.content, /Only admins/);
  }
  assert.equal(s.calls.length, 0);
});

test('announcement: form, preview, post, and only the chosen ping', async () => {
  const s = setup();
  const admin = { guild_id: 'G', member: { user: { id: 'U' }, roles: [], permissions: '8' } };
  const form = await s.run({ ...admin, type: 2, data: { name: 'announce', options: [{ name: 'ping', value: 'Release Pings' }] } });
  assert.equal(form.data.custom_id, 'announce:Release Pings');
  const field = (custom_id, value) => ({ type: 1, components: [{ type: 4, custom_id, value }] });
  const preview = await s.run({ ...admin, type: 5, data: { custom_id: form.data.custom_id, components: [field('title', 'Out now'), field('text', 'Listen @everyone')] } });
  assert.equal(preview.data.flags, 64);
  assert.equal(s.calls.length, 0);
  await s.run({ ...admin, type: 3, data: { custom_id: preview.data.components[0].components[0].custom_id }, message: { id: 'M', content: preview.data.content } });
  const sent = s.calls.at(-1);
  assert.equal(sent.path, '/channels/A/messages');
  assert.deepEqual(sent.body.allowed_mentions, { parse: [], roles: [id('Release Pings')] });
  assert.match(sent.body.content, /^## Out now\nListen/);
});

test('longest announcement still fits in one message', async () => {
  const s = setup();
  const admin = { guild_id: 'G', member: { user: { id: 'U' }, roles: [], permissions: '8' } };
  await s.run({ ...admin, type: 3, data: { custom_id: 'post:Release Pings' }, message: { id: 'M', content: `## ${'t'.repeat(100)}\n${'x'.repeat(1800)}` } });
  assert.ok(s.calls.at(-1).body.content.length <= 2000);
});

test('says so when it lacks permission', async () => {
  const r = await setup(403).run(press(`role:do:${id('DJ')}`));
  assert.match(r.data.content, /not allowed/);
});

test('answers Discord before doing any work', async () => {
  const order = [];
  const api = async (method, path) => { order.push(path); return path.endsWith('/roles') ? roles : null; };
  await createHandler({ api, guildId: 'G', welcomeChannel: 'W', announceChannel: 'A' })({ id: 'I', token: 'T', application_id: 'APP', ...press(`role:do:${id('DJ')}`) });
  assert.deepEqual(order, ['/interactions/I/T/callback', `/guilds/G/members/U/roles/${id('DJ')}`, '/webhooks/APP/T/messages/@original']);
});

test('repost keeps the text word for word, in the same channel, with every button', async () => {
  const s = setup();
  const text = '**Hi** <#123> @everyone\nhttps://hyardrecords.com';
  await s.run({ type: 2, guild_id: 'G', channel_id: 'C', data: { name: REPOST, target_id: 'M', resolved: { messages: { M: { content: text } } } }, member: { user: { id: 'U' }, roles: [], permissions: '8' } });
  const sent = s.calls.at(-1);
  assert.equal(sent.path, '/channels/C/messages');
  assert.ok(sent.body.components[0].components[0].content.startsWith(text));
  assert.deepEqual(sent.body.allowed_mentions, { parse: [] });
  assert.equal(allButtons(sent.body.components).length, 23);
});

test('members cannot repost', async () => {
  const s = setup();
  const r = await s.run({ type: 2, guild_id: 'G', data: { name: REPOST }, member: { user: { id: 'U' }, roles: [], permissions: '0' } });
  assert.match(r.data.content, /Only admins/);
  assert.equal(s.calls.length, 0);
});

test('failed command registration is not hidden', async () => {
  await assert.rejects(setup(401).run({ type: 1 }));
});

test('announce without a title posts only the text, in the same channel, pinging nobody', async () => {
  const calls = [];
  const handle = createHandler({ api: async (method, path, body) => { calls.push({ method, path, body }); }, guildId: 'g', welcomeChannel: 'w', announceChannel: 'a' });
  const member = { permissions: '8' };
  const preview = await handle({
    type: 5, guild_id: 'g', member,
    data: { custom_id: 'announce:everyone', components: [{ components: [{ custom_id: 'title', value: '' }] }, { components: [{ custom_id: 'text', value: 'Hi @everyone' }] }] },
  });
  assert.equal(preview.data.content, 'Hi @everyone');
  const button = preview.data.components[0].components[0];
  assert.equal(button.custom_id, 'post:here');
  await handle({ type: 3, id: '1', token: 't', application_id: 'app', guild_id: 'g', channel_id: 'general', member, data: { custom_id: button.custom_id }, message: { id: '2', content: preview.data.content } });
  const post = calls.find((c) => c.path === '/channels/general/messages');
  assert.equal(post.body.content, 'Hi @everyone');
  assert.deepEqual(post.body.allowed_mentions, { parse: [] });
  assert.ok(!calls.some((c) => c.path === '/channels/a/messages'));
});
