import Link from '@docusaurus/Link';
import useBrokenLinks from '@docusaurus/useBrokenLinks';
import Translate, {translate} from '@docusaurus/Translate';
import Heading from '@theme/Heading';
import Layout from '@theme/Layout';
import styles from './index.module.css';

const featured = [
  {
    title: 'AI access to Scalar docs',
    to: 'https://medium.com/scalar-engineering/going-ai-native-to-enhance-how-humans-and-agents-access-scalardb-and-scalardl-docs-fb7dbb0d304b',
    summary: 'PLACEHOLDER',
  },
  {
    title: 'Yen Lens',
    to: 'https://yenlens.080f53.com/',
    summary: 'PLACEHOLDER',
  },
  {
    title: 'ScalarDB and ScalarDL docs platform',
    to: 'https://medium.com/scalar-engineering/migrating-the-scalardb-and-scalardl-docs-sites-from-jekyll-to-docusaurus-cc900ef7dedf',
    summary: 'PLACEHOLDER',
  },
  {
    title: 'EcoFootprint',
    to: 'https://gitlab.com/josh-wong/eco-footprint',
    summary: 'PLACEHOLDER',
  },
  // Copy this entry to feature another project. The first entry is the lead card.
  // {
  //   title: 'Project title',
  //   to: '/portfolio/case-studies/project-slug/',
  //   summary: 'One sentence about what you made and who it helps.',
  // },
];

export default function Home() {
  // Docusaurus only registers heading ids, so register this plain id for the cookie policy link.
  useBrokenLinks().collectAnchor('contact');
  return (
    <Layout
      title={translate({message: 'PLACEHOLDER'})}
      description={translate({
        message: 'PLACEHOLDER',
      })}>
      <main className="container">
        <header className={styles.hero}>
          <Heading as="h1" className={styles.headline}>
            <Translate>PLACEHOLDER</Translate>
          </Heading>
          <p className={styles.intro}>
            <Translate>
              PLACEHOLDER
            </Translate>
          </p>
          <div className={styles.actions}>
            <Link className={styles.action} to="/portfolio/">
              <Translate>Browse all work</Translate>
            </Link>
          </div>
          <p className={styles.contact} id="contact">
            <Translate>Contact me on</Translate>{' '}
            <Link to="https://www.linkedin.com/in/wongjoshua/">LinkedIn</Link>,{' '}
            <Link to="https://github.com/josh-wong">GitHub</Link>, <Translate>or</Translate>{' '}
            <Link to="https://gitlab.com/josh-wong">GitLab</Link>.
          </p>
        </header>
        <section className={styles.featured} aria-labelledby="featured-work">
          <Heading as="h2" id="featured-work">
            <Translate>Featured work</Translate>
          </Heading>
          <div className={styles.grid}>
            {featured.map((project, index) => (
              <article
                key={project.title}
                className={index === 0 ? styles.primary : styles.card}>
                <Heading as="h3">
                  <Link to={project.to}>{project.title}</Link>
                </Heading>
                <p>{project.summary}</p>
              </article>
            ))}
          </div>
        </section>
        <p className={styles.note}>
          <Translate>
            PLACEHOLDER
          </Translate>{' '}
          <Link to="https://www.youtube.com/watch?v=LJt8iPnxnmQ">
            <Translate>Listen to my "Life + Data" podcast episode.</Translate>
          </Link>
        </p>
      </main>
    </Layout>
  );
}
