// Modified for Vise branding.
/** Vise wordmark outlines. */
const WORDMARK_VIEW_BOX = { width: 91, height: 34 } as const

/** Glyph outlines, drawn in `WORDMARK_VIEW_BOX` coordinates. */
const WORDMARK_PATHS: readonly string[] = [
  'M0 2H7.6L16.2 26.1L24.8 2H32.3L20.1 33.6H12.1Z M11.3 2H21L16.15 15.2Z',
  'M34.3 10.2H40.9V33.6H34.3Z M33.9 4.1A3.7 3.7 0 1 1 41.3 4.1A3.7 3.7 0 1 1 33.9 4.1Z',
  'M64.7 16.9H58.6C58.3 15.1 56.8 14 54.2 14C51.9 14 50.5 15 50.5 16.4C50.5 17.7 51.6 18.3 54 18.9L58.1 19.7C63.1 20.7 65.3 22.7 65.3 26.4C65.3 31.2 61.1 34 54.5 34C47.9 34 44 31.1 43.6 26.2H50C50.4 28.4 52 29.5 54.7 29.5C57.2 29.5 58.8 28.5 58.8 27C58.8 25.7 57.7 25 55.2 24.5L51.1 23.6C46.3 22.6 44.1 20.5 44.1 16.9C44.1 12.4 48.2 9.6 54.3 9.6C60.5 9.6 64.4 12.4 64.7 16.9Z',
  'M90.4 23.6H73.6C73.8 27.1 76 29.2 79.3 29.2C81.7 29.2 83.4 28.1 84 26.5H90.1C89 31.1 84.8 34 79.2 34C71.8 34 67 29.2 67 21.9C67 14.6 71.8 9.6 79 9.6C86.2 9.6 90.4 14.4 90.4 21.9Z M73.6 19.4H84.1C83.9 16.5 81.9 14.4 79 14.4C76.1 14.4 74.1 16.3 73.6 19.4Z',
]

/** Brand-guide outlines, rendered with Auth-owned size and ink. */
export function AuthWordmark() {
  return (
    <svg
      width='51'
      height='19'
      viewBox={`0 0 ${WORDMARK_VIEW_BOX.width} ${WORDMARK_VIEW_BOX.height}`}
      aria-hidden='true'
      fill='currentColor'
    >
      {WORDMARK_PATHS.map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  )
}
