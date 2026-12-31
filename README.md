# Mohammad Ishaque | Portfolio

The personal portfolio of **Mohammad Ishaque**, Forward Deployed Engineer.

**Live site: [mohammad-ishaque.vercel.app](https://mohammad-ishaque.vercel.app)**

The opening screen recreates the two reaching hands from Michelangelo's *The Creation of Adam*, drawn
entirely in flickering **0s and 1s**, with my name decoding in the gap between the fingertips. Below
it, the site walks through my skills, experience, projects and contact details, one screen at a time.

Built with **Next.js**, **React** and **TypeScript**. The site is fully static and deployed on **Vercel**.

---

## Contents

- [What's on the site](#whats-on-the-site)
- [Tech stack](#tech-stack)
- [Run it locally](#run-it-locally)
- [Project structure](#project-structure)
- [Updating the content](#updating-the-content)
- [How the hands animation works](#how-the-hands-animation-works)
- [Deployment and CI/CD](#deployment-and-cicd)
- [Accessibility and performance](#accessibility-and-performance)

---

## What's on the site

| Screen | What it shows |
| --- | --- |
| **Hero** | The binary hands draw themselves in from shoulder to fingertip, my name decodes from 0s and 1s, then the title and tagline fade in. Moving the cursor over the hands makes the digits flicker. |
| **Skills** | A grid of cards grouped by area (languages, frontend, backend, databases, generative AI, agentic AI, DevOps). Logos sit in grey and take their brand colour on hover. |
| **Experience** | A timeline of roles. An orange rail draws down as you scroll, each entry's dot lights up as the rail reaches it, and the headline numbers count up. |
| **Projects** | Project cards, or a "Being added soon" message while the list is empty. |
| **Reach out** | Email with a one-click **Copy** button, a **Download resume** button, and links to LinkedIn, GitHub and LeetCode. |

Throughout the page:

- A floating **glass navigation bar** whose highlight slides to the section you hover over or are reading.
- **One screen at a time** on desktop: each section fills the window and snaps into place. On phones the
  page scrolls normally, because sections there are taller than the screen.
- Gentle **fade-up animations** as content scrolls into view.
- **Fully responsive**, from small phones up to wide desktop screens.

---

## Tech stack

| | |
| --- | --- |
| Framework | [Next.js](https://nextjs.org) 16 (App Router) |
| UI | React 19 |
| Language | TypeScript |
| Styling | Hand-written CSS in `globals.css`, with [Tailwind CSS](https://tailwindcss.com) 4 utilities available |
| Animation | HTML Canvas and plain browser APIs. No animation libraries. |
| Fonts | Geist, Geist Mono and Doto, self-hosted at build time through `next/font` |
| Icons | [Simple Icons](https://simpleicons.org), inlined as SVG |
| Hosting | [Vercel](https://vercel.com) |
| CI | GitHub Actions |

There is no backend and no database. Every page is pre-built into static HTML when the site is built.

---

## Run it locally

**You need:** [Node.js](https://nodejs.org) 20 or newer (the project is developed on Node 24) and npm,
which comes with Node.

```bash
# 1. Get the code
git clone https://github.com/MOHAMMADISHAQUE/Made-of-0s-and-1s.git
cd Made-of-0s-and-1s

# 2. Install dependencies (first time only)
npm install

# 3. Start the development server
npm run dev
```

Then open **http://localhost:3000**. The page reloads by itself whenever you save a file.

### Available commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the development server at http://localhost:3000. |
| `npm run build` | Builds the production version of the site: the exact build Vercel deploys. Run it before pushing to catch errors early. |
| `npm start` | Serves the production build locally. Run `npm run build` first. |
| `npm run lint` | Checks the code for mistakes and style problems with ESLint. |

---

## Project structure

```
Made-of-0s-and-1s/
├── src/
│   ├── app/
│   │   ├── layout.tsx        Page shell: fonts, page title and description
│   │   ├── page.tsx          Puts the sections together in order
│   │   ├── globals.css       All styles: colours, layout, animations, mobile rules
│   │   └── icon.svg          Browser tab icon
│   ├── components/
│   │   ├── Nav.tsx           Glass navigation bar and its sliding highlight
│   │   ├── Hero.tsx          Binary hands, name decode, title
│   │   ├── Skills.tsx        Skills grid
│   │   ├── Experience.tsx    Experience timeline (roles are written here)
│   │   ├── Projects.tsx      Project cards / "Being added soon"
│   │   ├── Contact.tsx       Email, resume download, profile links
│   │   ├── Footer.tsx        Footer line
│   │   └── PageEffects.tsx   One-screen-at-a-time fading and scroll-in animations
│   └── data/
│       ├── projects.ts       The list of projects
│       └── skills.ts         The skill groups and their logos
├── public/
│   ├── hands.png             The hand shapes the animation is drawn from
│   └── resume.pdf            The file behind "Download resume"
├── design/
│   └── prototype-v23.html    The original single-file design prototype, kept for reference
└── .github/workflows/
    └── ci.yml                The automatic check that runs on every push
```

---

## Updating the content

Most updates are a change to one file, followed by a push. Vercel redeploys the site on its own.

### Add a project

Open `src/data/projects.ts` and add an entry to the list:

```ts
export const projects: Project[] = [
  {
    title: "GTM Strategy Agent",
    summary: "A multi-stage LLM pipeline that turns live app context into a ranked ICP list and a staged go-to-market plan.",
    tech: ["Python", "Claude API", "MCP"],
    href: "https://github.com/MOHAMMADISHAQUE/...",   // optional: makes the card a link
  },
];
```

While the list is empty, the Projects screen shows "Being added soon". As soon as it has an entry, it
shows cards instead.

### Other changes

| To change | Edit |
| --- | --- |
| Skills or their logos | `src/data/skills.ts`. A skill with no `icon` shows as a plain pill. Icon paths come from [simpleicons.org](https://simpleicons.org). |
| Roles and achievements | `src/components/Experience.tsx` |
| The resume people download | Replace `public/resume.pdf`, keeping the same file name. |
| Email address or profile links | `src/components/Contact.tsx` |
| Name, title or tagline on the hero | `src/components/Hero.tsx` |
| Page title shown in the browser tab and search results | `src/app/layout.tsx` |
| Colours, spacing, fonts | The variables at the top of `src/app/globals.css` (for example `--accent` for the orange) |

### Publish a change

```bash
git add -A
git commit -m "Describe the change"
git push
```

---

## How the hands animation works

1. **The source image.** `public/hands.png` is a 750 × 220 image cut from the fresco. It isn't shown
   directly. Each pixel's red value stores an *ink level*: `0` means outside the hand, and higher values
   mean closer to an edge, such as the outline or the line where one finger meets another.
2. **Sampling a grid.** The browser reads that image into memory and lays a grid of small cells over the
   stage. Each cell that falls inside a hand becomes one digit.
3. **Drawing in digits.** Every digit is drawn as a `0` or `1` on a `<canvas>`. Digits near an edge are
   darker and flip faster, so the outline of the fingers shimmers and the anatomy shows up through the
   digits alone, without any drawn outline.
4. **The intro.** Digits appear in order of their distance from the fingertips, so each hand fills in
   from the shoulder to the fingertip. At the same moment, each letter of the name scrambles through
   0s and 1s and locks in from left to right.
5. **Keeping the name centred.** The two hands are placed so the midpoint between the fingertips is
   exactly the middle of the stage, which is where the name sits. The title underneath is then aligned
   to the name by measuring where the letters are actually drawn on screen.

The grid is rebuilt whenever the window is resized, so the hands stay sharp at any size.

---

## Deployment and CI/CD

```
git push  ──►  GitHub
                 ├──►  GitHub Actions: lint, type-check and build  ──►  ✅ or ❌ on the commit
                 └──►  Vercel: build and deploy
                         ├── push to main             ──►  updates the live site
                         └── other branch or PR       ──►  a private preview link
```

- **Continuous deployment (Vercel).** The GitHub repository is connected to Vercel. Every push to `main`
  is built and published automatically, usually within a minute. Pushes to any other branch, and pull
  requests, get their own preview link, so a change can be checked before it goes live.
- **Continuous integration (GitHub Actions).** `.github/workflows/ci.yml` runs on every push and pull
  request. It installs dependencies, runs ESLint and the TypeScript compiler, and does a full production
  build. A failing run shows a red ❌ on the commit before anything reaches the live site.

**Safer workflow for a bigger change:** work on a branch (`git checkout -b my-change`), push it, check the
Vercel preview link, then open a pull request and merge it into `main`.

---

## Accessibility and performance

- **Reduced motion:** visitors whose system is set to *reduce motion* get the finished page straight
  away, with no intro, flickering digits or scroll animations.
- **Screen readers:** the animated name has a proper text label, decorative digits and icons are
  hidden from assistive technology, and the navigation marks the current section.
- **Keyboard:** every link and button can be reached with Tab and shows a visible focus ring.
- **Fast first load:** the page is pre-built HTML served from Vercel's global network, and fonts are
  self-hosted, so no requests go to Google.
- **Light on the device:** the canvas resolution is capped, and the animation uses no external
  libraries.

---

Designed and developed by **Mohammad Ishaque**, with 🧡 and a lot of 0s and 1s.

[LinkedIn](https://linkedin.com/in/mohammadishaque1) · [GitHub](https://github.com/MOHAMMADISHAQUE) · [LeetCode](https://leetcode.com/u/Md_Ishaaque) · mohammadishaque032@gmail.com
