import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { proto } from '../WAProto/index.js';
import makeWASocket, { useMultiFileAuthState } from '../src/index.js';
import { buildStickerReactionRelayHints } from '../src/Socket/messages-send.js';
import { makeEventBuffer } from '../src/Utils/event-buffer.js';
import { generateForwardMessageContent, generateWAMessage, generateWAMessageContent, getContentType, getStickerReaction, isStickerReactionMessage, normalizeMessageContent, updateMessageWithReaction, updateMessageWithStickerReaction } from '../src/Utils/messages.js';
import processMessage, { cleanMessage, isRealMessage } from '../src/Utils/process-message.js';
import { makeInMemoryStore } from '../src/Store/make-in-memory-store.js';
import { prepareModernMessageContent } from '../src/Utils/modern-messages.js';

const ME = '94711111111@s.whatsapp.net';
const ME_LID = '11111111111111@lid';
const CONTACT = '94770000000@s.whatsapp.net';
const GROUP = '120363000000000000@g.us';
const ALICE = '94772222222@s.whatsapp.net';
const BOB_LID = '22222222222222@lid';

const quietLogger = {
    debug() {},
    info() {},
    warn() {},
    error() {},
    trace() {},
    fatal() {},
    level: 'silent',
    child() { return this; }
};

const makeUploadOptions = (extra = {}) => {
    const uploads = [];
    return {
        uploads,
        options: {
            logger: quietLogger,
            upload: async (_filePath, metadata) => {
                uploads.push(metadata);
                return {
                    mediaUrl: `https://mmg.whatsapp.net/${metadata.mediaType}`,
                    directPath: `/v/t62.7118-24/${metadata.mediaType}.enc`
                };
            },
            ...extra
        }
    };
};

const uploadedSticker = () => ({
    url: 'https://mmg.whatsapp.net/d/existing.webp',
    directPath: '/v/t62.7118-24/existing.enc',
    mediaKey: Buffer.alloc(32, 7),
    fileSha256: Buffer.alloc(32, 1),
    fileEncSha256: Buffer.alloc(32, 2),
    fileLength: 128,
    mimetype: 'image/webp',
    width: 512,
    height: 512,
    isAnimated: false,
    emojis: '😂',
    contextInfo: { forwardingScore: 3, isForwarded: true, stanzaId: 'OLD-QUOTE' }
});

const makeProcessContext = (getMessage) => {
    const events = [];
    return {
        events,
        context: {
            shouldProcessHistoryMsg: false,
            placeholderResendCache: undefined,
            ev: { emit: (name, payload) => events.push({ name, payload }) },
            creds: { me: { id: ME, lid: ME_LID }, accountSettings: { unarchiveChats: true } },
            signalRepository: { lidMapping: {} },
            keyStore: {},
            logger: quietLogger,
            options: {},
            getMessage
        }
    };
};

test('stickerReact uploads webp and attaches STICKER_ANNOTATION association', async () => {
    const targetKey = { remoteJid: CONTACT, fromMe: true, id: 'PARENT-1' };
    const { uploads, options } = makeUploadOptions({ jid: CONTACT });
    const content = await generateWAMessageContent({
        stickerReact: {
            key: targetKey,
            sticker: Buffer.from('RIFFwebp-sticker'),
            isAnimated: true,
            width: 512,
            height: 512,
            accessibilityLabel: 'Laughing sticker',
            emojis: ['😂', '🔥']
        }
    }, options);

    assert.equal(uploads.length, 1);
    assert.equal(uploads[0].mediaType, 'sticker');
    assert.equal(content.stickerMessage.mimetype, 'image/webp');
    assert.equal(content.stickerMessage.url, 'https://mmg.whatsapp.net/sticker');
    assert.equal(content.stickerMessage.directPath, '/v/t62.7118-24/sticker.enc');
    assert.equal(content.stickerMessage.isAnimated, true);
    assert.equal(content.stickerMessage.emojis, '😂 🔥');
    assert.equal(content.stickerMessage.accessibilityLabel, 'Laughing sticker');
    assert.ok(content.stickerMessage.stickerSentTs > 0);
    assert.equal(content.messageContextInfo.messageSecret.length, 32);

    const association = content.messageContextInfo.messageAssociation;
    assert.equal(association.associationType, proto.MessageAssociation.AssociationType.STICKER_ANNOTATION);
    assert.equal(association.associationType, 11);
    assert.deepEqual({ ...association.parentMessageKey }, targetKey);

    const decoded = proto.Message.decode(proto.Message.encode(content).finish());
    assert.equal(decoded.messageContextInfo.messageAssociation.associationType, 11);
    assert.equal(decoded.messageContextInfo.messageAssociation.parentMessageKey.id, 'PARENT-1');
    assert.equal(getContentType(normalizeMessageContent(decoded)), 'stickerMessage');
    assert.equal(isStickerReactionMessage(decoded), true);
    assert.deepEqual(buildStickerReactionRelayHints(decoded), {
        metaAttrs: { message_association_type: 'sticker_annotation', 'decrypt-fail': 'hide' },
        encAttrs: { 'decrypt-fail': 'hide' }
    });
});

