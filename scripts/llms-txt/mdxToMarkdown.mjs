import remarkComment from '@slorber/remark-comment';
import {
  admonitionTitleToDirectiveLabel,
  escapeMarkdownHeadingIds,
  parseLocalURLPath,
  resolveMarkdownLinkPathname,
  serializeURLPath,
} from '@docusaurus/utils';
import {toString} from 'mdast-util-to-string';
import remarkDirective from 'remark-directive';
import remarkFrontmatter from 'remark-frontmatter';
import remarkGfm from 'remark-gfm';
import remarkMdx from 'remark-mdx';
import remarkParse from 'remark-parse';
import remarkStringify from 'remark-stringify';
import {unified} from 'unified';

const admonitionKeywords = [
  'secondary',
  'info',
  'success',
  'danger',
  'note',
  'tip',
  'warning',
  'important',
  'caution',
];

const flowContainerTypes = new Set(['root', 'blockquote', 'listItem']);

const phrasingTypes = new Set([
  'break',
  'delete',
  'emphasis',
  'footnoteReference',
  'image',
  'inlineCode',
  'link',
  'linkReference',
  'strong',
  'text',
]);

const mdxParser = unified()
  .use(remarkParse)
  .use(remarkFrontmatter)
  .use(remarkMdx)
  .use(remarkComment, {ast: true})
  .use(remarkDirective)
  .use(remarkGfm);

const markdownParser = unified().use(remarkParse).use(remarkGfm);

/**
 * Writes the document with `&` left as is in link and image URLs. The writer's
 * default `\&` is valid Markdown, but it breaks a URL that is read as plain text.
 */
function writeRoot(node, parent, state, info) {
  state.unsafe = state.unsafe.map((pattern) =>
    pattern.character === '&'
      ? {...pattern, notInConstruct: ['destinationLiteral', 'destinationRaw']}
      : pattern,
  );
  return state.containerFlow(node, info);
}

const markdownWriter = unified()
  .use(remarkGfm, {tablePipeAlign: false})
  .use(remarkStringify, {bullet: '-', rule: '-', handlers: {root: writeRoot}});

const text = (value) => ({type: 'text', value});
const paragraph = (children) => ({type: 'paragraph', children});
const strong = (children) => ({type: 'strong', children});
const heading = (depth, children) => ({type: 'heading', depth, children});
const link = (url, label) => ({type: 'link', url, children: [text(label)]});

function isJsx(node) {
  return node.type === 'mdxJsxFlowElement' || node.type === 'mdxJsxTextElement';
}

function isBlankText(node) {
  return node.type === 'text' && node.value.trim() === '';
}

/** Wraps loose inline nodes in paragraphs, because flow containers hold only blocks. */
function toBlocks(nodes) {
  const blocks = [];
  let inlineRun = [];
  const flushInlineRun = () => {
    if (!inlineRun.every(isBlankText)) {
      blocks.push(paragraph(inlineRun));
    }
    inlineRun = [];
  };
  for (const node of nodes) {
    if (phrasingTypes.has(node.type)) {
      inlineRun.push(node);
    } else {
      flushInlineRun();
      blocks.push(node);
    }
  }
  flushInlineRun();
  return blocks;
}

/**
 * Unwraps blocks so that their text can sit inside a heading, link, or paragraph.
 * A space separates each unwrapped block from its neighbors. Warns about a block
 * that has no inline form, such as a code block, and leaves it out.
 */
function toPhrasing(nodes, page) {
  const isBlock = (node) => !phrasingTypes.has(node.type);
  return nodes.flatMap((node, index) => {
    const separator =
      index > 0 && (isBlock(node) || isBlock(nodes[index - 1])) ? [text(' ')] : [];
    if (!isBlock(node)) {
      return [...separator, node];
    }
    if (!node.children) {
      page.warn(`a ${node.type} block can't sit inside a line of text, so it was left out`);
      return [];
    }
    return [...separator, ...toPhrasing(node.children, page)];
  });
}

/**
 * Evaluates the literal strings and arrays that content passes as JSX props.
 * Returns `undefined` for anything else, including an array with a non-literal item.
 */
function evaluateLiteral(expression) {
  switch (expression?.type) {
    case 'Literal':
      return expression.value;
    case 'TemplateLiteral':
      return expression.expressions.length === 0
        ? expression.quasis[0].value.cooked
        : undefined;
    case 'ArrayExpression': {
      const items = expression.elements.map(evaluateLiteral);
      return items.includes(undefined) ? undefined : items;
    }
    default:
      return undefined;
  }
}

