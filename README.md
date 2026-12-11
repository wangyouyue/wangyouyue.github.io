# Chongzhi Yin — Academic Profile

Static source for <https://wangyouyue.github.io/>.

The website is a self-contained, responsive HTML page with English, Simplified Chinese, Traditional Chinese, Japanese, Korean, and Arabic content. It includes selected publications, research interests, academic experience, honors, public researcher profiles, a public CV link, institutional contact information, system-aware appearance modes, and accessible navigation. Search-engine discovery is supported by canonical metadata, `ProfilePage` structured data, `robots.txt`, and `sitemap.xml`.

## Publishing

GitHub Pages serves the files in the `main` branch root. Update `index.html` and the relevant files in `assets/` together. Update the accurate `<lastmod>` value in `sitemap.xml` when the canonical page changes materially.

## Research content

- `assets/research-copy.js` contains the research additions in all six languages; keep its key sets aligned.
- `assets/research-updates.css` extends the original layout and appearance controls.
- `assets/research-tools.js` reads three journal articles and the AGU26 conference abstract under `assets/citations/` for the copy/download dialog.
- The AGU26 entry at `#agu26` uses the meeting's local date, the [official abstract](https://studio.m-anage.com/agu/agu26/meetingapp.cgi/Paper/2096914) and the [A43B program](https://studio.m-anage.com/agu/agu26/meetingapp.cgi/Session/284928#isCurrent).
- The TPHT video streams from the published Zenodo record after playback starts. The local poster and its attribution are documented in `assets/RESEARCH_MEDIA.md`.
- The CV retains its own October 2026 update date; the page's December 2026 date refers to the website.

The ChatGPT Sites project contains a matching copy under `web/`. Both destinations were synchronized for this update. Future changes require updating and deploying both copies; no automatic synchronization is configured.
