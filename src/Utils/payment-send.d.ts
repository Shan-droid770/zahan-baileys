/* Zahan Baileys maintained distribution. Upstream notices and license are preserved in LICENSE and NOTICE.md. */
import type { proto } from '../../WAProto/index.js';
export interface PaymentMessageKey {
    id: string;
    remoteJid: string;
    fromMe?: boolean;
    participant?: string;
}
export declare const PAYMENT_REQUEST_TTL_MS: number;
export declare const PAYMENT_DEFAULT_SERVICE_TYPE: number;
export declare const PAYMENT_DEFAULT_BACKGROUND: Readonly<{ id: string; placeholderArgb: number }>;
export declare const CURRENCY_DECIMALS: Readonly<Record<string, number>>;
export declare function currencyDecimals(currency: string): number;
export declare function toPaymentMoney(amount: number, currency: string): {
    money: { value: number; offset: number; currencyCode: string };
    amount1000: number;
};
export interface RequestPaymentOptions {
    amount: number;
    currency: string;
    note?: string;
    from?: string;
    expiry?: Date | number;
    background?: proto.IPaymentBackground;
    relayOptions?: Record<string, any>;
}
export interface SendPaymentOptions {
    requestMessageKey: PaymentMessageKey;
    note?: string;
    background?: proto.IPaymentBackground;
    transactionData?: string;
    relayOptions?: Record<string, any>;
}
export interface PaymentSendResult {
    key: { id?: string; remoteJid?: string };
    message: proto.Message;
    result: any;
}
export declare function bindPaymentActions(sock: any): void;
export declare const PAYMENT_SERVICE_TYPES: Readonly<Record<string, number>>;