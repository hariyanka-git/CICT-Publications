// How the About Us book is sized and how its chapters fall onto pages. Pages are
// real pixels at a readable type size, so a smaller window gets more pages, not
// smaller text: blocks are measured in the browser and poured onto pages here.

const PAGE_ASPECT = { min: 0.72, max: 0.9 }
const clamp = (v, a, b) => Math.max(a, Math.min(b, v))

// The page's text area, as fractions of the page (see .bk-body in AboutBook.css).
export const BODY = { x: 0.205, y: 0.175 }

export function bookSize(vw, vh) {
  const single = vw < 820
  if (single) {
    const ph = Math.round(vh - 148)
    const pw = Math.round(Math.min(vw - 34, ph * 0.86))
    return { single, pw, ph, font: clamp(pw / 23, 15, 18), bodyW: Math.round(pw * (1 - BODY.x)), bodyH: Math.round(ph * (1 - BODY.y)) }
  }
  // both pages together take up to 88% of the window, below the toggle and above the arrows
  const maxH = vh - 156
  const maxW = Math.min(vw * 0.88, 1560) / 2
  let ph = maxH
  let pw = Math.min(maxW, ph * PAGE_ASPECT.max)
  if (pw / ph < PAGE_ASPECT.min) ph = pw / PAGE_ASPECT.min
  pw = Math.round(pw)
  ph = Math.round(ph)
  return { single, pw, ph, font: clamp(ph / 46, 14, 19), bodyW: Math.round(pw * (1 - BODY.x)), bodyH: Math.round(ph * (1 - BODY.y)) }
}

const KEEP_WITH_NEXT = new Set(['ribbon', 'heading', 'title', 'crest'])

// One language's blocks for a chapter, as a list of pages. `heightOf` gives each
// block's measured height, by its index in the chapter.
function paginate(blocks, heightOf, bodyH, twoPages) {
  const pages = [[]]
  let used = 0
  const shown = blocks.map((block, index) => ({ block, index })).filter(({ block }) => twoPages || !block.spreadOnly)
  const newPage = () => {
    if (!pages.at(-1).length) return
    pages.push([])
    used = 0
  }
  shown.forEach(({ block, index }, i) => {
    if (block.type === 'break') {
      if (twoPages) newPage()
      return
    }
    const h = heightOf(index)
    if (block.type === 'figure') {
      if (used + h <= bodyH) {
        pages.at(-1).push(block)
        used += h
      }
      return
    }
    // a heading never ends a page on its own
    let need = h
    if (KEEP_WITH_NEXT.has(block.type)) {
      const next = shown[i + 1]
      if (next && next.block.type !== 'break' && next.block.type !== 'figure') need += heightOf(next.index)
    }
    if (used + need > bodyH) newPage()
    pages.at(-1).push(block)
    used += h
  })
  return pages
}

/**
 * The book's openings, in order: { chapter, part, left, right }, where a side is
 * { lang, blocks } or null for a page left blank. With `single` only `right` is used.
 * `mode` is 'both', 'en' or 'ta'. `heights` maps `chapter/lang/index` to pixels.
 */
export function layoutBook(chapters, { mode, single, bodyH, heights }) {
  const views = []
  chapters.forEach((ch, chapter) => {
    const pagesOf = (lang, twoPages) => paginate(ch[lang], (index) => heights.get(`${chapter}/${lang}/${index}`) ?? 0, bodyH, twoPages).map((blocks) => ({ lang, blocks }))
    const add = (left, right) => views.push({ chapter, part: views.filter((v) => v.chapter === chapter).length, left, right })
    if (single) {
      const pages = mode === 'both' ? pagesOf('en', false).concat(pagesOf('ta', false)) : pagesOf(mode, false)
      pages.forEach((page) => add(null, page))
    } else if (mode === 'both') {
      const [en, ta] = [pagesOf('en', false), pagesOf('ta', false)]
      for (let i = 0; i < Math.max(en.length, ta.length); i++) add(en[i] ?? null, ta[i] ?? null)
    } else {
      const pages = pagesOf(mode, true)
      for (let i = 0; i < pages.length; i += 2) add(pages[i], pages[i + 1] ?? null)
    }
  })
  return views
}

// The edges of a page, curving as the paper rises out of the binding: percentages
// of the page, starting at the spine. Shared by the clip and the page block's layers.
const STEPS = 28
export function pageOutline(side, grow = 0, drop = 0) {
  const x = (u) => (side === 'right' ? u * (100 + grow) : 100 - u * (100 + grow))
  const top = (u) => 2.6 * (1 - Math.sin(Math.PI * u ** 0.62)) + 0.5 * u
  const bottom = (u) => 100 - 1.5 * (1 - Math.sin(Math.PI * u ** 0.62)) + drop
  const points = []
  for (let i = 0; i <= STEPS; i++) points.push([x(i / STEPS), top(i / STEPS)])
  for (let i = STEPS; i >= 0; i--) points.push([x(i / STEPS), bottom(i / STEPS)])
  return points
}

const toClip = (points) => `polygon(${points.map(([x, y]) => `${x.toFixed(2)}% ${y.toFixed(2)}%`).join(',')})`
export const PAGE_CLIP = { left: toClip(pageOutline('left')), right: toClip(pageOutline('right')) }
