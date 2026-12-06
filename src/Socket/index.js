/* Zahan Baileys maintained distribution. Upstream notices and license are preserved in LICENSE and NOTICE.md. */
import { DEFAULT_CONNECTION_CONFIG } from '../Defaults/index.js';
import { delay } from '../Utils/generics.js';
import { downloadMediaMessage } from '../Utils/messages.js';
import { getSoundStickerAudioMessage } from '../Utils/sound-sticker.js';
import { makeMediaDownloadCache } from '../Utils/media-download-cache.js';
import { prepareModernMessageContent } from '../Utils/modern-messages.js';
import { createSendRateLimiter, normalizeSendRateLimit, typingDelayMs } from '../Utils/send-rate-limit.js';
import { isJidNewsletter } from '../WABinary/index.js';
import { makeNewsletterStatusFetcher, makeNewsletterStatusUpdatesFetcher, makeNewsletterStatusReactionSender, makeNewsletterStatusRevokeSender, makeNewsletterStatusSender } from '../Utils/newsletter-status.js';
import { bindVoiceRecognition } from '../Utils/voice-recognition.js';
import { bindViewOnceCache, bindViewOnceRetrieval, downloadViewOnceMedia, hasDownloadableViewOnceMedia, isViewOnceMessage, makeViewOnceStore, normalizeViewOnceOptions, openViewOnceMedia, resolveViewOnceMessage } from '../Utils/view-once.js';
import { bindResourceGuard } from '../Utils/resource-guard.js';
import { makeChannelStatusSender, makeStatusSender } from '../Utils/status-send.js';
import { createSharedGroupMetadataCache } from '../Utils/group-metadata-cache.js';
import { applyPerformanceProfileConfig, createPerformanceManager } from '../Utils/performance.js';
import { bindChatTheme } from '../Utils/chat-theme.js';
import { bindPaymentActions } from '../Utils/payment-send.js';
import { createSessionAutoBackup } from '../Utils/session-auto-backup.js';
import { createPluginManager, collectSocketDiagnostics } from '../Utils/plugins.js';
import { makeCommunitiesSocket } from './communities.js';

