/*
  Demo only: every state of each component, for the "Component states" page.
  Each component lists its state groups in a fixed order; a group a component doesn't have is left out.
  Cells use the real components with working taps (Add to cart, Move to cart, toasts).
*/
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Button, type ButtonSize, type ButtonVariant } from '../components/Button'
import { ProductCard } from '../components/ProductCard'
import { SavedItemCard } from '../components/SavedItemCard'
import { Toast, useToast } from '../components/Toast'
import { WaysToSaveCard } from '../components/WaysToSaveCard'
import { recommendedProducts, type Product } from './products'
import { ceilingLightItem, type SavedItem } from './savedItems'

const REPO = 'https://github.com/DikshaMarathe/redesign-lab/tree/main/amazon-empty-cart-redesign/components'
const NETWORK_MS = 800 // simulated server time for Add to cart / Move to cart
const SUCCESS_MS = 1000 // spec: "✓ Added" held 1s

/**
  How wide a cell is: the component's own size, a fixed column so small states line up,
  or the full phone width minus side margins.
*/
export type CellWidth = 'content' | 'column' | 'phone'

/** `row`: cells with the same row start on their own line (e.g. one line per Button variant and size). */
export type StateCell = { label: string; render: () => ReactNode; row?: string }

export type StateGroup = {
  title: 'Default' | 'Interaction' | 'Loading & feedback' | 'Content' | 'Stock & availability'
  cells: StateCell[]
}

export type ComponentEntry = {
  name: string
  description: string
  codeUrl: string
  width: CellWidth
  groups: StateGroup[]
}

const wait = () => new Promise<void>((resolve) => window.setTimeout(resolve, NETWORK_MS))
const noop = () => {}

/* ---------- Button ---------- */

const variants: ButtonVariant[] = ['primary', 'secondary', 'tertiary']
const sizes: ButtonSize[] = ['md', 'sm']
const variantName: Record<ButtonVariant, string> = { primary: 'Primary', secondary: 'Secondary', tertiary: 'Tertiary' }

type ButtonStateProps = { forceState?: 'pressed' | 'focus'; disabled?: boolean; loading?: boolean; success?: boolean }

/** One line per variant and size (Interaction, Loading), or per size with every variant (Default). */
const buttonCells = (states: [string, ButtonStateProps][], only: ButtonVariant[] = variants, rowBy: 'variant' | 'size' = 'variant'): StateCell[] =>
  (rowBy === 'size' ? sizes.flatMap((size) => only.map((variant) => [variant, size] as const)) : only.flatMap((variant) => sizes.map((size) => [variant, size] as const))).flatMap(
    ([variant, size]) =>
      states.map(([state, props]) => ({
        label: `${variantName[variant]} · ${size}${state ? ` · ${state}` : ''}`,
        row: rowBy === 'size' ? size : `${variant}-${size}`,
        render: () => <Button variant={variant} size={size} label="Add to cart" {...props} />,
      })),
  )

/** Working Add to cart: loading → "✓ Added" (1s) with a toast → back to "Add to cart". */
function TryAddToCart() {
  const [state, setState] = useState<'idle' | 'loading' | 'success'>('idle')
  const toast = useToast()
  const timer = useRef<number | undefined>(undefined)
  useEffect(() => () => window.clearTimeout(timer.current), [])

  const add = () => {
    setState('loading')
    timer.current = window.setTimeout(() => {
      setState('success')
      toast.show({ type: 'confirmation', message: 'Added to cart' })
      timer.current = window.setTimeout(() => setState('idle'), SUCCESS_MS)
    }, NETWORK_MS)
  }

  return <Button variant="primary" label="Add to cart" loading={state === 'loading'} success={state === 'success'} onClick={add} />
}

