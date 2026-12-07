/** A live dashboard or another monitoring tool of a product, open to everyone. */
export interface MonitoringLink {
  /** Tool that serves the page, shown as a badge (e.g. Grafana) */
  tool: string;
  label: string;
  description: string;
  url: string;
}

export interface MonitoredProduct {
  name: string;
  icon: string;
  description: string;
  /** What the dashboards show for this product */
  signals: string[];
  links: MonitoringLink[];
}

/**
 * Products and their public monitoring pages. Add an entry when a new product is monitored,
 * or a link when a product gets a new dashboard or tool.
 */
export const MONITORED_PRODUCTS: MonitoredProduct[] = [
  {
    name: 'Score Manager',
    icon: '🏆',
    description: 'The Spring Boot REST API behind the leaderboards, running on Google Cloud Run with a MongoDB Atlas database.',
    signals: [
      'Traffic, errors and rate limiting (HTTP 429) per endpoint',
      'Latency: p50, p95, p99 and the slowest request per endpoint',
      'MongoDB driver: command duration and connection pool',
      'JVM: heap, CPU, garbage collection and threads',
    ],
    links: [
      {
        tool: 'Grafana',
        label: 'Live metrics dashboard',
        description: 'Public and read-only: no login needed.',
        url: 'https://mightycab57.grafana.net/public-dashboards/5832dadbf77d449999577bcacc10faa3',
      },
    ],
  },
];
