/* Zahan Baileys maintained distribution. Upstream notices and license are preserved in LICENSE and NOTICE.md. */
export interface HtmlPageTemplateOptions {
    title?: string;
    css?: string;
    body?: string;
    script?: string;
    lang?: string;
}
export interface HtmlAppCheckReport {
    ok: boolean;
    bytes: number;
    wireBytes: number;
    embeddedBytes: number;
    problems: string[];
    warnings: string[];
}
export declare function htmlPageTemplate(options?: HtmlPageTemplateOptions): string;
export declare class HtmlApp {
    static from(html?: string, options?: Record<string, any>): HtmlApp;
    setTitle(title: string): this;
    setLabel(label?: string): this;
    setHeight(height: number): this;
    setAutoHeight(autoHeight?: true | Record<string, any> | false): this;
    setHtml(html: string): this;
    addHtml(html: string): this;
    addStyle(css: string): this;
    addScript(script: string): this;
    setTrustedSources(trustedSources: string[]): this;
    setTypename(typename: string): this;
    setId(id: string): this;
    setScrollButtons(scrollButtons?: boolean | Record<string, any>): this;
    setGuard(guard: 'warn' | boolean): this;
    setBypassDownload(bypass?: boolean): this;
    setOptions(options: Record<string, any>): this;
    get title(): string;
    toHtml(): string;
    buildOptions(): Record<string, any>;
    check(options?: { maxBytes?: number }): HtmlAppCheckReport;
    send(sock: any, jid: string, options?: Record<string, any>): Promise<any>;
    sendAsDocument(sock: any, jid: string, options?: Record<string, any>): Promise<any>;
}
export declare const HtmlMiniApp: typeof HtmlApp;