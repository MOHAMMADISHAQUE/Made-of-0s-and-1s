// Projects shown on the Projects screen. While this list is empty the screen says "Being added soon".
// To add one, append an entry and push to GitHub; Vercel redeploys the site on its own.
//
// Example:
//   {
//     title: "GTM Strategy Agent",
//     summary: "A multi-stage LLM pipeline that turns live app context into a ranked ICP list and a staged go-to-market plan.",
//     tech: ["Python", "Claude API", "MCP"],
//     href: "https://github.com/MOHAMMADISHAQUE/...",
//   },

export type Project = {
  title: string;
  summary: string;
  tech: string[];
  href?: string;   // live site or repository; the card links there when set
};

export const projects: Project[] = [];
