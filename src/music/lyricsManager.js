const axios = require('axios');
const LIRIQO_BASE = 'https://api.liriqo-alfarrizi.my.id/v1';
const LRCLIB_BASE = 'https://lrclib.net/api';
const HEADERS = { 'User-Agent': 'KonaDiscordBot/1.0.0', 'X-Client-ID': 'kona-discord-music' };
function getYouTubeId(url) {
    if (!url) return null;
    const match = String(url).match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([A-Za-z0-9_-]{11})/);
    return match ? match[1] : null;
}
function parseLrc(content, durationSeconds = 0) {
    if (!content) return [];
    const entries = [];
    const pattern = /\[(\d{1,2}):(\d{2})(?:\.(\d{1,3}))?\]([^\r\n]*)/g;
    let match;
    while ((match = pattern.exec(content)) !== null) {
        const fraction = (match[3] || '0').padEnd(3, '0').slice(0, 3);
        const start = (Number(match[1]) * 60 + Number(match[2])) * 1000 + Number(fraction);
        const text = (match[4] || '').trim();
        if (text) entries.push({ start, end: null, text, words: [] });
    }
    entries.sort((a, b) => a.start - b.start);
    return entries.map((line, index) => ({ ...line, end: entries[index + 1]?.start || (durationSeconds ? durationSeconds * 1000 : line.start + 5000) }));
}
function normalizeLiriQo(data) {
    const candidates = [];
    if (data?.primary) candidates.push(data.primary);
    if (Array.isArray(data?.tracks)) candidates.push(...data.tracks);
    const track = candidates.find(item => Array.isArray(item?.timed) && item.timed.length) || candidates.find(item => typeof item?.plain === 'string' && item.plain.trim());
    if (!track) return null;
    const lines = Array.isArray(track.timed) ? track.timed.map(line => {
        const words = Array.isArray(line.words) ? line.words : (Array.isArray(track.words) ? (track.words[line.id] || []) : []);
        return { start: Number(line.start) || 0, end: Number(line.end) || 0, text: String(line.text || ''), words: Array.isArray(words) ? words.map(word => ({ start: Number(word.start) || 0, end: Number(word.end) || 0, text: String(word.text || '') })) : [] };
    }).filter(line => line.text) : [];
    return { provider: 'LiriQo', syncLevel: track.syncLevel || 'plain', source: track.upstreamProvider || track.provider || 'LiriQo', lines, plain: track.plain || lines.map(line => line.text).join('\n') };
}
async function getLiriQoLyrics(song) {
    const params = {};
    const videoId = getYouTubeId(song.url);
    if (videoId) params.v = videoId;
    else {
        params.title = song.name || '';
        params.artist = song.uploader?.name || '';
        if (song.duration) params.duration = song.duration;
    }
    const response = await axios.get(LIRIQO_BASE + '/lyrics', { params, headers: HEADERS, timeout: 20000 });
    if (response.data?.error) throw new Error(response.data.error);
    return normalizeLiriQo(response.data);
}
async function getLrclibLyrics(song) {
    const response = await axios.get(LRCLIB_BASE + '/search', {
        params: { track_name: song.name || '', artist_name: song.uploader?.name || undefined },
        headers: { 'User-Agent': 'KonaDiscordBot/1.0.0 (lyrics fallback)' }, timeout: 12000
    });
    const results = Array.isArray(response.data) ? response.data : [];
    if (!results.length) return null;
    const targetDuration = Number(song.duration) || 0;
    const sorted = results.slice().sort((a, b) => {
        const aDiff = targetDuration && a.duration ? Math.abs(a.duration - targetDuration) : 0;
        const bDiff = targetDuration && b.duration ? Math.abs(b.duration - targetDuration) : 0;
        return aDiff - bDiff;
    });
    const result = sorted.find(item => item.syncedLyrics) || sorted.find(item => item.plainLyrics);
    if (!result) return null;
    return { provider: 'LRCLIB', syncLevel: result.syncedLyrics ? 'line' : 'plain', source: 'LRCLIB', lines: parseLrc(result.syncedLyrics, song.duration), plain: result.plainLyrics || result.syncedLyrics || '' };
}
async function getLyrics(song) {
    try {
        const primary = await getLiriQoLyrics(song);
        if (primary && (primary.lines.length || primary.plain)) return primary;
    } catch (error) { console.warn('[Music] LiriQo lookup failed:', error.message); }
    try {
        const fallback = await getLrclibLyrics(song);
        if (fallback) return fallback;
    } catch (error) { console.warn('[Music] LRCLIB lookup failed:', error.message); }
    return null;
}
module.exports = { getLyrics, parseLrc, getYouTubeId };
