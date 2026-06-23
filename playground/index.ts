// Punto único de entrada al playground — re-exporta todo el dominio.

export type { Product, Variant, CartItem, Category, MotorType } from './domain/product';
export type { LineItem, Cart } from './domain/cart';
export type { Store, GeoCoordinates, WeekDay } from './domain/store';
export type { Result, AppError } from './types/result';
export { ok, err } from './types/result';
