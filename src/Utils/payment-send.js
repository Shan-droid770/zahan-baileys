/* Zahan Baileys maintained distribution. Upstream notices and license are preserved in LICENSE and NOTICE.md. */
import { Boom } from '@hapi/boom';
import { randomBytes } from 'crypto';
import { proto } from '../../WAProto/index.js';
import { unixTimestampSeconds } from './generics.js';
import { generateWAMessageFromContent } from './messages.js';

export const PAYMENT_REQUEST_TTL_MS = 7 * 24 * 60 * 60 * 1000;
export const PAYMENT_DEFAULT_SERVICE_TYPE = 3;
export const PAYMENT_DEFAULT_BACKGROUND = Object.freeze({ id: 'DEFAULT', placeholderArgb: 0xfff0f0f0 });

export const CURRENCY_DECIMALS = Object.freeze({
    BHD: 3,
    CLP: 0,
    IQD: 3,
    ISK: 0,
    JOD: 3,
    JPY: 0,
    KRW: 0,
    KWD: 3,
    LYD: 3,
    OMR: 3,
    TND: 3,
    UGX: 0,
    VND: 0,
    XAF: 0,
    XOF: 0
});

export const currencyDecimals = (currency) => CURRENCY_DECIMALS[String(currency ?? '').toUpperCase()] ?? 2;

export const toPaymentMoney = (amount, currency) => {
    const value = Number(amount);
    if (!Number.isFinite(value) || value <= 0) {
        throw new Boom('a payment needs an amount greater than 0', { statusCode: 400 });
    }
    const code = String(currency ?? '').toUpperCase();
    if (!/^[A-Z]{3}$/.test(code)) {
        throw new Boom('a payment needs a 3-letter ISO 4217 currency code', { statusCode: 400 });
    }
    const offset = currencyDecimals(code);
    return {
        money: { value: Math.round(value * 10 ** offset), offset, currencyCode: code },
        amount1000: Math.round(value * 1000)
    };
};

const toUnixSeconds = (value, fallbackMs) => {
    if (value instanceof Date) {
        return Math.floor(value.getTime() / 1000);
    }
    if (typeof value === 'number' && Number.isFinite(value)) {
        return value > 1e12 ? Math.floor(value / 1000) : Math.floor(value);
    }
    return unixTimestampSeconds(new Date(fallbackMs));
};

const assertChatJid = (jid) => {
    if (typeof jid !== 'string' || !jid || jid.includes(',')) {
        throw new Boom('a single chat jid is required for payment messages', { statusCode: 400 });
    }
    return jid;
};

const assertRequestKey = (key, label) => {
    if (!key || typeof key !== 'object' || !key.id || !key.remoteJid) {
        throw new Boom(`${label} needs the full message key (id + remoteJid) of the payment request`, { statusCode: 400 });
    }
    return {
        id: key.id,
        remoteJid: key.remoteJid,
        fromMe: !!key.fromMe,
        participant: key.participant
    };
};

const noteContent = (note) => {
    if (note === undefined || note === null || note === '') {
        return undefined;
    }
    if (typeof note !== 'string') {
        throw new Boom('a payment note must be a string', { statusCode: 400 });
    }
    return { extendedTextMessage: { text: note } };
};

export const bindPaymentActions = (sock) => {
    const send = async (jid, content, options = {}) => {
        if (typeof sock.relayMessage !== 'function') {
            throw new Boom('this socket cannot relay messages', { statusCode: 500 });
        }
        const messageSecret = randomBytes(32);
        const userJid = sock.user?.id ?? sock.authState?.creds?.me?.id;
        const { key, message } = await generateWAMessageFromContent(jid, {
            messageContextInfo: { messageSecret },
            ...content
        }, { ...options, userJid });
        const result = await sock.relayMessage(jid, message, { messageId: key.id });
        return { key, message, result };
    };
    sock.requestPayment = async (jid, options = {}) => {
        assertChatJid(jid);
        const { money, amount1000 } = toPaymentMoney(options.amount, options.currency);
        const requestFrom = options.from ?? sock.user?.id ?? sock.authState?.creds?.me?.id ?? '';
        const background = options.background && typeof options.background === 'object'
            ? options.background
            : { ...PAYMENT_DEFAULT_BACKGROUND };
        return send(jid, {
            requestPaymentMessage: {
                currencyCodeIso4217: money.currencyCode,
                amount1000,
                requestFrom,
                expiryTimestamp: toUnixSeconds(options.expiry, Date.now() + PAYMENT_REQUEST_TTL_MS),
                amount: money,
                noteMessage: noteContent(options.note),
                background
            }
        }, options.relayOptions ?? {});
    };
    sock.sendPayment = async (jid, options = {}) => {
        assertChatJid(jid);
        const requestMessageKey = assertRequestKey(options.requestMessageKey, 'sendPayment');
        const background = options.background && typeof options.background === 'object'
            ? options.background
            : { ...PAYMENT_DEFAULT_BACKGROUND };
        return send(jid, {
            sendPaymentMessage: {
                requestMessageKey,
                noteMessage: noteContent(options.note),
                background,
                transactionData: options.transactionData
            }
        }, options.relayOptions ?? {});
    };
    sock.declinePaymentRequest = async (jid, requestMessageKey, options = {}) => {
        assertChatJid(jid);
        return send(jid, {
            declinePaymentRequestMessage: { key: assertRequestKey(requestMessageKey, 'declinePaymentRequest') }
        }, options.relayOptions ?? {});
    };
    sock.cancelPaymentRequest = async (jid, requestMessageKey, options = {}) => {
        assertChatJid(jid);
        return send(jid, {
            cancelPaymentRequestMessage: { key: assertRequestKey(requestMessageKey, 'cancelPaymentRequest') }
        }, options.relayOptions ?? {});
    };
    sock.sendPaymentInvite = async (jid, options = {}) => {
        assertChatJid(jid);
        const serviceType = Number.isInteger(options.serviceType) ? options.serviceType : PAYMENT_DEFAULT_SERVICE_TYPE;
        return send(jid, {
            paymentInviteMessage: {
                serviceType,
                expiryTimestamp: toUnixSeconds(options.expiry, Date.now() + PAYMENT_REQUEST_TTL_MS)
            }
        }, options.relayOptions ?? {});
    };
};

export const PAYMENT_SERVICE_TYPES = Object.freeze({
    UNKNOWN: proto.Message.PaymentInviteMessage.ServiceType.UNKNOWN,
    FBPAY: proto.Message.PaymentInviteMessage.ServiceType.FBPAY,
    NOVI: proto.Message.PaymentInviteMessage.ServiceType.NOVI,
    UPI: proto.Message.PaymentInviteMessage.ServiceType.UPI
});