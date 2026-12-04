/* Zahan Baileys maintained distribution. Upstream notices and license are preserved in LICENSE and NOTICE.md. */
import { checkHtmlApp, HTML_APP_BYTE_BUDGET } from './html-app.js';

const assertString = (value, label) => {
    if (typeof value !== 'string') {
        throw new TypeError(`${label} must be a string`);
    }
    return value;
};

const assertNonEmpty = (value, label) => {
    assertString(value, label);
    if (!value.trim()) {
        throw new TypeError(`${label} must not be empty`);
    }
    return value;
};

export const htmlPageTemplate = ({ title = '', css = '', body = '', script = '', lang = 'en' } = {}) => `<!DOCTYPE html>
<html lang="${assertNonEmpty(String(lang), 'lang')}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no">
<title>${title}</title>
<style>
html, body { margin: 0; padding: 0; }
${css}
</style>
</head>
<body>
${body}
<script>
${script}
</script>
</body>
</html>`;

export class HtmlApp {
    #title = '';

    #label;

    #height;

    #autoHeight;

    #fragments = [];

    #trustedSources;

    #typename;

    #id;

    #scrollButtons;

    #guard;

    #bypassDownload = false;

    #options = {};

    static from(html, options = {}) {
        const app = new HtmlApp();
        if (html !== undefined) {
            app.setHtml(html);
        }
        return app.setOptions(options);
    }

    setTitle(title) {
        this.#title = assertNonEmpty(title, 'title');
        return this;
    }

    setLabel(label) {
        this.#label = label === undefined ? undefined : assertNonEmpty(label, 'label');
        return this;
    }

    setHeight(height) {
        const value = Number(height);
        if (!Number.isFinite(value) || value <= 0) {
            throw new TypeError('height must be a positive number of pixels');
        }
        this.#height = Math.round(value);
        this.#autoHeight = undefined;
        return this;
    }

    setAutoHeight(autoHeight = true) {
        if (autoHeight === false) {
            this.#autoHeight = undefined;
            return this;
        }
        if (autoHeight !== true && (typeof autoHeight !== 'object' || Array.isArray(autoHeight))) {
            throw new TypeError('autoHeight must be true or an options object');
        }
        this.#autoHeight = autoHeight;
        this.#height = undefined;
        return this;
    }

    setHtml(html) {
        this.#fragments = [assertString(html, 'html')];
        return this;
    }

    addHtml(html) {
        this.#fragments.push(assertString(html, 'html'));
        return this;
    }

    addStyle(css) {
        this.#fragments.push(`<style>\n${assertString(css, 'css')}\n</style>`);
        return this;
    }

    addScript(script) {
        this.#fragments.push(`<script>\n${assertString(script, 'js')}\n</script>`);
        return this;
    }

    setTrustedSources(trustedSources) {
        this.#trustedSources = trustedSources;
        return this;
    }

    setTypename(typename) {
        this.#typename = typename === undefined ? undefined : assertNonEmpty(typename, 'typename');
        return this;
    }

    setId(id) {
        this.#id = id === undefined ? undefined : assertNonEmpty(id, 'id');
        return this;
    }

    setScrollButtons(scrollButtons) {
        this.#scrollButtons = scrollButtons;
        return this;
    }

    setGuard(guard) {
        if (guard !== false && guard !== true && guard !== 'warn') {
            throw new TypeError("guard must be 'warn', true, or false");
        }
        this.#guard = guard;
        return this;
    }

    setBypassDownload(bypass = true) {
        this.#bypassDownload = !!bypass;
        return this;
    }

    setOptions(options = {}) {
        if (!options || typeof options !== 'object' || Array.isArray(options)) {
            throw new TypeError('options must be an object');
        }
        this.#options = { ...this.#options, ...options };
        return this;
    }

    get title() {
        return this.#title;
    }

    toHtml() {
        return this.#fragments.join('\n');
    }

    buildOptions() {
        const options = { ...this.#options };
        if (this.#title) {
            options.title = this.#title;
        }
        if (this.#label !== undefined) {
            options.label = this.#label;
        }
        if (this.#height !== undefined) {
            options.height = this.#height;
        }
        if (this.#autoHeight !== undefined) {
            options.autoHeight = this.#autoHeight;
        }
        if (this.#trustedSources !== undefined) {
            options.trustedSources = this.#trustedSources;
        }
        if (this.#typename !== undefined) {
            options.typename = this.#typename;
        }
        if (this.#id !== undefined) {
            options.id = this.#id;
        }
        if (this.#scrollButtons !== undefined) {
            options.scrollButtons = this.#scrollButtons;
        }
        if (this.#guard !== undefined) {
            options.guard = this.#guard;
        }
        if (this.#bypassDownload) {
            options.bypassDownload = true;
        }
        return options;
    }

    check({ maxBytes = HTML_APP_BYTE_BUDGET } = {}) {
        return checkHtmlApp(this.toHtml(), { height: this.#height, maxBytes });
    }

    async send(sock, jid, options = {}) {
        const { sendHtmlApp } = await import('../MessageBuilder/extras.js');
        return sendHtmlApp(sock, jid, this.toHtml(), { ...this.buildOptions(), ...options });
    }

    async sendAsDocument(sock, jid, options = {}) {
        const { sendHtmlDocument } = await import('../MessageBuilder/extras.js');
        return sendHtmlDocument(sock, jid, this.toHtml(), options);
    }
}

export const HtmlMiniApp = HtmlApp;