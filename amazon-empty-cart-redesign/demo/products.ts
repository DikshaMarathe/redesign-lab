/* Placeholder content from Figma ("Pick up where you left off" row on the full screen). */
import giftBags from './assets/gift-bags.png'
import niagaraSprayStarch from './assets/niagara-spray-starch.png'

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
    id: 'niagara-spray-starch',
    title: 'Niagara Spray Starch',
    imageSrc: niagaraSprayStarch,
    price: '$7.99',
    unitPrice: '$0.4/ounce',
    rating: 4.6,
    reviewCount: 2731,
  },
  {
    id: 'niagara-spray-starch-2',
    title: 'Niagara Spray Starch',
    imageSrc: niagaraSprayStarch,
    price: '$7.99',
    unitPrice: '$0.4/ounce',
    rating: 4.7,
    reviewCount: 2100,
  },
]
