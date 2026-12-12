# System Design Course

A free, interactive system design course: 126 short lessons in 16 units, from caching, replication,
sharding, queues, storage, APIs, resilience and distributed data to database internals, consensus,
event logs, stream processing, location, real-time features and media. Every lesson follows
Dashbite, a fictional food-delivery company, through the decisions and incidents that come with
growth.

The site is fully static. Progress (completed lessons) and the theme are stored in
`localStorage`; there are no accounts and no backend.

## Pages

| Path                    | What it is                                                | Indexed                |
| ----------------------- | --------------------------------------------------------- | ---------------------- |
| `/`                     | Track map with every unit and lesson                      | yes                    |
| `/{unit}/{lesson}`      | Lesson overview: summary, what you'll learn, start button | yes                    |
| `/{unit}/{lesson}/play` | Interactive lesson player                                 | no (`noindex, follow`) |

## Development

Requires Node 24+ and pnpm.

```sh
pnpm install
pnpm dev        # http://localhost:3000
pnpm check      # lint, typecheck, tests
pnpm build      # prerender every page to dist/client
pnpm preview
```

Run `CONTENT_STRICT=1 pnpm test` to fail on any lesson listed in `content/track.json` that has
no file yet.

## Content

- `content/track.json` lists units and lessons in order: slug, title, kind
  (`lesson`, `incident` or `checkpoint`), screen count and icon.
- `content/lessons/{unit}/{lesson}.json` holds a lesson's description, overview paragraphs and
  screens.
- `src/content/schema.ts` defines every screen type (concept, choice, true/false, multi, sort,
  order, wire, build, match, recap) and visual template with Zod. `tests/content.test.ts`
  validates all lessons against it, plus rules such as screen counts, a closing recap, known
  icons and code lines that fit a phone screen.

## Deployment

The repo deploys to Vercel as a static site; `vercel.json` sets the build command, output
directory (`dist/client`) and clean URLs. `pnpm build` also writes `sitemap.xml` and
`robots.txt`.

Environment variables (see `.env.example`):

- `VITE_SITE_URL`: canonical origin for canonical tags, Open Graph, JSON-LD and the sitemap.
- `BASE_PATH`: serve under a sub-path instead of `/`.

## License

Code: [MIT](LICENSE). Lesson content in `content/`: [CC BY-NC 4.0](content/LICENSE).
