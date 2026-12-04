/* Zahan Baileys maintained distribution. Upstream notices and license are preserved in LICENSE and NOTICE.md. */

const MAX_REPORTED_PLUGIN_ERRORS = 10;

const normalizePlugin = (nameOrPlugin, plugin) => {
    const candidate = typeof nameOrPlugin === 'string' ? plugin : nameOrPlugin;
    const name = typeof nameOrPlugin === 'string' ? nameOrPlugin : candidate?.name;
    if (typeof name !== 'string' || !name.trim()) {
        throw new TypeError('a plugin needs a non-empty name');
    }
    if (!candidate || typeof candidate !== 'object' || Array.isArray(candidate)) {
        throw new TypeError(`plugin "${name}" must be an object`);
    }
    const hasLifecycle = typeof candidate.start === 'function' || typeof candidate.stop === 'function' || typeof candidate.onEvent === 'function';
    if (!hasLifecycle) {
        throw new TypeError(`plugin "${name}" needs at least one of start, stop or onEvent`);
    }
    if (candidate.events !== undefined && (!Array.isArray(candidate.events) || candidate.events.some(event => typeof event !== 'string'))) {
        throw new TypeError(`plugin "${name}" events must be an array of event names`);
    }
    return { name: name.trim(), plugin: candidate };
};

export const createPluginManager = (options = {}) => {
    const { logger } = options;
    const plugins = new Map();
    const reported = new Map();
    let socket;
    let bound = false;

    const reportError = (name, phase, error) => {
        const entry = plugins.get(name);
        if (entry) {
            entry.errors[phase] = (entry.errors[phase] ?? 0) + 1;
        }
        const key = `${name}:${phase}`;
        const count = reported.get(key) ?? 0;
        if (count < MAX_REPORTED_PLUGIN_ERRORS) {
            reported.set(key, count + 1);
            logger?.error?.({ plugin: name, phase, error: error?.message ?? String(error) }, 'plugin error was isolated');
        }
    };

    const subscribe = (entry) => {
        if (!bound || !socket?.ev || typeof socket.ev.on !== 'function') {
            return;
        }
        const events = Array.isArray(entry.plugin.events) ? entry.plugin.events : [];
        for (const event of events) {
            if (typeof entry.plugin.onEvent !== 'function') {
                continue;
            }
            const listener = (payload) => {
                try {
                    const result = entry.plugin.onEvent(event, payload, socket);
                    if (result && typeof result.catch === 'function') {
                        result.catch(error => reportError(entry.name, 'onEvent', error));
                    }
                }
                catch (error) {
                    reportError(entry.name, 'onEvent', error);
                }
            };
            socket.ev.on(event, listener);
            entry.subscriptions.push({ event, listener });
        }
    };

    const unsubscribe = (entry) => {
        for (const { event, listener } of entry.subscriptions) {
            socket?.ev?.removeListener?.(event, listener);
        }
        entry.subscriptions = [];
    };

    const use = (nameOrPlugin, plugin, targetSocket) => {
        if (targetSocket) {
            socket = targetSocket;
            bound = true;
        }
        const { name, plugin: resolved } = normalizePlugin(nameOrPlugin, plugin);
        if (plugins.has(name)) {
            throw new TypeError(`plugin "${name}" is already registered`);
        }
        const entry = {
            name,
            plugin: resolved,
            started: false,
            stopped: false,
            errors: {},
            subscriptions: []
        };
        plugins.set(name, entry);
        if (bound) {
            entry.startPromise = (async () => {
                if (typeof resolved.start === 'function') {
                    try {
                        await resolved.start(socket);
                    }
                    catch (error) {
                        reportError(name, 'start', error);
                    }
                }
                entry.started = true;
                subscribe(entry);
            })();
        }
        return entry;
    };

    const remove = async (name) => {
        const entry = plugins.get(name);
        if (!entry) {
            return false;
        }
        await entry.startPromise?.catch(() => undefined);
        unsubscribe(entry);
        if (typeof entry.plugin.stop === 'function' && !entry.stopped) {
            try {
                await entry.plugin.stop(socket);
            }
            catch (error) {
                reportError(name, 'stop', error);
            }
        }
        entry.stopped = true;
        plugins.delete(name);
        // drop the error-report throttle entries so repeated plugin churn cannot grow this map
        const prefix = `${name}:`;
        for (const key of reported.keys()) {
            if (key.startsWith(prefix)) {
                reported.delete(key);
            }
        }
        return true;
    };

    const stopAll = async () => {
        for (const name of [...plugins.keys()]) {
            await remove(name);
        }
        bound = false;
    };

    const list = () => [...plugins.values()].map(entry => ({
        name: entry.name,
        started: entry.started,
        stopped: entry.stopped,
        events: Array.isArray(entry.plugin.events) ? [...entry.plugin.events] : [],
        errors: { ...entry.errors }
    }));

    const stats = () => {
        let errors = 0;
        for (const entry of plugins.values()) {
            for (const count of Object.values(entry.errors)) {
                errors += count;
            }
        }
        return {
            plugins: plugins.size,
            started: [...plugins.values()].filter(entry => entry.started && !entry.stopped).length,
            errors
        };
    };

    return {
        use,
        remove,
        stopAll,
        list,
        stats,
        get size() {
            return plugins.size;
        }
    };
};

export const createMessageMiddlewareChain = (options = {}) => {
    const { logger } = options;
    const middlewares = [];

    const use = (fn) => {
        if (typeof fn !== 'function') {
            throw new TypeError('message middleware must be a function');
        }
        middlewares.push(fn);
        return () => {
            const index = middlewares.indexOf(fn);
            if (index !== -1) {
                middlewares.splice(index, 1);
            }
        };
    };

    const apply = async (jid, content, meta = {}) => {
        let current = content;
        for (const middleware of [...middlewares]) {
            try {
                const result = await middleware(current, jid, meta);
                if (result !== undefined && result !== false) {
                    current = result;
                }
            }
            catch (error) {
                logger?.error?.({ jid, error: error?.message ?? String(error) }, 'message middleware failed, keeping the previous content');
            }
        }
        return current;
    };

    return {
        use,
        apply,
        has: () => middlewares.length > 0,
        size: () => middlewares.length
    };
};

export const collectSocketDiagnostics = async (sock) => {
    const safe = async (fn) => {
        try {
            return await fn?.() ?? null;
        }
        catch {
            return null;
        }
    };
    return {
        timestamp: new Date().toISOString(),
        user: sock?.user?.id ?? null,
        lid: sock?.user?.lid ?? null,
        performance: await safe(() => sock?.performance?.stats?.()),
        events: await safe(() => sock?.ev?.stats?.()),
        sendQueue: await safe(() => sock?.sendQueueStats?.()),
        groupMetadataCache: await safe(() => sock?.groupMetadataCacheStats?.()),
        mediaCache: await safe(() => sock?.mediaCacheStats?.()),
        contactCheck: await safe(() => sock?.contactCheckStats?.()),
        sessionRecovery: await safe(() => sock?.sessionRecoveryStats?.()),
        sessionAutoBackup: await safe(() => sock?.sessionAutoBackup?.stats?.()),
        plugins: await safe(() => sock?.plugins?.stats?.()),
        resources: await safe(() => sock?.getResourceUsage?.())
    };
};