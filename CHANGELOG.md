<!-- next-release -->

## 7.2.1 (2026-12-31)

### Fixed Bugs

- validate timeline and tree arrays before rendering ([commit a12905e](https://github.com/imzbf/md-editor-v3/commit/a12905e506910b00e53fd9ff2c91a06dfeee3602))
  - Reject non-array timeline frames and tree node lists before chart
  - initialization. Cover both editor and standalone preview rendering.
  - Refs GHSA-m435-3g3x-79j5

- skip image URL conversion for empty clipboard text ([commit bc47af1](https://github.com/imzbf/md-editor-v3/commit/bc47af1585c3371355ed244e43969f5440b14b55))

- reuse validated preview anchors for scroll sync ([commit 7cea677](https://github.com/imzbf/md-editor-v3/commit/7cea6775da323a3f4c9041b254ce2b4aae858a77))

- skip hidden and unavailable headings ([commit 7fae3c4](https://github.com/imzbf/md-editor-v3/commit/7fae3c496097f6d40538217acacdcb657e9c6a4f))

- support image zoom in detached and shadow roots ([commit a0d1729](https://github.com/imzbf/md-editor-v3/commit/a0d1729b1bcd02d5e330c544a0ca543ead763f0e))

- discard stale and unchanged Prettier results ([commit 1766e6e](https://github.com/imzbf/md-editor-v3/commit/1766e6ea21325ec14c19a2eca30fbd6229fa8c3c))

- coordinate native fullscreen requests across editors ([commit f0503f3](https://github.com/imzbf/md-editor-v3/commit/f0503f3916acd444599fdc8ee6d76260514609cd))

- release native fullscreen on actual browser exit ([commit 0a11682](https://github.com/imzbf/md-editor-v3/commit/0a116826f436bc50bf837c91782d08a1662a8e8f))
  - Bind fullscreen state to the editor that requested native fullscreen and handle external fullscreen changes and toolbar unmount without leaving a stale scroll lock.

- preserve fullscreen scroll locks and preview-only state ([commit 524df24](https://github.com/imzbf/md-editor-v3/commit/524df246c5ca99b9b602dc449c14e88884f05f21))
  - Share scroll ownership across fullscreen editor instances and restore the host overflow styles only when the last instance exits. Track temporarily opened preview state so explicit no-op closes and preview-only transitions preserve the user's layout.

- keep the preview when a closed preview is closed again ([commit e3f94bb](https://github.com/imzbf/md-editor-v3/commit/e3f94bbd30cda7217f433bfbd7511a20d19caabb))
  - togglePreview(false) also closed the HTML preview, and
  - toggleHtmlPreview(false) also closed the Markdown preview.

- call onError when Prettier is not available ([commit 7e837b3](https://github.com/imzbf/md-editor-v3/commit/7e837b3b26975250e859ab143e43cd5ee49e73d9))
  - The error was sent without the id of the editor, so no handler received it.

- accept 0 as the start or end of the range in focus() ([commit 5cbc7a7](https://github.com/imzbf/md-editor-v3/commit/5cbc7a75b0393611b96c00e98826a1ca2d687ec3))
  - rangeAnchor: 0 and rangeHead: 0 were replaced by cursorPos.

- let the page scroll again after unmounting in fullscreen ([commit c66d40a](https://github.com/imzbf/md-editor-v3/commit/c66d40ad7caf4da3d52d0ea5fa377bafff40b3fe))
  - Fullscreen sets overflow: hidden on the body, which was only reset when
  - fullscreen was turned off, not when the editor was unmounted.

- preserve edits across input, paste and preview updates ([commit 6240f04](https://github.com/imzbf/md-editor-v3/commit/6240f04348dcfe00f9b535d9867160eb09b22e75))
  - Keep controlled values, composition limits and save snapshots in sync.
  - Track pending image inserts and task positions across document changes.
  - Fix heading navigation, synchronized scrolling and image zoom recovery.

- lift the limit when maxLength is removed ([commit eb833bf](https://github.com/imzbf/md-editor-v3/commit/eb833bf15fbc943b0eeaba46ca7ffc53b5cd966a))
  - Setting maxLength back to undefined kept the old limit. With maxLength set,
  - input events without text, such as deletions, also threw an error.

- do not start an image upload when pasting other files ([commit 89625f3](https://github.com/imzbf/md-editor-v3/commit/89625f3558caec7e0dbd695bc663e8ab37649fb6))
  - Pasting a file that is not an image called onUploadImg with an empty list
  - and dropped the text that came with it. Only images start an upload now. The
  - text is pasted as usual, and without text the selection stays as it is.

- escape quotes in the title of uploaded images ([commit e0e4b31](https://github.com/imzbf/md-editor-v3/commit/e0e4b312b247ece85a769ffbc1f18d6df9179092))
  - A single quote in the title passed to the onUploadImg callback ended the
  - title early, so the image was shown as plain text. Escape single quotes and
  - backslashes.

- allow shortening a document that is longer than maxLength ([commit 7bfa067](https://github.com/imzbf/md-editor-v3/commit/7bfa0677517bb8d65ae4b091bedcb006c38106d3))
  - Every change that left the document above maxLength was dropped, including
  - deletions. A document loaded above the limit could not be cut down step by
  - step. Accept changes that make it shorter.

- keep task checkboxes working after the preview is rebuilt ([commit 79ce5cf](https://github.com/imzbf/md-editor-v3/commit/79ce5cfa4184022e6a37bcd0ae5e68e68df29191))
  - Hiding and showing the preview, or calling rerender(), creates new nodes, but
  - the click handlers of the task checkboxes were only attached when the html
  - changed. Attach them again in both cases. Image zoom had the same problem
  - after rerender().

- remove stale entries when headings share the same text ([commit 8e5909e](https://github.com/imzbf/md-editor-v3/commit/8e5909ec25c968c8fde0580775e9cd319f70036c))
  - The catalog used level and text as the key, so headings with the same text
  - had duplicate keys and Vue kept old entries after an edit. Add the heading
  - index to the key.

- always resolve the html promise passed to onSave ([commit 326ae71](https://github.com/imzbf/md-editor-v3/commit/326ae711ab9175ae57786f40ee8f39a0fd979f03))
  - The promise waits for the next build event when no build is known to be
  - finished. The first build event was sent before the editor listened for it,
  - and no event was sent when the new text rendered to the same html. Saving an
  - unedited document or after typing a line break left the promise pending.

- keep syncing after the editor was scrolled past the rendered content ([commit 7fd5dd4](https://github.com/imzbf/md-editor-v3/commit/7fd5dd46e96a100ae31efb16060ac44123c894a7))

- add ids to headings inside quotes, lists and admonitions ([commit 71b02b0](https://github.com/imzbf/md-editor-v3/commit/71b02b0acde85ec4fbc6f999fac211ea99965b56))

- do not add a blank line when checking a task in a CRLF document ([commit bd94e52](https://github.com/imzbf/md-editor-v3/commit/bd94e52f7d3775bbf99c313c8af1f5155ab824c6))

- keep the current line when pasting code from VS Code ([commit a0904a2](https://github.com/imzbf/md-editor-v3/commit/a0904a28466a848ffc0126a287e0e3aa38eaa6e7))

- preserve image pastes and correct Mermaid and KaTeX parsing ([commit afba982](https://github.com/imzbf/md-editor-v3/commit/afba982782d737baa0a6b6bf8dd3976c90f66879))
  - Track the original paste selection and fall back to the clipboard text
  - when URL conversion fails. Ignore code examples and stale paste results.
  - Check nested diagram fences and respect escaped math delimiters.

- render several block formulas on the same line ([commit fc9ded8](https://github.com/imzbf/md-editor-v3/commit/fc9ded88006ad1a3a89660393f21926e2e8e9d2b))

- render diagrams in tilde fences and with spaces around the language ([commit d7c4904](https://github.com/imzbf/md-editor-v3/commit/d7c4904204df2310644c60e518e1e94b4a207c0b))

- transform every pasted image link in place ([commit e4d0b05](https://github.com/imzbf/md-editor-v3/commit/e4d0b058283172b5e99beee4db250c92bb3b3339))

- validate maxLength against the resulting document ([commit 1014845](https://github.com/imzbf/md-editor-v3/commit/1014845e01200eb70c96890a26ec0bc0176013e6)) [#1040](https://github.com/imzbf/md-editor-v3/issues/1040)

- leave the next line untouched when a selection ends at its start ([commit 7823939](https://github.com/imzbf/md-editor-v3/commit/78239397cfd52f8c35d0037868d08cd74f509600))

### Others

- chore(release): 7.2.1 ([commit 1425395](https://github.com/imzbf/md-editor-v3/commit/1425395e53ebef22ab699d1d7c857b45365cbbee))

- test(editor): cover fullscreen, preview and formatting regressions ([commit c7c6ab2](https://github.com/imzbf/md-editor-v3/commit/c7c6ab2502bd93ec3e65f0261614d53274f73c47))

- style(editor): clean up import order and lint warnings ([commit cd11d04](https://github.com/imzbf/md-editor-v3/commit/cd11d040ba536f41683f27dc82f1af0cec903946))

- docs(readme): acknowledge OpenAI and JetBrains support ([commit 1783f9d](https://github.com/imzbf/md-editor-v3/commit/1783f9d350c6e966940c780d581483fcd054d1e4))

**Full Changelog**: [v7.2.0...v7.2.1](https://github.com/imzbf/md-editor-v3/compare/v7.2.0...v7.2.1)

---

## 7.2.0 (2026-12-19)

### Fixed Bugs

- make iframe embeds opt-in for XSSPlugin ([commit 4bfecf7](https://github.com/imzbf/md-editor-v3/commit/4bfecf77229a8cabf00aaba98cc428bfedf14ade))
  - The built-in allowlist permitted unsandboxed frames from arbitrary
  - origins. Remove the iframe entry and allow `md.use(XSSPlugin)`
  - without an options object.
  - **BREAKING CHANGE: With `html: true`, the default XSSPlugin configuration**
  - now displays raw `<iframe>` tags as text. The default `html: false`
  - setting and custom `xss` callbacks are unaffected.
  - When upgrading from 7.1.2, replace embeds with Markdown links or list
  - all required attributes in `extendedWhiteList.iframe`. Existing entries
  - no longer inherit attributes such as `src`, `width`, and `height`.
  - To keep embeds, the host application must restrict `src` to trusted
  - origins, enforce a restrictive `sandbox`, and limit the permissions
  - granted by `allow`.

- harden ECharts rendering and extension loading ([commit ec72698](https://github.com/imzbf/md-editor-v3/commit/ec726981e61446ce4ba7ae32acbea3e0acb623d5))
  - Validate DataView button colors and reject regex conditions in dataset filters.
  - Prefer configured Prettier and Cropper instances and only remove resources
  - managed by the editor. Split admonition types and titles on whitespace.
  - Refs GHSA-vhm6-ppgr-wg8f

### Others

- docs(props): align JSDoc defaults and examples with editor behavior ([commit e994913](https://github.com/imzbf/md-editor-v3/commit/e994913f84cf53aa262add36c64e1a12d8ccae9c))
  - Document how id takes precedence over the deprecated editorId and
  - when the editor generates an ID. Clarify that Prettier is enabled
  - by default and show a percentage example for inputBoxWidth.

- docs(props): fix incorrect @default values in JSDoc ([commit ec7659c](https://github.com/imzbf/md-editor-v3/commit/ec7659c44e97188c39033bda76187af386e90f7d))
  - - noPrettier: the default is false, not true
  - - inputBoxWidth: add the missing closing quote
  - - id: the default is a generated id, not 'md-editor-v3'

**Full Changelog**: [v7.1.2...v7.2.0](https://github.com/imzbf/md-editor-v3/compare/v7.1.2...v7.2.0)

---

## 7.1.2 (2026-11-27)

### Fixed Bugs

- take heading level from the tag for setext headings ([commit 9aea74a](https://github.com/imzbf/md-editor-v3/commit/9aea74a8959edf0d3818a412c055bca6f613d601))
  - markdown-it sets `markup` to the single underline character for setext
  - headings, so `markup.length` made every `===` and `---` heading level 1
  - in the catalog. Use the `h1`-`h6` tag instead, which is right for both
  - ATX and setext headings.

### Others

- chore(release): 7.1.2 ([commit 9a54ef3](https://github.com/imzbf/md-editor-v3/commit/9a54ef388ff71b94e0360beaa12d5c80dd696335))

**Full Changelog**: [v7.1.1...v7.1.2](https://github.com/imzbf/md-editor-v3/compare/v7.1.1...v7.1.2)

---

## 7.1.1 (2026-11-19)

### Fixed Bugs

- skip auto detection for unknown code languages ([commit e2e935d](https://github.com/imzbf/md-editor-v3/commit/e2e935de2f50bc6826ecd2293ce41711a8a8c0dd))
  - Refs imzbf/md-editor-rt#254

- restore keyboard navigation and focus management ([commit e5058a1](https://github.com/imzbf/md-editor-v3/commit/e5058a1b72556d9e02c2c2136de36606c08b5ab0))
  - Refs imzbf/md-editor-rt#253

- toggle tasks with all list markers ([commit 984d17d](https://github.com/imzbf/md-editor-v3/commit/984d17d48d63df42c66d1d69c29ce77a8ed56968))

### Others

- chore(integrations): refresh downstream skills and examples ([commit 9342e3b](https://github.com/imzbf/md-editor-v3/commit/9342e3bd1b0d908e3e5616f91b5f1807d0298f48))
  - Rename example to examples and update documentation links.
  - Refresh downstream API guidance and runnable integration examples.
  - Remove obsolete scaffolding and ignore local build and environment files.

**Full Changelog**: [v7.1.0...v7.1.1](https://github.com/imzbf/md-editor-v3/compare/v7.1.0...v7.1.1)

---

## 7.1.0 (2026-09-28)

### Fixed Bugs

- rerender when the HTML sanitizer changes ([commit 99840af](https://github.com/imzbf/md-editor-v3/commit/99840af779655eb4ce92e5382e017154ce398748))

- preserve inline tokens in checkbox labels ([commit a1a9076](https://github.com/imzbf/md-editor-v3/commit/a1a907618597becd9b7a5e6233be084d806e088d))
  - Wrap existing inline tokens with structured labels to preserve
  - formatting and HTML escaping.

- preserve safe defaults in custom configuration ([commit dcb2788](https://github.com/imzbf/md-editor-v3/commit/dcb2788c88cef1e560a919dd02c91c55c99ada59))
  - Merge custom options over rendering defaults while keeping trust
  - disabled unless explicitly overridden.

- isolate rendering state and enforce safe defaults ([commit 4905824](https://github.com/imzbf/md-editor-v3/commit/49058245910ef1824c4a3730a6ff07be3d5974bd))
  - Keep strict defaults, serialize library initialization and rendering,
  - and cache sanitized SVGs per preview and code block.
  - Reject outdated async results after content or policy changes and
  - rebind interactions when cached SVGs create new DOM.

- sanitize chart options before rendering ([commit 22307aa](https://github.com/imzbf/md-editor-v3/commit/22307aad740dfea004a7a7e33fe6ca192ea131db))
  - Use rich-text tooltips, escape inherited DataView labels and restrict
  - links across base, timeline and media options. Keep parsing and
  - sanitization independently configurable.
  - Restore source text after render failures and recognize closed
  - backtick, tilde and nested fences.

### Others

- docs(skills): document renderer security configuration ([commit 55916b4](https://github.com/imzbf/md-editor-v3/commit/55916b4c8818cc437050e6a0254625d4ee3eebdb))
  - Describe independent ECharts parsing and rendering policies, trusted
  - renderer opt-ins and Mermaid cache invalidation.

**Full Changelog**: [v7.0.0...v7.1.0](https://github.com/imzbf/md-editor-v3/compare/v7.0.0...v7.1.0)

---

## 7.0.0 (2026-09-16)

### Features

- support code block line highlighting ([commit 1bcd84d](https://github.com/imzbf/md-editor-v3/commit/1bcd84d8b49757ad7886709232a4857c1c50d520))
  - Parse fence metadata for line highlighting, support custom highlighters, and cancel stale delayed preview renders.

- replace `.md-editor-dark` with `.md-editor[data-theme="dark"]` for theme toggling ([commit 6d408c9](https://github.com/imzbf/md-editor-v3/commit/6d408c9abd92a373582b909d22ba3907d4001458))

### Fixed Bugs

- disable raw HTML parsing in markdown-it ([commit 22ba4aa](https://github.com/imzbf/md-editor-v3/commit/22ba4aae1faa9b0a33feb8c14645018e4b19a6c8))

- correct input box width change event casing ([commit d7cf506](https://github.com/imzbf/md-editor-v3/commit/d7cf50686958641c14501a750e19bdcdcceebef1))
  - Rename oninputBoxWidthChange to onInputBoxWidthChange across event declarations, runtime forwarding, JSX usage, and API references.
  - **BREAKING CHANGE: replace oninputBoxWidthChange listeners with onInputBoxWidthChange.**

- replace dynamic option evaluation with JSON5 ([commit 909d153](https://github.com/imzbf/md-editor-v3/commit/909d1533892733221b9e082d53376203183afa9f))
  - Parse ECharts code blocks as data and require a top-level object.

- keep code line numbers aligned after wrapping ([commit 8202ccd](https://github.com/imzbf/md-editor-v3/commit/8202ccdc16286be987d22106a858bffeb3ee01ec))

### Others

- chore(deps): upgrade @vavt/markdown-theme ([commit d556e26](https://github.com/imzbf/md-editor-v3/commit/d556e26fea9d1087e20579811e10b1960e417deb))

- chore(config): update CDN extensions and v7 integration docs ([commit fead4ea](https://github.com/imzbf/md-editor-v3/commit/fead4ea4b41d200677e5125c9b453ad917d83e5f))

- ci(publish): merge beta and latest publish into one workflow ([commit 0b2a19c](https://github.com/imzbf/md-editor-v3/commit/0b2a19c7d2bf7492ad4835007095913dacb0ff54))
  - npm trusted publishing allows only one trusted workflow per package, so
  - both release channels now live in publish.yml and pick the npm dist-tag
  - from the trigger ref. NPM_TOKEN is no longer needed.
  - Release note generation and issue notification move to versioned scripts
  - under .github/scripts/, keeping the workflow file declarative.
  - Checkout keeps fetch-depth: 0 because both scripts resolve the previous
  - tag from history, and pushing the CHANGELOG commit fails on a shallow
  - clone. Publish permissions are scoped to the job, and a concurrency group
  - serializes runs that write to npm or the default branch.

**Full Changelog**: [v6.5.6...v7.0.0](https://github.com/imzbf/md-editor-v3/compare/v6.5.6...v7.0.0)

---

## 6.5.6 (2026-08-05)

### Fixed Bugs

- preserve structured tokens for rich content ([commit 60db605](https://github.com/imzbf/md-editor-v3/commit/60db60561f8667fccd8ac6235c00ba476ec27031))

### Others

- ci(release): use changelog entry as release notes ([commit 91410e9](https://github.com/imzbf/md-editor-v3/commit/91410e9da45f913212221f768eac6325f3f5056a))

**Full Changelog**: [v6.5.5...v6.5.6](https://github.com/imzbf/md-editor-v3/compare/v6.5.5...v6.5.6)

---

## 6.5.5 (2026-07-30)

### Fixed Bugs

- clean up temporary render container ([commit 7fcff92](https://github.com/imzbf/md-editor-v3/commit/7fcff923c5cb42d1fc5195aa93d0b90d94caa687))
  - Always remove the off-screen container after rendering, including unclosed and failed render paths.

- preserve selection and copy in read-only mode ([commit 7b6b93d](https://github.com/imzbf/md-editor-v3/commit/7b6b93d00132f6a194b98f08b998242ada6d9450)) [#1032](https://github.com/imzbf/md-editor-v3/issues/1032)
  - Separate read-only behavior from disabled state and block user-triggered mutations while keeping programmatic updates available.

- guard DOM work after unmount ([commit f3dc7eb](https://github.com/imzbf/md-editor-v3/commit/f3dc7eb329d0cc09315f4ce34faf41dbb19b2ca5))

**Full Changelog**: [v6.5.4...v6.5.5](https://github.com/imzbf/md-editor-v3/compare/v6.5.4...v6.5.5)

---

## 6.5.4 (2026-07-17)

### Fixed Bugs

- escape code fence metadata in preview output ([commit 2c07360](https://github.com/imzbf/md-editor-v3/commit/2c07360420e74087f5bc63032ab155d93e0a0b10))

- fix misalignment when syncing editor to preview at the top ([commit bea48ec](https://github.com/imzbf/md-editor-v3/commit/bea48ec0ba51c19deda9486eb06050b5b8f50b51))
  - ### 描述
  - - 修复 `pEleHandler` 中 `startTop === 0` 且无显式初始块时的隐式高度计算，避免开头留白时映射错误。
  - - 修改 `getLineNumber` 倒序遍历逻辑
  - - 移除冗余的越界条件判断
  - ### 问题
  - 编辑区开头有空白时滑动，预览区会直接跳到文档中段
  - ### 解决
  - - 如果“文档中只存在一个模块”，实际应该被触底逻辑覆盖
  - - `startEle === endEle`条件在`buildMap`隐式填充0、且无多余DOM才会进入，对应预览区域无实际dom，直接置零
  - (cherry picked from commit 389f926b18030ef1c80c900472d44ed6957dbcb7)

- fix misalignment when syncing preview to editor at the top ([commit ea6f13b](https://github.com/imzbf/md-editor-v3/commit/ea6f13b98e8248eaa3166cec4fe900f32a5d34e1))
  - ### Description
  - Fixed a bug where the editor and preview areas failed to align at the top when scrolling the preview area.
  - ### Cause
  - In `cEleHandler` (preview-to-editor), when `realEleStart` matches the first child, `scale` is calculated from absolute `0`, but `firstLineScrollTop` was not reset to `0`. This caused the old/cached `firstLineScrollTop` value to be added, preventing the editor from scrolling back to the absolute top.
  - ### Solution
  - Explicitly set `firstLineScrollTop = 0` inside the `else if` branch for the top element area to ensure a proper 0-based scale mapping.
  - (cherry picked from commit d3ebcfe19dbbd7e9dd385ac143a331879f321fce)

**Full Changelog**: [v6.5.3...v6.5.4](https://github.com/imzbf/md-editor-v3/compare/v6.5.3...v6.5.4)

---

## 6.5.3 (2026-06-23)

### Fixed Bugs

- include markdown theme as runtime dependency ([commit b2b3250](https://github.com/imzbf/md-editor-v3/commit/b2b3250e9115d887547b3d31dac9008035d9dcdc))
  - Move @vavt/markdown-theme into production dependencies and align preview style imports with the generated CSS output.
  - Also update related logical style properties for search and clip controls.

**Full Changelog**: [v6.5.2...v6.5.3](https://github.com/imzbf/md-editor-v3/compare/v6.5.2...v6.5.3)

---

## 6.5.2 (2026-06-22)

### Refactors

- replace Less with Sass and optimize project build scripts ([commit cb7410d](https://github.com/imzbf/md-editor-v3/commit/cb7410de93dd2fa64b7dabfadae4a9e35d041cce))

### Fixed Bugs

- handle content before first preview anchor ([commit 5bf5a2a](https://github.com/imzbf/md-editor-v3/commit/5bf5a2af38e00655a77820988a47d66c44bfa6c4)) [#1028](https://github.com/imzbf/md-editor-v3/issues/1028)

**Full Changelog**: [v6.5.1...v6.5.2](https://github.com/imzbf/md-editor-v3/compare/v6.5.1...v6.5.2)

---

## 6.5.1 (2026-05-22)

### Refactors

- replace lucide-vue-next with @lucide/vue ([commit f04c440](https://github.com/imzbf/md-editor-v3/commit/f04c44071337314a4a13fa763643de11931174f4)) [#1023](https://github.com/imzbf/md-editor-v3/issues/1023)
  - Migrate to the new official @lucide/vue package as lucide-vue-next
  - is deprecated, updating imports and build externals accordingly.

- replace axios with native fetch for image upload ([commit 63e9a53](https://github.com/imzbf/md-editor-v3/commit/63e9a5311ae560a4035e16bb59d86b70d165f948))
  - Extract a shared `uploadImage` helper that uses the Fetch API with
  - proper HTTP status and response-code validation, and remove the
  - `axios` dev dependency.

### Others

- build(scripts): replace tsx with native Node TypeScript support ([commit a81b874](https://github.com/imzbf/md-editor-v3/commit/a81b874e753fe9b5388b5a6d623ba08a48bcb6f9))
  - Remove the `tsx` dev dependency and switch npm scripts to use
  - `node` directly, leveraging Node's built-in TypeScript stripping.
  - Update imports to use `.ts` extensions and type-only imports where
  - appropriate, and add the required tsconfig flags
  - (`allowImportingTsExtensions`, `emitDeclarationOnly`).

- docs(skill): update echarts parser guidance ([commit bdd9d83](https://github.com/imzbf/md-editor-v3/commit/bdd9d830b70a867d714a6f5cc7d85519e7f47a92))

**Full Changelog**: [v6.5.0...v6.5.1](https://github.com/imzbf/md-editor-v3/compare/v6.5.0...v6.5.1)

---

## 6.5.0 (2026-04-28)

### Features

- allow custom option parser ([commit 9236506](https://github.com/imzbf/md-editor-v3/commit/923650670e14feca7a8986bfb623cea85975852c))

### Others

- docs(skill): add downstream usage skill and align id guidance ([commit ed09046](https://github.com/imzbf/md-editor-v3/commit/ed0904660163faa10bd0ca5fb85288172443db0e))

**Full Changelog**: [v6.4.2...v6.5.0](https://github.com/imzbf/md-editor-v3/compare/v6.4.2...v6.5.0)

---

## 6.4.2 (2026-04-06)

### Fixed Bugs

- remove lru-cache runtime dependency ([commit c07d75b](https://github.com/imzbf/md-editor-v3/commit/c07d75b3ff5ed44e20b55944f5b659855bcfce4e)) [#1018](https://github.com/imzbf/md-editor-v3/issues/1018)
  - Replace the mermaid cache implementation with an internal TTL/LRU cache and stop externalizing lru-cache in library builds.

**Full Changelog**: [v6.4.1...v6.4.2](https://github.com/imzbf/md-editor-v3/compare/v6.4.1...v6.4.2)

---

## 6.4.1 (2026-03-21)

### Fixed Bugs

- bump @vavt/util to address config prototype pollution ([commit 718faa0](https://github.com/imzbf/md-editor-v3/commit/718faa0548145e4bfe653c335f276c712ee733be)) [#1016](https://github.com/imzbf/md-editor-v3/issues/1016)

**Full Changelog**: [v6.4.0...v6.4.1](https://github.com/imzbf/md-editor-v3/compare/v6.4.0...v6.4.1)

---

## 6.4.0 (2026-03-05)

### Features

- use white mermaid theme in light mode ([commit 4efc5bb](https://github.com/imzbf/md-editor-v3/commit/4efc5bb0cd0dceb682a72f18dda63201fdb62d17))

### Fixed Bugs

- bump @vavt/markdown-theme to fix mermaid overflow #1010 ([commit b8f9049](https://github.com/imzbf/md-editor-v3/commit/b8f90497bf936a4adf1f65b7f0ba98930c2549c4)) [#1010](https://github.com/imzbf/md-editor-v3/issues/1010)
  - Fixes preview clipping where mermaid blocks with many lines overflow on the last line due to p line-height behavior.

### Others

- docs(readme): clarify commit message should include solved problem ([commit 8933da4](https://github.com/imzbf/md-editor-v3/commit/8933da4394db5840461cea81f0e6bdfaeadea6da))

**Full Changelog**: [v6.3.2...v6.4.0](https://github.com/imzbf/md-editor-v3/compare/v6.3.2...v6.4.0)

---

## 6.3.2 (2026-03-04)

### Refactors

- replace dts pipeline with rollup-plugin-dts #1008 ([commit fdec53d](https://github.com/imzbf/md-editor-v3/commit/fdec53d2c5c16ce03baf60eec84b5af77732b974)) [#1008](https://github.com/imzbf/md-editor-v3/issues/1008)

### Others

- chore(deps): upgrade highlightjs/prettier/mermaid/katex and refresh sri ([commit 7b068d3](https://github.com/imzbf/md-editor-v3/commit/7b068d3dfce707cb09e1e5373a978d1d11f254d4))

- docs(readme): add release-aligned commit convention ([commit 3bef6e3](https://github.com/imzbf/md-editor-v3/commit/3bef6e37be399e6dc0b3c1f1f33684bf3b17be46))

- chore(deps): migrate package management from yarn to npm ([commit 4f8b5c6](https://github.com/imzbf/md-editor-v3/commit/4f8b5c679ed43fcccfc008f2be846a554295931b))

- ci(github): automate issue triage and release workflows ([commit e425ca1](https://github.com/imzbf/md-editor-v3/commit/e425ca10735b3f377760bc1fb74d9b69ba6054ae))

**Full Changelog**: [v6.3.1...v6.3.2](https://github.com/imzbf/md-editor-v3/compare/v6.3.1...v6.3.2)

---
