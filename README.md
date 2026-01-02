## Autopilot Video Orders

Autopilot Video Orders is a dashboard for scheduling, tracking, and completing batch video requests. Each order renders sequentially—one video at a time—until the entire batch is delivered.

### Features
- Create video orders with briefs, templates, and batch sizes.
- Automatic FIFO queue that renders videos one-by-one.
- Real-time activity feed and per-video status timelines.
- Metrics for active orders, queue length, and delivered videos.

### Tech Stack
- [Next.js App Router](https://nextjs.org/docs/app)
- React, TypeScript, Tailwind CSS

### Local Development

```bash
npm install
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000) to use the dashboard.

### Production Build

```bash
npm run build
npm run start
```

### Deployment

Deploy to Vercel with:

```bash
vercel deploy --prod --yes --token $VERCEL_TOKEN --name agentic-f46c5420
```