test('react with sticker and raw messageAssociation produce the same wire association', async () => {
    const target = { key: { remoteJid: GROUP, fromMe: false, id: 'G-1', participant: `${ALICE.split('@')[0]}:12@s.whatsapp.net` } };
    const reactInput = { key: target, sticker: Buffer.from('webp') };
    const first = await generateWAMessageContent({ react: reactInput }, makeUploadOptions({ jid: GROUP }).options);
    assert.equal('senderTimestampMs' in reactInput, false);
    assert.ok(!first.reactionMessage);
    const assoc = first.messageContextInfo.messageAssociation;
    assert.equal(assoc.associationType, 11);
    assert.equal(assoc.parentMessageKey.remoteJid, GROUP);
    assert.equal(assoc.parentMessageKey.participant, ALICE);

    const modern = prepareModernMessageContent({
        sticker: Buffer.from('webp'),
        messageAssociation: { key: target.key, type: 'STICKER_ANNOTATION' }
    });
    const second = await generateWAMessageContent(modern, makeUploadOptions({ jid: GROUP }).options);
    const decoded = proto.Message.decode(proto.Message.encode(second).finish());
    assert.equal(decoded.messageContextInfo.messageAssociation.associationType, 11);
    assert.equal(isStickerReactionMessage(decoded), true);
});

test('sticker reactions reuse already uploaded sticker media without re-uploading', async () => {
    const existing = uploadedSticker();
    const { uploads, options } = makeUploadOptions({ jid: CONTACT });
    const fromProto = await generateWAMessageContent({
        stickerReact: {
            key: { id: 'P-2', fromMe: false },
            stickerMessage: existing,
            isAnimated: true,
            emojis: ['🎉']
        }
    }, options);
    assert.equal(uploads.length, 0);
    assert.equal(fromProto.stickerMessage.directPath, existing.directPath);
    assert.deepEqual(Buffer.from(fromProto.stickerMessage.mediaKey), existing.mediaKey);
    assert.equal(fromProto.stickerMessage.isAnimated, true);
    assert.equal(fromProto.stickerMessage.emojis, '🎉');
    assert.equal(Object.hasOwn(fromProto.stickerMessage, 'contextInfo'), false);
    assert.equal(fromProto.messageContextInfo.messageAssociation.parentMessageKey.remoteJid, CONTACT);

    const wrappedWaMessage = {
        key: { remoteJid: CONTACT, fromMe: false, id: 'STICKER-MSG' },
        message: { ephemeralMessage: { message: { stickerMessage: existing } } }
    };
    const fromWaMessage = await generateWAMessageContent({
        stickerReact: { key: { id: 'P-3' }, sticker: wrappedWaMessage }
    }, options);
    assert.equal(uploads.length, 0);
    assert.equal(fromWaMessage.stickerMessage.url, existing.url);
    assert.equal(fromWaMessage.stickerMessage.emojis, '😂');
    assert.equal(Object.hasOwn(fromWaMessage.stickerMessage, 'contextInfo'), false);

    await assert.rejects(
        generateWAMessageContent({
            stickerReact: {
                key: { id: 'P-4' },
                stickerMessage: { directPath: '/v/x', mediaKey: Buffer.alloc(32) }
            }
        }, options),
        /fileSha256 and fileEncSha256/
    );
});

