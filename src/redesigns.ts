import type { ComponentType } from 'react'
import AmazonCartDemo from '../amazon-empty-cart-redesign/demo/AmazonCartDemo'
import AmazonCartComponentStates from '../amazon-empty-cart-redesign/demo/ComponentStatesPage'

/** Every redesign screen. Add one entry per screen; the home page and routes read from this list. */
export type Redesign = {
  app: string
  screen: string
  path: string
  Page: ComponentType
  /** Every component's states, served at `${path}/components`. */
  ComponentsPage?: ComponentType
}

export const redesigns: Redesign[] = [
  { app: 'Amazon', screen: 'Cart (empty)', path: '/amazon-empty-cart-redesign', Page: AmazonCartDemo, ComponentsPage: AmazonCartComponentStates },
]
