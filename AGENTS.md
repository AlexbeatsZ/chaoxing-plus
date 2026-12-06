# Goal

Maintain Chaoxing Plus, the standalone `chaoxing-plus` userscript.

# Current State

- 2026-12-05: 1.1.3 使用正式基础 @name 与 canonical 仓库 namespace；用户已明确授权手机和平板删除旧脚本后重装，配置可重置。新版已发布，手机/平板均清理重装并在下载接管恢复、Chrome重启后逐项回读通过。

- Version 1.1.2; canonical source `chaoxing-plus.user.js`.
- Extracted from the original tampermonkey-scripts project, preserving runtime and license.
- Metadata uses this repository; stable installation identity and all settings remain.

# Active Work

- 2026-12-05: published and installed on Mac Chrome, OMEN and ROG. Desktop verification above was before the clean reinstall. Phone/tablet now use canonical identity after authorized removal; versions and update sources are verified.

# Build / Run / Test

- `npm run check`; `npm test`. No global dependency installation.

# Durable Lessons

- Update an existing script entry to retain its manager UUID and GM storage.

# Docs Index

- `docs/design/distribution.md`: identity, source and update URLs.
