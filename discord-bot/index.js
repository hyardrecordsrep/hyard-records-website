// Hyard's Discord bot on Firebase (region europe-west1). Separate from the shop's functions.
const { onRequest } = require('firebase-functions/v2/https');
const { defineSecret, defineString } = require('firebase-functions/params');
const { isFromDiscord, discord, createHandler } = require('./bot');

const DISCORD_BOT_TOKEN = defineSecret('DISCORD_BOT_TOKEN');
const DISCORD_PUBLIC_KEY = defineString('DISCORD_PUBLIC_KEY');

exports.discordBot = onRequest({ region: 'europe-west1', maxInstances: 3, memory: '256MiB', secrets: [DISCORD_BOT_TOKEN] }, async (req, res) => {
  const ok = req.method === 'POST' && isFromDiscord({
    publicKey: DISCORD_PUBLIC_KEY.value(),
    signature: req.get('X-Signature-Ed25519'),
    timestamp: req.get('X-Signature-Timestamp'),
    rawBody: req.rawBody,
  });
  if (!ok) return res.status(401).send('Not from Discord');
  const handle = createHandler({
    api: discord(DISCORD_BOT_TOKEN.value().trim()),
    guildId: '1587226613689618443',
    welcomeChannel: '1587226616818434100',
    announceChannel: '1587227299718373426',
  });
  const answer = await handle(req.body);
  return answer ? res.json(answer) : res.status(202).end();
});
