# Redis: NoSQL Poster (DBMS ISE)

Single-slide poster on **Redis**, the in-memory NoSQL key-value data store.
Sardar Patel Institute of Technology (SPIT), Mumbai · MCA Semester I · Database Management Systems.

**Team:** Aadesh Tikhe (2026510067) · Rudresh Gaudnour (2026510017) · Yuvraj Nirale (2026510039)

## Files
| File | What it is |
|---|---|
| `Redis_Poster.pdf` | Poster for submission (dark theme) |
| `Redis_Poster_light.pdf` | Same poster, light theme (better for printing) |
| `index.html`, `style.css`, `script.js` | Interactive poster: live Redis CLI simulator, cache demo, crash simulator, quiz |
| `REDIS_POSTER_EXPLANATION.md` | Explanation of every point on the poster |

## Usage
Open `index.html` in Chrome. Keyboard shortcuts: **F** fullscreen · **T** theme · **Q** quiz · **/** focus the terminal.
To regenerate the PDF, use Chrome's Print → Save as PDF (the print layout is built in), or run:

```sh
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --no-pdf-header-footer \
  --virtual-time-budget=5000 --print-to-pdf=Redis_Poster.pdf "file://$PWD/index.html"
```
Add `?theme=light` to the URL for the light version.
