/* Placeholder content from Figma (SavedItemCard). */
import ceilingLight from './assets/ceiling-light.png'
import type { PriceChange } from '../components/SavedItemCard'

export type SavedItem = {
  id: string
  title: string
  imageSrc?: string
  price: string
  unitPrice?: string
  socialProof?: string
  priceChange?: PriceChange
  stockLeft?: number
  unavailable?: boolean
}

export const ceilingLightItem: SavedItem = {
  id: 'ceiling-light',
  title: '2 Pack Rechargeable Motion Sensor Ceiling Light, Wireless Closet Light',
  imageSrc: ceilingLight,
  price: '$37.96',
  unitPrice: '$18.98/count',
  socialProof: '1K+ bought in past month',
}

export const savedItems: SavedItem[] = [ceilingLightItem]
