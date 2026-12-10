// Local-only fixture. The userscript is unmodified; only its GM transport is mocked.
// Run: node tests/download-browser-fixture.cjs
const http = require('node:http');
const { readFileSync } = require('node:fs');
const path = require('node:path');

const name = '超星下载命名验证 第03讲 αβ.pptx';
const id = '0123456789abcdef0123456789abcdef';
const hashedUrl = `https://s3.cldisk.com/course/pdf/${id}.pdf`;
const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
];
const content = 'BT /F1 18 Tf 50 780 Td (Chaoxing Plus filename fixture) Tj ET';
objects.push(`<< /Length ${Buffer.byteLength(content)} >>\nstream\n${content}\nendstream`);
let pdf = '%PDF-1.4\n';
const offsets = [0];
objects.forEach((object, index) => {
    offsets.push(Buffer.byteLength(pdf));
    pdf += `${index + 1} 0 obj\n${object}\nendobj\n`;
});
const xref = Buffer.byteLength(pdf);
pdf += `xref\n0 ${offsets.length}\n0000000000 65535 f \n`;
pdf += offsets.slice(1).map(offset => `${String(offset).padStart(10, '0')} 00000 n \n`).join('');
pdf += `trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;

const html = `<!doctype html><meta charset="utf-8"><title>Chaoxing Plus filename fixture</title>
<h1>PDF 文件名验证</h1><p>预览标题为中文；模拟服务器地址和响应文件名为 32 位字母数字。</p>
<script>var fileinfo = ${JSON.stringify({ objectId: id, filename: name, suffix: 'pptx' })};
window.GM_xmlhttpRequest = options => {
    if (options.url !== ${JSON.stringify(hashedUrl)}) throw new Error('Unexpected fixture URL');
    fetch('/server.pdf').then(async response => options.onload({ status: response.status, response: await response.blob() }))
        .catch(options.onerror);
};</script><script src="/chaoxing-plus.user.js"></script>`;

http.createServer((request, response) => {
    const pathname = new URL(request.url, 'http://127.0.0.1').pathname;
    if (pathname === '/mycourse/studentstudy') {
        response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        response.end(html);
    } else if (pathname === `/ananas/status/${id}`) {
        response.writeHead(200, { 'Content-Type': 'application/json' });
        response.end(JSON.stringify({ filename: `${id}.pptx`, pdf: hashedUrl, pagenum: 1 }));
    } else if (pathname === '/chaoxing-plus.user.js') {
        response.writeHead(200, { 'Content-Type': 'text/javascript; charset=utf-8' });
        response.end(readFileSync(path.join(__dirname, '../chaoxing-plus.user.js')));
    } else if (pathname === '/server.pdf') {
        response.writeHead(200, {
            'Content-Type': 'application/pdf',
            'Content-Disposition': `attachment; filename="${id}.pdf"`,
        });
        response.end(pdf);
    } else {
        response.writeHead(404);
        response.end();
    }
}).listen(18575, '127.0.0.1', () => {
    console.log('Fixture ready: http://127.0.0.1:18575/mycourse/studentstudy');
});