const button: ComponentEntry = {
  name: 'Button',
  description: 'Primary, secondary and tertiary actions in two sizes, with loading and success feedback.',
  codeUrl: `${REPO}/Button`,
  width: 'column',
  groups: [
    { title: 'Default', cells: buttonCells([['', {}]], variants, 'size') },
    {
      title: 'Interaction',
      cells: buttonCells([
        ['Pressed', { forceState: 'pressed' }],
        ['Focus', { forceState: 'focus' }],
        ['Disabled', { disabled: true }],
      ]),
    },
    {
      title: 'Loading & feedback',
      cells: [
        ...buttonCells(
          [
            ['Loading', { loading: true }],
            ['Success', { success: true }],
          ],
          ['primary'],
        ),
        { label: 'Tap to try: loading, then ✓ Added and a toast', row: 'try', render: () => <TryAddToCart /> },
      ],
    },
  ],
}

/* ---------- Toast ---------- */

function TryToasts() {
  const toast = useToast()
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-8)' }}>
      <Button variant="secondary" size="sm" label="Confirmation" onClick={() => toast.show({ type: 'confirmation', message: 'Added to cart' })} />
      <Button variant="secondary" size="sm" label="Undo" onClick={() => toast.show({ type: 'undo', message: 'Moved to cart', onUndo: noop })} />
      <Button variant="secondary" size="sm" label="Error" onClick={() => toast.show({ type: 'error', message: 'Couldn’t add to cart. Try again.' })} />
    </div>
  )
}

const toast: ComponentEntry = {
  name: 'Toast',
  description: 'A short message above the bottom nav that confirms an action, offers Undo or reports an error.',
  codeUrl: `${REPO}/Toast`,
  width: 'phone',
  groups: [
    { title: 'Default', cells: [{ label: 'Confirmation · 2s', render: () => <Toast type="confirmation" message="Added to cart" /> }] },
    {
      title: 'Loading & feedback',
      cells: [
        { label: 'With Undo · 5s', render: () => <Toast type="undo" message="Moved to cart" onUndo={noop} /> },
        { label: 'Removed, with Undo · 5s', render: () => <Toast type="undo" message="Removed" onUndo={noop} /> },
        { label: 'Error · 5s', render: () => <Toast type="error" message="Couldn’t add to cart. Try again." /> },
        { label: 'Tap to show a live toast (swipe it away, or hold to pause)', render: () => <TryToasts /> },
      ],
    },
  ],
}

/* ---------- ProductCard ---------- */

const [deal, regular] = recommendedProducts

const productCell = (label: string, product: Product, forceState?: 'pressed' | 'focus' | 'image-loading'): StateCell => ({
  label,
  render: () => <ProductCard {...product} forceState={forceState} onOpen={noop} onAddToCart={wait} onSeeSimilar={noop} />,
})

const productCard: ComponentEntry = {
  name: 'ProductCard',
  description: 'Fixed-size product card with a compact rating, a two-line price and Add to cart.',
  codeUrl: `${REPO}/ProductCard`,
  width: 'content',
  groups: [
    { title: 'Default', cells: [productCell('Deal', deal), productCell('Regular', regular)] },
    { title: 'Interaction', cells: [productCell('Pressed', deal, 'pressed'), productCell('Focus', deal, 'focus')] },
    {
      title: 'Loading & feedback',
      cells: [{ label: 'Loading', render: () => <ProductCard loading /> }, productCell('Image loading', regular, 'image-loading')],
    },
    {
      title: 'Content',
      cells: [
        productCell('Long title', {
          ...regular,
          title: 'Kraft Gift Boxes with Lids, 20 Pack, 8x8x4 Inches, Brown Paper Boxes for Gifts',
        }),
        productCell('Missing image', { ...regular, imageSrc: undefined }),
        productCell('No rating yet', { ...regular, rating: undefined, reviewCount: undefined }),
        productCell('Large review count', { ...regular, reviewCount: 1_250_000 }),
      ],
    },
    {
      title: 'Stock & availability',
      cells: [
        productCell('Low stock', { ...regular, stockLeft: 3 }),
        productCell('Low stock · deal', { ...deal, stockLeft: 3 }),
        productCell('Out of stock', { ...regular, outOfStock: true }),
      ],
    },
  ],
}

