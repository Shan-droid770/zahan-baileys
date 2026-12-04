/* Zahan Baileys maintained distribution. Upstream notices and license are preserved in LICENSE and NOTICE.md. */
export interface PluginDefinition {
    name?: string;
    start?: (sock: any) => void | Promise<void>;
    stop?: (sock: any) => void | Promise<void>;
    events?: string[];
    onEvent?: (event: string, payload: any, sock: any) => void | Promise<void>;
}
export interface PluginListing {
    name: string;
    started: boolean;
    stopped: boolean;
    events: string[];
    errors: Record<string, number>;
}
export interface PluginManagerStats {
    plugins: number;
    started: number;
    errors: number;
}
export interface PluginManager {
    use(nameOrPlugin: string | PluginDefinition, plugin?: PluginDefinition, socket?: any): { name: string };
    remove(name: string): Promise<boolean>;
    stopAll(): Promise<void>;
    list(): PluginListing[];
    stats(): PluginManagerStats;
    readonly size: number;
}
export declare function createPluginManager(options?: { logger?: any }): PluginManager;
export type MessageMiddleware = (content: any, jid: string, meta?: Record<string, any>) => any | false | undefined | Promise<any | false | undefined>;
export interface MessageMiddlewareChain {
    use(fn: MessageMiddleware): () => void;
    apply(jid: string, content: any, meta?: Record<string, any>): Promise<any>;
    has(): boolean;
    size(): number;
}
export declare function createMessageMiddlewareChain(options?: { logger?: any }): MessageMiddlewareChain;
export declare function collectSocketDiagnostics(sock: any): Promise<Record<string, any>>;