test('sticker reaction validation rejects bad targets, empty media, newsletters and status', async () => {
    const { options } = makeUploadOptions({ jid: CONTACT });
    await assert.rejects(generateWAMessageContent({ stickerReact: { sticker: Buffer.from('x') } }, options), /needs an id/);
    await assert.rejects(
        generateWAMessageContent({ stickerReact: { key: { id: 'A' }, sticker: Buffer.from('x') } }, makeUploadOptions().options),
        /needs a remoteJid/
    );
    await assert.rejects(
        generateWAMessageContent({ stickerReact: { key: { id: 'A' } } }, options),
        /needs sticker media/
    );
    await assert.rejects(
        generateWAMessage('120363000@newsletter', { stickerReact: { key: { id: '1' }, sticker: Buffer.from('x') } }, makeUploadOptions().options),
        /not supported in newsletters/
    );
    await assert.rejects(
        generateWAMessage('status@broadcast', { stickerReact: { key: { id: '1' }, sticker: Buffer.from('x') } }, makeUploadOptions().options),
        /not supported in newsletters or status/
    );
});

test('full WAMessage generation defaults parent remoteJid to the chat and keeps it hidden', async () => {
    const { options } = makeUploadOptions();
    const msg = await generateWAMessage(CONTACT, {
        stickerReact: { key: { id: 'TARGET-9', fromMe: false }, sticker: Buffer.from('webp') }
    }, { ...options, userJid: ME, messageId: 'REACTION-9' });

    assert.equal(msg.key.id, 'REACTION-9');
    assert.equal(isRealMessage(msg), false);
    const regularSticker = { key: msg.key, message: { stickerMessage: uploadedSticker() } };
    assert.equal(isRealMessage(regularSticker), true);
    assert.equal(isStickerReactionMessage(regularSticker), false);
    assert.equal(buildStickerReactionRelayHints(regularSticker.message), null);

    const forwarded = generateForwardMessageContent(msg, true);
    assert.equal(Object.hasOwn(forwarded, 'messageContextInfo'), false);
    assert.equal(isStickerReactionMessage(forwarded), false);
    assert.equal(forwarded.stickerMessage.contextInfo.isForwarded, true);
    assert.equal(forwarded.stickerMessage.contextInfo.forwardingScore, 1);

    const parsed = getStickerReaction(msg);
    assert.equal(parsed.parentKey.remoteJid, CONTACT);
    assert.equal(parsed.parentKey.id, 'TARGET-9');
    assert.equal(parsed.senderTimestampMs, Number(msg.messageTimestamp) * 1000);
});

test('cleanMessage normalizes parent keys for 1:1 and group sticker reactions', () => {
    const direct = {
        key: { remoteJid: CONTACT, fromMe: false, id: 'R-1' },
        message: {
            stickerMessage: uploadedSticker(),
            messageContextInfo: {
                messageAssociation: {
                    associationType: 11,
                    parentMessageKey: { remoteJid: ME, fromMe: false, id: 'MINE-1' }
                }
            }
        }
    };
    cleanMessage(direct, ME, ME_LID);
    const directParent = direct.message.messageContextInfo.messageAssociation.parentMessageKey;
    assert.equal(directParent.remoteJid, CONTACT);
    assert.equal(directParent.fromMe, true);

    const groupReaction = {
        key: { remoteJid: GROUP, fromMe: false, id: 'R-2', participant: BOB_LID },
        message: {
            stickerMessage: uploadedSticker(),
            messageContextInfo: {
                messageAssociation: {
                    associationType: 11,
                    parentMessageKey: { remoteJid: GROUP, fromMe: true, id: 'ALICE-1', participant: ALICE }
                }
            }
        }
    };
    cleanMessage(groupReaction, ME, ME_LID);
    const groupParent = groupReaction.message.messageContextInfo.messageAssociation.parentMessageKey;
    assert.equal(groupParent.participant, ALICE);
    assert.equal(groupParent.fromMe, false);

    const ownGroupTarget = {
        key: { remoteJid: GROUP, fromMe: false, id: 'R-3', participant: BOB_LID },
        message: {
            lottieStickerMessage: {
                message: {
                    stickerMessage: { ...uploadedSticker(), isLottie: true },
                    messageContextInfo: {
                        messageAssociation: {
                            associationType: 11,
                            parentMessageKey: { remoteJid: GROUP, fromMe: false, id: 'MINE-G', participant: ME_LID }
                        }
                    }
                }
            }
        }
    };
    cleanMessage(ownGroupTarget, ME, ME_LID);
    const ownParent = normalizeMessageContent(ownGroupTarget.message).messageContextInfo.messageAssociation.parentMessageKey;
    assert.equal(ownParent.fromMe, true);
    assert.equal(isStickerReactionMessage(ownGroupTarget), true);
});

