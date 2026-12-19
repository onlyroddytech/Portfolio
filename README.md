# Divine Ofeh · Portfolio

**Engineering, AI & Systems** that work together for your day-to-day digital life and beyond code.

The portfolio of Divine Ofeh ([@onlyroddytech](https://github.com/onlyroddytech)), builder of Roddy Technologies, Roddy Labs and RShopRefill.

**Live at [roddytechgroup.com](https://roddytechgroup.com)** · [LinkedIn](https://www.linkedin.com/in/onlyroddytech/) · [Roddy Technologies](https://roddytechnologies.com)

![The hero: a human hand and an AI hand reach for each other inside a neon ring](public/kits/portfolio-template.webp)

## What's inside

One page in plain black, where each section scrolls up and covers the one before it.

| # | Section | What it does |
| --- | --- | --- |
| 01 | Home | A human hand and a robot hand, both in 3D, reach for each other while an electric spark jumps between them. |
| 02 | Projects | Roddy Technologies, RoddyLabs and RShopRefill, with buttons to contact the team. |
| 03 | Beta Testing | An invitation to join RoddyLabs Testers. |
| 04 | Mentorship | Two 30-day plans, and a builder for a custom plan that prices it live in XAF. |
| 05 | Consulting | Two startup sessions, and the same custom builder. |
| 06 | Community | Every place to find @onlyroddytech. |
| 07 | IDE | A live demo of APIs talking to each other to deliver a digital product, styled as VS Code or Antigravity. |

It also has a second page: the CodeStore, where the code of real websites and web apps is for sale ([see below](#hands-on-real-projects)).

## Built with

React 19, TypeScript, Vite 8, Tailwind CSS 4, Motion, Lenis for smooth scrolling and three.js for the 3D hands. Linted with oxlint.

## Run it locally

You need Node.js 20.19 or later.

```bash
npm install
npm run dev
```

Then open <http://localhost:5173>.

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the dev server. |
| `npm run build` | Type-checks, then builds the site into `dist/`. |
| `npm run preview` | Serves the built `dist/` locally. |
| `npm run lint` | Runs oxlint. |
| `npm run bake:hands` | Rebuilds the hero's hand meshes in `public/models/hands/` from the models in `scripts/hand-models/`. |

## Change the content

Every piece of text, link, price and CodeStore product is in [`src/content.ts`](src/content.ts). Lines marked `PLACEHOLDER` are stand-ins waiting for the real value.

## Project structure

```text
src/
  content.ts      all text, links, prices and CodeStore products
  App.tsx         the main page, its sections in order
  sections/       one file per section; hero/ has the 3D hands and spark, ide/ the IDE demo
  components/     nav, footer, stacking, buttons, plan cards
  codestore/      the CodeStore page and the product page
  lib/            smooth scrolling, links, prices
codestore/        HTML entries for /codestore/ and the product page template
public/           favicon, .htaccess, hand meshes, product screenshots (kits/)
scripts/          bake-hands.mts and the source hand models
```

## Deploy

The build is a static site. Run `npm run build` and upload the contents of `dist/` to your web root. Every path is relative, so it also works from a subfolder.

Each CodeStore product gets its own page at `/codestore/<product>/`, generated at build time. `public/.htaccess` sets caching and compression rules for Apache and LiteSpeed hosts.

## License

This is not open source. © 2026 Divine Ofeh, all rights reserved.

You can read the code and fork it on GitHub, and run it on your own computer to learn from it. To publish it, or to use any part of it in your own project, buy a licence on the CodeStore. Parts made by others, such as the 3D hand models (MIT, Amazon), keep their own licences. Read the full terms in [LICENSE](LICENSE).

## Hands on Real projects

**The CodeStore** sells the code of websites and web apps from real builds, ready to run and make your own. This portfolio is one of them.

- **Try it first.** Every product has a live demo, with demo logins you can copy.
- **See what you get.** Its page lists the features, the stack and a look at the code.
- **Pick a licence.** Personal covers one project of your own; Commercial covers unlimited projects, client work included.
- **Buy Now.** Pay with MTN MoMo to Roddy Pluto. On Android, the button dials the payment with the price already filled in.

**[Browse the CodeStore →](https://roddytechgroup.com/codestore/)**

Questions before you buy? Message the team on iMessage at +1 940 238 6229.
