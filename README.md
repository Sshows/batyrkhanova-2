# Batyrkhanova 2

Quiz for Mobile Application Security (РК-1 + РК-2). Static site: `index.html`, `style.css`, `app.js`, `questions.js`.

Questions live in `questions.js`, one per line:
- `i` stable id (never reuse), `s` section, `q` question, `r` Russian translation, `o` options, `p` option translations (absent when options are names), `a` index of the correct option
- `m` association shown after answering, `**text**` is highlighted
- `g:1` wrong options were written by Claude because the source had none (shown as "варианты примерные")
- `v:1` answer confirmed by a Platonus result (shown as "✓ 100%"); neither `g` nor `v`: real options, answer confirmed by a lecture (shown as "✓ по лекции")
- `l` lecture:slide that supports the answer (id 42 only partly: the slide gives the purpose of SPARQL, not the full name)

`simple/` is the same quiz with `window.PLAIN=true`: no translations or associations, next question opens by itself.

After editing, bump `?v=` in `index.html` and `simple/index.html`.
