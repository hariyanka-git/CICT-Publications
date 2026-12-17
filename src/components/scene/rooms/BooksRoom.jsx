import { useEffect, useMemo, useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { useCursor } from '@react-three/drei'
import * as THREE from 'three'
import BookShelves from './BookShelves'
import RoomDecor from './RoomDecor'
import { RoomShell } from './shared'
import { drawHeritageCover, glowTexture, shelfHeaderTextTexture } from '../textures'
import { formatPrice, usePublications } from '../../../data/publications'
import { buildShelf } from '../../../data/catalogueBooks'
import { playSFX } from '../../../utils/AudioManager'
import { useLanguage } from '../../../context/LanguageContext'

// The back wall is the reference picture itself (public/ui/book shelf.png):
// the walnut shelf, lotus pillars, gold scrollwork, brass pieces and plants
// exactly as designed. The covers and header text painted into the picture
// are erased when it loads, and live 3D books stand on its gold stands in
// their place, so the shelf still pages through the catalogue, lifts books on
// hover and opens their details panels. Positions follow the data order, so adding
// books (npm run extract:books) adds pages automatically.

const IMAGE = '/ui/book shelf.png'
// Measured on the 1693 × 929 picture (pixels). Everything below CROP_BOTTOM
// is the photographed floor, which the room's own floor replaces.
const CROP_BOTTOM = 838
const COLUMN_PX = [311, 458.5, 611, 763, 917, 1076, 1230, 1383] // cover centres
const ROW_BOTTOM_PX = [764, 625, 486, 346] // cover bottoms, lowest tier first
const COVER_PX = [86, 102]
const HEADER_TEXT_PX = { x0: 680, x1: 1032, y0: 112, y1: 196 }
const ARROWS_PX = [
  [524, 166],
  [1178, 166],
]
const ARROW_R_PX = 34

// The picture fills the back wall top to bottom (6 m); 1 px = S metres.
const WALL_H = 6
const S = WALL_H / CROP_BOTTOM
const WALL_W = 1693 * S // 12.1 m: a few cm run behind the side walls
const WALL_Z = -14.98
const toX = (px) => (px - 1693 / 2) * S
const toY = (py) => (CROP_BOTTOM - py) * S

const COLUMNS = COLUMN_PX.length
const PER_PAGE = COLUMNS * ROW_BOTTOM_PX.length
// a touch larger than the painted covers, so none of them shows at the edges
const BOOK = [COVER_PX[0] * S * 1.05, COVER_PX[1] * S * 1.05, 0.07]
const CABINET = {
  hidden: true, // the shelf is the picture; this only lays out the slots
  origin: [0, 0, WALL_Z + 0.03],
  rotY: 0,
  width: WALL_W,
  perShelf: COLUMNS,
  cols: COLUMN_PX.map(toX),
  shelves: ROW_BOTTOM_PX.map((py) => toY(py) - 0.01),
}
const CABINETS = [CABINET]
// where a selected book floats: about 3 m in front of the camera (see
// ROOM_VIEWS.books), a little left of centre
const FOCUS = [-0.5, 2.9, -8.6]
const ATLAS_CELL = [256, 360]

/* ---------- the backdrop picture ---------- */

// Loads the picture and erases the painted covers and header lettering:
// each cover is papered over with walnut copied from the gap beside it (its
// grain and the shelf light run straight down, so the patch matches), and
// the header text with each row's own board colour, blended across. Shared
// by every visit; resolves to null if the picture is missing.
let backdrop
function loadBackdrop() {
  backdrop ??= new Promise((resolve) => {
    new THREE.ImageLoader().load(
      IMAGE,
      (img) => {
        const canvas = document.createElement('canvas')
        canvas.width = img.width
        canvas.height = CROP_BOTTOM
        const ctx = canvas.getContext('2d', { willReadFrequently: true })
        ctx.drawImage(img, 0, 0)
        const [cw, ch] = COVER_PX
        const pad = 9 // reaches past each cover's glass-edge highlights
        for (const by of ROW_BOTTOM_PX) {
          const y = by - ch - pad
          const h = ch + pad + 1 // stop at the cover's foot: the gold stand below stays
          COLUMN_PX.forEach((cx, i) => {
            const x0 = Math.round(cx - cw / 2 - pad)
            const x1 = Math.round(cx + cw / 2 + pad)
            // the walnut gap to the right (left for the last column)
            const gx0 = i < COLUMNS - 1 ? x1 + 2 : Math.round(COLUMN_PX[i - 1] + cw / 2 + pad + 2)
            const gx1 = i < COLUMNS - 1 ? Math.round(COLUMN_PX[i + 1] - cw / 2 - pad - 2) : x0 - 2
            const gw = Math.max(8, gx1 - gx0)
            for (let x = x0; x < x1; x += gw) ctx.drawImage(canvas, gx0, y, Math.min(gw, x1 - x), h, x, y, Math.min(gw, x1 - x), h)
          })
        }
        const { x0, x1, y0, y1 } = HEADER_TEXT_PX
        const row = ctx.getImageData(x0 - 2, y0, x1 - x0 + 4, y1 - y0)
        const W = row.width
        for (let y = 0; y < row.height; y++) {
          const L = (y * W + 0) * 4
          const R = (y * W + W - 1) * 4
          for (let x = 1; x < W - 1; x++) {
            const t = x / (W - 1)
            const i = (y * W + x) * 4
            for (let c = 0; c < 3; c++) row.data[i + c] = row.data[L + c] * (1 - t) + row.data[R + c] * t
          }
        }
        ctx.putImageData(row, x0 - 2, y0)
        const texture = new THREE.CanvasTexture(canvas)
        texture.colorSpace = THREE.SRGBColorSpace
        texture.anisotropy = 8
        resolve(texture)
      },
      undefined,
      () => {
        backdrop = null
        resolve(null)
      },
    )
  })
  return backdrop
}

function useBackdrop() {
  const [texture, setTexture] = useState(null)
  useEffect(() => {
    let alive = true
    loadBackdrop().then((t) => alive && setTexture(t))
    return () => {
      alive = false
    }
  }, [])
  return texture
}

function Backdrop() {
  const map = useBackdrop()
  return (
    <mesh position={[0, WALL_H / 2, WALL_Z]}>
      <planeGeometry args={[WALL_W, WALL_H]} />
      {/* unlit, so the wall looks exactly like the picture; dark walnut until it loads */}
      {map ? <meshBasicMaterial key="pic" map={map} toneMapped={false} /> : <meshStandardMaterial key="plain" color="#2a1a10" roughness={0.4} />}
    </mesh>
  )
}

/* ---------- header lettering and the painted arrow buttons ---------- */

function HeaderText({ page, pages }) {
  const map = useMemo(() => shelfHeaderTextTexture(pages > 1 ? `BOOKS · SHELF ${page + 1} OF ${pages}` : 'BOOKS', 'நூல்கள்'), [page, pages])
  const { x0, x1, y0, y1 } = HEADER_TEXT_PX
  return (
    <mesh position={[toX((x0 + x1) / 2), toY((y0 + y1) / 2), WALL_Z + 0.01]}>
      <planeGeometry args={[(x1 - x0) * S, (y1 - y0) * S]} />
      <meshBasicMaterial map={map} transparent toneMapped={false} depthWrite={false} />
    </mesh>
  )
}

// A clickable target over one of the picture's gold arrow buttons: it glows
// on hover and dims when there is no page that way.
function ArrowButton({ px, enabled, interactive, onClick }) {
  const [hovered, setHovered] = useState(false)
  const active = hovered && enabled && interactive
  useCursor(active)
  const glow = useRef()
  useFrame((_, delta) => {
    glow.current.opacity = THREE.MathUtils.damp(glow.current.opacity, active ? 0.85 : 0, 8, Math.min(delta, 0.1))
  })
  const r = ARROW_R_PX * S
  return (
    <group
      position={[toX(px[0]), toY(px[1]), WALL_Z + 0.02]}
      onPointerOver={(e) => {
        e.stopPropagation()
        setHovered(true)
      }}
      onPointerOut={() => setHovered(false)}
      onClick={(e) => {
        e.stopPropagation()
        if (!active || e.delta > 6) return
        playSFX('click')
        onClick()
      }}
    >
      <mesh>
        <circleGeometry args={[r * 1.15, 40]} />
        {/* invisible hit area; darkened when the button is disabled */}
        <meshBasicMaterial color="#120a05" transparent opacity={enabled ? 0 : 0.6} depthWrite={false} />
      </mesh>
      <mesh position-z={0.005}>
        <planeGeometry args={[r * 4.5, r * 4.5]} />
        <meshBasicMaterial ref={glow} map={glowTexture()} color={[1, 0.72, 0.36]} transparent opacity={0} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
      </mesh>
    </group>
  )
}

/* ---------- hover card ---------- */

// first part of a library subject heading: "Classical Tamil Literature -- …"
const category = (subject) => subject?.split('--')[0].trim().replace(/\.$/, '') || null

// The card opens towards the middle of the screen for books in the outer
// columns, so it is never clipped at the edge of the view.
const tipSide = (col) => (col < 2 ? ' is-right' : col >= COLUMNS - 2 ? ' is-left' : '')

function BookTip({ book }) {
  const { t, tr } = useLanguage()
  return (
    <div className={`book-tip${tipSide(book.col)}`}>
      <p className="book-tip-title">
        {book.no ? `#${book.no} · ` : ''}
        {book.title ?? book.titleTa ?? t('books.titleInTamil')}
      </p>
      {book.contributors && <p className="book-tip-by">{book.contributors}</p>}
      <p className="book-tip-meta">{[book.year, book.categoryEn ? tr({ en: book.categoryEn, ta: book.categoryTa }) : category(book.subject), tr(book.language)].filter(Boolean).join(' · ')}</p>
      {book.price ? <p className="book-tip-price">{formatPrice(book.price)}</p> : book.priceText ? <p className="book-tip-price">{book.priceText}</p> : null}
      <p className="book-tip-cta">{t('books.tipCta')}</p>
    </div>
  )
}

export default function BooksRoom({ focusId, onFocus, onRead, interactive, pillar }) {
  const { data } = usePublications()
  // every catalogue title once, in catalogue order, with the room's own books (catalogueBooks.js)
  const catalogue = useMemo(() => (data ? buildShelf(data.catalogue) : []), [data])
  const pages = Math.max(1, Math.ceil(catalogue.length / PER_PAGE))

  // the page shown follows a book picked in the side panel, so every title
  // can be reached on the shelves (and by keyboard through the panel)
  const [view, setView] = useState({ page: 0, focus: null })
  if (focusId !== view.focus) {
    const i = catalogue.findIndex((b) => b.id === focusId)
    setView({ page: i >= 0 ? Math.floor(i / PER_PAGE) : view.page, focus: focusId })
  }
  const page = Math.min(view.page, pages - 1)
  const turnTo = (p) => setView((v) => ({ ...v, page: p }))

  const books = useMemo(() => catalogue.slice(page * PER_PAGE, (page + 1) * PER_PAGE).map((b, i) => ({ ...b, label: b.title ?? b.subject, col: i % COLUMNS })), [catalogue, page])
  // a cover scan where there is one, else the painted heritage cover
  const coverUrls = useMemo(() => books.map((b) => (b.cover ? `/data/${b.cover}` : (ctx, x, y, w, h) => drawHeritageCover(ctx, x, y, w, h, b))), [books])

  return (
    <group>
      <RoomShell />
      {/* the shelf wall has its own pillars, so no extra back-corner pillars */}
      <RoomDecor posterZ={-11.3} backPillars={false} pillar={pillar} />
      <Backdrop />
      <HeaderText page={page} pages={pages} />
      {pages > 1 && (
        <>
          <ArrowButton px={ARROWS_PX[0]} enabled={page > 0} interactive={interactive} onClick={() => turnTo(page - 1)} />
          <ArrowButton px={ARROWS_PX[1]} enabled={page < pages - 1} interactive={interactive} onClick={() => turnTo(page + 1)} />
        </>
      )}
      {books.length > 0 && (
        // keyed by page: each shelf-load gets its own cover atlas and resets hover state
        <BookShelves
          key={page}
          books={books}
          cabinets={CABINETS}
          bookSize={BOOK}
          coverUrls={coverUrls}
          focusId={focusId}
          onFocus={onFocus}
          onActivate={(b) => onRead?.({ bookId: b.id })}
          renderTip={(b) => <BookTip book={b} />}
          focusSpot={FOCUS}
          focusScale={1.15}
          atlasCell={ATLAS_CELL}
          hoverGlow
          interactive={interactive}
        />
      )}
    </group>
  )
}
