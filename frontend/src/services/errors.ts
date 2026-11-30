/** Convierte cualquier error en texto para mostrar. */
export function errorText(err: unknown) {
  return err instanceof Error ? err.message : 'Algo salió mal'
}
