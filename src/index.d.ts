/* Zahan Baileys maintained distribution. Upstream notices and license are preserved in LICENSE and NOTICE.md. */
export * from "../WAProto/index.js";
export * from "./Utils/index.js";
export * from "./Types/index.js";
export * from "./Store/index.js";
export * from "./Defaults/index.js";
export * from "./WABinary/index.js";
export * from "./WAM/index.js";
export * from "./WAUSync/index.js";
export * from "./MessageBuilder/index.js";
export * from "./MessageBuilder/extras.js";
export * from "./MessageBuilder/metaai.js";
export * from "./MessageBuilder/bot-signature.js";
export * from "./Voip/index.js";
import baseMakeWASocket from './Socket/index.js';
import type { NewsletterStatusFetchOptions, NewsletterStatusList, NewsletterStatusSendOptions, NewsletterStatusSendResult, NewsletterStatusStanzaResult, NewsletterStatusUpdatesFetchOptions } from './Utils/newsletter-status.js';
import type { StatusSendOptions } from './Utils/status-send.js';
import type { AnyMessageContent, CheckNumbersOptions, ContactCheckResult, DownloadMediaHelperOptions, DownloadMediaOptions, MediaDownloadType, SendMessageOptions, SendQueueStats, SoundStickerContent } from './Types/Content.js';
import type { ViewOnceRetrievalOptions, ViewOnceStore } from './Utils/view-once.js';
import type { getResourceUsage, trimMemory } from './Utils/resource-guard.js';
import type { PerformanceManager, PerformanceStats } from './Utils/performance.js';
import type { MultiSessionManager, MultiSessionManagerOptions } from './Utils/multi-session-manager.js';
import type { SessionRecoveryRequest, SessionRecoveryResult, SessionRecoveryStats } from './Utils/session-recovery.js';
type BaseWASocket = ReturnType<typeof baseMakeWASocket>;
export type WASocket = BaseWASocket & {
    sendMessage: (jid: string | string[], content: AnyMessageContent | string, options?: SendMessageOptions) => Promise<import('../WAProto/index.js').proto.WebMessageInfo | undefined>;
    sendAiMessage: (jid: string, content: AnyMessageContent | string, options?: SendMessageOptions) => Promise<import('../WAProto/index.js').proto.WebMessageInfo | undefined>;
    sendBizBotMessage: (jid: string, content: AnyMessageContent | string, options?: SendMessageOptions) => Promise<import('../WAProto/index.js').proto.WebMessageInfo | undefined>;
    downloadMedia: {
        (message: any, type: 'stream', options?: DownloadMediaOptions, helperOptions?: DownloadMediaHelperOptions): Promise<import('stream').Readable>;
        (message: any, type?: 'buffer', options?: DownloadMediaOptions, helperOptions?: DownloadMediaHelperOptions): Promise<Buffer>;
    };
    requestMediaReupload: (message: any) => Promise<any>;
    sendSoundSticker: (jid: string, soundSticker: SoundStickerContent, options?: SendMessageOptions) => Promise<any>;
    sendVideoSoundSticker: (jid: string, video: any, stickerOptions?: Omit<SoundStickerContent, 'video' | 'sticker' | 'audio'>, sendOptions?: SendMessageOptions) => Promise<any>;
    downloadSoundStickerAudio: (message: any, type?: MediaDownloadType, options?: DownloadMediaOptions, helperOptions?: DownloadMediaHelperOptions) => Promise<any>;
    clearMediaCache: () => void;
    mediaCacheStats: () => {
        entries: number;
        bytes: number;
    } | null;
    sendLimiter: any;
    sendQueueStats: () => SendQueueStats | null;
    flushSendQueue: () => Promise<void>;
    checkNumbers: (numbers: string | string[], options?: CheckNumbersOptions) => Promise<ContactCheckResult[]>;
    clearContactCache: () => void;
    contactCheckStats: () => {
        hits: number;
        misses: number;
        keys: number;
    } | null;
    sendNewsletterStatus: (jid: string, content: any, options?: NewsletterStatusSendOptions) => Promise<NewsletterStatusSendResult>;
    sendNewsletterStatusReaction: (jid: string, parentServerId: string | number, reaction: string, options?: Pick<NewsletterStatusSendOptions, 'messageId' | 'ackTimeoutMs'>) => Promise<NewsletterStatusStanzaResult>;
    revokeNewsletterStatus: (jid: string, statusId: string, options?: Pick<NewsletterStatusSendOptions, 'ackTimeoutMs'>) => Promise<NewsletterStatusStanzaResult>;
    getNewsletterStatuses: (jid: string, options?: NewsletterStatusFetchOptions) => Promise<NewsletterStatusList>;
    getNewsletterStatusUpdates: (jid: string, options?: NewsletterStatusUpdatesFetchOptions) => Promise<NewsletterStatusList>;
    sendStatus: (target: string | string[], content: any, options?: StatusSendOptions) => Promise<any>;
    sendChannelStatus: (jid: string, content: any, options?: StatusSendOptions) => Promise<NewsletterStatusSendResult>;
    reactChannelStatus: (jid: string, parentServerId: string | number, reaction: string, options?: Pick<NewsletterStatusSendOptions, 'messageId' | 'ackTimeoutMs'>) => Promise<NewsletterStatusStanzaResult>;
    revokeChannelStatus: (jid: string, statusId: string, options?: Pick<NewsletterStatusSendOptions, 'ackTimeoutMs'>) => Promise<NewsletterStatusStanzaResult>;
    getChannelStatuses: (jid: string, options?: NewsletterStatusFetchOptions) => Promise<NewsletterStatusList>;
    getChannelStatusUpdates: (jid: string, options?: NewsletterStatusUpdatesFetchOptions) => Promise<NewsletterStatusList>;
    viewOnceStore: ViewOnceStore;
    resolveViewOnce: (message: any, options?: ViewOnceRetrievalOptions) => Promise<any>;
    openViewOnce: (message: any, options?: ViewOnceRetrievalOptions) => Promise<any>;
    downloadViewOnce: (message: any, options?: ViewOnceRetrievalOptions) => Promise<any>;
    retrieveViewOnce: (message: any, options?: ViewOnceRetrievalOptions) => Promise<any>;
    stopViewOnceRetrieval: () => void;
    getResourceUsage: typeof getResourceUsage;
    trimMemory: typeof trimMemory;
    performance: PerformanceManager;
    groupMetadataCacheStats: () => Record<string, any> | null;
    recoverSession: (jid: string, request?: SessionRecoveryRequest) => Promise<SessionRecoveryResult>;
    recoverSessions: (jids: string[], request?: SessionRecoveryRequest) => Promise<{
        results: SessionRecoveryResult[];
        summary: SessionRecoveryStats;
    }>;
    sessionRecoveryStats: () => SessionRecoveryStats;
    sessionRecovery: import('./Utils/session-recovery.js').SessionRecoveryManager;
};
export declare const makeWASocket: (config: Parameters<typeof baseMakeWASocket>[0]) => WASocket;
export declare const createSessionManager: (options?: MultiSessionManagerOptions) => MultiSessionManager;
export default makeWASocket;
import { AIRich as AIRichBuilder, Button as ButtonBuilder, ButtonV2 as ButtonV2Builder, Carousel as CarouselBuilder, MessageBuilder as MessageBuilderCore, Toolkit as ToolkitCore } from './MessageBuilder/index.js';
type BuilderMembers = typeof import('./MessageBuilder/extras.js')
    & typeof import('./MessageBuilder/metaai.js')
    & typeof import('./MessageBuilder/bot-signature.js')
    & typeof import('./Utils/native-flow.js')
    & Pick<typeof import('./Utils/messages.js'), 'nativeFlowButtonsViolateConstraints'>;
export declare const AIRich: typeof AIRichBuilder & BuilderMembers;
export type AIRich = AIRichBuilder;
export declare const Button: typeof ButtonBuilder & BuilderMembers;
export type Button = ButtonBuilder;
export declare const ButtonV2: typeof ButtonV2Builder & BuilderMembers;
export type ButtonV2 = ButtonV2Builder;
export declare const Carousel: typeof CarouselBuilder & BuilderMembers;
export type Carousel = CarouselBuilder;
export declare const Toolkit: typeof ToolkitCore & BuilderMembers;
export type Toolkit = ToolkitCore;
export declare const MessageBuilder: Readonly<typeof MessageBuilderCore & BuilderMembers>;
export declare const MB: typeof MessageBuilder;
