# Voice cloning website

Website of a voice cloning service: pick or record a voice, enter a text, get it spoken. Next.js, React, Tailwind CSS,
two languages. It needs the backend from the neighbouring repository.

## Run

```bash
cp .env.example .env.local
pnpm install
pnpm dev
```

The site opens at <http://localhost:3000> and sends `/api` to `API_URL`, by default to the backend at
`http://localhost:5080`.

## Structure

| Folder | Contents |
|---|---|
| `src/app/[locale]` | Pages; almost everything is static HTML |
| `src/features` | Interactive parts, one folder per task: studio, session, pricing, analytics, admin |
| `src/components` | Shared parts of the interface |
| `src/lib` | API client, SEO helpers, small hooks |
| `src/i18n`, `messages` | Languages and all texts |

**Add a language:** copy `messages/en` to a new folder, translate it, and list the language in `src/i18n/routing.ts`.
Addresses, the sitemap and links between translations are made from that list.

**Add a use case page:** add its address to `src/lib/use-cases.ts` and its texts to `content.json` of every language.

## Checks

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm build && pnpm test:e2e   # needs Chrome and a running backend
```

## Settings

All of them are read during the build, see [.env.example](.env.example). For Docker they are build arguments.

## Licence

[AGPL-3.0](LICENSE)
