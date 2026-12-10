# Amazon cart: empty cart redesign

> **Unofficial redesign concept.** Not affiliated with, endorsed by or connected to Amazon. Product names and photos are used for illustration only.

**[Try it live →](https://dikshamarathe.github.io/redesign-lab/amazon-empty-cart-redesign/)** Best viewed on a phone.

## Before and after

| Before | After |
| :---: | :---: |
| ![Original Amazon empty cart screen](../imgs/amazon%20empty%20cart%20old.png) | ![Redesigned Amazon empty cart screen](../imgs/amazon%20empty%20cart%20redesigned.png) |

## What changed and why

| Problem in the original | What the redesign does |
| --- | --- |
| Product cards change height with their content, so buttons don't line up | Every card has the same size, with the button pinned to the bottom |
| Ratings take a full row of large stars plus the exact count | One compact line: ★ 4.6 (2.7k) |
| The price block stacks four lines: discount, price, unit price, "Typical" price | Two lines: price with a discount badge, then the old price and unit price |
| Prime and Visa promos fill half the first screen, before anything the user came for | Both move into one "Ways to save money and time" card at the bottom |
| The Visa banner says "pay $0.00 $0.00 for this order" on an empty cart | The confusing price comparison is removed |
| The empty-cart message blends into the promos, and its only action is a text link | It gets its own container and a "Continue shopping" button |
| Saved items sit below recommendations, though they matter more to the user | "Saved for later" moves above recommendations |
| Delete, Compare and Move to cart all look the same | Actions are styled by importance, and removing an item shows Undo |

## Components

Each component is a React + TypeScript folder you can copy into your own project, along with [tokens.css](tokens.css) for colors, spacing and fonts.

| Component | What it does | Code |
| --- | --- | --- |
| Button | Primary, secondary and tertiary styles with pressed, focus, disabled, loading and success states | [components/Button](components/Button) |
| Toast | Confirmation, Undo and error messages that disappear on their own or swipe away | [components/Toast](components/Toast) |
| ProductCard | Fixed-size product card with deal, regular, loading and out-of-stock states | [components/ProductCard](components/ProductCard) |
| SavedItemCard | Saved item with Delete, Compare and Move to cart, plus Undo | [components/SavedItemCard](components/SavedItemCard) |
| WaysToSaveCard | One card grouping the Prime and Amazon Visa offers | [components/WaysToSaveCard](components/WaysToSaveCard) |
| EmptyCartState | Empty-cart message with a Continue shopping button | [components/EmptyCartState](components/EmptyCartState) |
| SectionHeader | Section title with an optional "See all" link | [components/SectionHeader](components/SectionHeader) |
| AppHeader | Search bar and tabs, kept as in the original app | [components/AppHeader](components/AppHeader) |
| BottomNav | Bottom navigation, kept as in the original app | [components/BottomNav](components/BottomNav) |

## How to use a component

1. Copy the component's folder (for example [components/ProductCard](components/ProductCard)) into your project.
2. Copy [tokens.css](tokens.css) and import it once, at the root of your app.
3. Import the component and use it. Each component file starts with a short usage example.

Built with React, TypeScript and CSS Modules. Mobile-first, designed at 390px wide. Accessible: keyboard focus, screen-reader labels, reduced-motion support.

## Credits

Designed in Figma and built by Diksha Marathe. Code released under the [MIT License](../LICENSE).
