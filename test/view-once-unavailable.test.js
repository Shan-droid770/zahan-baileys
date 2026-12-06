import { test } from 'node:test';
import assert from 'node:assert/strict';
import { decryptMessageNode, VIEW_ONCE_UNAVAILABLE_TEXT } from '../src/Utils/decode-wa-message.js';
import { getUnavailableMessageDisposition } from '../src/Socket/messages-recv.js';
import { bindViewOnceCache, bindViewOnceRetrieval, isUnavailableViewOnceMessage, isViewOnceMessage, makeViewOnceStore } from '../src/Utils/view-once.js';
import { proto } from '../WAProto/index.js';

const CONTACT = '94770000000@s.whatsapp.net';
const ME = '94711111111@s.whatsapp.net';

const logger = { debug() {}, info() {}, warn() {}, error() {}, trace() {}, child() { return logger; } };

const unavailableStanza = (attrs, extraChildren = []) => ({
    tag: 'message',
    attrs: { id: 'VO-W1', from: CONTACT, t: '1765000000', type: 'text' },
    content: [{ tag: 'unavailable', attrs, content: undefined }, ...extraChildren]
});

const realViewOnce = () => ({
    key: { remoteJid: CONTACT, id: 'VO-REAL', fromMe: false },
    message: {
        viewOnceMessageV2: {
            message: {
                imageMessage: {
                    url: 'https://mmg.whatsapp.net/d/real',
                    directPath: '/v/t62.7118-24/real.enc',
                    mediaKey: Buffer.alloc(32, 3),
                    mimetype: 'image/jpeg',
                    viewOnce: true
                }
            }
        }
    }
});

const makeSocket = () => {
    const listeners = new Map();
    const emitted = [];
    const sent = [];
    const sock = {
        authState: { creds: { me: { id: ME } } },
        ev: {
            on(event, handler) {
                const list = listeners.get(event) || [];
                list.push(handler);
                listeners.set(event, list);
            },
            off(event, handler) {
                listeners.set(event, (listeners.get(event) || []).filter(item => item !== handler));
            },
            emit(event, payload) {
                emitted.push({ event, payload });
                for (const handler of [...(listeners.get(event) || [])]) {
                    handler(payload);
                }
                return true;
            }
        },
        async sendMessage(jid, content, options) {
            sent.push({ jid, content, options });
            return { key: { remoteJid: jid, id: `sent-${sent.length}` }, message: content };
        },
        async updateMediaMessage(message) {
            return message;
        }
    };
    return { sock, emitted, sent };
};

const tick = () => new Promise(resolve => setImmediate(resolve));

test('withheld view-once stanza decodes to an explicit unavailable stub', async () => {
    const { fullMessage, decrypt } = decryptMessageNode(unavailableStanza({ type: 'view_once' }), ME, undefined, {}, logger);
    await decrypt();
    assert.equal(fullMessage.key.isViewOnce, true);
    assert.equal(fullMessage.unavailableType, 'view_once');
    assert.equal(fullMessage.message, undefined);
    assert.equal(fullMessage.messageStubType, proto.WebMessageInfo.StubType.CIPHERTEXT);
    assert.deepEqual(fullMessage.messageStubParameters, [VIEW_ONCE_UNAVAILABLE_TEXT]);
    assert.equal(isUnavailableViewOnceMessage(fullMessage), true);
    assert.equal(isViewOnceMessage(fullMessage.message), false);
    assert.equal(isUnavailableViewOnceMessage(realViewOnce()), false);
    assert.equal(isUnavailableViewOnceMessage({ key: { remoteJid: CONTACT, id: 'X' }, message: { conversation: 'hi' } }), false);
});

