# Friedman & Solberg family tree

Mobile-first interactive pedigree centered on James Friedman, with Dad's side expanding left for 7 confirmed generations and Mom's side expanding right through Jenny Solberg's documented maternal line.

The tree opens full screen, pans and zooms with touch or mouse, and reads every relative from a single JSON file.

## Run locally

```bash
npm install
npm run dev
```

Production build:

```bash
npm run build
npm run preview
```

The `dist` folder is a static site and can be hosted on Vercel, Netlify, or Cloudflare Pages.

## Update the family data

Edit `src/data/familyTree.json`. Keep the same person fields:

- `id`, `name`, `lifespan`, `birth`, `death`, `places`
- `generation`, `relation`, `branch`, `status`
- `bio`, `sources`, `parents`, `spouses`, `children`
- optional `isPatriot`, `patriotNote`, `highlightTag`

Parent order is father first, then mother. After a JSON edit, the pedigree re-lays out automatically. No coordinates are stored in the data.

Open ancestor slots through generation 6 are generated at runtime for missing parents, including any still unnamed parents on Grandma Myrna Varela's side.

## What the app shows

- Bidirectional pedigree with Dad's side to the left and Mom's side to the right, plus curved connectors colored by family branch
- Search by name, year, or place
- Scope, Patriots, and Notes sheets
- A person sheet with biography, relatives, and source links
