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
    summary: 'How I made ScalarDB and ScalarDL docs easier for people and AI agents to use.',
  },
  {
    title: 'Yen Lens',
    to: 'https://yenlens.080f53.com/',
    summary: 'Compare what a purchase in Japan costs relative to monthly take-home pay.',
  },
  {
    title: 'ScalarDB and ScalarDL docs platform',
    to: 'https://medium.com/scalar-engineering/migrating-the-scalardb-and-scalardl-docs-sites-from-jekyll-to-docusaurus-cc900ef7dedf',
    summary: 'Versioned documentation, navigation, and contributions to the product repositories.',
  },
  {
    title: 'EcoFootprint',
    to: 'https://gitlab.com/josh-wong/eco-footprint',
    summary: 'A local tool for estimating the electricity and water use of AI coding sessions.',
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
  useBrokenLinks().collectAnchor('connect');
  return (
    <Layout
      title={translate({message: 'Documentation, content strategy, & AI-driven development'})}
      description={translate({
        message: 'Josh Wong is a senior technical writer and content strategist in Fujisawa, Kanagawa, Japan. Selected work in developer documentation, content strategy, and AI-driven development.',
      })}>
      <main className="container">
        <header className={styles.hero}>
          <Heading as="h1" className={styles.headline}>
            <Translate>Developer documentation.</Translate>
            <br />
            <Translate>Content strategy.</Translate>
            <br />
            <Translate>AI-driven development.</Translate>
          </Heading>
          <p className={styles.intro}>
            <Translate>
              My name is Josh Wong, and I'm a senior technical writer and content strategist in Fujisawa, Kanagawa, Japan. I plan, write, and maintain developer documentation, build the tooling behind it, and make it easier for AI tools to find and understand the content. I also use AI to build related features and automate workflows. Outside of work, I develop independent projects like Yen Lens and EcoFootprint.
            </Translate>
          </p>
          <div className={styles.actions}>
            <Link className={styles.action} to="/portfolio/">
              <Translate>Browse all work</Translate>
            </Link>
          </div>
          <p className={styles.connect} id="connect">
            <Translate>Connect with me on</Translate>{' '}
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
            The name 080f53 comes from a dark blue-violet hex color that I like. Because the name is unique, it was easier to get a domain name for it.
          </Translate>{' '}
          <Link to="https://www.youtube.com/watch?v=LJt8iPnxnmQ">
            <Translate>Check out my guest appearance on the "Life + Data" podcast.</Translate>
          </Link>
        </p>
      </main>
    </Layout>
  );
}
