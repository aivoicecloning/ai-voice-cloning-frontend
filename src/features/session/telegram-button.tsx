import { useLocale } from "next-intl";
import { Icon } from "@/components/icons";
import type { StartLogin } from "./login-adapters";
import { site } from "@/lib/site";
import { useSession } from "./session";
import { SignInButton } from "./sign-in-button";
import { useSignIn } from "./use-sign-in";

export function TelegramButton({ start }: { start: StartLogin }) {
  const locale = useLocale();
  const { setSignInError } = useSession();
  const signIn = useSignIn();

  const openWindow = () => start(site.telegramClientId, locale, token => signIn("telegram", token), setSignInError);

  return (
    <SignInButton
      method="telegram"
      script="https://oauth.telegram.org/js/telegram-login.js"
      logo={<Icon name="telegram" />}
      openWindow={openWindow}
    />
  );
}
