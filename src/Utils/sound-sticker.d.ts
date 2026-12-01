/* Zahan Baileys maintained distribution. Upstream notices and license are preserved in LICENSE and NOTICE.md. */
export declare const SOUND_STICKER_MAX_DURATION_SECONDS: 10;
export declare const SOUND_STICKER_MAX_MEDIA_BYTES: number;

export interface VideoSoundStickerOptions {
    /** Clip limit; WhatsApp sound stickers are limited to 10 seconds. Defaults to 10. */
    maxDuration?: number;
    /** Animated WebP frame rate. Defaults to 15. */
    fps?: number;
    /** Animated WebP quality from 1 to 100. Defaults to 55. */
    quality?: number;
    /** Maximum encoded WebP size. Defaults to 1 MiB. */
    maxStickerBytes?: number;
    /** Maximum encoded Ogg/Opus size. Defaults to 1 MiB. */
    maxAudioBytes?: number;
    /** Maximum source video size. Defaults to 100 MiB. */
    maxInputBytes?: number;
    headers?: Record<string, string>;
    dispatcher?: any;
    /** FFmpeg executable path; defaults to `ffmpeg` from PATH. */
    ffmpegPath?: string;
}

export interface VideoSoundSticker {
    sticker: Buffer;
    audio: Buffer;
    isAnimated: true;
    duration: number;
    stickerBytes: number;
    audioBytes: number;
}

/** Convert a video with an audio track to a WhatsApp-ready animated WebP + mono Ogg/Opus pair. */
export declare function createVideoSoundSticker(video: any, options?: VideoSoundStickerOptions): Promise<VideoSoundSticker>;

/** Read the embedded AudioMessage from a sticker or audioStickerMessage wrapper. */
export declare function getSoundStickerAudioMessage(content: any): any | undefined;
