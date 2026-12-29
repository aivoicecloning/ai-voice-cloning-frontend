# AI Voice Cloning: open-source voice cloner website

**[Try it online: aivoicecloning.dev](https://aivoicecloning.dev)** · [Use cases](https://aivoicecloning.dev/use-cases) · [Pricing](https://aivoicecloning.dev/pricing) · [Backend repository](https://github.com/aivoicecloning/ai-voice-cloning-backend)

AI Voice Cloning is a voice clone generator that works in the browser: record about 10 seconds of speech, type a text and
get it spoken in the same voice, in the original language or in one of 30. This repository is its website, written with
Next.js, React and Tailwind CSS.

## What the voice cloner can do

- **Connect scripts and assistants.** [REST API and MCP](https://github.com/aivoicecloning/ai-voice-cloning-backend/blob/main/docs/api.md)
  share the studio's voices, recordings and token balance. Manage keys under Account → API keys · MCP.
- **Clone a voice from a short sample.** Record it in the browser or upload MP3, WAV, M4A, OGG, FLAC or WebM; 5 to 30
  seconds are used.
- **Speak other languages.** The text is translated, then spoken in the cloned voice.
- **Work without your own sample.** There are ready voices, a woman's and a man's, in every language.
- **Give you the file.** Listen to the recording and download it as MP3.
- **Start for free.** A new account gets 300 tokens, one token is one character. More come with a
  subscription or a single purchase.

## Where voice cloning helps

[Audiobooks](https://aivoicecloning.dev/use-cases/audiobooks) ·
[Customer support](https://aivoicecloning.dev/use-cases/customer-support) ·
[Video and games](https://aivoicecloning.dev/use-cases/video-and-games) ·
[Personal assistants](https://aivoicecloning.dev/use-cases/assistants) ·
[Blogs and podcasts](https://aivoicecloning.dev/use-cases/content-creators) ·
[Advertising](https://aivoicecloning.dev/use-cases/advertising)

## Supported languages

Arabic, Burmese, Chinese, Danish, Dutch, English, Filipino, Finnish, French, German, Greek, Hebrew, Hindi, Indonesian,
Italian, Japanese, Khmer, Korean, Lao, Malay, Norwegian, Polish, Portuguese, Russian, Spanish, Swahili, Swedish, Thai,
Turkish, Vietnamese.

## Questions

**Is the whole service open source?** The website and the [backend](https://github.com/aivoicecloning/ai-voice-cloning-backend)
are. The speech engine is not included: the backend works with any engine that follows its open contract, and answers with
a test tone until one is connected.

**May I clone someone else's voice?** Only with that person's permission. Copying a voice to deceive people is forbidden
by the [terms](https://aivoicecloning.dev/terms).

**Who can hear a voice sample?** On aivoicecloning.dev it is not shown to other users and is not used to train models. It
is sent to a partner speech service only if you allow that.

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
| `src/features` | Interactive parts, one folder per task: studio, projects, session, pricing, portal and others |
| `src/components` | Shared parts of the interface |
| `src/lib` | API client, loaded data, SEO helpers, small hooks |
| `src/i18n`, `messages` | Languages and all texts |

**Requests to the server:** what has been loaded stays in the browser, `src/lib/queries.ts` says for how long, so moving
around the app asks for nothing. Changes go through `src/lib/library.ts`: each is one request, and its answer updates
what is already loaded.

**Dependencies:** pages use features, features use the shared parts, never the other way round. The order of the
features is in `src/architecture.test.ts`. Components take the narrow contracts of `src/lib/contracts.ts` from
`src/lib/client-services.tsx`, not the API client itself. `pnpm lint` and `pnpm test` check this.

**Add a language:** copy `messages/en` to a new folder, translate it, and name the language in `src/i18n/routing.ts`.
Addresses, the sitemap and links between translations are made from that list.

**Add a use case page:** add its address to `src/lib/use-cases.ts` and its texts to `content.json` of every language.

**Change the terms or a policy:** they are in `legal.json` of every language, twelve of which have only this file
(`src/lib/legal.ts`). Change `LEGAL_VERSION` there too, and in `src/shared/config.ts` of the extension: every order
remembers the version that the buyer has agreed to. The seller and the other details come from the `LEGAL_…` settings;
what is not set is shown as `[LEGAL_SELLER]`.

## Checks

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm build && pnpm test:e2e   # needs Chrome and a running backend
```

## Settings

All of them are read during the build, see [.env.example](.env.example). For Docker they are build arguments.

Visitors sign in with Google (`NEXT_PUBLIC_GOOGLE_CLIENT_ID`), Telegram (`NEXT_PUBLIC_TELEGRAM_CLIENT_ID`) or either of
them; a method without an id is not shown. The id for Telegram is the numeric id of a bot, and the address of the site
must be among its allowed URLs: @BotFather → the bot → Login Widget.

## Licence

[AGPL-3.0](LICENSE)
