# Goal

Maintain Chaoxing Plus, the standalone `chaoxing-plus` userscript.

# Current State

- 2026-12-09: 1.1.4 fixes saved PDF names. Preview titles override status storage basenames; `GM_xmlhttpRequest` retrieves PDF bytes, then a local Blob URL is saved with the panel filename. `GM_download` is no longer used. Connect hosts, matches and installation identity are retained. Ten regressions and a real Mac Chrome fixture download passed; installed Tampermonkey and a live authenticated course remain unverified.

- 2026-12-05: 1.1.3 使用正式基础 @name 与 canonical 仓库 namespace；用户已明确授权手机和平板删除旧脚本后重装，配置可重置。新版已发布，手机/平板均清理重装并在下载接管恢复、Chrome重启后逐项回读通过。

- Version 1.1.4; canonical source `chaoxing-plus.user.js`.
- Extracted from the original tampermonkey-scripts project, preserving runtime and license.
- Metadata uses this repository; stable installation identity and all settings remain.

# Active Work

- Userscript manager update to 1.1.4 and a download from the user's authenticated course still need acceptance. Do not describe the local browser fixture's mocked GM transport as a real Tampermonkey transport test.

# Build / Run / Test

- `npm run check`; `npm test`. No global dependency installation.
- Browser fixture: `node tests/download-browser-fixture.cjs`, then open `http://127.0.0.1:18575/mycourse/studentstudy`; use the panel's download button and verify the saved Chinese filename. The fixture deliberately uses a hashed URL/status name/Content-Disposition and mocks only GM transport. Remove its test download and stop the server afterward.

# Durable Lessons

- Update an existing script entry to retain its manager UUID and GM storage.
- A panel title alone does not prove the saved filename. Verify the browser's actual saved file; submitting an anchor download cannot confirm disk-write completion.

# Docs Index

- `docs/design/distribution.md`: identity, source and update URLs.
- `docs/design/pdf-download.md`: readable names, PDF byte validation, Blob save lifecycle and preview behavior; read before changing the download path or reusing it.
