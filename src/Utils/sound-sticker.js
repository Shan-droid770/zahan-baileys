/* Zahan Baileys maintained distribution. Upstream notices and license are preserved in LICENSE and NOTICE.md. */
import { Boom } from '@hapi/boom';
import { spawn } from 'node:child_process';
import { createWriteStream } from 'node:fs';
import { Transform } from 'node:stream';
import { mkdir, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pipeline } from 'node:stream/promises';
import { randomBytes } from 'node:crypto';
import { getStream } from './messages-media.js';

export const SOUND_STICKER_MAX_DURATION_SECONDS = 10;
export const SOUND_STICKER_MAX_MEDIA_BYTES = 1024 * 1024;

const toMediaInput = (media) => {
    if (typeof media === 'string') {
        return { url: media };
    }
    if (Buffer.isBuffer(media) || media instanceof Uint8Array) {
        return Buffer.from(media);
    }
    if (!media || typeof media !== 'object') {
        throw new TypeError('video must be a Buffer, readable stream, file path, URL, or media object');
    }
    return media;
};

const runFfmpeg = (args, ffmpegPath = 'ffmpeg') => new Promise((resolve, reject) => {
    let child;
    try {
        child = spawn(ffmpegPath, ['-hide_banner', '-loglevel', 'error', '-y', ...args], { stdio: ['ignore', 'ignore', 'pipe'] });
    }
    catch (error) {
        reject(new Boom(`Could not start FFmpeg: ${error.message}. Install FFmpeg and ensure it is on PATH.`, { statusCode: 500 }));
        return;
    }
    const stderr = [];
    let stderrBytes = 0;
    child.stderr.on('data', (chunk) => {
        if (stderrBytes < 16 * 1024) {
            const kept = chunk.subarray(0, 16 * 1024 - stderrBytes);
            stderr.push(kept);
            stderrBytes += kept.length;
        }
    });
    child.once('error', (error) => reject(new Boom(`Could not start FFmpeg: ${error.message}. Install FFmpeg and ensure it is on PATH.`, { statusCode: 500 })));
    child.once('close', (code) => {
        if (code === 0) {
            resolve();
            return;
        }
        const detail = Buffer.concat(stderr).toString('utf8').trim();
        reject(new Boom(`FFmpeg could not prepare the sound sticker${detail ? `: ${detail}` : ` (exit ${code})`}`, { statusCode: 400 }));
    });
});

const writeInput = async (media, destination, options) => {
    const normalized = toMediaInput(media);
    const { stream } = await getStream(normalized, options);
    let bytes = 0;
    const limiter = new Transform({
        transform(chunk, _encoding, callback) {
            bytes += chunk.length;
            if (bytes > options.maxInputBytes) {
                callback(new Boom(`Video exceeds the ${options.maxInputBytes} byte input limit`, { statusCode: 413 }));
                return;
            }
            callback(null, chunk);
        }
    });
    await pipeline(stream, limiter, createWriteStream(destination));
    if (bytes === 0) {
        throw new Boom('Video input is empty', { statusCode: 400 });
    }
};

