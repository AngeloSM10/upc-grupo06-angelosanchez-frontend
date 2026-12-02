export interface Plato {
  nombre: string;
  categoria: string;
  descripcion: string;
  precio: number; // Nota: en TypeScript el tipo equivalente a String de Java es 'string' (en minúscula)
  tiempo: number; // 'int' en Java pasa a ser 'number' en TypeScript
  fechaIncorporacion: Date; // 'LocalDate' de Java se mapea comúnmente a 'Date' en TypeScript
  nivelPicante: string;
}