/* Zahan Baileys maintained distribution. Upstream notices and license are preserved in LICENSE and NOTICE.md. */

export type MediaDownloadType = 'buffer' | 'stream';

export interface DownloadMediaOptions {
    startByte?: number;
    endByte?: number;
    headers?: Record<string, string>;
    [key: string]: any;
}

export interface DownloadMediaHelperOptions {
    recover?: boolean;
    cache?: boolean;
    logger?: any;
}

export interface SendMessageOptions {
    quoted?: any;
    messageId?: string;
    aiLabel?: boolean;
    /** @deprecated use `aiLabel` */
    ai?: boolean;
    additionalNodes?: any[];
    additionalAttributes?: Record<string, string>;
    useUserDevicesCache?: boolean;
    useCachedGroupMetadata?: boolean;
    statusJidList?: string[];
    ephemeralExpiration?: number;
    delayMs?: number;
    skipRateLimit?: boolean;
    [key: string]: any;
}

export interface AnyMessageContent {
    text?: string;
    image?: any;
    video?: any;
    audio?: any;
    document?: any;
    sticker?: any;
    soundSticker?: SoundStickerContent;
    location?: any;
    contacts?: any;
    poll?: {
        name: string;
        values: string[];
        selectableCount?: number;
        [key: string]: any;
    };
    react?: {
        text: string;
        key: any;
        senderTimestampMs?: number;
    } | StickerReactionContent;
    stickerReact?: StickerReactionContent;
    delete?: any;
    edit?: any;
    forward?: any;
    pin?: any;
    keep?: any;
    aiLabel?: boolean;
    /** @deprecated use `aiLabel` */
    ai?: boolean;
    [key: string]: any;
}

export interface StickerReactionContent {
    /** Target message key, or the full target WAMessage. `remoteJid` defaults to the chat JID. */
    key: any;
    /** WebP sticker bytes, file path, `{ url }`, or stream. Uploaded unless `stickerMessage` reuses existing media. */
    sticker?: any;
    /** Already-uploaded sticker metadata (or a sticker WAMessage) to reuse without re-uploading. */
    stickerMessage?: any;
    /** Shorthand media URL when `sticker` is omitted. */
    url?: string;
    mimetype?: string;
    width?: number;
    height?: number;
    isAnimated?: boolean;
    isAvatar?: boolean;
    isAiSticker?: boolean;
    isLottie?: boolean;
    pngThumbnail?: Uint8Array;
    firstFrameLength?: number;
    firstFrameSidecar?: Uint8Array;
    accessibilityLabel?: string;
    emojis?: string | string[];
    stickerSentTs?: number;
    [key: string]: any;
}

export interface StickerReaction {
    /** Key of the sticker reaction message itself (unique per tap, multiple per author allowed). */
    key: any;
    parentKey?: any;
    stickerMessage?: import('../../WAProto/index.js').proto.Message.IStickerMessage;
    associationType?: number;
    messageIndex?: number;
    senderTimestampMs?: number;
    revoked?: boolean;
}

export interface StickerReactionUpdate {
    /** Key of the parent message that received the sticker. */
    key: any;
    stickerReaction: StickerReaction;
}

export interface SoundStickerContent {
    /** Existing WebP sticker bytes/path/URL. Optional when `video` is supplied. */
    sticker?: any;
    /** Existing Ogg/Opus audio bytes/path/URL. Optional when `video` is supplied. */
    audio?: any;
    /** Video with an audio track; converted to a 512px animated WebP and mono Ogg/Opus. */
    video?: any;
    isAnimated?: boolean;
    accessibilityLabel?: string;
    emojis?: string | string[];
    maxDuration?: number;
    fps?: number;
    quality?: number;
    maxStickerBytes?: number;
    maxAudioBytes?: number;
    maxInputBytes?: number;
    ffmpegPath?: string;
    headers?: Record<string, string>;
    seconds?: number;
    mimetype?: string;
    messageSecret?: Uint8Array;
}

export interface ContactCheckResult {
    jid: string;
    exists: boolean;
    cached?: boolean;
}

export interface CheckNumbersOptions {
    cache?: boolean;
    chunkSize?: number;
    concurrency?: number;
    delayMs?: number;
}

export interface ContactCheckCacheOptions {
    enabled?: boolean;
    ttlMs?: number;
    max?: number;
}

export interface SendRateLimitOptions {
    enabled?: boolean;
    perChatMs?: number;
    burst?: number;
    jitter?: number;
    maxQueue?: number;
    simulateTyping?: boolean;
    typingMs?: number;
    typingJitter?: number;
}

export interface MediaDownloadCacheOptions {
    enabled?: boolean;
    ttlMs?: number;
    max?: number;
    maxBytes?: number;
    maxEntryBytes?: number;
}

export interface SendQueueStats {
    chats: number;
    queued: number;
    sent: number;
    delayed: number;
    rejected: number;
    perChatMs: number;
    burst: number;
    jitter: number;
    maxQueue: number;
}
