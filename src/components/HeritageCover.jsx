import './HeritageCover.css'

// The heritage cover the Publications room draws for every title: the category's
// colours inside a double gold rule, the national emblem, the category, the title
// and the catalogue number. The Books room shows it for titles that have no cover
// scan; the 3D shelf paints the same design (textures.js, drawHeritageCover).

const TAMIL = /[஀-௿]/

/** `book`: { no, categoryId, categoryEn, title, titleTa }. */
export default function HeritageCover({ book, className = '' }) {
  const title = book.titleTa && !book.title ? book.titleTa : (book.title ?? book.titleTa ?? '')
  return (
    <span className={`hc is-${book.categoryId ?? 'room'} ${className}`} aria-hidden="true">
      <span className="hc-emblem" />
      {book.categoryEn && <span className="hc-cat">{book.categoryEn}</span>}
      <span className="hc-title" lang={TAMIL.test(title) ? 'ta' : undefined}>
        {title}
      </span>
      {book.no && <span className="hc-no">#{book.no}</span>}
    </span>
  )
}
