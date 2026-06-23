// AppError sigue el formato RFC 7807 Problem Details que usa el backend.
export interface AppError {
  code: string;
  message: string;
  status?: number;
  details?: Record<string, unknown>;
}

// Result<T, E> modela el resultado de cualquier operación que puede fallar,
// especialmente llamadas HTTP. Obliga al consumidor a discriminar el caso
// de error antes de acceder a los datos.
export type Result<T, E = AppError> =
  | { ok: true; data: T }
  | { ok: false; error: E };

// Constructores tipados para no escribir los literales { ok: true/false } a mano.
export const ok = <T>(data: T): Result<T, never> => ({ ok: true, data });
export const err = <E = AppError>(error: E): Result<never, E> => ({ ok: false, error });