test('processMessage emits messages.sticker-reaction without bumping chat unread or last message', async () => {
    const { events, context } = makeProcessContext();
    const parentKey = { remoteJid: CONTACT, fromMe: true, id: 'PARENT-1' };
    const incoming = {
        key: { remoteJid: CONTACT, fromMe: false, id: 'REACT-1' },
        messageTimestamp: 1765000000,
        message: {
            stickerMessage: uploadedSticker(),
            messageContextInfo: {
                messageAssociation: { associationType: 11, parentMessageKey: { ...parentKey } }
            }
        }
    };
    await processMessage(incoming, context);

    const names = events.map(event => event.name);
    assert.deepEqual(names, ['messages.sticker-reaction']);
    const [{ key, stickerReaction }] = events[0].payload;
    assert.deepEqual(key, parentKey);
    assert.deepEqual(stickerReaction.key, incoming.key);
    assert.equal(stickerReaction.senderTimestampMs, 1765000000000);
    assert.equal(stickerReaction.associationType, 11);
    assert.equal(stickerReaction.stickerMessage.directPath, uploadedSticker().directPath);
});

test('multiple sticker reactions from one author accumulate while emoji reactions replace', () => {
    const authorKey = { remoteJid: CONTACT, fromMe: false, id: 'R-1' };
    const parent = {};
    updateMessageWithStickerReaction(parent, { key: authorKey, stickerMessage: { directPath: '/a' } });
    updateMessageWithStickerReaction(parent, { key: { ...authorKey, id: 'R-2' }, stickerMessage: { directPath: '/b' } });
    updateMessageWithStickerReaction(parent, { key: { ...authorKey, id: 'R-1' }, stickerMessage: { directPath: '/a' } });
    assert.deepEqual(parent.stickerReactions.map(entry => entry.key.id), ['R-1', 'R-2']);

    updateMessageWithStickerReaction(parent, { key: { ...authorKey, id: 'R-1' }, revoked: true });
    assert.deepEqual(parent.stickerReactions.map(entry => entry.key.id), ['R-2']);

    const emojiParent = {};
    updateMessageWithReaction(emojiParent, { key: authorKey, text: '😂' });
    updateMessageWithReaction(emojiParent, { key: { ...authorKey, id: 'R-2' }, text: '🔥' });
    assert.deepEqual(emojiParent.reactions.map(entry => entry.text), ['🔥']);
});

test('processMessage REVOKE looks up cached sticker reactions and emits removal for the parent', async () => {
    const parentKey = { remoteJid: GROUP, fromMe: false, id: 'PARENT-G', participant: ALICE };
    const reactionKey = { remoteJid: GROUP, fromMe: false, id: 'REACT-G', participant: BOB_LID };
    const storedReaction = {
        key: reactionKey,
        message: {
            stickerMessage: uploadedSticker(),
            messageContextInfo: {
                messageAssociation: { associationType: 11, parentMessageKey: { ...parentKey } }
            }
        }
    };
    const lookups = [];
    const { events, context } = makeProcessContext(async key => {
        lookups.push(key);
        return key.id === 'REACT-G' ? storedReaction : undefined;
    });
    const selfRevokeEnvelope = {
        key: reactionKey,
        messageTimestamp: 1765000100,
        message: {
            protocolMessage: {
                type: proto.Message.ProtocolMessage.Type.REVOKE,
                key: { remoteJid: GROUP, fromMe: true, id: 'REACT-G' }
            }
        }
    };
    cleanMessage(selfRevokeEnvelope, ME, ME_LID);
    await processMessage(selfRevokeEnvelope, context);

    assert.deepEqual(lookups, [reactionKey]);
    const removal = events.find(event => event.name === 'messages.sticker-reaction')?.payload?.[0];
    assert.ok(removal);
    assert.deepEqual(removal.key, parentKey);
    assert.deepEqual(removal.stickerReaction.key, reactionKey);
    assert.equal(removal.stickerReaction.revoked, true);
    assert.equal(removal.stickerReaction.senderTimestampMs, 1765000100000);
    assert.ok(events.some(event => event.name === 'messages.update'));

    lookups.length = 0;
    const adminRevokeEnvelope = {
        key: { remoteJid: GROUP, fromMe: false, id: 'ADMIN-REVOKE', participant: ALICE },
        messageTimestamp: 1765000200,
        message: {
            protocolMessage: {
                type: proto.Message.ProtocolMessage.Type.REVOKE,
                key: reactionKey
            }
        }
    };
    cleanMessage(adminRevokeEnvelope, ME, ME_LID);
    await processMessage(adminRevokeEnvelope, context);
    assert.deepEqual(lookups.at(-1), reactionKey);
});

