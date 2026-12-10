# Distribution and installation identity

Canonical repository: AlexbeatsZ/chaoxing-plus. Entry: `chaoxing-plus.user.js`.

Imported from `AlexbeatsZ/tampermonkey-scripts` `scripts/chaoxing-download-helper.user.js` at `b095a88fab15440f2467e0aaf792f866d982f55c`.
The initial standalone release retained the executable body; later changes are
documented in the project log. Original notices and licenses are retained.

The canonical base name is Chaoxing Plus and namespace is the repository URL.
The user explicitly authorized deleting and reinstalling old ChromeXt entries on both phone and tablet on 2026-12-05; previous GM settings may reset. Remove the old identity before installation to avoid duplicate execution.
Update/download/homepage/source URLs point to this repository. Version 1.1.4 uses
`GM_xmlhttpRequest` in place of `GM_download` to obtain PDF bytes before saving
with the readable title. Connect hosts and matches are unchanged. See
`pdf-download.md` for the naming and transport contract. Do not copy another project
without reviewing its design and distribution requirements.
