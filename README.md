# Taqiga · تاقیگە

**Science with what you have.** Kids in the Kurdistan Region tap the things they have at home, or take a photo, and get safe science experiments they can do right now. Each experiment is shown one step at a time, with an animated picture for every step. It works in Sorani Kurdish and English, for grades 4 to 12.

Live: **https://taqiga-sandy.vercel.app**

Built for the KYFO × Lovable "AI for Good" hackathon, December 2026.

## Why

Around 80% of schools in the Kurdistan Region lack labs and basic facilities. In one survey, 81% of teachers said their school has no science lab at all. So science becomes something to memorise for exams. Taqiga (Kurdish for "lab") turns any kitchen into one.

## How it works

1. **Pick what you have.** Tap items such as salt, vinegar, a balloon or a bottle, or take a photo. Zana, our partridge guide, ticks what he sees.
2. **See what you can do.** A library of 13 hand-written, safety-checked experiments sits right beside the items and re-sorts itself on every tap: "ready now" first, then "need one more thing". Each card shows which of its items you already have.
3. **Do it step by step.** One action per screen, with a big animated drawing of exactly what to do. Kids make a guess first, then find out what happened and why, at three levels (simple, more, advanced).
4. **Teachers** can print a worksheet for any experiment (name, prediction, steps, a box to draw what you saw).

If nothing in the library fits, Zana can **invent a new experiment** with AI. It is clearly labelled as AI and passes a server-side safety filter.

## Where AI is used (and where it is not)

| | |
|---|---|
| Experiment library and safety rules | Written by people. No AI. |
| Matching items to experiments | Plain code in the browser. No AI. |
| Photo → item list (`/api/identify`) | Gemini, limited to a fixed list of item ids |
| New experiment ideas (`/api/idea`) | Gemini, generated in English, then filtered for banned materials (fire, knives, chemicals, medicine, heat…) |
| Kurdish translation | Machine translation with Gemini (`scripts/translate.mjs`), with a glossary, an automatic letter clean-up and hand corrections |

The site keeps working if the AI is down: the library, steps and worksheets need no AI.

## Languages

The site is written in **English** (`js/strings.js`, `js/library.js`, `js/catalog.js`). Sorani Kurdish is produced by machine translation:

```bash
# needs TAQIGA_URL and TRANSLATE_TOKEN (or a .env.translate file)
npm run translate
```

This sends only new or changed strings and writes `js/locale-ckb.js`. **To correct a Kurdish sentence**, add it to `js/locale-ckb-fixes.js`, which always wins over the machine.

## Code

No framework and no build step: plain HTML, CSS and JavaScript modules.

```
index.html            page shell
css/site.css          all styles, including the step animations and print worksheet
js/app.js             router and pages (home, experiment, guided steps, result, teachers, about)
js/art.js             hand-made SVG drawings: item icons and 33 animated step scenes
js/library.js         the 13 experiments
js/catalog.js         household items, dangerous items, topics
js/strings.js         all interface text in English
js/i18n.js            language switching (Kurdish is right-to-left)
api/*.js              Vercel serverless functions (Gemini)
scripts/translate.mjs English → Sorani build script
```

Run locally with any static server, for example `npx serve .`. The AI features need the Vercel functions (`vercel dev`) and a `GEMINI_API_KEY`.

## Safety

- No fire, heat, boiling water, sharp tools, cleaning chemicals, medicine or electricity in any experiment.
- Grades 4 to 6 always see "do this with an adult".
- The photo reader is told to ignore people, and photos are not stored.
- AI ideas that mention banned materials are thrown away, not shown.

## Credits

Built with Claude. AI features use Google Gemini. Drawings are original SVG. Page animations use [GSAP](https://gsap.com) (core, Flip and DrawSVG, under the free GSAP standard license), served from `vendor/`.
