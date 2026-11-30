/** Aviso verde (éxito) o rojo (error). */
export function Notice({ kind, children }: { kind: 'success' | 'error'; children: string | null }) {
  if (!children) return null
  return (
    <p className={`notice-box notice-box--${kind}`} role={kind === 'error' ? 'alert' : 'status'}>
      {children}
    </p>
  )
}