const makeWASocket = (config) => {
    const newConfig = {
        ...DEFAULT_CONNECTION_CONFIG,
        ...config
    };
    const viewOnceOptions = normalizeViewOnceOptions(newConfig.viewOnceRetrieval ?? newConfig.viewOnce);
    const viewOnceStore = viewOnceOptions.store ?? makeViewOnceStore({
        max: viewOnceOptions.cacheSize,
        ttlMs: viewOnceOptions.ttlMs
    });
    const performanceInput = newConfig.performance;
    const performanceManager = createPerformanceManager({
        logger: newConfig.logger,
        profile: typeof performanceInput === 'string' ? performanceInput : newConfig.performanceProfile,
        ...(performanceInput && typeof performanceInput === 'object' ? performanceInput : {})
    });
    const socketConfig = {
        ...newConfig,
        viewOnceStore,
        performanceManager
    };
    applyPerformanceProfileConfig(socketConfig, config, performanceManager.settings);
    const groupCacheInput = newConfig.groupMetadataCache;
    if (groupCacheInput !== false && performanceManager.settings.groupMetadataCache) {
        socketConfig.sharedGroupMetadataCache = createSharedGroupMetadataCache(
            groupCacheInput && typeof groupCacheInput === 'object'
                ? { ...performanceManager.settings.groupMetadataCache, ...groupCacheInput }
                : performanceManager.settings.groupMetadataCache);
    }
    const sock = makeCommunitiesSocket(socketConfig);
    sock.viewOnceStore = viewOnceStore;
    sock.performance = performanceManager;
    sock.groupMetadataCacheStats = () => socketConfig.sharedGroupMetadataCache?.stats() ?? null;
    bindChatTheme(sock);
    bindPaymentActions(sock);
    const pluginManager = createPluginManager({ logger: newConfig.logger });
    sock.plugins = pluginManager;
    sock.diagnose = () => collectSocketDiagnostics(sock);
    const pluginConfigs = newConfig.plugins;
    if (Array.isArray(pluginConfigs)) {
        for (const entry of pluginConfigs) {
            pluginManager.use(entry, undefined, sock);
        }
    }
    sock.registerSocketEndHandler(() => {
        pluginManager.stopAll().catch(() => undefined);
    });
    const autoBackupConfig = newConfig.sessionAutoBackup;
    if (autoBackupConfig && autoBackupConfig !== false) {
        const autoBackup = createSessionAutoBackup({
            authState: newConfig.auth,
            dir: autoBackupConfig.dir,
            vault: autoBackupConfig.vault,
            secret: autoBackupConfig.secret,
            passphrase: autoBackupConfig.passphrase,
            logger: newConfig.logger,
            intervalMs: autoBackupConfig.intervalMs,
            keep: autoBackupConfig.keep,
            minIntervalMs: autoBackupConfig.minIntervalMs,
            prefix: autoBackupConfig.prefix,
            allowPlain: autoBackupConfig.allowPlain
        });
        sock.sessionAutoBackup = autoBackup;
        autoBackup.start();
        sock.registerSocketEndHandler?.(() => autoBackup.destroy());
    }
    sock.getMessage = newConfig.getMessage;
    bindVoiceRecognition(sock, socketConfig);
    const sendMessage = sock.sendMessage.bind(sock);
    const rateLimit = normalizeSendRateLimit(newConfig.sendRateLimit);
    const limiter = rateLimit ? createSendRateLimiter({ ...rateLimit, logger: newConfig.logger }) : null;
    const simulateTyping = async (jid) => {
        if (Array.isArray(jid) || jid === 'status@broadcast' || isJidNewsletter(jid) || typeof sock.sendPresenceUpdate !== 'function') {
            return;
        }
        try {
            await sock.sendPresenceUpdate('composing', jid);
            await delay(typingDelayMs(limiter.settings));
        }
        catch (error) {
            newConfig.logger?.debug?.({ jid, error: error?.message }, 'presence simulation failed');
        }
    };
    sock.sendMessage = (jid, content, options = {}) => {
        const prepared = prepareModernMessageContent(content);
        const { skipRateLimit, ...rest } = options ?? {};
        if (!limiter || skipRateLimit) {
            return sendMessage(jid, prepared, rest);
        }
        const chat = Array.isArray(jid) ? 'status@broadcast' : jid;
        return limiter.schedule(chat, async () => {
            if (limiter.settings.simulateTyping) {
                await simulateTyping(jid);
            }
            return sendMessage(jid, prepared, rest);
        }).finally(async () => {
            if (limiter.settings.simulateTyping && !Array.isArray(jid) && jid !== 'status@broadcast' && !isJidNewsletter(jid) && typeof sock.sendPresenceUpdate === 'function') {
                await sock.sendPresenceUpdate('paused', jid).catch(() => undefined);
            }
        });
    };
    sock.sendLimiter = limiter;
    sock.sendQueueStats = () => limiter?.stats() ?? null;
    sock.flushSendQueue = () => limiter?.drain() ?? Promise.resolve();
    sock.sendAiMessage = (jid, content, options = {}) => sock.sendMessage(jid, content, { ...options, aiLabel: true });
    sock.sendBizBotMessage = sock.sendAiMessage;
    const mediaCache = makeMediaDownloadCache(newConfig.mediaDownloadCache);
    sock.downloadMedia = async (message, type = 'buffer', options = {}, extra = {}) => {
        const recover = extra.recover !== false;
        const cacheable = type === 'buffer' && extra.cache !== false && mediaCache && message?.key;
        const cacheKey = cacheable ? `${message.key.remoteJid ?? ''}:${message.key.id ?? ''}` : undefined;
        if (cacheable) {
            const cached = mediaCache.get(cacheKey);
            if (cached) {
                return cached;
            }
        }
        const ctx = { logger: extra.logger ?? newConfig.logger };
        if (recover && typeof sock.updateMediaMessage === 'function') {
            ctx.reuploadRequest = sock.updateMediaMessage;
        }
        let targetMessage = message;
        if (isViewOnceMessage(message?.message ?? message) && !hasDownloadableViewOnceMedia(message)) {
            targetMessage = (await resolveViewOnceMessage(message, {
                sock,
                store: viewOnceStore,
                getMessage: newConfig.getMessage,
                messageRetryManager: sock.messageRetryManager,
                logger: ctx.logger
            })) ?? message;
        }
        const result = await downloadMediaMessage(targetMessage, type, options, ctx);
        if (cacheable && Buffer.isBuffer(result)) {
            mediaCache.set(cacheKey, result);
        }
        return result;
    };
    sock.sendSoundSticker = (jid, soundSticker, sendOptions = {}) => sock.sendMessage(jid, { soundSticker }, sendOptions);
    sock.sendVideoSoundSticker = (jid, video, soundStickerOptions = {}, sendOptions = {}) => sock.sendMessage(jid, {
        soundSticker: { ...soundStickerOptions, video }
    }, sendOptions);
    sock.sendStickerReaction = (jid, target, sticker, sendOptions = {}) => {
        let stickerReact;
        if (sticker && typeof sticker === 'object' && ('sticker' in sticker || 'stickerMessage' in sticker) && !('directPath' in sticker && 'mediaKey' in sticker)) {
            stickerReact = { ...sticker, key: target };
        }
        else if (sticker && typeof sticker === 'object' && ((sticker.directPath && sticker.mediaKey) || (sticker.key && sticker.message))) {
            stickerReact = { stickerMessage: sticker, key: target };
        }
        else {
            stickerReact = { sticker, key: target };
        }
        return sock.sendMessage(jid, { stickerReact }, sendOptions);
    };
    sock.reactWithSticker = sock.sendStickerReaction;
    sock.downloadSoundStickerAudio = (message, type = 'buffer', options = {}, helperOptions = {}) => {
        const audioMessage = getSoundStickerAudioMessage(message?.message ?? message);
        if (!audioMessage) {
            throw new Error('Message does not contain audio embedded in a sticker');
        }
        return sock.downloadMedia({
            ...message,
            message: { audioMessage }
        }, type, options, { ...helperOptions, cache: false });
    };
    sock.requestMediaReupload = (message) => sock.updateMediaMessage(message);
    sock.clearMediaCache = () => mediaCache?.clear();
    sock.mediaCacheStats = () => mediaCache?.stats() ?? null;
    sock.sendNewsletterStatus = makeNewsletterStatusSender(sock, newConfig);
    sock.sendNewsletterStatusReaction = makeNewsletterStatusReactionSender(sock);
    sock.revokeNewsletterStatus = makeNewsletterStatusRevokeSender(sock);
    sock.getNewsletterStatuses = makeNewsletterStatusFetcher(sock);
    sock.getNewsletterStatusUpdates = makeNewsletterStatusUpdatesFetcher(sock);
    sock.sendStatus = makeStatusSender(sock);
    sock.sendChannelStatus = makeChannelStatusSender(sock);
    sock.reactChannelStatus = sock.sendNewsletterStatusReaction;
    sock.revokeChannelStatus = sock.revokeNewsletterStatus;
    sock.getChannelStatuses = sock.getNewsletterStatuses;
    sock.getChannelStatusUpdates = sock.getNewsletterStatusUpdates;
    const stopViewOnceCache = bindViewOnceCache(sock, {
        store: viewOnceStore,
        messageRetryManager: sock.messageRetryManager
    });
    sock.resolveViewOnce = (message, options = {}) => resolveViewOnceMessage(message, {
        sock,
        store: viewOnceStore,
        getMessage: newConfig.getMessage,
        messageRetryManager: sock.messageRetryManager,
        logger: newConfig.logger,
        ...options
    });
    sock.openViewOnce = (message, options = {}) => openViewOnceMedia(message, {
        sock,
        store: viewOnceStore,
        getMessage: newConfig.getMessage,
        logger: newConfig.logger,
        ...options
    });
    sock.downloadViewOnce = (message, options = {}) => downloadViewOnceMedia(message, {
        sock,
        store: viewOnceStore,
        getMessage: newConfig.getMessage,
        logger: newConfig.logger,
        ...options
    });
    sock.retrieveViewOnce = sock.downloadViewOnce;
    sock.stopViewOnceRetrieval = bindViewOnceRetrieval(sock, socketConfig);
    sock.registerSocketEndHandler?.(() => {
        stopViewOnceCache();
        sock.stopViewOnceRetrieval?.();
        if (!viewOnceOptions.store) {
            viewOnceStore.clear?.();
        }
        socketConfig.sharedGroupMetadataCache?.clear?.();
        performanceManager.destroy();
    });
    bindResourceGuard(sock, newConfig);
    if (newConfig.AnchorGuard) {
        import('@rexxhayanasi/elaina-anchorguard')
            .then(({ createAntiBugGuard }) => {
                sock.anchorGuard = createAntiBugGuard(sock, { logger: sock.logger, ...(newConfig.AnchorGuardConfig || {}) });
            })
            .catch((error) => {
                sock.logger?.warn?.({ error: error.message }, 'AnchorGuard is enabled but @rexxhayanasi/elaina-anchorguard is not installed. Run: npm install @rexxhayanasi/elaina-anchorguard');
            });
    }
    return sock;
};
export default makeWASocket;
