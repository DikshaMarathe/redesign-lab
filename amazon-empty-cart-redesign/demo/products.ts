/* Placeholder content from Figma ("Pick up where you left off" row on the full screen). */
import giftBags from './assets/gift-bags.png'
import kraftGiftBoxes from './assets/kraft-gift-boxes.png'

export type Product = {
  id: string
  title: string
  imageSrc?: string
  price: string
  discountPercent?: number
  oldPrice?: string
  unitPrice?: string
  rating?: number
  reviewCount?: number
  stockLeft?: number
  outOfStock?: boolean
}

export const recommendedProducts: Product[] = [
  {
    id: 'gift-bags',
    title: 'YALTOON Christmas Gift Bags, 22pcs Assorted Sizes',
    imageSrc: giftBags,
    price: '$17.99',
    discountPercent: 25,
    oldPrice: '$23.99',
    unitPrice: '$0.82/count',
    rating: 4.6,
    reviewCount: 2731,
  },
  {
    id: 'kraft-gift-boxes',
    title: 'Kraft Gift Boxes',
    imageSrc: kraftGiftBoxes,
    price: '$14.99',
    unitPrice: '$1.25/count',
    rating: 4.6,
    reviewCount: 2731,
  },
  {
    id: 'kraft-gift-boxes-2',
    title: 'Kraft Gift Boxes',
    imageSrc: kraftGiftBoxes,
    price: '$14.99',
    unitPrice: '$1.25/count',
    rating: 4.7,
    reviewCount: 2100,
  },
]
