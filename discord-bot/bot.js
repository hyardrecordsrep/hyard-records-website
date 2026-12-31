// Everything the bot does, kept free of Firebase so it can be tested on its own.
// Discord calls us over HTTPS for every button press and command, so nothing has to stay running.
const crypto = require('crypto');

const API = 'https://discord.com/api/v10';
const ADMINISTRATOR = 8n;
const EPHEMERAL = 64;
const COMPONENTS_V2 = 32768;

// Only these roles can ever be picked. Names must match the server's roles exactly.
const GROUPS = [
  { key: 'do', title: 'What do you do?', roles: ['Producer', 'DJ', 'Vocalist', 'Mixing Engineer', 'Visual Artist', 'Listener'] },
  { key: 'ping', title: 'What should we ping you about?', roles: ['Release Pings', 'Reel Pings', 'Event Pings', 'Plugin Pings'] },
  { key: 'daw', title: 'What do you make music in?', roles: ['FL Studio', 'Ableton Live', 'Logic Pro', 'Other DAW'] },
  { key: 'genre', title: 'What do you make or listen to?', roles: ['Dark Electronic', 'House', 'Drum and Bass', 'Trap and Drill', 'Hip Hop', 'Bass Music'] },
  { key: 'level', title: 'How far along are you? (one only)', one: true, roles: ['Just Starting', 'Making Tracks', 'Released Artist'] },
];
const PINGS = GROUPS.find((g) => g.key === 'ping').roles;

const REPOST = 'Repost as Hyard + roles';
const COMMANDS = [
  {
    name: 'announce',
    description: 'Write an announcement. You see a preview before it is posted.',
    default_member_permissions: String(ADMINISTRATOR),
    contexts: [0],
    options: [{
      name: 'ping',
      description: 'Who gets a notification (leave empty for nobody)',
      type: 3,
      required: false,
      choices: [...PINGS, 'everyone'].map((name) => ({ name, value: name })),
    }],
  },
  {
    name: 'rolepicker',
    description: 'Post the pick-your-roles message in the welcome channel.',
    default_member_permissions: String(ADMINISTRATOR),
    contexts: [0],
  },
  {
    // Right-click a message > Apps
    name: REPOST,
    type: 3,
    default_member_permissions: String(ADMINISTRATOR),
    contexts: [0],
  },
];

const KEY_PREFIX = Buffer.from('302a300506032b6570032100', 'hex');
// True only when the request was really signed by Discord, and recently.
const isFromDiscord = ({ publicKey, signature, timestamp, rawBody, now = Date.now() }) => {
  try {
    if (!/^[0-9a-f]{64}$/i.test(publicKey) || !/^[0-9a-f]{128}$/i.test(signature || '')) return false;
    if (!/^\d+$/.test(timestamp || '') || Math.abs(now / 1000 - Number(timestamp)) > 300) return false;
    const key = crypto.createPublicKey({ key: Buffer.concat([KEY_PREFIX, Buffer.from(publicKey, 'hex')]), format: 'der', type: 'spki' });
    return crypto.verify(null, Buffer.concat([Buffer.from(timestamp), rawBody]), key, Buffer.from(signature, 'hex'));
  } catch {
    return false;
  }
};

