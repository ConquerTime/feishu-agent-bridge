import type { ComponentChildren } from 'preact'

// Lucide paths, bundled locally. See THIRD-PARTY-NOTICES.txt.
function StrokeIcon({ size, weight = 1.8, children }: { size: number; weight?: number; children: ComponentChildren }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width={weight}
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
      style="flex-shrink: 0; display: block;"
    >
      {children}
    </svg>
  )
}

export function BotStrokeIcon({ size = 18 }: { size?: number }) {
  return (
    <StrokeIcon size={size}>
      <path d="M12 8V4H8" />
      <rect width="16" height="12" x="4" y="8" rx="2.5" />
      <path d="M2 14h2M20 14h2M15 13v2M9 13v2" />
    </StrokeIcon>
  )
}

export function CheckStrokeIcon({ size = 11 }: { size?: number }) {
  return <StrokeIcon size={size} weight={2.5}><path d="M20 6 9 17l-5-5" /></StrokeIcon>
}

export function PlusStrokeIcon({ size = 16 }: { size?: number }) {
  return <StrokeIcon size={size}><path d="M5 12h14M12 5v14" /></StrokeIcon>
}

export function RefreshStrokeIcon() {
  return (
    <StrokeIcon size={15}>
      <path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" />
      <path d="M21 3v5h-5" />
      <path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" />
      <path d="M8 16H3v5" />
    </StrokeIcon>
  )
}
