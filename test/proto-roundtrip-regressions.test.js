import { test } from 'node:test';
import assert from 'node:assert/strict';
import waproto from '../WAProto/index.js';
import { normalizeMessageContent } from '../src/Utils/messages.js';

const { ChatSolidColorWallpaper, MusicMessage } = waproto.proto.Message;

test('wallpaper string and fixed32 values sharing field numbers round trip', () => {
    const original = {
        colorLight: '#ffffff',
        colorDark: '#000000',
        backgroundLightArgb: 0xff112233,
        backgroundDarkArgb: 0xff445566
    };
    const decoded = ChatSolidColorWallpaper.decode(ChatSolidColorWallpaper.encode(ChatSolidColorWallpaper.fromObject(original)).finish());
    for (const [key, value] of Object.entries(original)) assert.equal(decoded[key], value);
});

test('music lyrics can be converted and round tripped', () => {
    const input = MusicMessage.fromObject({ lyrics: { lines: [{}] } });
    const decoded = MusicMessage.decode(MusicMessage.encode(input).finish());
    assert.equal(decoded.lyrics.lines.length, 1);
});

test('audio sticker pack wrapper is normalized', () => {
    const content = { conversation: 'hello' };
    assert.deepEqual(normalizeMessageContent({ audioStickerPackMessage: { message: content } }), content);
});
