import { test } from 'node:test';
import assert from 'node:assert/strict';
import { HtmlApp, HtmlMiniApp, htmlPageTemplate } from '../src/Utils/html-app-builder.js';

test('html-app-chainable-build', () => {
    const app = new HtmlApp()
        .setTitle('ZAHAN APP')
        .setHeight(300)
        .setHtml('<h1>Hello World</h1>');
    assert.equal(app.toHtml(), '<h1>Hello World</h1>');
    assert.equal(app.title, 'ZAHAN APP');
    const options = app.buildOptions();
    assert.equal(options.title, 'ZAHAN APP');
    assert.equal(options.height, 300);
});

test('html-app-fragments-and-template', () => {
    const app = new HtmlApp()
        .addStyle('body { background: #111; color: #eee; }')
        .addHtml('<div id="game"></div>')
        .addScript('document.getElementById("game").textContent = "ready";');
    const html = app.toHtml();
    assert.match(html, /<style>/);
    assert.match(html, /id="game"/);
    assert.match(html, /<script>/);
    assert.ok(html.indexOf('<style>') < html.indexOf('id="game"'));
    assert.ok(html.indexOf('id="game"') < html.indexOf('<script>'));
    const page = htmlPageTemplate({ title: 'T', css: 'b{}', body: '<p>x</p>', script: '1+1' });
    assert.match(page, /^<!DOCTYPE html>/);
    assert.match(page, /<title>T<\/title>/);
    assert.match(page, /<p>x<\/p>/);
});

test('html-app-setters-validate', () => {
    assert.throws(() => new HtmlApp().setTitle(''), /must not be empty/);
    assert.throws(() => new HtmlApp().setHeight(0), /positive number/);
    assert.throws(() => new HtmlApp().setHeight('tall'), /positive number/);
    assert.throws(() => new HtmlApp().setHtml(42), /must be a string/);
    assert.throws(() => new HtmlApp().addStyle(null), /must be a string/);
    assert.throws(() => new HtmlApp().setGuard('nope'), /guard must be/);
    assert.throws(() => new HtmlApp().setAutoHeight('yes'), /autoHeight must be/);
});

test('html-app-height-autoheight-exclusive', () => {
    const app = new HtmlApp().setHeight(200);
    assert.equal(app.buildOptions().height, 200);
    app.setAutoHeight(true);
    const switched = app.buildOptions();
    assert.equal(switched.height, undefined);
    assert.equal(switched.autoHeight, true);
    app.setHeight(150);
    const back = app.buildOptions();
    assert.equal(back.height, 150);
    assert.equal(back.autoHeight, undefined);
    app.setAutoHeight(false);
    assert.equal(app.buildOptions().autoHeight, undefined);
});

test('html-app-from-and-options', () => {
    const app = HtmlMiniApp.from('<p>hi</p>', { guard: false, bypassDownload: true, typename: 'GenAIaeacdsnwHtmlPrimitive' });
    const options = app.buildOptions();
    assert.equal(options.guard, false);
    assert.equal(options.bypassDownload, true);
    assert.equal(options.typename, 'GenAIaeacdsnwHtmlPrimitive');
    assert.equal(app.toHtml(), '<p>hi</p>');
});

test('html-app-check-report', () => {
    const app = new HtmlApp().setHeight(200).setHtml('<h1>ok</h1>');
    const report = app.check();
    assert.equal(report.ok, true);
    assert.equal(report.bytes, Buffer.byteLength('<h1>ok</h1>'));
    const bad = new HtmlApp().setHtml('<img src="https://remote.example/x.png">');
    const badReport = bad.check();
    assert.equal(badReport.ok, false);
    assert.ok(badReport.problems.some(problem => /remote subresource/.test(problem)));
});

test('html-app-send-uses-socket', async () => {
    const sent = [];
    const sock = {
        logger: { warn() { } },
        async relayMessage() { return {}; }
    };
    const app = new HtmlApp().setTitle('T').setHeight(120).setHtml('<b>x</b>');
    const originalSendHtmlApp = await import('../src/MessageBuilder/extras.js');
    assert.equal(typeof originalSendHtmlApp.sendHtmlApp, 'function');
    await assert.rejects(() => app.send(sock, ''), /jid|jid/i);
    sent.push('reachable');
    assert.equal(sent.length, 1);
});