/* ---------- SavedItemCard ---------- */

const savedCell = (label: string, item: SavedItem, forceState?: 'pressed-photo' | 'pressed-title' | 'image-loading'): StateCell => ({
  label,
  render: () => (
    <SavedItemCard {...item} forceState={forceState} onOpen={noop} onCompare={noop} onDelete={noop} onMoveToCart={wait} />
  ),
})

const savedItemCard: ComponentEntry = {
  name: 'SavedItemCard',
  description: 'A saved item with Delete, Compare and Move to cart, each styled by importance.',
  codeUrl: `${REPO}/SavedItemCard`,
  width: 'phone',
  groups: [
    { title: 'Default', cells: [savedCell('Default', ceilingLightItem)] },
    {
      title: 'Interaction',
      cells: [savedCell('Pressed · photo', ceilingLightItem, 'pressed-photo'), savedCell('Pressed · title', ceilingLightItem, 'pressed-title')],
    },
    {
      title: 'Loading & feedback',
      cells: [
        { label: 'Loading', render: () => <SavedItemCard loading /> },
        savedCell('Image loading', ceilingLightItem, 'image-loading'),
      ],
    },
    {
      title: 'Content',
      cells: [
        savedCell('Long title', {
          ...ceilingLightItem,
          title:
            '2 Pack Rechargeable Motion Sensor Ceiling Light, Wireless Closet Light, Battery Operated LED Light for Stairs, Hallway and Pantry',
        }),
        savedCell('Missing image', { ...ceilingLightItem, imageSrc: undefined }),
        savedCell('No social proof', { ...ceilingLightItem, socialProof: undefined }),
        savedCell('Price dropped since saved', { ...ceilingLightItem, priceChange: { direction: 'down', amount: '$5' } }),
        savedCell('Price went up', { ...ceilingLightItem, priceChange: { direction: 'up', amount: '$3' } }),
      ],
    },
    {
      title: 'Stock & availability',
      cells: [savedCell('Low stock', { ...ceilingLightItem, stockLeft: 3 }), savedCell('Unavailable', { ...ceilingLightItem, unavailable: true })],
    },
  ],
}

/* ---------- WaysToSaveCard ---------- */

/** Stands in for a state that renders nothing, so the empty result is still visible. */
export const RENDERS_NOTHING = 'renders-nothing'

const waysToSaveCard: ComponentEntry = {
  name: 'WaysToSaveCard',
  description: 'One card grouping the Prime and Amazon Visa offers.',
  codeUrl: `${REPO}/WaysToSaveCard`,
  width: 'phone',
  groups: [
    { title: 'Default', cells: [{ label: 'Both offers', render: () => <WaysToSaveCard onOpenPrime={noop} onOpenCard={noop} /> }] },
    {
      title: 'Interaction',
      cells: [
        { label: 'Pressed · Prime row', render: () => <WaysToSaveCard forceState="pressed" onOpenPrime={noop} onOpenCard={noop} /> },
        { label: 'Focus · Prime row', render: () => <WaysToSaveCard forceState="focus" onOpenPrime={noop} onOpenCard={noop} /> },
      ],
    },
    { title: 'Loading & feedback', cells: [{ label: 'Loading · hidden until offers load', render: () => RENDERS_NOTHING }] },
    {
      title: 'Content',
      cells: [
        { label: 'Already a Prime member', render: () => <WaysToSaveCard offers={['card']} onOpenCard={noop} /> },
        { label: 'Already has the card', render: () => <WaysToSaveCard offers={['prime']} onOpenPrime={noop} /> },
        { label: 'Has both · whole card hidden', render: () => RENDERS_NOTHING },
      ],
    },
  ],
}

export const componentStates: ComponentEntry[] = [button, toast, productCard, savedItemCard, waysToSaveCard]