test('unavailable disposition uses wire attribute values and never drops decrypted payloads', () => {
    const viewOnceMsg = { key: { id: 'VO-W1', isViewOnce: true }, message: undefined };
    assert.deepEqual(getUnavailableMessageDisposition(unavailableStanza({ type: 'view_once' }), viewOnceMsg), {
        action: 'ack',
        reason: 'view_once',
        emitUpsert: true
    });
    assert.deepEqual(getUnavailableMessageDisposition(unavailableStanza({ type: 'hosted' }), { key: { id: 'H1' } }), {
        action: 'ack',
        reason: 'hosted',
        emitUpsert: false
    });
    assert.deepEqual(getUnavailableMessageDisposition(unavailableStanza({ hosted: 'true' }), { key: { id: 'H2' } }), {
        action: 'ack',
        reason: 'hosted',
        emitUpsert: false
    });
    assert.deepEqual(getUnavailableMessageDisposition(unavailableStanza({ type: 'sender_drop' }), { key: { id: 'S1' } }), {
        action: 'ack',
        reason: 'sender_drop',
        emitUpsert: false
    });
    assert.deepEqual(getUnavailableMessageDisposition(unavailableStanza({}), { key: { id: 'F1' } }), {
        action: 'placeholder-resend',
        reason: 'fanout',
        emitUpsert: false
    });
    const withFailedEnc = unavailableStanza({}, [{ tag: 'enc', attrs: { type: 'msg' }, content: new Uint8Array([1, 2]) }]);
    assert.equal(getUnavailableMessageDisposition(withFailedEnc, { key: { id: 'E1' } }), null);
    const decrypted = realViewOnce();
    assert.equal(getUnavailableMessageDisposition(unavailableStanza({ type: 'view_once' }), { ...viewOnceMsg, message: decrypted.message }), null);
    assert.equal(getUnavailableMessageDisposition({ tag: 'message', attrs: {}, content: [] }, viewOnceMsg), null);
});

test('viewOnceStore keeps unavailable stubs without evicting real payloads', () => {
    const store = makeViewOnceStore({ max: 4, ttlMs: 60000 });
    const stub = { key: { remoteJid: CONTACT, id: 'VO-REAL', fromMe: false, isViewOnce: true }, message: undefined };
    const real = realViewOnce();

    assert.equal(store.rememberUnavailable(stub), true);
    assert.equal(store.rememberUnavailable(stub), false);
    assert.equal(isUnavailableViewOnceMessage(store.get(CONTACT, 'VO-REAL')), true);

    assert.equal(store.remember(real), true);
    assert.equal(isUnavailableViewOnceMessage(store.get(CONTACT, 'VO-REAL')), false);
    assert.equal(store.rememberUnavailable(stub), false);
    assert.equal(isUnavailableViewOnceMessage(store.get(CONTACT, 'VO-REAL')), false);
    assert.equal(store.size, 1);
});

test('bindViewOnceCache emits viewonce.unavailable once for live stubs and never for history sync', () => {
    const { sock, emitted } = makeSocket();
    const store = makeViewOnceStore();
    bindViewOnceCache(sock, { store });
    const stub = {
        key: { remoteJid: CONTACT, id: 'VO-W2', fromMe: false, isViewOnce: true },
        messageStubType: proto.WebMessageInfo.StubType.CIPHERTEXT,
        messageStubParameters: [VIEW_ONCE_UNAVAILABLE_TEXT],
        messageTimestamp: 1765000000
    };

    sock.ev.emit('messages.upsert', { type: 'append', messages: [{ ...stub, key: { ...stub.key, id: 'VO-HIST' } }] });
    assert.equal(emitted.filter(item => item.event === 'viewonce.unavailable').length, 0);
    assert.equal(isUnavailableViewOnceMessage(store.get(CONTACT, 'VO-HIST')), true);

    sock.ev.emit('messages.upsert', { type: 'notify', messages: [stub] });
    sock.ev.emit('messages.upsert', { type: 'notify', messages: [stub] });
    const events = emitted.filter(item => item.event === 'viewonce.unavailable');
    assert.equal(events.length, 1);
    assert.equal(events[0].payload.chat, CONTACT);
    assert.equal(events[0].payload.key.id, 'VO-W2');
    assert.equal(events[0].payload.key.isViewOnce, true);
});