/**
 * Returns the named props that the element sets. Warns about a named prop whose
 * value isn't a literal, and leaves it `undefined`.
 */
function readProps(node, propNames, page) {
  const props = {};
  for (const {type, name, value} of node.attributes) {
    if (type !== 'mdxJsxAttribute') {
      page.warn(`<${node.name}> spreads props, which can't be read`);
      continue;
    }
    if (!propNames.includes(name)) {
      continue;
    }
    const isExpression = typeof value === 'object' && value !== null;
    props[name] = isExpression
      ? evaluateLiteral(value.data?.estree?.body[0]?.expression)
      : value;
    if (props[name] === undefined) {
      page.warn(`the ${name} prop of <${node.name}> isn't a literal, so it was left out`);
    }
  }
  return props;
}

const workCardProps = [
  'action',
  'category',
  'description',
  'href',
  'myRole',
  'secondaryAction',
  'secondaryHref',
  'tags',
  'tertiaryAction',
  'tertiaryHref',
  'title',
];

function convertWorkCard(node, page) {
  const card = readProps(node, workCardProps, page);
  if (!card.title || !card.href) {
    page.warn('a <WorkCard> has no readable title or href, so the card was left out');
    return [];
  }
  page.portfolioEntries.push({
    title: card.title,
    url: page.resolveUrl(card.href),
    description: card.description,
  });

  const facts = [
    card.category && `Type: ${card.category}`,
    card.myRole && `My role: ${card.myRole}`,
    card.tags && `Topics: ${card.tags.join(', ')}`,
  ].filter(Boolean);
  const links = [
    [card.action, card.href],
    [card.secondaryAction, card.secondaryHref],
    [card.tertiaryAction, card.tertiaryHref],
  ].filter(([label, url]) => label && url);

  return [
    heading(3, [text(card.title)]),
    ...(card.description ? [paragraph([text(card.description)])] : []),
    {
      type: 'list',
      spread: false,
      children: [
        ...facts.map((fact) => paragraph([text(fact)])),
        ...links.map(([label, url]) => paragraph([link(page.resolveUrl(url), label)])),
      ].map((item) => ({type: 'listItem', spread: false, children: [item]})),
    },
  ];
}

/** Returns the first link in the node, at any depth, or `undefined` if there is none. */
function findFirstLink(node) {
  if (node.type === 'link') {
    return node;
  }
  for (const child of node.children ?? []) {
    const nestedLink = findFirstLink(child);
    if (nestedLink) {
      return nestedLink;
    }
  }
  return undefined;
}

/**
 * Records each `[title](url): description` list item as a portfolio entry. The link
 * can be formatted, as in `**[title](url)**`. Warns about an item that has no link.
 */
function convertMoreProjects(node, page) {
  const children = convertChildren(node, page);
  const listItems = children
    .filter((child) => child.type === 'list')
    .flatMap((list) => list.children);
  for (const item of listItems) {
    // An item's first block is its summary. Any later blocks are nested detail.
    const [summary] = item.children;
    const summaryText = toString(summary);
    const projectLink = summary && findFirstLink(summary);
    if (!projectLink) {
      page.warn(`the <MoreProjects> item "${summaryText}" has no link, so llms.txt omits it`);
      continue;
    }
    const title = toString(projectLink);
    page.portfolioEntries.push({
      title,
      url: projectLink.url,
      description: summaryText
        .slice(summaryText.indexOf(title) + title.length)
        .replace(/^:\s*/, ''),
    });
  }
  return [heading(2, [text('More projects and guides')]), ...children];
}

const componentConverters = {
  FeaturedWorkGrid: convertChildren,
  FeaturedWorkSection: (node, page) => [
    heading(2, [text('Featured work')]),
    ...convertChildren(node, page),
  ],
  MoreProjects: convertMoreProjects,
  RoleDirectory: convertChildren,
  RoleFilter: () => [],
  RoleResults: convertChildren,
  RoleSection: (node, page) => [
    heading(2, [text(readProps(node, ['title'], page).title ?? '')]),
    ...convertChildren(node, page),
  ],
  TabItem: (node, page) => {
    const {label, value} = readProps(node, ['label', 'value'], page);
    return [
      paragraph([strong([text(label ?? value ?? '')])]),
      ...toBlocks(convertChildren(node, page)),
    ];
  },
  Tabs: convertChildren,
  WorkCard: convertWorkCard,
};

