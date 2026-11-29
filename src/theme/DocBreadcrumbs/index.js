import React from 'react';
import clsx from 'clsx';
import {ThemeClassNames} from '@docusaurus/theme-common';
import {
  useActivePlugin,
  useDoc,
  useSidebarBreadcrumbs,
} from '@docusaurus/plugin-content-docs/client';
import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';
import {translate} from '@docusaurus/Translate';
import HomeBreadcrumbItem from '@theme/DocBreadcrumbs/Items/Home';
import DocBreadcrumbsStructuredData from '@theme/DocBreadcrumbs/StructuredData';
import styles from './styles.module.css';

const PORTFOLIO_HREF = '/portfolio/';
// The Portfolio home is the docs plugin's root page. Its slug stays '/' in every
// locale, unlike its permalink, which carries the locale prefix.
const PORTFOLIO_HOME_SLUG = '/';

// Every doc is a Portfolio page, so every trail reads Home > Portfolio > ...
// Docusaurus only builds a trail for docs in a sidebar, so docs outside one
// (single-page projects) fall back to their own title. On the Portfolio home
// page the trail ends at Portfolio instead of repeating it.
export default function DocBreadcrumbs() {
  const sidebarBreadcrumbs = useSidebarBreadcrumbs();
  const {metadata} = useDoc();
  const portfolioHref = useBaseUrl(PORTFOLIO_HREF);
  const breadcrumbsDisabled = useActivePlugin()?.pluginData.breadcrumbs === false;

  if (breadcrumbsDisabled) {
    return null;
  }

  const portfolioLabel = translate({
    id: 'theme.docs.breadcrumbs.portfolio',
    message: 'Portfolio',
    description: 'The breadcrumb label for the Portfolio page',
  });
  const portfolioItem = {label: portfolioLabel, href: portfolioHref};

  const ownPageItem = {label: metadata.title, href: metadata.permalink};
  const isPortfolioHome = metadata.slug === PORTFOLIO_HOME_SLUG;
  const trail = isPortfolioHome
    ? [portfolioItem]
    : [portfolioItem, ...(sidebarBreadcrumbs ?? [ownPageItem])];

  return (
    <>
      <DocBreadcrumbsStructuredData breadcrumbs={trail} />
      <nav
        className={clsx(
          ThemeClassNames.docs.docBreadcrumbs,
          styles.breadcrumbsContainer,
        )}
        aria-label={translate({
          id: 'theme.docs.breadcrumbs.navAriaLabel',
          message: 'Breadcrumbs',
          description: 'The ARIA label for the breadcrumbs',
        })}>
        <ul className="breadcrumbs">
          <HomeBreadcrumbItem />
          {trail.map((item, index) => {
            const isLast = index === trail.length - 1;
            const href =
              item.type === 'category' && item.linkUnlisted ? undefined : item.href;
            return (
              <li
                key={item.href ?? item.label}
                className={clsx('breadcrumbs__item', {
                  'breadcrumbs__item--active': isLast,
                })}>
                {href && !isLast ? (
                  <Link className="breadcrumbs__link" href={href}>
                    <span>{item.label}</span>
                  </Link>
                ) : (
                  <span className="breadcrumbs__link">{item.label}</span>
                )}
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}
