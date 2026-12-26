"use client";

import { useTranslations } from "next-intl";
import { withStorage } from "@/lib/storage";
import { THEME_KEY } from "@/lib/theme";
import { Icon } from "./icons";
import { iconButton } from "./styles";



export function ThemeToggle() {
  const t = useTranslations("nav");

  function toggle() {
    const root = document.documentElement;
    const theme = root.dataset.theme === "dark" ? "light" : "dark";
    root.dataset.theme = theme;
    withStorage(() => localStorage.setItem(THEME_KEY, theme), undefined);
  }

  return (
    <button type="button" onClick={toggle} aria-label={t("theme")} title={t("theme")} className={iconButton}>
      <Icon name="theme" />
    </button>
  );
}
