/** Content of the home page. Add a new entry to PRODUCTS when a new product (micro-frontend) is added. */

export interface TechGroup {
  /** "next" = frontend made with Generative AI, "stream" = hand-crafted backend, "cloud" = cloud & data */
  kind: 'next' | 'stream' | 'cloud';
  title: string;
  items: string[];
}

export interface Product {
  name: string;
  icon: string;
  tagline: string;
  description: string;
  features: string[];
  /** Path of the data, from the browser to the database */
  flow: string[];
  stack: TechGroup[];
  link: string;
  apiDocs?: string;
}

export const SCORE_MANAGER: Product = {
  name: 'Score Manager',
  icon: '🏆',
  tagline: 'Real-time leaderboards for games, served from the cloud',
  description:
    'Players submit their scores and Score Manager ranks them instantly: every game gets its live top 10, ' +
    'plus your personal best when you are not in it. Every single score is stored, so the data keeps growing ' +
    'with the players.',
  features: [
    'Live top 10 per game, plus your personal best',
    'Instant score submission: every result is stored, never overwritten',
    'Built-in rate limiting: 1 leaderboard request every 10 s per caller',
    'Public REST API documented with OpenAPI / Swagger',
  ],
  flow: ['Angular micro-frontend', 'Spring Boot on Google Cloud Run (logs & metrics)', 'Cloud database'],
  stack: [
    {
      kind: 'next',
      title: 'Next · frontend, made with Generative AI',
      items: ['Angular 22', 'TypeScript 6', 'Native Federation v4', 'Signals', 'Vitest'],
    },
    {
      kind: 'stream',
      title: 'Stream · backend, hand-crafted',
      items: [
        'Java 27',
        'Spring Boot 4.2',
        'Spring Data',
        'Spring AOP',
        'Bean Validation',
        'MapStruct',
        'Lombok',
        'springdoc OpenAPI',
        'JUnit 5',
        'Testcontainers',
      ],
    },
    {
      kind: 'cloud',
      title: 'Cloud & data',
      items: ['Google Cloud Run', 'Cloud Logging & Monitoring', 'Scalable cloud database', 'Docker', 'GitHub Actions CI'],
    },
  ],
  link: '/score-manager',
  apiDocs: 'https://score-manager-791045478622.europe-west1.run.app/swagger-ui.html',
};

export const PRODUCTS: Product[] = [SCORE_MANAGER];
