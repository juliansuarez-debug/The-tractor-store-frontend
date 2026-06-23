export interface GeoCoordinates {
  lat: number;
  lng: number;
}

export type WeekDay =
  | 'lunes'
  | 'martes'
  | 'miercoles'
  | 'jueves'
  | 'viernes'
  | 'sabado'
  | 'domingo';

export interface Store {
  readonly id: string;
  name: string;
  address: string;
  city: string;
  coordinates: GeoCoordinates;
  phone: string;
  // Partial<Record<...>> porque no todas las tiendas abren todos los días.
  // El valor es el rango horario: '08:00 - 18:00'.
  schedule: Partial<Record<WeekDay, string>>;
}
