#!/bin/bash
# Copy the bot's token in Discord, then run this. It never shows the key.
set -u
cd "$(dirname "$0")/.." || exit 1
KEY="$(pbpaste | tr -d '[:space:]')"
if ! [[ "$KEY" =~ ^[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{5,}\.[A-Za-z0-9_-]{25,}$ ]]; then
  echo "NOT SAVED: what you copied last is not the bot's key. In Discord press Reset Token, then Copy, and run this again."
  exit 1
fi
CODE="$(printf 'header = "Authorization: Bot %s"\n' "$KEY" | curl -s -o /dev/null -w '%{http_code}' -K - https://discord.com/api/v10/users/@me)"
if [ "$CODE" != "200" ]; then
  echo "NOT SAVED: Discord did not accept the key (code $CODE). Press Reset Token, then Copy, and run this again."
  exit 1
fi
if printf '%s' "$KEY" | firebase functions:secrets:set DISCORD_BOT_TOKEN --data-file - --project hyardrecords --force; then
  printf '' | pbcopy
  echo "SAVED. The key is stored and your clipboard is cleared."
else
  echo "NOT SAVED: Firebase gave the error above."
  exit 1
fi