const discord = (token, fetchImpl = fetch) => async (method, path, body) => {
  const res = await fetchImpl(API + path, {
    method,
    headers: { Authorization: `Bot ${token}`, 'Content-Type': 'application/json', 'User-Agent': 'DiscordBot (https://discord.com, 1.0)' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (!res.ok) {
    const err = new Error(`Discord ${method} ${res.status}`);
    err.status = res.status;
    throw err;
  }
  return res.status === 204 ? null : res.json().catch(() => null);
};

const rolePicker = (serverRoles, intro = '') => {
  const idOf = new Map(serverRoles.map((r) => [r.name, r.id]));
  const missing = GROUPS.flatMap((g) => g.roles).filter((name) => !idOf.has(name));
  if (missing.length) throw Object.assign(new Error('Missing roles'), { missing });
  const parts = [{ type: 10, content: `${intro ? `${intro}\n\n` : ''}## Pick your roles\nTap a button to get a role. Tap it again to remove it.` }];
  for (const g of GROUPS) {
    parts.push({ type: 10, content: `**${g.title}**` });
    for (let i = 0; i < g.roles.length; i += 3) {
      parts.push({
        type: 1,
        components: g.roles.slice(i, i + 3).map((name) => ({ type: 2, style: 2, label: name.replace(/ Pings$/, 's'), custom_id: `role:${g.key}:${idOf.get(name)}` })),
      });
    }
  }
  return { flags: COMPONENTS_V2, components: [{ type: 17, components: parts }], allowed_mentions: { parse: [] } };
};

const allButtons = (components = []) => components.flatMap((c) => (c.type === 2 ? [c] : allButtons(c.components)));
const say = (content) => ({ type: 4, data: { content, flags: EPHEMERAL, allowed_mentions: { parse: [] } } });
const replace = (content) => ({ type: 7, data: { content, components: [], allowed_mentions: { parse: [] } } });
const isAdmin = (i) => (BigInt(i.member?.permissions || 0) & ADMINISTRATOR) === ADMINISTRATOR;
const field = (i, id) => allFields(i.data.components).find((f) => f.custom_id === id)?.value?.trim() || '';
const allFields = (rows = []) => rows.flatMap((r) => (r.components ? allFields(r.components) : r.component ? [r.component] : [r]));

const createHandler = ({ api, guildId, welcomeChannel, announceChannel }) => {
  const toggleRole = async (i) => {
    const [, group, roleId] = i.data.custom_id.split(':');
    const buttons = allButtons(i.message.components);
    const label = buttons.find((b) => b.custom_id === i.data.custom_id)?.label;
    if (!label) return say('That button is out of date.');
    const path = (id) => `/guilds/${guildId}/members/${i.member.user.id}/roles/${id}`;
    const name = group === 'ping' ? `${label} pings` : label;
    if (i.member.roles.includes(roleId)) {
      await api('DELETE', path(roleId));
      return say(`Removed: **${name}**`);
    }
    if (GROUPS.find((g) => g.key === group)?.one) {
      const others = buttons.map((b) => b.custom_id.split(':')).filter(([, g, id]) => g === group && id !== roleId && i.member.roles.includes(id));
      await Promise.all(others.map(([, , id]) => api('DELETE', path(id))));
    }
    await api('PUT', path(roleId));
    return say(`You now have: **${name}**`);
  };

  const askAnnouncement = (i) => {
    const ping = i.data.options?.find((o) => o.name === 'ping')?.value || 'none';
    return {
      type: 9,
      data: {
        custom_id: `announce:${ping}`,
        title: 'New announcement',
        components: [
          { type: 1, components: [{ type: 4, custom_id: 'title', label: 'Title (empty = plain post in this channel)', style: 1, max_length: 100, required: false }] },
          { type: 1, components: [{ type: 4, custom_id: 'text', label: 'Message (links work)', style: 2, max_length: 1800, required: true }] },
        ],
      },
    };
  };

  const previewAnnouncement = (i) => {
    // No title: the text alone, in the channel where the command was typed, never a ping.
    const title = field(i, 'title').replace(/\s+/g, ' ');
    const ping = title ? i.data.custom_id.split(':')[1] : 'here';
    return {
      type: 4,
      data: {
        flags: EPHEMERAL,
        content: title ? `## ${title}\n${field(i, 'text')}` : field(i, 'text'),
        allowed_mentions: { parse: [] },
        components: [{
          type: 1,
          components: [
            { type: 2, style: 3, label: ping === 'here' ? 'Post here, no ping' : ping === 'none' ? 'Post, no ping' : `Post and ping ${ping}`, custom_id: `post:${ping}` },
            { type: 2, style: 2, label: 'Cancel', custom_id: 'cancel' },
          ],
        }],
      },
    };
  };

  const postAnnouncement = async (i) => {
    const ping = i.data.custom_id.split(':')[1];
    let mention = '';
    let allowed = { parse: [] };
    if (ping === 'everyone') {
      mention = '\n\n@everyone';
      allowed = { parse: ['everyone'] };
    } else if (PINGS.includes(ping)) {
      const role = (await api('GET', `/guilds/${guildId}/roles`)).find((r) => r.name === ping);
      if (!role) return replace(`Not posted: the role ${ping} no longer exists.`);
      mention = `\n\n<@&${role.id}>`;
      allowed = { parse: [], roles: [role.id] };
    }
    // The text itself must never ping: only the mention we add does.
    const text = mention === '\n\n@everyone' ? i.message.content.replace(/@(everyone|here)/g, '@\u200b$1') : i.message.content;
    // Discord drops a repeat with the same nonce, so a double tap posts once.
    const channel = ping === 'here' ? i.channel_id : announceChannel;
    await api('POST', `/channels/${channel}/messages`, { content: text + mention, allowed_mentions: allowed, nonce: i.message.id, enforce_nonce: true });
    return replace(`Posted in <#${channel}>.`);
  };

  const postPicker = async (channel, intro) => {
    let body;
    try {
      body = rolePicker(await api('GET', `/guilds/${guildId}/roles`), intro);
    } catch (e) {
      if (e.missing) return say(`Not posted. These roles are missing: ${e.missing.join(', ')}`);
      throw e;
    }
    await api('POST', `/channels/${channel}/messages`, body);
    return say(`Posted in <#${channel}>.`);
  };

  const repost = (i) => {
    const message = i.data.resolved?.messages?.[i.data.target_id];
    if (!message?.content) return say('That message has no text to repost.');
    if (message.content.length > 3000) return say('That message is too long. Keep it under 3000 characters.');
    return postPicker(i.channel_id, message.content);
  };

  // Discord waits only 3 seconds. Anything that talks to Discord first says "working on it",
  // then does the work and fills in the answer.
  const answerLater = async (i, work) => {
    const updates = i.type === 3 && !i.data.custom_id.startsWith('role:');
    await api('POST', `/interactions/${i.id}/${i.token}/callback`, updates ? { type: 6 } : { type: 5, data: { flags: EPHEMERAL } });
    let answer;
    try {
      answer = await work();
    } catch (e) {
      console.error(e.message);
      answer = say(e.status === 403 ? 'I am not allowed to do that. An admin needs to check my role.' : 'That did not work. Try again in a moment.');
    }
    const { content, components = [] } = answer.data;
    await api('PATCH', `/webhooks/${i.application_id}/${i.token}/messages/@original`, { content, components, allowed_mentions: { parse: [] } });
    return null;
  };

  return async (i) => {
    if (i.type === 1) {
      // Sent when the bot's address is saved in Discord: a good moment to register the commands.
      // A failure here makes Discord refuse the address, so it cannot go unnoticed.
      await api('PUT', `/applications/${i.application_id}/guilds/${guildId}/commands`, COMMANDS);
      return { type: 1 };
    }
    if (i.guild_id !== guildId) return say('This bot only works in the Hyard server.');
    const id = i.data.custom_id || '';
    if (i.type === 3 && id.startsWith('role:')) return answerLater(i, () => toggleRole(i));
    if (!isAdmin(i)) return say('Only admins can do that.');
    if (i.type === 2 && i.data.name === 'announce') return askAnnouncement(i);
    if (i.type === 2 && i.data.name === 'rolepicker') return answerLater(i, () => postPicker(welcomeChannel));
    if (i.type === 2 && i.data.name === REPOST) return answerLater(i, () => repost(i));
    if (i.type === 5 && id.startsWith('announce:')) return previewAnnouncement(i);
    if (i.type === 3 && id.startsWith('post:')) return answerLater(i, () => postAnnouncement(i));
    if (i.type === 3 && id === 'cancel') return replace('Cancelled. Nothing was posted.');
    return say('I do not know that one.');
  };
};

module.exports = { REPOST, GROUPS, COMMANDS, isFromDiscord, discord, rolePicker, createHandler, allButtons };
