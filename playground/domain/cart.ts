import type { CartItem } from './product';

// LineItem extiende CartItem añadiendo subtotal calculado (price * quantity).
// Es la representación persistida de un ítem dentro de un Cart.
export interface LineItem extends CartItem {
  readonly subtotal: number;
}

export interface Cart {
  readonly id: string;
  readonly sessionId: string;
  items: LineItem[];
  readonly total: number;
  readonly itemCount: number;
  readonly createdAt: Date;
  updatedAt: Date;
}
