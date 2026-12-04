/* Zahan Baileys maintained distribution. Upstream notices and license are preserved in LICENSE and NOTICE.md. */
import type { proto } from '../../WAProto/index.js';
export declare const CHAT_WALLPAPER_MEDIA_TYPE = 'chat-wallpaper-image';
export declare const CHAT_THEME_DEFAULT_DIM_LEVEL: number;
export declare const CHAT_THEME_FALLBACK_LIGHT_ARGB: number;
export declare function toChatThemeArgb(value: number | string | undefined | null, label?: string): number | undefined;
export declare function buildChatThemeSetting(theme: string | proto.Message.IChatThemeSetting): proto.Message.IChatThemeSetting;
export declare function buildSolidColorTheme(colors?: {
    backgroundLightArgb?: number | string;
    backgroundDarkArgb?: number | string;
    colorLight?: number | string;
    colorDark?: number | string;
    doodleLightArgb?: number | string;
    doodleDarkArgb?: number | string;
    isDoodleEnabled?: boolean;
}): { solidColor: Record<string, any> };
export interface ChatWallpaperOptions {
    dimLevel?: number;
    mediaUploadTimeoutMs?: number;
    settingTimestampMs?: number;
    additionalAttributes?: Record<string, any>;
}
export declare function bindChatTheme(sock: any): void;