test('event buffer folds sticker reactions into parent upserts and forwards orphan removals', () => {
    const ev = makeEventBuffer(quietLogger);
    const batches = [];
    ev.process(map => batches.push(map));
    const parentKey = { remoteJid: CONTACT, fromMe: true, id: 'PARENT-B' };
    const parentMsg = { key: parentKey, messageTimestamp: 100, message: { conversation: 'hello' } };
    const senderKey = { remoteJid: CONTACT, fromMe: false, id: 'SR-1' };

    ev.buffer();
    ev.emit('messages.sticker-reaction', [{ key: parentKey, stickerReaction: { key: senderKey, stickerMessage: { directPath: '/1' } } }]);
    ev.emit('messages.upsert', { messages: [parentMsg], type: 'notify' });
    ev.emit('messages.sticker-reaction', [{ key: parentKey, stickerReaction: { key: { ...senderKey, id: 'SR-2' }, stickerMessage: { directPath: '/2' } } }]);
    ev.flush();

    assert.equal(batches.length, 1);
    assert.equal(batches[0]['messages.sticker-reaction'], undefined);
    const upserted = batches[0]['messages.upsert'].messages[0];
    assert.deepEqual(upserted.stickerReactions.map(entry => entry.key.id), ['SR-1', 'SR-2']);

    ev.buffer();
    ev.emit('messages.sticker-reaction', [{ key: parentKey, stickerReaction: { key: { ...senderKey, id: 'SR-3' }, stickerMessage: { directPath: '/3' } } }]);
    ev.emit('messages.sticker-reaction', [{ key: parentKey, stickerReaction: { key: { ...senderKey, id: 'SR-3' }, revoked: true } }]);
    ev.emit('messages.sticker-reaction', [{ key: parentKey, stickerReaction: { key: { ...senderKey, id: 'SR-1' }, revoked: true } }]);
    ev.flush();

    assert.equal(batches.length, 2);
    assert.deepEqual(batches[1]['messages.sticker-reaction'], [
        { key: parentKey, stickerReaction: { key: { ...senderKey, id: 'SR-1' }, revoked: true } }
    ]);

    ev.buffer();
    const liveReaction = {
        key: { ...senderKey, id: 'SR-4' },
        message: {
            stickerMessage: uploadedSticker(),
            messageContextInfo: { messageAssociation: { associationType: 11, parentMessageKey: { ...parentKey } } }
        }
    };
    ev.emit('messages.upsert', { messages: [parentMsg, liveReaction], type: 'notify' });
    ev.emit('messages.sticker-reaction', [{ key: parentKey, stickerReaction: { key: liveReaction.key, stickerMessage: liveReaction.message.stickerMessage } }]);
    ev.emit('messages.update', [{ key: liveReaction.key, update: { message: null } }]);
    ev.flush();

    const afterRevoke = batches.at(-1)['messages.upsert'].messages.find(msg => msg.key.id === parentKey.id);
    assert.deepEqual(afterRevoke.stickerReactions.map(entry => entry.key.id), ['SR-1', 'SR-2']);

    ev.buffer();
    const freshParentKey = { ...parentKey, id: 'PARENT-B2' };
    const freshReactionKey = { ...senderKey, id: 'SR-5' };
    ev.emit('messages.upsert', {
        messages: [{ key: freshParentKey, messageTimestamp: 101, message: { conversation: 'fresh' } }],
        type: 'notify'
    });
    ev.emit('messages.sticker-reaction', [{ key: freshParentKey, stickerReaction: { key: freshReactionKey, stickerMessage: { directPath: '/5' } } }]);
    ev.emit('messages.sticker-reaction', [{ key: freshParentKey, stickerReaction: { key: freshReactionKey, revoked: true } }]);
    ev.flush();
    const freshAfterRevoke = batches.at(-1)['messages.upsert'].messages[0];
    assert.deepEqual(freshAfterRevoke.stickerReactions, []);
});

