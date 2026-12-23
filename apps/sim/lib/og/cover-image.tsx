// Modified for Vise branding.
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import type { CSSProperties } from 'react'
import { ImageResponse } from 'next/og'
import { parse as parseFont } from 'opentype.js'

/**
 * The brandbook cover template, rendered on demand.
 *
 * One template backs every social card the site generates: light gray field,
 * the Vise wordmark top-left, a diagonal open arrow top-right, and the title
 * set large at the bottom-left. Docs pages render it at the edge
 * (`apps/docs/app/api/og/route.tsx`); this is the Node rendering, for
 * `apps/sim` routes that resolve their title per request.
 */

const COVER_WIDTH = 1200
const COVER_HEIGHT = 675

/** Exact hex from a vector trace of the reference cover template, not an estimate off compressed JPEG pixels. */
const INK_COLOR = '#515151'
const BACKGROUND_COLOR = '#c1c1c1'
/** The title's ink, dropped back so a secondary line reads as caption rather than headline. */
const MUTED_INK_COLOR = 'rgba(81, 81, 81, 0.72)'

/** Tried largest-first; the first size whose title wraps within `COVER_MAX_TITLE_LINES` wins. */
const TITLE_FONT_SIZES = [110, 96, 85] as const
const SUBTITLE_FONT_SIZE = 30
/**
 * How far the title is nudged down to swallow the invisible leading Satori
 * adds below its last line instead of splitting it evenly.
 */
const TITLE_LEADING_NUDGE = 14
/** Intended optical gap between the title's baseline row and the caption. */
const CAPTION_GAP = 18
const ELLIPSIS = '\u2026'
/** Width the title and its caption are laid out into, leaving the right third of the card open. */
export const COVER_TITLE_BOX_WIDTH = 1020
/**
 * Titles here are file names a viewer chose, so nothing upstream bounds their
 * length. Past three lines the block runs off the bottom of the fixed canvas
 * and reads as a paragraph rather than a headline, so the layout steps the
 * type down and then truncates rather than growing.
 */
export const COVER_MAX_TITLE_LINES = 3
/**
 * Captions run from one-line provenance up to a full catalog description, so
 * they wrap — but two lines is the ceiling. A third turns the block into a
 * paragraph competing with the title for the eye, which is the balance the
 * reference template is built around.
 */
export const COVER_MAX_CAPTION_LINES = 2

/**
 * Geist Medium (weight 500, SIL Open Font License, see `geist-LICENSE.txt` beside it), as
 * a plain TTF — Satori (the renderer behind `ImageResponse`) parses neither
 * WOFF2 nor variable fonts.
 *
 * Read once at module scope, per Next's `ImageResponse` guidance, from
 * `public/` so it needs no `outputFileTracingIncludes` entry:
 * `docker/app.Dockerfile` copies that directory into the runner, which
 * per-request cards need since they render outside the build. `process.cwd()`
 * is the app directory in every environment this runs in — Next's generated
 * standalone `server.js` opens with `process.chdir(__dirname)`, and that file
 * ships beside `public/`.
 *
 * Read from the repo rather than fetched, because a fetch that returns nothing
 * throws "No fonts are loaded" out of Satori and takes the whole build down on
 * whichever page happens to be rendering. That was not hypothetical: the
 * retired landing card fetched two Google Fonts weights subsetted per page via
 * `&text=`, a URL no cache can reuse, across `integrations/[slug]` alone at 237
 * pages — several hundred uncacheable requests to one host from one CI egress
 * IP, in parallel across build workers.
 */
const titleFont = await readFile(
  join(process.cwd(), 'public', 'brand', 'fonts', 'Geist-Medium.ttf')
)

/**
 * Real advance widths for the font we actually render with.
 *
 * An average-glyph-width estimate is not good enough here. File names are
 * whatever a viewer named them: a caps-heavy or wide-glyph name runs far past
 * the average and clips off the fixed canvas, while a narrow one wraps early
 * for no reason. Measuring against the same font Satori is handed makes the
 * two agree by construction — including for glyphs Geist has no coverage for
 * (CJK, emoji), which measure and render at the same notdef advance because
 * this is the only font in the `fonts` array.
 *
 * The docs route falls back to an estimate only because the edge runtime has
 * no filesystem.
 */
const titleFontMetrics = parseFont(
  titleFont.buffer.slice(
    titleFont.byteOffset,
    titleFont.byteOffset + titleFont.byteLength
  ) as ArrayBuffer
)

