# Create Embed server message integration

Kona can consume per-server message designs saved by the Create Embed website. The website stores presentation settings; Kona remains responsible for Discord events, sending messages, ticket creation, and reaction-role behavior.

## Environment

Set these variables in Kona's hosting environment (do not add them to `src/config.js` or commit them):

- `CREATE_EMBED_API_URL` — optional; defaults to the Create Embed Neon Function URL.
- `KONA_INTEGRATION_KEY` — required shared secret. It must exactly match the Neon Function environment variable with the same name.

The shared key is used only for server-to-server API calls. Do not expose it in website JavaScript, browser storage, logs, or Discord messages.

## Supported message types

- `welcome` — overrides the configured welcome design when a member joins.
- `goodbye` — overrides the configured farewell design when a member leaves.
- `boost` — sends the saved boost announcement when a member begins boosting.
- `ticket` — applies the saved visual design to the ticket panel while keeping Kona's category selector and ticket workflow.
- `reaction_roles` — applies the saved visual design to the reaction-role panel while keeping Kona's existing emoji-to-role assignment behavior.

If no website configuration exists, existing Kona behavior is unchanged. A disabled event message is not sent. Ticket/reaction-role interactions remain controlled by Kona.

## Presence and polling

Kona reports its current guild IDs to `POST /internal/kona/presence` once per minute. Create Embed uses this heartbeat to show whether Kona is currently detected in a selected server and blocks message configuration when no recent heartbeat exists.

Message configuration reads use `GET /internal/kona/guilds/:guildId/messages/:type`. Results are cached in the bot process for 30 seconds. If the website API is unavailable, Kona falls back to its existing local configuration and event behavior.

## Security

The website validates message payloads and supported placeholders. Kona never executes user-supplied code, never receives a Discord bot token from the website, and only accepts the configuration API when the shared integration key is present.
