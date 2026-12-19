'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const Module = require('node:module');

function loadStickerHelpers() {
    const target = path.resolve(__dirname, '../src/commands/prefix/sticker.js');
    const originalLoad = Module._load;
    delete require.cache[target];
    Module._load = function (request, parent, isMain) {
        if (parent?.filename === target && request === 'discord.js') return {};
        if (parent?.filename === target && request === '@napi-rs/canvas') return {};
        return originalLoad.call(this, request, parent, isMain);
    };
    try { return require(target)._internals; }
    finally { Module._load = originalLoad; delete require.cache[target]; }
}

test('sticker URL validation blocks loopback and accepts public literal IPs', async () => {
    const helpers = loadStickerHelpers();
    assert.equal(await helpers.resolvePublicUrl('https://127.0.0.1/image.png'), null);
    assert.equal(await helpers.resolvePublicUrl('https://10.0.0.8/image.png'), null);
    assert.equal(await helpers.resolvePublicUrl('https://[::1]/image.png'), null);
    assert.equal(await helpers.resolvePublicUrl('https://[::ffff:127.0.0.1]/image.png'), null);
    assert.ok(await helpers.resolvePublicUrl('https://8.8.8.8/image.png'));
    assert.ok(await helpers.resolvePublicUrl('https://[2606:4700:4700::1111]/image.png'));
});

test('sticker private-address detection blocks private IPv4 and IPv6 ranges', () => {
    const helpers = loadStickerHelpers();
    assert.equal(helpers.isPrivateAddress('192.168.1.1'), true);
    assert.equal(helpers.isPrivateAddress('172.20.1.1'), true);
    assert.equal(helpers.isPrivateAddress('127.0.0.1'), true);
    assert.equal(helpers.isPrivateAddress('fc00::1'), true);
    assert.equal(helpers.isPrivateAddress('fe80::1'), true);
    assert.equal(helpers.isPrivateAddress('::ffff:127.0.0.1'), true);
    assert.equal(helpers.isPrivateAddress('2001:db8::1'), true);
    assert.equal(helpers.isPrivateAddress('2606:4700:4700::1111'), false);
    assert.equal(helpers.isPrivateAddress('8.8.8.8'), false);
});

test('animated APNG is preserved only when it has Discord sticker dimensions', async () => {
    const helpers = loadStickerHelpers();
    const makeApng = (width, height) => {
        const buffer = Buffer.alloc(40);
        Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]).copy(buffer, 0);
        buffer.writeUInt32BE(width, 16);
        buffer.writeUInt32BE(height, 20);
        Buffer.from('acTL').copy(buffer, 24);
        return buffer;
    };
    const valid = makeApng(320, 320);
    assert.equal(helpers.detectImageType(valid), 'image/apng');
    const normalized = await helpers.normalizeImage(valid, 'image/apng');
    assert.equal(normalized.buffer, valid);
    await assert.rejects(() => helpers.normalizeImage(makeApng(256, 256), 'image/apng'), /320×320/);
});
