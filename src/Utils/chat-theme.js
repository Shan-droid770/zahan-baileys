/* Zahan Baileys maintained distribution. Upstream notices and license are preserved in LICENSE and NOTICE.md. */
import { Boom } from '@hapi/boom';
import { unlink } from 'fs/promises';
import { proto } from '../../WAProto/index.js';
import { encryptedStream } from './messages-media.js';

export const CHAT_WALLPAPER_MEDIA_TYPE = 'chat-wallpaper-image';
export const CHAT_THEME_DEFAULT_DIM_LEVEL = 0;
export const CHAT_THEME_FALLBACK_LIGHT_ARGB = 0xffff0000;

const ARGB_PATTERN = /^#?([0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/;

export const toChatThemeArgb = (value, label = 'color') => {
    if (value === undefined || value === null) {
        return undefined;
    }
    if (typeof value === 'number') {
        if (!Number.isInteger(value)) {
            throw new Boom(`\`${label}\` must be an integer ARGB value or a hex string`, { statusCode: 400 });
        }
        return value >>> 0;
    }
    if (typeof value !== 'string' || !ARGB_PATTERN.test(value.trim())) {
        throw new Boom(`\`${label}\` must be a hex color like "#1abc9c" or an integer ARGB value`, { statusCode: 400 });
    }
    const cleaned = value.trim().replace(/^#/, '');
    const parsed = Number.parseInt(cleaned, 16);
    return (cleaned.length <= 6 ? (0xff000000 | parsed) : parsed) >>> 0;
};

export const buildChatThemeSetting = (theme) => {
    if (typeof theme === 'string') {
        if (!theme.trim()) {
            throw new Boom('a chat theme id must be a non-empty string', { statusCode: 400 });
        }
        return { colorSchemeId: theme.trim() };
    }
    if (!theme || typeof theme !== 'object' || Array.isArray(theme)) {
        throw new Boom('a chat theme must be a color scheme id string or a ChatThemeSetting object', { statusCode: 400 });
    }
    return theme;
};

export const buildSolidColorTheme = (colors = {}) => {
    const backgroundLightArgb = toChatThemeArgb(colors.backgroundLightArgb ?? colors.colorLight, 'colorLight') ?? CHAT_THEME_FALLBACK_LIGHT_ARGB;
    const backgroundDarkArgb = toChatThemeArgb(colors.backgroundDarkArgb ?? colors.colorDark, 'colorDark') ?? backgroundLightArgb;
    const solidColor = {
        backgroundLightArgb,
        backgroundDarkArgb,
        isDoodleEnabled: colors.isDoodleEnabled ?? false
    };
    const doodleLight = toChatThemeArgb(colors.doodleLightArgb, 'doodleLightArgb');
    const doodleDark = toChatThemeArgb(colors.doodleDarkArgb, 'doodleDarkArgb');
    if (doodleLight !== undefined) {
        solidColor.doodleLightArgb = doodleLight;
    }
    if (doodleDark !== undefined) {
        solidColor.doodleDarkArgb = doodleDark;
    }
    return { solidColor };
};

export const bindChatTheme = (sock) => {
    const relayTheme = (jid, chatThemeSetting, options = {}) => {
        if (typeof jid !== 'string' || !jid) {
            throw new Boom('a chat jid is required to set a chat theme', { statusCode: 400 });
        }
        if (typeof sock.relayMessage !== 'function') {
            throw new Boom('this socket cannot relay messages', { statusCode: 500 });
        }
        return sock.relayMessage(jid, {
            protocolMessage: {
                type: proto.Message.ProtocolMessage.Type.CHAT_THEME_SETTING,
                chatThemeSetting: {
                    settingTimestampMs: Date.now(),
                    ...chatThemeSetting
                }
            }
        }, {
            ...options,
            additionalAttributes: {
                type: 'media',
                ...(options.additionalAttributes || {})
            }
        });
    };
    sock.setChatTheme = (jid, theme, options = {}) => relayTheme(jid, buildChatThemeSetting(theme), options);
    sock.setChatThemeColor = (jid, colors = {}, options = {}) => relayTheme(jid, buildSolidColorTheme(colors), options);
    sock.setChatStockTheme = (jid, { stockImageId, dimLevel } = {}, options = {}) => {
        if (!stockImageId || typeof stockImageId !== 'string') {
            throw new Boom('a stock wallpaper id is required', { statusCode: 400 });
        }
        return relayTheme(jid, {
            stockImage: {
                stockImageId,
                dimLevel: Number.isFinite(dimLevel) ? dimLevel : CHAT_THEME_DEFAULT_DIM_LEVEL
            }
        }, options);
    };
    sock.setChatDefaultWallpaper = (jid, { isDoodleEnabled } = {}, options = {}) => relayTheme(jid, {
        defaultWallpaper: { isDoodleEnabled: isDoodleEnabled ?? false }
    }, options);
    sock.clearChatTheme = (jid, options = {}) => relayTheme(jid, { clearTheme: true }, options);
    sock.setChatWallpaper = async (jid, image, options = {}) => {
        if (typeof jid !== 'string' || !jid) {
            throw new Boom('a chat jid is required to set a chat wallpaper', { statusCode: 400 });
        }
        let customImage;
        if (Buffer.isBuffer(image) || (image && typeof image === 'object' && 'url' in image)) {
            if (typeof sock.waUploadToServer !== 'function') {
                throw new Boom('this socket cannot upload media', { statusCode: 500 });
            }
            const { mediaKey, encFilePath, fileSha256, fileEncSha256 } = await encryptedStream(image, CHAT_WALLPAPER_MEDIA_TYPE, { logger: sock.logger });
            let directPath;
            try {
                const uploaded = await sock.waUploadToServer(encFilePath, {
                    mediaType: CHAT_WALLPAPER_MEDIA_TYPE,
                    fileEncSha256B64: fileEncSha256.toString('base64'),
                    timeoutMs: options.mediaUploadTimeoutMs
                });
                directPath = uploaded?.directPath;
            }
            finally {
                await unlink(encFilePath).catch(() => undefined);
            }
            if (!directPath) {
                throw new Boom('the wallpaper upload returned no directPath', { statusCode: 500 });
            }
            customImage = {
                directPath,
                mediaKey,
                fileEncSha256,
                fileSha256,
                dimLevel: Number.isFinite(options.dimLevel) ? options.dimLevel : CHAT_THEME_DEFAULT_DIM_LEVEL
            };
        }
        else if (image && typeof image === 'object' && !Array.isArray(image)) {
            const dimLevel = image.dimLevel ?? (Number.isFinite(options.dimLevel) ? options.dimLevel : CHAT_THEME_DEFAULT_DIM_LEVEL);
            customImage = { ...image, dimLevel };
        }
        else {
            throw new Boom('a wallpaper must be a Buffer, a { url } source, or a ChatCustomImageWallpaper object', { statusCode: 400 });
        }
        return relayTheme(jid, { customImage }, options);
    };
};