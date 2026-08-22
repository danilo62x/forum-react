# Community Forum / React

[Leia em português](./README.pt-BR.md)

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE) ![Free](https://img.shields.io/badge/price-free-brightgreen)

A community forum with both of its sides, built with React 19, TypeScript, Vite 6 and Tailwind CSS v4: the board that readers and members see, and the moderation desk that keeps it healthy. Visitors get categories, topics with two-level threaded replies, up and down votes, a best answer that marks the topic solved, member profiles with reputation and badges, and a search that shows the matching excerpt. Moderators get a report queue that jumps straight to the reported reply, pin/close/move actions, category CRUD and member management with muting and banning. Reputation, the trending score and every badge are computed from the data rather than stored, so the numbers never drift. Six categories, twenty-two topics and sixty-two replies ship as seed data, persisted to `localStorage`, so nothing needs a backend.

Live preview: https://template.dev.br/preview/forum-react/

## Pages included

15 screens, covering the public site and the authenticated area:

- Home: featured search, category cards with counters, trending topics, latest topics and featured members
- Category: description, category moderators, topic list sorted by recent, most voted or unanswered, with a tag filter
- Topic: opening post, two-level threaded replies, up/down votes, best answer, reply box and related topics
- Member: reputation, badges, the topics and replies they wrote, and activity by month
- Search: results with the matching excerpt highlighted, filtered by category, tag or unanswered only
- Guidelines: community rules in sections plus an FAQ accordion
- Login and Register: standalone auth screens
- Moderation dashboard: open topics, replies today, reports in the queue, new members, an activity chart, unanswered topics and recent reports
- Topics: table with search and filters by category, status and author, plus pin, close, move and delete
- Topic detail: the topic and its replies in moderation mode — approve, hide, mark as spam or reply as staff
- Reports: queue by reason (spam, abuse, off-topic, duplicate) with resolve, dismiss and a reopenable history
- Categories: CRUD with icon, colour, description, order and posting permission
- Members: table with reputation and role, plus mute and ban with an end date
- Settings: profile, community, moderation, notifications, theme and language
- Not found: 404 page

## Tech stack

- React 19 with react-dom 19 and TypeScript 5.7 (strict)
- Tailwind CSS v4 with CSS-first configuration (`@tailwindcss/vite`)
- Vite 6 with `vite-plugin-pwa` (installable PWA, offline cache)
- React Router 7 with a `RequireAuth` wrapper on the app routes
- Zustand 5 with the `persist` middleware
- i18next + react-i18next + browser language detector (en, es, pt-BR)
- ApexCharts 5 via react-apexcharts
- Formik + Yup form validation

## Requirements

- Node.js 18 or newer
- npm

## Getting started

```bash
npm install
npm run dev
```

Vite starts a dev server with hot reload. Authentication is simulated in the Zustand auth store, so no backend is needed. Demo credentials:

- `moderador@agora.com` / `demo123`

Any non-empty email and password logs in; the pair above is the account suggested on the login screen and the one the seed data belongs to.

## Build for production

```bash
npm run build
```

Runs the TypeScript check and writes the production bundle to `dist/`. Preview it locally with `npm run preview`.

## Project structure

```
src/
├── components/{app,layout,fo,ui}/
├── data/              types.ts, mock.ts, query.ts
├── i18n/locales/      en.json, es.json, pt-BR.json
├── pages/{public,app}/
└── stores/            auth.ts, ui.ts, forum.ts, composer.ts (Zustand + persist)
```

## Theming and customization

Tailwind CSS v4 is configured in CSS, not in a JavaScript config file. The stylesheet imports Tailwind, declares the dark variant and defines the design tokens inside `@theme`: the Outfit font family, extra breakpoints and the brand color ramp (`--color-brand-25` through `--color-brand-950`). Semantic surface tokens use the `--tx-` prefix. Dark mode is a class on the root element, toggled at runtime and persisted. Category colours and icons are data, so adding a category is a data change rather than a template change.

## Internationalization

Three locales ship with the template: English, Spanish and Brazilian Portuguese. The browser language is detected on first load and the header switcher persists the choice. Dates, numbers and durations are formatted per locale.

## The same system in other stacks

The same system exists in five stacks, all sharing the screens and the visual identity, and all of them are free:

- Vue 3.5: https://github.com/danilo62x/forum-vue3
- Angular 19: https://github.com/danilo62x/forum-angular
- Laravel 11 + Blade: https://github.com/danilo62x/forum-laravel
- Static HTML: https://github.com/danilo62x/forum-html

The full catalog of free and paid templates is at https://template.dev.br

## Support this project

This template is free and MIT licensed. If it saves you time, you can support the work with a donation at https://template.dev.br/doar?template=forum-react

## License

[MIT](./LICENSE), copyright 2026 Danilo Quinelato.
