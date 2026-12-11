import { Fragment } from 'react'

/** Renders lesson text, turning `backtick spans` into inline code chips. */
export function RichText({ text }: { text: string }) {
  const parts = text.split(/(`[^`]+`)/g)
  return (
    <>
      {parts.map((part, i) =>
        part.startsWith('`') && part.endsWith('`') && part.length > 2 ? (
          // biome-ignore lint/suspicious/noArrayIndexKey: static split of immutable text
          <code key={i} className="inline-code">
            {part.slice(1, -1)}
          </code>
        ) : (
          // biome-ignore lint/suspicious/noArrayIndexKey: static split of immutable text
          <Fragment key={i}>{part}</Fragment>
        ),
      )}
    </>
  )
}

/** Plain-text version for meta tags and structured data. */
export function plainText(text: string): string {
  return text.replace(/`([^`]+)`/g, '$1')
}
