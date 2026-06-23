export type Category = 'clasicos' | 'autonomos';

export type MotorType = 'diesel' | 'electrico' | 'hibrido';

export interface Product {
  readonly id: string;
  name: string;
  slug: string;
  description: string;
  categoryId: Category;
  images: readonly string[];
  variants: Variant[];
}

export interface Variant {
  readonly sku: string;
  readonly productId: string;
  color: string;
  motorType: MotorType;
  price: number;
  stock: number;
  images: readonly string[];
}

// CartItem se deriva de Variant tomando solo los campos relevantes para el carrito.
// Pick evita duplicar la definición y garantiza que ambos tipos estén sincronizados.
export type CartItem = Pick<Variant, 'sku' | 'color' | 'motorType' | 'price'> & {
  readonly productId: string;
  productName: string;
  quantity: number;
};