const CONTAINER_STYLE = {
  height: '100%',
  width: '100%',
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'space-between',
  padding: '26px',
  background: BACKGROUND_COLOR,
  fontFamily: 'Geist',
} satisfies CSSProperties
const HEADER_STYLE = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'flex-start',
  width: '100%',
} satisfies CSSProperties
const FOOTER_STYLE = {
  display: 'flex',
  flexDirection: 'column',
  width: `${COVER_TITLE_BOX_WIDTH}px`,
} satisfies CSSProperties
const TITLE_STYLE = {
  display: 'flex',
  flexDirection: 'column',
  fontWeight: 500,
  color: INK_COLOR,
  lineHeight: 1.1,
  /**
   * Compensates for Satori adding extra invisible leading below the last line
   * instead of splitting it evenly. It belongs on the title block, not on the
   * footer: on the footer it would drag the caption toward the bottom padding
   * too, and the caption has no such leading to correct for.
   */
  transform: `translateY(${TITLE_LEADING_NUDGE}px)`,
} satisfies CSSProperties
const SUBTITLE_STYLE = {
  display: 'flex',
  flexDirection: 'column',
  /**
   * The nudge is a transform, so it moves the title visually without moving
   * its layout box — the caption stays put while the title descends into the
   * gap. Adding it back here restores `CAPTION_GAP` as the gap actually seen.
   * The footer is bottom-anchored, so this lifts the title rather than pushing
   * the caption into the bottom padding.
   */
  marginTop: CAPTION_GAP + TITLE_LEADING_NUDGE,
  fontSize: SUBTITLE_FONT_SIZE,
  fontWeight: 500,
  color: MUTED_INK_COLOR,
  lineHeight: 1.2,
} satisfies CSSProperties

/** Whether `text` fits the title box at `fontSize`, by the font's real advance widths. */
function fits(text: string, fontSize: number): boolean {
  return titleFontMetrics.getAdvanceWidth(text, fontSize) <= COVER_TITLE_BOX_WIDTH
}

/** Trims `text` from the right until it plus an ellipsis fits the title box at `fontSize`. */
function withEllipsis(text: string, fontSize: number): string {
  let kept = text
  while (kept && !fits(kept + ELLIPSIS, fontSize)) {
    kept = kept.slice(0, -1)
  }
  return kept + ELLIPSIS
}

/** Greedily packs `pieces` into chunks that each fit the title box at `fontSize`. */
function packChunks(pieces: string[], fontSize: number): string[] {
  const chunks: string[] = []
  let chunk = ''

  for (const piece of pieces) {
    const candidate = chunk + piece
    if (!fits(candidate, fontSize) && chunk) {
      chunks.push(chunk)
      chunk = piece
    } else {
      chunk = candidate
    }
  }
  if (chunk) chunks.push(chunk)

  return chunks
}

/**
 * Splits a single word wider than the title box into chunks that each fit.
 *
 * Hyphens are tried first because that is where a reader expects a compound to
 * break, and the trailing hyphen stays on the upper line. A chunk with no
 * usable hyphen falls back to a character-level split — which file names, the
 * titles this renders, reach constantly.
 */
function splitOversizedWord(word: string, fontSize: number): string[] {
  const afterHyphens = packChunks(word.split(/(?<=-)/), fontSize)

  return afterHyphens.flatMap((chunk) =>
    fits(chunk, fontSize) ? [chunk] : packChunks([...chunk], fontSize)
  )
}

/**
 * Greedily packs words into lines that fit `COVER_TITLE_BOX_WIDTH` at
 * `fontSize`, joining them with U+00A0 rather than a plain space.
 *
 * Satori has a text-measurement bug where the first plain space (U+0020) in a
 * text node renders at roughly double width; a non-breaking space measures
 * correctly and reads identically at these sizes, so this sidesteps the bug
 * rather than fighting Satori's own line-wrapping, which is disabled here
 * since lines arrive pre-split. The U+00A0 goes in as the line is packed, so
 * what gets measured is exactly what gets rendered.
 */
function wrapLines(text: string, fontSize: number): string[] {
  const lines: string[] = []
  let current = ''

  for (const word of text.split(' ')) {
    if (!fits(word, fontSize)) {
      if (current) {
        lines.push(current)
        current = ''
      }
      const chunks = splitOversizedWord(word, fontSize)
      lines.push(...chunks.slice(0, -1))
      current = chunks[chunks.length - 1] ?? ''
      continue
    }

    const candidate = current ? `${current}\u00a0${word}` : word
    if (!fits(candidate, fontSize) && current) {
      lines.push(current)
      current = word
    } else {
      current = candidate
    }
  }
  if (current) lines.push(current)

  return lines
}