const htmlConverters = {
  a: (node, page) => {
    const {href} = readProps(node, ['href'], page);
    const children = toPhrasing(convertChildren(node, page), page);
    return href ? [{type: 'link', url: page.resolveUrl(href), children}] : children;
  },
  br: () => [{type: 'break'}],
  details: convertChildren,
  div: (node, page) => toBlocks(convertChildren(node, page)),
  img: (node, page) => {
    const {src, alt} = readProps(node, ['src', 'alt'], page);
    return convertImage(src, alt, page);
  },
  // MDX allows blocks such as lists and code inside <p>, so it converts like <div>.
  p: (node, page) => toBlocks(convertChildren(node, page)),
  summary: (node, page) => [
    paragraph([strong(toPhrasing(convertChildren(node, page), page))]),
  ],
  // Inline SVGs in the content are decorative swatches with no text equivalent.
  svg: () => [],
};

function convertJsx(node, page) {
  const {name} = node;
  const htmlHeadingDepth = /^h([1-6])$/.exec(name ?? '')?.[1];
  if (htmlHeadingDepth) {
    return [heading(Number(htmlHeadingDepth), toPhrasing(convertChildren(node, page), page))];
  }
  if (Object.hasOwn(page.componentText, name)) {
    return markdownParser.parse(page.componentText[name]).children;
  }
  const convert = componentConverters[name] ?? htmlConverters[name];
  if (convert) {
    return convert(node, page);
  }
  page.warn(`<${name}> has no text conversion, so only its children were kept`);
  return convertChildren(node, page);
}

/** Local images get hashed file names at build time, so only their alt text is kept. */
function convertImage(url, alt, page) {
  if (/^https?:/.test(url)) {
    return [{type: 'image', url, alt}];
  }
  return alt ? [text(`(Image: ${alt})`)] : [];
}

function convertExpression(node, page) {
  const statement = node.data?.estree?.body[0];
  if (!statement) {
    return [];
  }
  const value = evaluateLiteral(statement.expression);
  if (typeof value === 'string') {
    return [text(value)];
  }
  page.warn(`{${node.value}} can't be converted to text and was left out`);
  return [];
}

function convertAdmonition(node, page) {
  const [firstChild, ...otherChildren] = node.children;
  const hasTitle = firstChild?.data?.directiveLabel === true;
  const title = hasTitle
    ? convertChildren(firstChild, page)
    : [text(node.name[0].toUpperCase() + node.name.slice(1))];
  const body = {children: hasTitle ? otherChildren : node.children};
  return [
    {
      type: 'blockquote',
      children: [paragraph([strong(title)]), ...toBlocks(convertChildren(body, page))],
    },
  ];
}

function convertParagraph(node, page) {
  // MDX parses one-line JSX such as <h3>Title</h3> as a paragraph that contains
  // the element. The element itself is the block.
  const holdsOnlyJsx =
    node.children.some(isJsx) &&
    node.children.every((child) => isJsx(child) || isBlankText(child));
  const children = convertChildren(node, page);
  return holdsOnlyJsx ? toBlocks(children) : [paragraph(toPhrasing(children, page))];
}

/** Makes a footnote's name unique in `llms-full.txt`, where all pages share one document. */
function nameFootnote(node, page) {
  const name = `${page.footnotePrefix}${node.identifier}`;
  return {...node, identifier: name, label: name};
}

function convertNode(node, page) {
  if (isJsx(node)) {
    return convertJsx(node, page);
  }
  switch (node.type) {
    case 'comment':
    case 'mdxjsEsm':
    case 'yaml':
      return [];
    case 'containerDirective':
      return convertAdmonition(node, page);
    case 'definition':
      // The links and images that use a definition get its URL directly.
      return [];
    case 'footnoteDefinition':
      return [
        {...nameFootnote(node, page), children: toBlocks(convertChildren(node, page))},
      ];
    case 'footnoteReference':
      return [nameFootnote(node, page)];
    case 'image':
      return convertImage(node.url, node.alt, page);
    case 'imageReference':
      return convertImage(page.definitions.get(node.identifier).url, node.alt, page);
    case 'leafDirective':
    case 'textDirective':
      // Prose such as "note:this" parses as a directive, so restore the source text.
      return [
        text(page.source.slice(node.position.start.offset, node.position.end.offset)),
      ];
    case 'link':
      return [
        {...node, url: page.resolveUrl(node.url), children: convertChildren(node, page)},
      ];
    case 'linkReference': {
      const {url, title} = page.definitions.get(node.identifier);
      return convertNode({type: 'link', url, title, children: node.children}, page);
    }
    case 'mdxFlowExpression':
    case 'mdxTextExpression':
      return convertExpression(node, page);
    case 'paragraph':
      return convertParagraph(node, page);
    default:
      break;
  }
  if (!node.children) {
    return [node];
  }
  const children = convertChildren(node, page);
  return [
    {...node, children: flowContainerTypes.has(node.type) ? toBlocks(children) : children},
  ];
}

