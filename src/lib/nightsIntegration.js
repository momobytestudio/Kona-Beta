// Reports Kona's connected Discord servers to the Nights Create Embed website.
// Configure NIGHTS_INTEGRATION_KEY in the bot host to enable this integration.

const DEFAULT_API_ORIGIN = 'https://api.nights.run.place';

module.exports = function startNightsPresence(client, logger = console) {
  const key = process.env.NIGHTS_INTEGRATION_KEY;
  if (!key) {
    logger.info?.('Nights website integration disabled — NIGHTS_INTEGRATION_KEY is not configured');
    return;
  }

  const origin = (process.env.NIGHTS_API_URL || DEFAULT_API_ORIGIN).replace(/\\/+$/, '');
  const endpoint = origin + '/internal/kona/presence';
  let running = false;

  const sync = async () => {
    if (running || !client.isReady()) return;
    running = true;
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          'x-kona-integration-key': key
        },
        body: JSON.stringify({ guild_ids: [...client.guilds.cache.keys()] }),
        signal: AbortSignal.timeout(10000)
      });

      if (!response.ok) {
        const detail = (await response.text()).slice(0, 300);
        throw new Error('HTTP ' + response.status + (detail ? ': ' + detail : ''));
      }

      logger.info?.('Nights website presence synced (' + client.guilds.cache.size + ' servers)');
    } catch (error) {
      logger.error?.('Nights website presence sync failed: ' + (error?.message || String(error)));
    } finally {
      running = false;
    }
  };

  client.on('guildCreate', sync);
  client.on('guildDelete', sync);
  sync();

  const timer = setInterval(sync, 60 * 1000);
  timer.unref?.();
};
