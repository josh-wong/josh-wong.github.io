import Link from '@docusaurus/Link';
import useBrokenLinks from '@docusaurus/useBrokenLinks';
import Translate, {translate} from '@docusaurus/Translate';
import Heading from '@theme/Heading';
import Layout from '@theme/Layout';
import styles from './index.module.css';

const featured = [
  {
    title: translate({message: 'AI access to Scalar docs'}),
    to: 'https://medium.com/scalar-engineering/going-ai-native-to-enhance-how-humans-and-agents-access-scalardb-and-scalardl-docs-fb7dbb0d304b',
    summary: translate({
      message: 'How I made ScalarDB and ScalarDL docs easier for people and AI agents to use.',
    }),
  },
  {
    title: translate({message: 'Yen Lens'}),
    to: 'https://yenlens.080f53.com/',
    summary: translate({
      message: 'Compare what a purchase in Japan costs relative to monthly take-home pay.',
    }),
  },
  {
    title: translate({message: 'ScalarDB and ScalarDL docs platform'}),
    to: 'https://medium.com/scalar-engineering/migrating-the-scalardb-and-scalardl-docs-sites-from-jekyll-to-docusaurus-cc900ef7dedf',
    summary: translate({
      message: 'Versioned documentation, navigation, and contributions to the product repositories.',
    }),
  },
  {
    title: translate({message: 'EcoFootprint'}),
    to: 'https://gitlab.com/josh-wong/eco-footprint',
    summary: translate({
      message: 'A local tool for estimating the electricity and water use of AI coding sessions.',
    }),
  },
];

export default function Home() {
  // Docusaurus only registers heading ids, so register this plain id for the cookie policy link.
  useBrokenLinks().collectAnchor('connect');
  return (
    <Layout
      title={translate({message: 'Documentation, content strategy, and AI-driven product development'})}
      description={translate({
        message: 'Josh Wong is a senior technical writer and content strategist in Fujisawa, Kanagawa, Japan. Selected work in developer documentation, content strategy, and AI-driven product development.',
      })}>
      <main className="container">
        <header className={styles.hero}>
          <Heading as="h1" className={styles.headline}>
            <Translate>Developer documentation.</Translate>
            <br />
            <Translate>Content strategy.</Translate>
            <br />
            <Translate>AI-driven product development.</Translate>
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
            <Link to="https://www.linkedin.com/in/wongjoshua/">
              <Translate>View LinkedIn profile</Translate>
            </Link>
          </div>
          <p className={styles.connect} id="connect">
            <Translate
              values={{
                github: <Link to="https://github.com/josh-wong">GitHub</Link>,
                gitlab: <Link to="https://gitlab.com/josh-wong">GitLab</Link>,
                bandcamp: <Link to="https://bandcamp.com/080f53">Bandcamp</Link>,
              }}>
              {'Connect with me on {github}, {gitlab}, or {bandcamp}.'}
            </Translate>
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
          <Translate
            values={{
              colorLink: (
                <Link to="https://encycolorpedia.com/080f53">
                  <Translate>dark blue-violet hex color</Translate>
                </Link>
              ),
              podcastLink: (
                <Link to="https://www.youtube.com/watch?v=LJt8iPnxnmQ">
                  <Translate>Check out my guest appearance on the "Life + Data" podcast.</Translate>
                </Link>
              ),
            }}>
            {'The name 080f53 comes from a {colorLink} that I like. Because the name is unique, it was easier to get a domain name for it. {podcastLink}'}
          </Translate>
        </p>
      </main>
    </Layout>
  );
}
