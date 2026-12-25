# 👋🏼Welcome!

Hey there! My name is **Josh Wong**, and I'm a senior technical writer and content strategist living and working in Kanagawa, Japan. I work on developer documentation, content strategy, and AI-driven product development.

This repository contains my portfolio site, which I've built by using [Docusaurus](https://docusaurus.io/).

You can see my site at [www.080f53.com](https://www.080f53.com/).

## Files for AI agents

The site publishes three files at its root to help LLMs and AI agents read it:

- **`llms.txt`:** A short index of the main pages, following the [llms.txt convention](https://llmstxt.org/).
- **`llms-full.txt`:** The full text of the Portfolio, project documentation, and blog posts.
- **`AGENTS.md`:** Guidance for agents that visit the site.

`npm run build` generates `llms.txt` and `llms-full.txt` in `build/` from the content in `docs/` and `blog/`, so don't edit or commit them. The generator is a local Docusaurus plugin in `scripts/llms-txt/`, and its summary, profile links, and component text are set in `docusaurus.config.js`. If the build warns that a component has no text conversion, add the component to `scripts/llms-txt/mdxToMarkdown.mjs` or to `componentText` in the plugin options.

To update the published guidance, edit `static/AGENTS.md`. The `AGENTS.md` file at the repository root is for contributors and isn't published.
