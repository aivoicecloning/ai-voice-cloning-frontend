import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { getLocale, getTranslations } from "next-intl/server";
import { card, container, primaryButton } from "@/components/styles";
import { Link } from "@/i18n/navigation";
import { pageMetadata } from "@/lib/seo";
import { site } from "@/lib/site";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("portal");
  return pageMetadata(await getLocale(), "/developers", `REST API · MCP — ${t("connect")}`, t("developers"));
}

const reference = "https://github.com/aivoicecloning/ai-voice-cloning-backend/blob/main/docs/api.md";

function Example({ children }: { children: string }) {
  return (
    <pre dir="ltr" className="mt-4 max-w-full overflow-auto rounded-xl bg-accent-soft p-4 text-left text-sm leading-6">
      <code>{children}</code>
    </pre>
  );
}

export default function DevelopersPage() {
  const t = useTranslations("portal");
  const errors = useTranslations("errors");
  const nav = useTranslations("nav");
  return (
    <article className={`${container} max-w-4xl py-14`}>
      <h1 className="text-4xl font-semibold sm:text-5xl">REST API · MCP</h1>
      <p className="mt-5 max-w-2xl text-lg leading-relaxed">{t("developers")}</p>
      <p className="mt-3 max-w-2xl text-lg leading-relaxed">
        {errors("api_plan_required")}{" "}
        <Link href="/pricing" className="text-accent underline underline-offset-4">{nav("pricing")}</Link>
      </p>
      <Link href="/account/keys" className={`${primaryButton} mt-6`}>{t("keys")}</Link>
      <section className={`${card} mt-10 p-5 sm:p-7`}>
        <h2 className="text-2xl font-semibold">MCP · Streamable HTTP</h2>
        <Example>{`${site.url}/api/mcp
Authorization: Bearer <API_KEY>`}</Example>
        <p className="mt-4 font-mono text-sm leading-7 wrap-anywhere" dir="ltr">
          get_balance · list_languages · list_projects · list_voices · create_speech · get_speech · download_audio ·
          start_voice_training · get_voice_training · cancel_voice_training
        </p>
        <a
          href="https://github.com/aivoicecloning/ai-voice-cloning-mcp"
          className="mt-4 inline-block text-accent underline underline-offset-4"
        >
          MCP server · GitHub
        </a>
      </section>
      <section className={`${card} mt-6 p-5 sm:p-7`}>
        <h2 className="text-2xl font-semibold">REST API · v1</h2>
        <p className="mt-4">{t("readonly")}</p>
        <Example>{`API="${site.url}/api/v1"
AUTH="Authorization: Bearer $AVC_API_KEY"
curl -fsS -H "$AUTH" "$API/voices"`}</Example>
        <p className="mt-5">{t("allowCreate")}</p>
        <Example>{`curl -fsS -H "$AUTH" "$API/speech" \\
  -H "Content-Type: application/json" \\
  -d '{"voiceId":"<VOICE_ID>","text":"Hello"}'

curl -fsS -H "$AUTH" "$API/speech/<ID>"
# status = completed
curl -fsS -H "$AUTH" "$API/speech/<ID>/audio" -o speech.mp3`}</Example>
        <h3 className="mt-6 text-lg font-semibold">Voice training</h3>
        <Example>{`curl -fsS -H "$AUTH" "$API/voices/<VOICE_ID>/training" \
  -F consentConfirmed=true \
  -F "recording=@long-sample.mp3;type=audio/mpeg"

curl -fsS -H "$AUTH" "$API/voices/<VOICE_ID>/training"
curl -fsS -X DELETE -H "$AUTH" "$API/voices/<VOICE_ID>/training"`}</Example>
        <a href={reference} className="mt-5 inline-block text-accent underline underline-offset-4">
          {t("connect")} · GitHub
        </a>
      </section>
    </article>
  );
}
