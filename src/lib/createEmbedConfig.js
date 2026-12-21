const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require("discord.js");

const API_BASE = (process.env.CREATE_EMBED_API_URL || "https://br-aged-snow-bictwk13-crembedapi.compute.c-5.ap-southeast-1.aws.neon.tech").replace(/\/$/, "");
const cache = new Map();
const CACHE_TTL = 30000;

async function getMessageConfig(guildId, type) {
  const key = String(guildId) + ":" + String(type);
  const cached = cache.get(key);
  if (cached && Date.now() - cached.at < CACHE_TTL) return cached.value;
  const integrationKey = process.env.KONA_INTEGRATION_KEY;
  if (!integrationKey) return null;
  try {
    const response = await fetch(API_BASE + "/internal/kona/guilds/" + encodeURIComponent(guildId) + "/messages/" + encodeURIComponent(type), {
      headers: { "x-kona-integration-key": integrationKey },
      signal: AbortSignal.timeout(4000)
    });
    if (!response.ok) throw new Error("Create Embed API returned HTTP " + response.status);
    const data = await response.json();
    const value = data.config || null;
    cache.set(key, { value, at: Date.now() });
    return value;
  } catch (error) {
    console.warn("[Create Embed] Configuration fetch failed:", error.message);
    return null;
  }
}

function renderText(value, context = {}) {
  if (typeof value !== "string" || !value) return "";
  const member = context.member || null;
  const user = member?.user || context.user || null;
  const guild = context.guild || member?.guild || null;
  const channel = context.channel || null;
  const replacements = {
    "{user}": member?.displayName || user?.globalName || user?.username || "there",
    "{mention}": user?.id ? "<@" + user.id + ">" : "",
    "{server}": guild?.name || "",
    "{membercount}": String(guild?.memberCount ?? ""),
    "{username}": user?.username || "",
    "{ticket_channel}": channel?.id ? "<#" + channel.id + ">" : ""
  };
  return value.replace(/\{user\}|\{mention\}|\{server\}|\{membercount\}|\{username\}|\{ticket_channel\}/g, (token) => replacements[token] ?? "");
}

function buildMessagePayload(config, context = {}) {
  if (!config || config.enabled === false) return null;
  const source = config.embed || {};
  const embed = new EmbedBuilder();
  const title = renderText(source.title, context);
  const description = renderText(source.description, context);
  const footer = renderText(source.footer, context);
  const author = renderText(source.author, context);
  const url = renderText(source.url, context);
  const image = renderText(source.image, context);
  const thumbnail = renderText(source.thumbnail, context);
  if (title) embed.setTitle(title);
  if (description) embed.setDescription(description);
  if (source.color && /^#[0-9a-f]{6}$/i.test(source.color)) embed.setColor(parseInt(source.color.slice(1), 16));
  if (url && /^https:\/\//i.test(url)) embed.setURL(url);
  if (author) embed.setAuthor({ name: author });
  if (footer) embed.setFooter({ text: footer });
  if (image && /^https:\/\//i.test(image)) embed.setImage(image);
  if (thumbnail && /^https:\/\//i.test(thumbnail)) embed.setThumbnail(thumbnail);
  if (source.timestamp === true) embed.setTimestamp();
  if (Array.isArray(source.fields)) {
    for (const field of source.fields.slice(0, 25)) {
      if (field?.name && field?.value) embed.addFields({
        name: renderText(field.name, context).slice(0, 256),
        value: renderText(field.value, context).slice(0, 1024),
        inline: field.inline === true
      });
    }
  }
  const components = [];
  const links = Array.isArray(source.buttons) ? source.buttons.slice(0, 5) : [];
  if (links.length) {
    const row = new ActionRowBuilder();
    for (const button of links) {
      if (!button?.label || !/^https:\/\//i.test(button.url || "")) continue;
      row.addComponents(new ButtonBuilder().setLabel(renderText(button.label, context).slice(0, 80)).setStyle(ButtonStyle.Link).setURL(button.url));
    }
    if (row.components.length) components.push(row);
  }
  const content = renderText(config.content, context);
  const payload = { allowedMentions: { parse: [], users: context.member?.id ? [context.member.id] : [] }, components };
  if (content) payload.content = content;
  if (embed.data.title || embed.data.description || embed.data.author || embed.data.fields?.length || embed.data.image || embed.data.thumbnail) {
    payload.embeds = [embed];
  }
  return payload;
}


async function publishGuildPresence(client) {
  const integrationKey = process.env.KONA_INTEGRATION_KEY;
  if (!integrationKey) return false;
  try {
    const response = await fetch(API_BASE + "/internal/kona/presence", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-kona-integration-key": integrationKey
      },
      body: JSON.stringify({ guild_ids: [...client.guilds.cache.keys()] }),
      signal: AbortSignal.timeout(5000)
    });
    if (!response.ok) throw new Error("Create Embed API returned HTTP " + response.status);
    return true;
  } catch (error) {
    console.warn("[Create Embed] Guild presence sync failed:", error.message);
    return false;
  }
}
\nmodule.exports = { getMessageConfig, buildMessagePayload, renderText, publishGuildPresence };
