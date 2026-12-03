// Convert user-entered emoji text into the API shape Discord expects for component emojis.
// Custom emoji mentions must be split into name + snowflake ID; passing the full
// <:name:id> string as the emoji name causes COMPONENT_INVALID_EMOJI.
function toComponentEmoji(value) {
    if (typeof value !== 'string') return null;
    const emoji = value.trim();
    if (!emoji) return null;

    const custom = emoji.match(/^<(a?):([A-Za-z0-9_]{2,32}):(\\d{17,20})>$/);
    if (custom) {
        return { id: custom[3], name: custom[2], animated: custom[1] === 'a' };
    }

    // Plain Unicode emoji are sent as the emoji name. Reject Discord-style
    // shortcodes and malformed custom-emoji syntax instead of sending invalid data.
    if (/[<>]/.test(emoji) || /^:[A-Za-z0-9_+-]+:$/.test(emoji)) return null;
    return { name: emoji };
}

module.exports = { toComponentEmoji };
