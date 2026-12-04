import { test } from 'node:test';
import assert from 'node:assert/strict';
import { proto } from '../WAProto/index.js';
import {
    PAYMENT_DEFAULT_SERVICE_TYPE,
    bindPaymentActions,
    currencyDecimals,
    toPaymentMoney
} from '../src/Utils/payment-send.js';
import {
    buildChatThemeSetting,
    buildSolidColorTheme,
    bindChatTheme,
    toChatThemeArgb
} from '../src/Utils/chat-theme.js';
import { MEDIA_HKDF_KEY_MAPPING, MEDIA_PATH_MAP } from '../src/Defaults/index.js';

const makeSocket = () => {
    const relayed = [];
    const sock = {
        user: { id: '94711111111@s.whatsapp.net' },
        authState: { creds: { me: { id: '94711111111@s.whatsapp.net' } } },
        logger: { debug() { }, info() { }, warn() { }, error() { }, trace() { } },
        async relayMessage(jid, message, options) {
            relayed.push({ jid, message, options });
            return { message };
        }
    };
    bindPaymentActions(sock);
    bindChatTheme(sock);
    return { sock, relayed };
};

const lastRelay = relayed => relayed[relayed.length - 1];

test('payment-money-conversion', () => {
    assert.equal(currencyDecimals('USD'), 2);
    assert.equal(currencyDecimals('jpy'), 0);
    assert.equal(currencyDecimals('KWD'), 3);
    const lkr = toPaymentMoney(1500.5, 'lkr');
    assert.deepEqual(lkr.money, { value: 150050, offset: 2, currencyCode: 'LKR' });
    assert.equal(lkr.amount1000, 1500500);
    const jpy = toPaymentMoney(500, 'JPY');
    assert.deepEqual(jpy.money, { value: 500, offset: 0, currencyCode: 'JPY' });
    assert.throws(() => toPaymentMoney(0, 'USD'), /greater than 0/);
    assert.throws(() => toPaymentMoney(-5, 'USD'), /greater than 0/);
    assert.throws(() => toPaymentMoney(10, 'DO'), /ISO 4217/);
    assert.throws(() => toPaymentMoney(10, undefined), /ISO 4217/);
});

test('request-payment-message', async () => {
    const { sock, relayed } = makeSocket();
    const { key, message } = await sock.requestPayment('94777777777@s.whatsapp.net', {
        amount: 250,
        currency: 'usd',
        note: 'thanks!'
    });
    assert.ok(key.id);
    const request = message.requestPaymentMessage;
    assert.ok(request, 'requestPaymentMessage must be built');
    assert.equal(request.currencyCodeIso4217, 'USD');
    assert.equal(request.amount1000, 250000);
    assert.deepEqual(request.amount, { value: 25000, offset: 2, currencyCode: 'USD' });
    assert.equal(request.requestFrom, '94711111111@s.whatsapp.net');
    assert.equal(request.noteMessage.extendedTextMessage.text, 'thanks!');
    assert.equal(request.background.id, 'DEFAULT');
    const expiry = Number(request.expiryTimestamp);
    const nowSeconds = Math.floor(Date.now() / 1000);
    assert.ok(expiry > nowSeconds + 6 * 24 * 3600 && expiry < nowSeconds + 8 * 24 * 3600, 'expiry must be ~7 days ahead in seconds');
    const secret = message.messageContextInfo?.messageSecret;
    assert.ok(secret && secret.length === 32, 'payment messages carry a 32-byte messageSecret');
    const relay = lastRelay(relayed);
    assert.equal(relay.jid, '94777777777@s.whatsapp.net');
    assert.equal(relay.options.messageId, key.id);
});

test('send-decline-cancel-payment', async () => {
    const { sock, relayed } = makeSocket();
    const requestKey = { id: 'REQ1', remoteJid: '94777777777@s.whatsapp.net', fromMe: false };
    await sock.sendPayment('94777777777@s.whatsapp.net', { requestMessageKey: requestKey, note: 'paid', transactionData: 'txn-1' });
    const send = lastRelay(relayed).message.sendPaymentMessage;
    assert.equal(send.requestMessageKey.id, 'REQ1');
    assert.equal(send.noteMessage.extendedTextMessage.text, 'paid');
    assert.equal(send.transactionData, 'txn-1');
    await sock.declinePaymentRequest('94777777777@s.whatsapp.net', requestKey);
    assert.equal(lastRelay(relayed).message.declinePaymentRequestMessage.key.id, 'REQ1');
    await sock.cancelPaymentRequest('94777777777@s.whatsapp.net', requestKey);
    assert.equal(lastRelay(relayed).message.cancelPaymentRequestMessage.key.id, 'REQ1');
    await assert.rejects(() => sock.sendPayment('94777777777@s.whatsapp.net', {}), /full message key/);
    await assert.rejects(() => sock.declinePaymentRequest('94777777777@s.whatsapp.net', { id: 'x' }), /full message key/);
});