/** Convert a video into the WebP sticker and Ogg/Opus audio tracks used by WhatsApp sound stickers. */
export const createVideoSoundSticker = async (video, options = {}) => {
    const maxDuration = Number(options.maxDuration ?? SOUND_STICKER_MAX_DURATION_SECONDS);
    const fps = Number(options.fps ?? 15);
    const quality = Number(options.quality ?? 55);
    const maxStickerBytes = Number(options.maxStickerBytes ?? SOUND_STICKER_MAX_MEDIA_BYTES);
    const maxAudioBytes = Number(options.maxAudioBytes ?? SOUND_STICKER_MAX_MEDIA_BYTES);
    const maxInputBytes = Number(options.maxInputBytes ?? 100 * 1024 * 1024);

    if (!Number.isFinite(maxDuration) || maxDuration <= 0 || maxDuration > SOUND_STICKER_MAX_DURATION_SECONDS) {
        throw new Boom(`maxDuration must be between 0 and ${SOUND_STICKER_MAX_DURATION_SECONDS} seconds`, { statusCode: 400 });
    }
    if (!Number.isFinite(fps) || fps < 1 || fps > 30) {
        throw new Boom('fps must be between 1 and 30', { statusCode: 400 });
    }
    if (!Number.isFinite(quality) || quality < 1 || quality > 100) {
        throw new Boom('quality must be between 1 and 100', { statusCode: 400 });
    }
    for (const [name, value] of Object.entries({ maxStickerBytes, maxAudioBytes, maxInputBytes })) {
        if (!Number.isSafeInteger(value) || value <= 0) {
            throw new Boom(`${name} must be a positive integer`, { statusCode: 400 });
        }
    }

    const directory = join(tmpdir(), 'zahan-baileys', `sound-sticker-${randomBytes(8).toString('hex')}`);
    const inputPath = join(directory, 'input.media');
    const stickerPath = join(directory, 'sticker.webp');
    const audioPath = join(directory, 'audio.ogg');
    await mkdir(directory, { recursive: true });
    try {
        await writeInput(video, inputPath, { ...options, maxInputBytes });
        const ffmpegPath = options.ffmpegPath ?? 'ffmpeg';
        const videoFilter = `fps=${fps},scale=512:512:force_original_aspect_ratio=decrease,pad=512:512:(ow-iw)/2:(oh-ih)/2:color=0x00000000`;
        await runFfmpeg([
            '-i', inputPath,
            '-t', String(maxDuration),
            '-an', '-sn', '-dn',
            '-map_metadata', '-1',
            '-vf', videoFilter,
            '-loop', '0',
            '-c:v', 'libwebp_anim',
            '-lossless', '0',
            '-q:v', String(quality),
            '-compression_level', '6',
            '-vsync', '0',
            stickerPath
        ], ffmpegPath);
        await runFfmpeg([
            '-i', inputPath,
            '-t', String(maxDuration),
            '-vn', '-sn', '-dn',
            '-map_metadata', '-1',
            '-ac', '1', '-ar', '48000',
            '-c:a', 'libopus', '-b:a', '48k', '-vbr', 'on', '-application', 'audio',
            '-f', 'ogg',
            audioPath
        ], ffmpegPath);

        const [sticker, audio] = await Promise.all([readFile(stickerPath), readFile(audioPath)]);
        if (sticker.length > maxStickerBytes) {
            throw new Boom(`Generated animated sticker is ${sticker.length} bytes; maximum is ${maxStickerBytes}. Lower quality or fps, or use a shorter video.`, { statusCode: 413 });
        }
        if (audio.length > maxAudioBytes) {
            throw new Boom(`Generated sticker audio is ${audio.length} bytes; maximum is ${maxAudioBytes}.`, { statusCode: 413 });
        }
        return { sticker, audio, isAnimated: true, duration: maxDuration, stickerBytes: sticker.length, audioBytes: audio.length };
    }
    finally {
        await rm(directory, { recursive: true, force: true }).catch(() => undefined);
    }
};

/** Return the embedded audio proto from a sticker or audioStickerMessage, if present. */
export const getSoundStickerAudioMessage = (content) => {
    let current = content?.message ?? content;
    for (let depth = 0; current && depth < 8; depth++) {
        const wrapper = current.audioStickerMessage ?? current.ephemeralMessage ?? current.viewOnceMessage ?? current.viewOnceMessageV2 ?? current.viewOnceMessageV2Extension ?? current.editedMessage;
        if (wrapper?.message) {
            current = wrapper.message;
            continue;
        }
        const audio = current.stickerMessage?.audioMessage;
        if (audio) {
            return audio;
        }
        return undefined;
    }
    return undefined;
};
