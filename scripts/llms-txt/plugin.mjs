import fs from 'node:fs/promises';
import path from 'node:path';

import logger from '@docusaurus/logger';

import {convertMdxPage, createUrlResolver} from './mdxToMarkdown.mjs';

function toSortKey(sourcePath) {
  // An index page introduces its folder, so it sorts before the folder's other pages.
  return sourcePath.replace(/index\.mdx?$/, '');
}

function compareSourcePaths(a, b) {
  return toSortKey(a.sourcePath) < toSortKey(b.sourcePath) ? -1 : 1;
}

/** Lists the published docs, with the Portfolio page first and each project's pages together. */
function listDocPages(docsContent, toPage) {
  return docsContent.loadedVersions
    .flatMap((version) => version.docs.map((doc) => ({...doc, contentPaths: version})))
    .filter((doc) => !doc.draft)
    .map(toPage)
    .sort(compareSourcePaths);
}

/** Lists the published blog posts, newest first. */
function listBlogPages(blogContent, contentPaths, toPage) {
  return blogContent.blogPosts
    .map((post) => ({...post.metadata, contentPaths}))
    .sort((a, b) => b.date - a.date)
    .map(toPage);
}

function isListed(page) {
  return !page.unlisted;
}

/**
 * Prefixes a page's title with the titles of the index pages above it, up to its
 * project's, because titles such as "Conclusion" repeat within and across projects.
 */
function nameWithParents(page, docPages, portfolioUrl) {
  const parents = docPages.filter(
    ({url}) =>
      url.endsWith('/') &&
      url !== portfolioUrl &&
      url !== page.url &&
      page.url.startsWith(url),
  );
  return [...parents, page].map(({title}) => title).join(': ');
}

function firstSentence(description) {
  const [sentence] = new Intl.Segmenter('en', {granularity: 'sentence'}).segment(description);
  return sentence?.segment.trim() ?? '';
}

function formatLink({title, url, description}) {
  return `- [${title}](${url})${description ? `: ${description}` : ''}`;
}

function formatIndex({siteTitle, summary, sections}) {
  const sectionTexts = sections.map(
    ({title, links}) => `## ${title}\n\n${links.map(formatLink).join('\n')}`,
  );
  return `${[`# ${siteTitle}`, `> ${summary}`, ...sectionTexts].join('\n\n')}\n`;
}

function formatFullText({siteTitle, summary, pages}) {
  const pageTexts = pages.map(({title, url, publishedOn, markdown}) =>
    [
      `## ${title}`,
      `Source: ${url}`,
      publishedOn && `Published: ${publishedOn}`,
      markdown,
    ]
      .filter(Boolean)
      .join('\n\n'),
  );
  return `${[`# ${siteTitle}`, `> ${summary}`, ...pageTexts].join('\n\n')}\n`;
}

/**
 * Docusaurus plugin that writes `llms.txt` and `llms-full.txt` to the build output.
 *
 * Runs for the default locale only. Options:
 * - `summary`: the blockquote under the site title in both files.
 * - `profiles`: `{title, url, description}` links for the Profiles section.
 * - `componentText`: Markdown to use in place of a component, by component name.
 */
export default function llmsTxtPlugin(context, {summary, profiles, componentText}) {
  const {siteConfig, siteDir, i18n} = context;
  let docPages = [];
  let blogPages = [];

  const toPage = (metadata) => ({
    title: metadata.title,
    description: metadata.description,
    unlisted: metadata.unlisted,
    publishedOn: metadata.date?.toISOString().slice(0, 10),
    source: metadata.source,
    sourcePath: metadata.source.replace(/^@site/, siteDir),
    contentPaths: metadata.contentPaths,
    permalink: metadata.permalink,
    url: siteConfig.url + metadata.permalink,
  });

  async function convertPage(page, sourceToPermalink) {
    const warn = (message) =>
      logger.warn`llms-txt: path=${path.relative(siteDir, page.sourcePath)}: ${message}`;
    const resolveUrl = createUrlResolver({
      pageUrl: page.url,
      linkContext: {
        sourceFilePath: page.sourcePath,
        contentPaths: page.contentPaths,
        siteDir,
        sourceToPermalink,
      },
      warn,
    });
    const mdx = await fs.readFile(page.sourcePath, 'utf8');
    const converted = convertMdxPage({
      mdx,
      title: page.title,
      footnotePrefix: `${new URL(page.url).pathname}:`,
      resolveUrl,
      componentText,
      warn,
    });
    return {...page, ...converted};
  }

  return {
    name: 'llms-txt',

    allContentLoaded({allContent}) {
      docPages = listDocPages(
        allContent['docusaurus-plugin-content-docs'].default,
        toPage,
      );
      blogPages = listBlogPages(
        allContent['docusaurus-plugin-content-blog'].default,
        // The blog's content doesn't include its folder. This is the blog plugin's default.
        {contentPath: path.join(siteDir, 'blog')},
        toPage,
      );
    },

    async postBuild({outDir}) {
      if (i18n.currentLocale !== i18n.defaultLocale) {
        return;
      }
      // Unlisted pages stay out of both files, but links to them still need their URLs.
      const sourceToPermalink = new Map(
        [...docPages, ...blogPages].map((page) => [page.source, page.permalink]),
      );
      const convert = (page) => convertPage(page, sourceToPermalink);
      const docs = await Promise.all(docPages.filter(isListed).map(convert));
      const posts = await Promise.all(blogPages.filter(isListed).map(convert));

      const portfolio = docs[0];
      const site = {siteTitle: siteConfig.title, summary};
      const portfolioLink = {
        title: portfolio.title,
        url: portfolio.url,
        description: 'Selected work, grouped by area, with links to every project.',
      };
      const index = formatIndex({
        ...site,
        sections: [
          {
            title: 'Portfolio and projects',
            links: [portfolioLink, ...portfolio.portfolioEntries],
          },
          {
            title: 'Writing',
            links: posts.map((post) => ({
              ...post,
              description: firstSentence(post.description),
            })),
          },
          {title: 'Profiles', links: profiles},
          {
            title: 'Optional',
            links: [
              {
                title: 'Full text',
                url: `${siteConfig.url}/llms-full.txt`,
                description: 'Portfolio, project documentation, and blog posts in one file.',
              },
              {
                title: 'Guidance for AI agents',
                url: `${siteConfig.url}/AGENTS.md`,
                description: 'How to cite, use, and describe this site.',
              },
            ],
          },
        ],
      });
      const fullText = formatFullText({
        ...site,
        pages: [
          ...docs.map((page) => ({
            ...page,
            title: nameWithParents(page, docs, portfolio.url),
          })),
          ...posts,
        ],
      });

      await Promise.all([
        fs.writeFile(path.join(outDir, 'llms.txt'), index),
        fs.writeFile(path.join(outDir, 'llms-full.txt'), fullText),
      ]);
    },
  };
}
