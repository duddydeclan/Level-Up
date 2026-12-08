# Level Up

A game-style ICT learning platform for KS3 pupils. Pupils travel a video game map over a ten week term: a Start Line check, four worlds of short missions (Know Your Kit, Safe Online, Create, Numbers) and a KS4 preview world.

## Pages

- Level Up: https://duddydeclan.github.io/Level-Up/
- Teacher page: https://duddydeclan.github.io/Level-Up/teacher/
- Laptop check: https://duddydeclan.github.io/Level-Up/test/

## How it's built

- `index.html` loads the app.
- `assets/js/content.js` holds everything pupils see: worlds, levels, missions, questions and codes. New worlds are added here.
- `assets/js/app.js` is the engine: map, Start Line, mission types (watch, quiz, sort, label, match, practical, shortcut keys, boss), warm-ups, settings and the teacher menu.
- `assets/css/levelup.css` is the look.
- `teacher/` shows the picture codes, CCEA mapping and voiceover scripts, read straight from the content file.
- `test/` is the laptop check.

No build step and no outside libraries: every file is served as it is.

## Privacy

No accounts, no tracking and no pupil data. The site makes no requests to any other website. Pupils pick a character, not a name. Progress is kept only in the browser on each laptop.

## Ownership

Level Up was created by Declan Duddy.

© 2026 Declan Duddy. All rights reserved. No licence is granted to copy, adapt or distribute this work without written permission.