test('reacting to a withheld view-once message emits viewonce.failed 422 instead of silently ignoring', async () => {
    const { sock, emitted, sent } = makeSocket();
    const store = makeViewOnceStore();
    const unavailableCallbacks = [];
    sock.viewOnceStore = store;
    bindViewOnceCache(sock, { store });
    bindViewOnceRetrieval(sock, {
        logger,
        viewOnceRetrieval: {
            ackEmoji: null,
            onUnavailable: info => unavailableCallbacks.push(info)
        }
    });

    const stub = {
        key: { remoteJid: CONTACT, id: 'VO-W3', fromMe: false, isViewOnce: true },
        messageStubType: proto.WebMessageInfo.StubType.CIPHERTEXT,
        messageStubParameters: [VIEW_ONCE_UNAVAILABLE_TEXT],
        messageTimestamp: 1765000000
    };
    sock.ev.emit('messages.upsert', { type: 'notify', messages: [stub] });

    const reaction = {
        key: { remoteJid: CONTACT, id: 'REACT-1', fromMe: false },
        message: {
            reactionMessage: {
                key: { remoteJid: CONTACT, id: 'VO-W3', fromMe: false },
                text: '🔓',
                senderTimestampMs: 1765000001000
            }
        },
        messageTimestamp: 1765000001
    };
    sock.ev.emit('messages.upsert', { type: 'notify', messages: [reaction] });
    await tick();

    assert.equal(sent.length, 0);
    const failed = emitted.filter(item => item.event === 'viewonce.failed');
    assert.equal(failed.length, 1);
    assert.equal(failed[0].payload.key.id, 'VO-W3');
    assert.equal(failed[0].payload.source, 'reaction');
    assert.equal(failed[0].payload.error.output.statusCode, 422);
    assert.equal(failed[0].payload.error.data.reason, 'view-once-payload-unavailable');
    assert.equal(unavailableCallbacks.length, 1);
    assert.equal(unavailableCallbacks[0].key.id, 'VO-W3');
    assert.equal(emitted.filter(item => item.event === 'viewonce.retrieved').length, 0);
});

test('reaction to a normal message never triggers view-once failure, and getMessage stubs resolve too', async () => {
    const { sock, emitted, sent } = makeSocket();
    const store = makeViewOnceStore();
    const persistedStub = {
        key: { remoteJid: CONTACT, id: 'VO-PERSISTED', fromMe: false, isViewOnce: true },
        message: undefined,
        messageStubType: proto.WebMessageInfo.StubType.CIPHERTEXT
    };
    sock.viewOnceStore = store;
    bindViewOnceCache(sock, { store });
    bindViewOnceRetrieval(sock, {
        logger,
        getMessage: async key => (key.id === 'NORMAL-1' ? { key: { remoteJid: CONTACT, id: 'NORMAL-1' }, message: { conversation: 'hello' } } : key.id === 'VO-PERSISTED' ? persistedStub : undefined),
        viewOnceRetrieval: { ackEmoji: null }
    });

    const reactTo = id => ({
        key: { remoteJid: CONTACT, id: `R-${id}`, fromMe: false },
        message: {
            reactionMessage: { key: { remoteJid: CONTACT, id, fromMe: false }, text: '🔥', senderTimestampMs: 1765000002000 }
        },
        messageTimestamp: 1765000002
    });

    sock.ev.emit('messages.upsert', { type: 'notify', messages: [reactTo('NORMAL-1')] });
    await tick();
    assert.equal(emitted.filter(item => item.event === 'viewonce.failed').length, 0);
    assert.equal(sent.length, 0);

    sock.ev.emit('messages.upsert', { type: 'notify', messages: [reactTo('VO-PERSISTED')] });
    await tick();
    const failed = emitted.filter(item => item.event === 'viewonce.failed');
    assert.equal(failed.length, 1);
    assert.equal(failed[0].payload.error.data.reason, 'view-once-payload-unavailable');
    assert.equal(isUnavailableViewOnceMessage(store.get(CONTACT, 'VO-PERSISTED')), true);
});
