import type { ComponentType } from 'react'
import AmazonCartDemo from '../amazon/cart/demo/AmazonCartDemo'

/** Every redesign screen. Add one entry per screen; the home page and routes read from this list. */
export type Redesign = {
  app: string
  screen: string
  path: string
  Page: ComponentType
}

export const redesigns: Redesign[] = [
  { app: 'Amazon', screen: 'Cart (empty)', path: '/amazon/cart', Page: AmazonCartDemo },
]