function convertChildren(node, page) {
  return node.children.flatMap((child) => convertNode(child, page));
}

const headingIdPattern = /\s*\{#[\w-]+\}\s*$/;

function stripHeadingId(node) {
  const lastChild = node.children.at(-1);
  if (lastChild?.type === 'text') {
    lastChild.value = lastChild.value.replace(headingIdPattern, '');
  }
}

/**
 * Leaves out the H1 that holds the page's title: one that opens the page, or a later
 * one that matches `title`, such as an H1 below a banner. Keeps any other H1, because
 * its text appears nowhere else.
 */
function removePageTitle(blocks, title) {
  const titleIndex = blocks.findIndex(
    (block, index) =>
      block.type === 'heading' &&
      block.depth === 1 &&
      (index === 0 || toString(block).replace(headingIdPattern, '') === title),
  );
  return blocks.filter((_, index) => index !== titleIndex);
}

/**
 * Nests a page's headings under the H2 that `llms-full.txt` gives the page. An H1
 * nests as deep as an H2 does, because an H2 there always starts a new page.
 */
function nestHeadings(blocks) {
  for (const block of blocks) {
    if (block.type === 'heading') {
      stripHeadingId(block);
      block.depth = Math.min(Math.max(block.depth, 2) + 1, 6);
    } else if (block.children) {
      nestHeadings(block.children);
    }
  }
}

/**
 * Makes the function that turns a link in one page into an absolute URL.
 *
 * Links to `.md` and `.mdx` files resolve as Docusaurus resolves them, through its
 * `linkContext`: the page's `sourceFilePath` and `contentPaths`, the `siteDir`, and the
 * `sourceToPermalink` map. If a file has no published page, the function warns and
 * falls back to the page's own URL.
 */
export function createUrlResolver({pageUrl, linkContext, warn}) {
  return (url) => {
    if (/^[a-z][a-z\d+.-]*:/i.test(url)) {
      return url;
    }
    const localPath = parseLocalURLPath(url);
    if (!localPath || !/\.mdx?$/i.test(localPath.pathname)) {
      return new URL(url, pageUrl).href;
    }
    let pathname = resolveMarkdownLinkPathname(localPath.pathname, linkContext);
    if (!pathname) {
      warn(`the link to ${url} doesn't match a published page`);
      pathname = new URL(pageUrl).pathname;
    }
    return new URL(serializeURLPath({...localPath, pathname}), pageUrl).href;
  };
}

/** Maps each link definition's identifier to its node. The first of any duplicates wins. */
function collectDefinitions(node, definitions = new Map()) {
  if (node.type === 'definition' && !definitions.has(node.identifier)) {
    definitions.set(node.identifier, node);
  }
  for (const child of node.children ?? []) {
    collectDefinitions(child, definitions);
  }
  return definitions;
}

/**
 * Converts one MDX page to plain Markdown, without the H1 that holds its `title`.
 *
 * `footnotePrefix` starts every footnote name, so it must differ for each page.
 * `componentText` maps a component name to the Markdown that stands in for it.
 * Returns the Markdown (empty when the page has no text) and the portfolio
 * entries found in work cards and the "More projects" list. Throws if the MDX
 * doesn't parse. Calls `warn` for anything it has to leave out.
 */
export function convertMdxPage({
  mdx,
  title,
  footnotePrefix,
  resolveUrl,
  componentText,
  warn,
}) {
  const source = admonitionTitleToDirectiveLabel(
    escapeMarkdownHeadingIds(mdx),
    admonitionKeywords,
  );
  const tree = mdxParser.parse(source);
  const page = {
    source,
    definitions: collectDefinitions(tree),
    footnotePrefix,
    resolveUrl,
    componentText,
    warn,
    portfolioEntries: [],
  };
  const body = removePageTitle(toBlocks(convertChildren(tree, page)), title);
  nestHeadings(body);
  return {
    markdown: markdownWriter.stringify({type: 'root', children: body}).trim(),
    portfolioEntries: page.portfolioEntries,
  };
}
