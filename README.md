# Mohammad Ishaque | Portfolio

Personal site: the hands from the Creation of Adam drawn in flipping 0s and 1s, with Skills, Experience,
Projects and Reach out screens. Next.js (App Router, TypeScript), fully static.

## Run locally

```bash
npm install      # first time only
npm run dev      # http://localhost:3000
```

Before pushing, `npm run build` confirms the production build works.

## Where things live

| What | File |
| --- | --- |
| Projects list | `src/data/projects.ts` |
| Skills and their logos | `src/data/skills.ts` |
| Experience entries | `src/components/Experience.tsx` |
| Email and profile links | `src/components/Contact.tsx` |
| Resume download | `public/resume.pdf` (replace the file to update it) |
| Hands animation | `src/components/Hero.tsx` + `public/hands.png` |
| Styles | `src/app/globals.css` |
| Approved design prototype | `design/prototype-v23.html` |

## Adding a project

Add an entry to `src/data/projects.ts`, then commit and push. While the list is empty the Projects screen
says "Being added soon"; as soon as it has an entry it shows cards instead.

## Deploying

The site deploys on Vercel from GitHub:

- **Push to `main`:** the live site updates automatically.
- **Push to any other branch or open a pull request:** Vercel builds a preview link first.
- **GitHub Actions** (`.github/workflows/ci.yml`) lints, type-checks and builds every push, so a broken
  change shows a red cross before it reaches the live site.