/** "sim" wordmark, no icon — the brandbook wordmark geometry the docs navbar and library covers use. */
function SimWordmark() {
  return (
    <svg width='152' height='57' viewBox='0 0 91 34' fill={INK_COLOR}>
      <path d='M0 2H7.6L16.2 26.1L24.8 2H32.3L20.1 33.6H12.1Z M11.3 2H21L16.15 15.2Z' />
      <path d='M34.3 10.2H40.9V33.6H34.3Z M33.9 4.1A3.7 3.7 0 1 1 41.3 4.1A3.7 3.7 0 1 1 33.9 4.1Z' />
      <path d='M64.7 16.9H58.6C58.3 15.1 56.8 14 54.2 14C51.9 14 50.5 15 50.5 16.4C50.5 17.7 51.6 18.3 54 18.9L58.1 19.7C63.1 20.7 65.3 22.7 65.3 26.4C65.3 31.2 61.1 34 54.5 34C47.9 34 44 31.1 43.6 26.2H50C50.4 28.4 52 29.5 54.7 29.5C57.2 29.5 58.8 28.5 58.8 27C58.8 25.7 57.7 25 55.2 24.5L51.1 23.6C46.3 22.6 44.1 20.5 44.1 16.9C44.1 12.4 48.2 9.6 54.3 9.6C60.5 9.6 64.4 12.4 64.7 16.9Z' />
      <path d='M90.4 23.6H73.6C73.8 27.1 76 29.2 79.3 29.2C81.7 29.2 83.4 28.1 84 26.5H90.1C89 31.1 84.8 34 79.2 34C71.8 34 67 29.2 67 21.9C67 14.6 71.8 9.6 79 9.6C86.2 9.6 90.4 14.4 90.4 21.9Z M73.6 19.4H84.1C83.9 16.5 81.9 14.4 79 14.4C76.1 14.4 74.1 16.3 73.6 19.4Z' />
    </svg>
  )
}

/** Diagonal "open" arrow, top-right — square caps and a miter join to match the reference's sharp corners. */
function CornerArrow() {
  return (
    <svg width='58' height='58' viewBox='0 0 24 24' fill='none'>
      <path
        d='M2 22 22 2M22 2H12M22 2V12'
        stroke={INK_COLOR}
        strokeWidth={3.6}
        strokeLinecap='square'
        strokeLinejoin='miter'
      />
    </svg>
  )
}

export const COVER_OG_SIZE = { width: COVER_WIDTH, height: COVER_HEIGHT } as const

interface CoverOgImageProps {
  title: string
  /** Optional caption under the title — provenance, a description, a byline. */
  subtitle?: string
}

interface CoverLayout {
  fontSize: number
  lines: string[]
  subtitleLines: string[]
}

/**
 * Largest type size at which the title fits `COVER_MAX_TITLE_LINES`, with the
 * overflow truncated at the smallest step, and the caption wrapped to at most
 * `COVER_MAX_CAPTION_LINES`.
 *
 * Separate from the render so the bound is assertable: every string this
 * returns has to sit inside the fixed canvas, and on the shared-file card both
 * inputs — a file name and a workspace/owner pair — are supplied by whoever
 * created the share.
 */
export function layoutCover({ title, subtitle }: CoverOgImageProps): CoverLayout {
  const smallest = TITLE_FONT_SIZES[TITLE_FONT_SIZES.length - 1]
  let fontSize = smallest
  let lines: string[] = []

  for (const step of TITLE_FONT_SIZES) {
    fontSize = step
    lines = wrapLines(title, step)
    if (lines.length <= COVER_MAX_TITLE_LINES) break
  }

  if (lines.length > COVER_MAX_TITLE_LINES) {
    lines = lines.slice(0, COVER_MAX_TITLE_LINES)
    lines[lines.length - 1] = withEllipsis(lines[lines.length - 1], smallest)
  }

  return { fontSize, lines, subtitleLines: subtitle ? layoutCaption(subtitle) : [] }
}

/**
 * Wraps a caption to at most `COVER_MAX_CAPTION_LINES`, ellipsizing the last
 * line if it still overruns. The lines have to be pre-split here for the same
 * reason the title's are: packing them with U+00A0 leaves Satori no break
 * opportunity, so an unsplit caption would run straight off the right edge
 * rather than wrapping.
 */
function layoutCaption(subtitle: string): string[] {
  const lines = wrapLines(subtitle, SUBTITLE_FONT_SIZE)
  if (lines.length <= COVER_MAX_CAPTION_LINES) return lines

  const kept = lines.slice(0, COVER_MAX_CAPTION_LINES)
  kept[kept.length - 1] = withEllipsis(kept[kept.length - 1], SUBTITLE_FONT_SIZE)
  return kept
}

/** Renders the brandbook cover template for a single title. */
export function createCoverOgImage(props: CoverOgImageProps) {
  const { fontSize, lines, subtitleLines } = layoutCover(props)

  return new ImageResponse(
    <div style={CONTAINER_STYLE}>
      <div style={HEADER_STYLE}>
        <SimWordmark />
        <CornerArrow />
      </div>

      <div style={FOOTER_STYLE}>
        <div style={{ ...TITLE_STYLE, fontSize }}>
          {lines.map((line, index) => (
            <span key={index}>{line}</span>
          ))}
        </div>
        {subtitleLines.length > 0 ? (
          <div style={SUBTITLE_STYLE}>
            {subtitleLines.map((line, index) => (
              <span key={index}>{line}</span>
            ))}
          </div>
        ) : null}
      </div>
    </div>,
    {
      ...COVER_OG_SIZE,
      fonts: [{ name: 'Geist', data: titleFont, style: 'normal' as const, weight: 500 as const }],
    }
  )
}
