const PATHS = {
  play: "M8 5.5v13l10.5-6.5z",
  pause: "M8 5v14M16 5v14",
  microphone: "M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3ZM5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21",
  text: "M5 7.500V5h14v2.500M12 5v14M9.500 19h5",
  upload: "M12 16V4M7 9l5-5 5 5M4 16v4h16v-4",
  download: "M12 4v12M7 11l5 5 5-5M4 20h16",
  trash: "M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13",
  close: "M6 6l12 12M18 6 6 18",
  menu: "M4 7h16M4 12h16M4 17h16",
  user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4 20c1-4 4-5.5 8-5.5s7 1.5 8 5.5",
  theme: "M12 3a9 9 0 1 0 0 18ZM12 3a9 9 0 0 1 0 18",
  plus: "M12 5v14M5 12h14",
  edit: "M4 20h4L19 9l-4-4L4 16zM13 7l4 4",
  chevron: "M6 9.5l6 6 6-6",
  telegram: "M21 4 3 11l6 2.5L18 19ZM21 4 9 13.5V20l3.5-4",
  token: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM8.5 10.5v3M12 8v8M15.5 10.5v3",
  card: "M5 5.5h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2ZM3 10h18M7 14.5h3",
  search: "M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13ZM15.5 15.5 20 20",
  train: "M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8ZM19 16v5M16.5 18.5h5",
  save: "M5 12.5l4.5 4.5L19 7.5",
  more: "M12 5v.01M12 12v.01M12 19v.01",
  triangle: "M12 8l6.5 9h-13z",
  arrow: "M5 12h14M13 6l6 6-6 6",
  reload: "M19 12a7 7 0 1 1-2.2-5.1M19 4v4.5h-4.5",
  puzzle:
    "M10 4.8a2 2 0 1 1 4 0V6h3.5A1.5 1.5 0 0 1 19 7.5V11h.8a2 2 0 1 1 0 4H19v3.5a1.5 1.5 0 0 1-1.5 1.5H14v-1a2 2 0 1 0-4 0v1H6.5A1.5 1.5 0 0 1 5 18.500V15h-.8a2 2 0 1 1 0-4H5V7.500A1.5 1.5 0 0 1 6.5 6H10Z",
  panel: "M6 4.500h12a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-11a2 2 0 0 1 2-2ZM15 4.500v15",
  pin: "M8.5 4h7l-1 6.5 3 2.500v2h-11v-2l3-2.500ZM12 15v6",
  settings: "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.600l2.1 2.100M16.3 16.300l2.1 2.100M5.6 18.400l2.1-2.100M16.3 7.700l2.1-2.1",
};

const FILLED = new Set<keyof typeof PATHS>(["play", "puzzle", "pin"]);

export function Icon({ name, className = "size-5" }: { name: keyof typeof PATHS; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={`shrink-0 ${className}`}
      fill={FILLED.has(name) ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d={PATHS[name]} />
    </svg>
  );
}
