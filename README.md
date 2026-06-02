# About ReadLens

ReadLens is a small static web app for creating formatted reading pages and
presenting them with browser speech recognition. During presentation, spoken
words are highlighted as they are read correctly, and the app advances to the
next page when the current page is complete.

## What It Does

Readlens lets a user write multiple formatted pages, then present them one page
at a time as a read-aloud activity. While it listens through the microphone, it
highlights each word that is read correctly and automatically moves to the next
page after the full page has been read.

The app is useful for simple reading practice, classroom prompts, guided
presentations, or any workflow where prepared text should advance based on
spoken reading progress.

## How It Works

The app is built from three static files and runs entirely in the browser:

- `index.html` defines the editor, page list, presentation view, controls, and
  language selector.
- `styles.css` provides the responsive layout, editor styling, presentation
  screen, and word highlighting states.
- `script.js` manages pages, formatting commands, browser storage, language
  detection, speech recognition, word matching, highlighting, and automatic page
  advance.

The editor uses a browser `contenteditable` area with simple formatting
commands. Pages are saved to `localStorage`, so they remain available in the
same browser after refresh. When presentation starts, the app turns each visible
word into a highlightable element, starts the Web Speech API recognizer with the
selected or auto-detected language, compares recognized words against the
current page text in order, and advances when every word has been matched.

## Requirements

- A modern desktop browser with Web Speech API support.
  - Recommended: Google Chrome.
  - Microsoft Edge may work if speech recognition is enabled by policy.
- A working microphone.
- Python 3, only for serving the static files locally.

No npm packages or build step are required.

## Run Locally

From the project directory:

```bash
python3 -m http.server 8000
```

Then open:

```text
http://localhost:8000/
```

On Windows, if `python3` is not available, try:

```powershell
py -m http.server 8000
```

or:

```powershell
python -m http.server 8000
```

## Using The App

1. Open `http://localhost:8000/` in Chrome or another supported browser.
2. Enter text in the editor.
3. Use the formatting toolbar for headings, bold, italic, lists, links, and quotes.
4. Set the page background and text colors if this page needs custom display colors.
5. Click `+` to add more pages.
6. Click `Present` when all pages are ready.
7. Allow microphone access when the browser asks.
8. Select the recognition language, or leave it on `Auto detect`.
9. Optionally turn on `Allow to skip text` if omitted words should be accepted.
10. Click the maximize display button, or press `F`, to show the presenter like a slideshow.
11. Click the clear highlights button, or press `R`, to repeat the current page.
12. Read the visible page aloud. Correctly read words will highlight.
13. When all words on a page are read or skipped, the app automatically advances.

## Language Detection

The presentation toolbar defaults to `Auto detect`. In this mode, the app
detects the likely language from the current page text and starts browser speech
recognition with the matching language code.

Supported language choices:

- Auto detect
- English (US)
- English (UK)
- Indonesian
- Malay
- Spanish
- French
- German

Indonesian pages are recognized with `id-ID`. If Indonesian and Malay text look
ambiguous, the app prefers Indonesian unless the page includes clearly
Malay-specific words.

The browser Web Speech API does not provide a true spoken-language
auto-detection switch. It requires the app to set a recognition language before
listening starts. For this reason, Auto detect uses the page text as the signal.

## Important Notes

- Use `localhost`; do not open `index.html` directly as a `file://` URL.
- Browser speech recognition requires microphone permission.
- Fullscreen mode requires browser support and must be started from a user click
  or keyboard action.
- The app stores pages in the browser's `localStorage`, so entries are saved per
  browser and device.
- Page background and text colors are saved per page and are applied in the
  editor preview and presentation display.
- Speech matching expects the text to be read in order.
- When `Allow to skip text` is turned on, omitted words are marked as skipped
  with a red background if the next spoken word matches later text.
- Case, accents, and punctuation are ignored for matching, but unusual
  abbreviations or numbers may be recognized differently from how they are
  written.
- Acronyms can be matched as spoken letters when they are written as one bold,
  all-caps word, such as `CLI`, `API`, or `HTML`. Currently works for English
  text only.
- For best auto-detection, keep each page mostly in one language.

## Troubleshooting

If speech recognition does not start:

- Use Google Chrome desktop first.
- Make sure the app is opened at `http://localhost:8000/`.
- Click the site/settings icon next to the address bar and set microphone access
  to `Allow`.
- Reload the page after changing microphone permissions.
- Confirm the operating system allows the browser to use the microphone.
- Leave the language on `Auto detect`, or pick the correct language manually
  from the presentation toolbar.
- Check that your microphone is selected as the system input device.

If the app says speech recognition is not supported, the current browser does
not expose `SpeechRecognition` or `webkitSpeechRecognition`. Switch to Chrome
desktop for the most reliable result.

## Files

- `index.html` - app markup.
- `styles.css` - layout and visual styling.
- `script.js` - page management, editor behavior, presentation mode, speech
  recognition, and word matching.
