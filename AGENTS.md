<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Границы проекта для всех ИИ-агентов

- Работайте только внутри `E:\Projects\VoiceCloning\code`. Это правило распространяется на всех агентов, автоматизации, вспомогательные скрипты и делегированную работу.
- Без предварительного явного разрешения пользователя не просматривайте, не ищите, не копируйте, не создавайте, не изменяйте, не перемещайте и не удаляйте файлы и каталоги за пределами этой папки. Это касается и корня диска, и временных каталогов системы. Техническая возможность доступа не означает разрешения.
- Отчёты и журналы сохраняйте в `audit/<проект>/` внутри указанного корня. Временные копии и служебные файлы создавайте внутри проекта в отдельной папке задачи. Не добавляйте их в коммиты с исходным кодом.
- Перед файловыми операциями проверяйте абсолютные пути источника и назначения с учётом `..`, символических ссылок и junction. Не обходите границу через ссылки, другие процессы или инструменты. При удалении затрагивайте только проверенные собственные артефакты задачи.
- Если работа требует выхода за границу, остановите зависимое действие. Сначала назовите пользователю точный путь, операцию и причину. Получите явное разрешение именно на эту операцию. Разовое разрешение не меняет границ проекта.
