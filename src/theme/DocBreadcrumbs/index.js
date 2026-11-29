import React from 'react';
import clsx from 'clsx';
import {ThemeClassNames} from '@docusaurus/theme-common';
import {useDoc, useSidebarBreadcrumbs} from '@docusaurus/plugin-content-docs/client';
import Link from '@docusaurus/Link';
import {translate} from '@docusaurus/Translate';
import DocBreadcrumbs from '@theme-original/DocBreadcrumbs';

// Docs outside any sidebar get no breadcrumbs from Docusaurus, which leaves
// single-page projects without a way back to the Portfolio.
export default function DocBreadcrumbsWithPortfolio(props) {
  const sidebarBreadcrumbs = useSidebarBreadcrumbs();
  const {metadata} = useDoc();

  if (sidebarBreadcrumbs) {
    return <DocBreadcrumbs {...props} />;
  }

  return (
    <nav
      className={clsx(ThemeClassNames.docs.docBreadcrumbs, 'margin-bottom--md')}
      aria-label={translate({
        id: 'theme.docs.breadcrumbs.navAriaLabel',
        message: 'Breadcrumbs',
        description: 'The ARIA label for the breadcrumbs',
      })}>
      <ul className="breadcrumbs">
        <li className="breadcrumbs__item">
          <Link className="breadcrumbs__link" href="/portfolio/">
            <span>
              {translate({
                id: 'theme.docs.breadcrumbs.portfolio',
                message: 'Portfolio',
                description: 'The breadcrumb label linking to the Portfolio page',
              })}
            </span>
          </Link>
        </li>
        <li className="breadcrumbs__item breadcrumbs__item--active">
          <span className="breadcrumbs__link">{metadata.title}</span>
        </li>
      </ul>
    </nav>
  );
}