test('in-memory store applies sticker reactions and removals onto stored parent messages', async () => {
    const ev = makeEventBuffer(quietLogger);
    const store = makeInMemoryStore({ logger: quietLogger });
    store.bind(ev);
    const parentKey = { remoteJid: CONTACT, fromMe: true, id: 'STORE-P' };
    ev.emit('messages.upsert', { messages: [{ key: parentKey, message: { conversation: 'hi' }, messageTimestamp: 1 }], type: 'notify' });

    const sender = { remoteJid: CONTACT, fromMe: false };
    ev.emit('messages.sticker-reaction', [
        { key: parentKey, stickerReaction: { key: { ...sender, id: 'S-1' }, stickerMessage: { directPath: '/1' } } },
        { key: parentKey, stickerReaction: { key: { ...sender, id: 'S-2' }, stickerMessage: { directPath: '/2' } } }
    ]);
    let stored = await store.loadMessage(CONTACT, 'STORE-P');
    assert.deepEqual(stored.stickerReactions.map(entry => entry.key.id), ['S-1', 'S-2']);

    ev.emit('messages.sticker-reaction', [
        { key: { ...parentKey, remoteJid: '94770000000:4@s.whatsapp.net' }, stickerReaction: { key: { ...sender, id: 'S-1' }, revoked: true } }
    ]);
    stored = await store.loadMessage(CONTACT, 'STORE-P');
    assert.deepEqual(stored.stickerReactions.map(entry => entry.key.id), ['S-2']);

    const unseenJid = '94779999999@s.whatsapp.net';
    ev.emit('messages.upsert', {
        type: 'notify',
        messages: [{
            key: { remoteJid: unseenJid, fromMe: false, id: 'SR-UNSEEN' },
            messageTimestamp: 5,
            message: {
                stickerMessage: uploadedSticker(),
                messageContextInfo: {
                    messageAssociation: {
                        associationType: 11,
                        parentMessageKey: { remoteJid: unseenJid, fromMe: true, id: 'P-UNSEEN' }
                    }
                }
            }
        }]
    });
    assert.equal(store.chats.get(unseenJid), undefined);
});

test('real socket exposes sendStickerReaction and reactWithSticker argument normalization', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'zahan-sticker-react-'));
    let sock;
    try {
        const { state, saveCreds } = await useMultiFileAuthState(dir);
        sock = makeWASocket({
            auth: state,
            saveCreds,
            logger: quietLogger,
            syncFullHistory: false,
            fireInitQueries: false,
            markOnlineOnConnect: false
        });
        assert.equal(typeof sock.sendStickerReaction, 'function');
        assert.equal(sock.reactWithSticker, sock.sendStickerReaction);

        const calls = [];
        const fakeResult = { key: { id: 'SENT' } };
        sock.sendMessage = async (jid, content, options) => {
            calls.push({ jid, content, options });
            return fakeResult;
        };

        const target = { key: { remoteJid: CONTACT, id: 'T-1', fromMe: false } };
        const bytes = Buffer.from('webp');
        const sendOpts = { messageId: 'CUSTOM-ID' };
        assert.equal(await sock.sendStickerReaction(CONTACT, target, bytes, sendOpts), fakeResult);
        assert.deepEqual(calls[0], {
            jid: CONTACT,
            content: { stickerReact: { sticker: bytes, key: target } },
            options: sendOpts
        });

        const source = { url: './sticker.webp' };
        await sock.reactWithSticker(CONTACT, target.key, source);
        assert.deepEqual(calls[1].content, { stickerReact: { sticker: source, key: target.key } });

        await sock.sendStickerReaction(CONTACT, target, { sticker: bytes, isAnimated: true });
        assert.deepEqual(calls[2].content, { stickerReact: { sticker: bytes, isAnimated: true, key: target } });

        const existing = uploadedSticker();
        await sock.sendStickerReaction(CONTACT, target, existing);
        assert.deepEqual(calls[3].content, { stickerReact: { stickerMessage: existing, key: target } });

        const stickerWaMsg = { key: { remoteJid: CONTACT, id: 'SM' }, message: { stickerMessage: existing } };
        await sock.sendStickerReaction(CONTACT, target, stickerWaMsg);
        assert.deepEqual(calls[4].content, { stickerReact: { stickerMessage: stickerWaMsg, key: target } });

        await sock.sendStickerReaction(CONTACT, target, { stickerMessage: existing, emojis: ['🔥'] });
        assert.deepEqual(calls[5].content, { stickerReact: { stickerMessage: existing, emojis: ['🔥'], key: target } });
    }
    finally {
        await sock?.end(new Error('sticker reaction test teardown')).catch(() => undefined);
        rmSync(dir, { recursive: true, force: true });
    }
});
