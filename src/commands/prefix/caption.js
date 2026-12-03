const axios = require('axios');
const sharp = require('sharp');

const MAX_BYTES = 8 * 1024 * 1024;
const MAX_WIDTH = 1000;

function escapeXml(value) {
  return value.replace(/[<>&"']/g, char => ({
    '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&apos;'
  })[char]);
}

function wrapText(text, maxChars = 26) {
  const words = text.split(/\s+/).filter(Boolean);
  const lines = [];
  let line = '';
  for (const word of words) {
    const next = line ? line + ' ' + word : word;
    if (next.length > maxChars && line) { lines.push(line); line = word; }
    else line = next;
  }
  if (line) lines.push(line);
  return lines.slice(0, 3);
}

function makeSvg(width, height, topText, bottomText) {
  const fontSize = Math.max(24, Math.min(58, Math.round(width * 0.065)));
  const lineHeight = Math.round(fontSize * 1.12);
  function block(lines, y, bottom) {
    if (!lines.length) return '';
    const startY = bottom ? y - ((lines.length - 1) * lineHeight) : y + fontSize;
    const tspans = lines.map((line, i) =>
      '<tspan x="' + (width / 2) + '" dy="' + (i === 0 ? 0 : lineHeight) + '">' + escapeXml(line) + '</tspan>'
    ).join('');
    return '<text x="' + (width / 2) + '" y="' + startY + '" text-anchor="middle" font-family="Impact, Arial Black, sans-serif" font-size="' + fontSize + '" font-weight="900" fill="#ffffff" stroke="#000000" stroke-width="' + Math.max(3, fontSize * 0.09) + '" stroke-linejoin="round" paint-order="stroke">' + tspans + '</text>';
  }
  const svg = '<svg width="' + width + '" height="' + height + '" viewBox="0 0 ' + width + ' ' + height + '" xmlns="http://www.w3.org/2000/svg">' +
    block(wrapText(topText), 18, false) +
    block(wrapText(bottomText), height - 18, true) + '</svg>';
  return Buffer.from(svg);
}

async function getImageSource(message) {
  const findAttachment = msg => msg?.attachments.find(item =>
    /^image\/(png|jpeg|webp|gif)$/i.test(item.contentType || '') ||
    /\.(png|jpe?g|webp|gif)(?:$|\?)/i.test(item.url)
  );
  const attachment = findAttachment(message);
  if (attachment) return attachment.url;

  if (message.reference?.messageId) {
    const replied = await message.channel.messages.fetch(message.reference.messageId).catch(() => null);
    const repliedAttachment = findAttachment(replied);
    if (repliedAttachment) return repliedAttachment.url;
    const embedImage = replied?.embeds.find(embed => embed.image?.url)?.image?.url;
    if (embedImage) return embedImage;
  }
  return message.embeds.find(embed => embed.image?.url)?.image?.url || null;
}

module.exports = {
  name: 'caption',
  description: 'Add captions to an image or animated GIF',
  aliases: ['meme', 'memecaption'],

  async execute(message, args) {
    const rawCaption = args.join(' ').trim();
    if (!rawCaption) {
      return message.reply({
        content: 'Usage: .caption top text | bottom text\nAttach an image or reply to a message containing an image/GIF.\nUse .caption bottom text for a bottom-only caption.'
      });
    }

    const parts = rawCaption.split('|');
    const topText = parts.length > 1 ? parts.shift().trim() : '';
    const bottomText = parts.length > 1 || rawCaption.includes('|') ? parts.join('|').trim() : rawCaption;
    if (topText.length > 180 || bottomText.length > 180) {
      return message.reply('Caption text must be 180 characters or fewer per line.');
    }
    if (!topText && !bottomText) return message.reply('Please provide caption text.');

    const imageUrl = await getImageSource(message);
    if (!imageUrl) return message.reply('Attach an image/GIF or reply to a message containing one.');

    const loading = await message.reply('Creating your caption...');
    try {
      const response = await axios.get(imageUrl, {
        responseType: 'arraybuffer', timeout: 20000,
        maxContentLength: MAX_BYTES, maxBodyLength: MAX_BYTES,
        headers: { 'User-Agent': 'Kona Discord Bot' }
      });
      const input = Buffer.from(response.data);
      if (!input.length || input.length > MAX_BYTES) throw new Error('Image is larger than 8 MB.');

      const metadata = await sharp(input, { animated: true, limitInputPixels: 40000000 }).metadata();
      if (!['gif', 'png', 'jpeg', 'webp'].includes(metadata.format)) {
        throw new Error('Supported formats are PNG, JPG, WEBP, and GIF.');
      }
      if (!metadata.width || !metadata.height) throw new Error('Could not read this image.');

      const frameHeight = metadata.pageHeight || metadata.height;
      const scale = Math.min(1, MAX_WIDTH / metadata.width);
      const width = Math.max(1, Math.round(metadata.width * scale));
      const height = Math.max(1, Math.round(frameHeight * scale));
      const svg = makeSvg(width, height, topText, bottomText);

      let output;
      let filename;
      if (metadata.format === 'gif') {
        output = await sharp(input, { animated: true, limitInputPixels: 40000000 })
          .resize({ width: MAX_WIDTH, withoutEnlargement: true })
          .composite([{ input: svg, top: 0, left: 0 }])
          .gif({ loop: metadata.loop ?? 0, effort: 5 })
          .toBuffer();
        filename = 'kona-caption.gif';
      } else {
        output = await sharp(input, { limitInputPixels: 40000000 })
          .resize({ width: MAX_WIDTH, withoutEnlargement: true })
          .composite([{ input: svg, top: 0, left: 0 }])
          .png().toBuffer();
        filename = 'kona-caption.png';
      }

      if (output.length > MAX_BYTES) throw new Error('Captioned image exceeds Discord’s 8 MB upload limit.');
      await loading.edit({
        content: 'Caption created for ' + message.author + '.',
        files: [{ attachment: output, name: filename }]
      });
    } catch (error) {
      console.error('[CAPTION] Failed:', error);
      const reason = error.response?.status === 413
        ? 'That image is too large. Please use an image under 8 MB.'
        : (error.message || 'Unknown image-processing error');
      await loading.edit('Couldn’t create the caption: ' + reason).catch(() => {});
    }
  }
};