test('payment-invite', async () => {
    const { sock, relayed } = makeSocket();
    await sock.sendPaymentInvite('94777777777@s.whatsapp.net');
    const invite = lastRelay(relayed).message.paymentInviteMessage;
    assert.equal(invite.serviceType, PAYMENT_DEFAULT_SERVICE_TYPE);
    assert.ok(Number(invite.expiryTimestamp) > Math.floor(Date.now() / 1000));
    await sock.sendPaymentInvite('94777777777@s.whatsapp.net', { serviceType: 1 });
    assert.equal(lastRelay(relayed).message.paymentInviteMessage.serviceType, 1);
});

test('chat-theme-builders', () => {
    assert.deepEqual(toChatThemeArgb('#1abc9c'), (0xff000000 | 0x1abc9c) >>> 0);
    assert.equal(toChatThemeArgb('1abc9cff'), 0x1abc9cff);
    assert.equal(toChatThemeArgb(42), 42);
    assert.equal(toChatThemeArgb(undefined), undefined);
    assert.throws(() => toChatThemeArgb('nope'), /hex color/);
    assert.throws(() => toChatThemeArgb(1.5), /integer ARGB/);
    assert.deepEqual(buildChatThemeSetting('dark'), { colorSchemeId: 'dark' });
    assert.throws(() => buildChatThemeSetting(''), /non-empty/);
    assert.throws(() => buildChatThemeSetting(42), /color scheme id string/);
    const solid = buildSolidColorTheme({ colorLight: '#0000ff', isDoodleEnabled: true });
    assert.equal(solid.solidColor.backgroundLightArgb, (0xff000000 | 0x0000ff) >>> 0);
    assert.equal(solid.solidColor.backgroundDarkArgb, solid.solidColor.backgroundLightArgb);
    assert.equal(solid.solidColor.isDoodleEnabled, true);
    const twoTone = buildSolidColorTheme({ colorLight: '#ffffff', colorDark: '#000000' });
    assert.equal(twoTone.solidColor.backgroundLightArgb, 0xffffffff);
    assert.equal(twoTone.solidColor.backgroundDarkArgb, 0xff000000);
});

test('chat-theme-protocol-messages', async () => {
    const { sock, relayed } = makeSocket();
    await sock.setChatTheme('94777777777@s.whatsapp.net', 'midnight');
    let setting = lastRelay(relayed).message.protocolMessage;
    assert.equal(setting.type, proto.Message.ProtocolMessage.Type.CHAT_THEME_SETTING);
    assert.equal(setting.chatThemeSetting.colorSchemeId, 'midnight');
    assert.ok(setting.chatThemeSetting.settingTimestampMs > 0);
    assert.equal(lastRelay(relayed).options.additionalAttributes.type, 'media');

    await sock.setChatThemeColor('94777777777@s.whatsapp.net', { colorLight: '#123456' });
    setting = lastRelay(relayed).message.protocolMessage;
    assert.equal(setting.chatThemeSetting.solidColor.backgroundLightArgb, (0xff000000 | 0x123456) >>> 0);

    await sock.setChatStockTheme('94777777777@s.whatsapp.net', { stockImageId: 'stock-1', dimLevel: 2 });
    setting = lastRelay(relayed).message.protocolMessage;
    assert.equal(setting.chatThemeSetting.stockImage.stockImageId, 'stock-1');
    assert.equal(setting.chatThemeSetting.stockImage.dimLevel, 2);
    assert.throws(() => sock.setChatStockTheme('94777777777@s.whatsapp.net', {}), /stock wallpaper id/);

    await sock.setChatDefaultWallpaper('94777777777@s.whatsapp.net', { isDoodleEnabled: true });
    setting = lastRelay(relayed).message.protocolMessage;
    assert.equal(setting.chatThemeSetting.defaultWallpaper.isDoodleEnabled, true);

    await sock.clearChatTheme('94777777777@s.whatsapp.net');
    setting = lastRelay(relayed).message.protocolMessage;
    assert.equal(setting.chatThemeSetting.clearTheme, true);

    assert.throws(() => sock.setChatTheme('', 'dark'), /chat jid/);
});

test('chat-wallpaper-passthrough-object', async () => {
    const { sock, relayed } = makeSocket();
    const custom = { directPath: 'path/x', mediaKey: Buffer.alloc(32, 1), fileEncSha256: Buffer.alloc(32, 2), fileSha256: Buffer.alloc(32, 3) };
    await sock.setChatWallpaper('94777777777@s.whatsapp.net', custom, { dimLevel: 1 });
    const setting = lastRelay(relayed).message.protocolMessage.chatThemeSetting;
    assert.equal(setting.customImage.directPath, 'path/x');
    assert.equal(setting.customImage.dimLevel, 1);
    await assert.rejects(() => sock.setChatWallpaper('94777777777@s.whatsapp.net', 42), /Buffer/);
});

test('wallpaper-media-mappings', () => {
    assert.equal(MEDIA_PATH_MAP['chat-wallpaper-image'], '/mms/chat-wallpaper-image');
    assert.equal(MEDIA_HKDF_KEY_MAPPING['chat-wallpaper-image'], 'Chat Wallpaper');
});