const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const vm = require('node:vm');
const {
    cleanFilename, normalizeFile, normalizeAttachment, parseFileInfo, requestPdf,
} = require('../chaoxing-plus.user.js');

const url = 'https://s3.cldisk.com/course/pdf/0123456789abcdef.pdf';
const pdf = new Blob(['%PDF-1.4\nfixture\n%%EOF']);

test('converted PDF keeps the readable courseware basename and one PDF extension', () => {
    const file = normalizeFile({ filename: '第03讲 分子间作用力.pptx', pdf: url, pagenum: '12' }, url);
    assert.equal(file.name, '第03讲 分子间作用力.pdf');
    assert.equal(file.pages, 12);
    assert.equal(normalizeFile({ filename: file.name, pdf: url }, url).name, file.name);
});

test('filename sanitizing preserves Chinese, spaces and Unicode', () => {
    assert.equal(cleanFilename('第1章：结构 / 性质? αβ'), '第1章：结构 _ 性质_ αβ');
    assert.equal(cleanFilename('课件.  '), '课件');
    assert.equal(cleanFilename(''), '课件');
});

test('the original-file URL cannot replace a missing PDF', () => {
    assert.equal(normalizeFile({ filename: '课件.pptx', download: url }, url), null);
});

test('PDF URL restrictions reject non-HTTPS, credentials and unrelated hosts', () => {
    for (const value of ['http://s3.cldisk.com/a.pdf', 'https://user@s3.cldisk.com/a.pdf',
        'https://cldisk.com.example.org/a.pdf', 'https://s3.cldisk.com/a.pptx']) {
        assert.equal(normalizeFile({ pdf: value }, url), null);
    }
});

test('extensionless PDF endpoints remain eligible for byte-level validation', () => {
    const extensionless = 'https://s3.cldisk.com/course/file/0123456789abcdef';
    const file = normalizeFile({ filename: '第04讲 课件', pdf: extensionless }, extensionless);
    assert.equal(file.name, '第04讲 课件.pdf');
    assert.equal(file.url, extensionless);
});

test('an explicit non-PDF endpoint is still rejected', () => {
    assert.equal(normalizeFile({ filename: '课件', pdf: 'https://s3.cldisk.com/course/file/lesson.pptx' }, url), null);
});

test('preview parsing preserves the courseware title without evaluating scripts', () => {
    const id = '0123456789abcdef0123456789abcdef';
    const info = parseFileInfo(`var fileinfo = {"objectId":"${id}","filename":"第2讲.pptx","suffix":"pptx"};`);
    assert.deepEqual(normalizeAttachment(info), { id, name: '第2讲.pptx', suffix: 'pptx' });
    assert.equal(normalizeAttachment({ id: '../bad', name: '课件.pptx' }), null);
});

test('download fetches PDF bytes as a Blob before naming it', async () => {
    let options;
    const result = requestPdf({ url }, value => { options = value; });
    assert.equal(options.method, 'GET');
    assert.equal(options.url, url);
    assert.equal(options.responseType, 'blob');
    assert.equal(options.timeout, 120000);
    await options.onload({ status: 200, response: pdf });
    const blob = await result;
    assert.equal(blob.type, 'application/pdf');
    assert.equal(await blob.text(), await pdf.text());
});

test('download rejects an HTTP failure instead of saving an error page', async () => {
    const promise = requestPdf({ url }, options => {
        options.onload({ status: 403, response: pdf });
    });
    await assert.rejects(promise, /HTTP 403/);
});

test('download rejects login HTML and empty responses even with HTTP 200', async () => {
    for (const body of ['<html>请先登录</html>', '']) {
        await assert.rejects(requestPdf({ url }, options => {
            options.onload({ status: 200, response: new Blob([body]) });
        }), /服务器未返回 PDF/);
    }
});

test('network failure, timeout and cancellation have retryable error messages', async () => {
    for (const [event, message] of [['onerror', /获取 PDF 失败/],
        ['ontimeout', /获取 PDF 超时/], ['onabort', /下载已取消/]]) {
        await assert.rejects(requestPdf({ url }, options => options[event]()), message);
    }
});

test('saving uses the exact Unicode name and a local Blob URL, then releases it', () => {
    const scheduled = [];
    const events = [];
    const context = {
        module: { exports: {} },
        URL: {
            createObjectURL(value) { assert.equal(value, pdf); return 'blob:local-fixture'; },
            revokeObjectURL(value) { events.push(['revoke', value]); },
        },
        setTimeout(callback, delay) { scheduled.push({ callback, delay }); },
    };
    vm.runInNewContext(readFileSync(require.resolve('../chaoxing-plus.user.js'), 'utf8'), context);
    const link = {
        click() { events.push(['click', this.href, this.download]); },
        remove() { events.push(['remove']); },
    };
    context.document = {
        createElement(tag) { assert.equal(tag, 'a'); return link; },
        body: { appendChild(value) { assert.equal(value, link); events.push(['append']); } },
    };
    context.module.exports.savePdf(pdf, '第03讲 分子间作用力 αβ.pdf');
    assert.deepEqual(events, [['append'], ['click', 'blob:local-fixture', '第03讲 分子间作用力 αβ.pdf'], ['remove']]);
    assert.equal(scheduled.length, 1);
    assert.equal(scheduled[0].delay, 60000);
    scheduled[0].callback();
    assert.deepEqual(events.at(-1), ['revoke', 'blob:local-fixture']);
});
