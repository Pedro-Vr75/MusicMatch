import { useEffect, useRef, useState, type FormEvent } from 'react'
import { errorText } from '../services/errors'
import type { ChatMessage } from '../types/api'

type Props = {
  messages: ChatMessage[]
  meId: string
  disabled: boolean
  onSend: (content: string) => Promise<unknown>
}

const time = (iso: string) => new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })

export function Chat({ messages, meId, disabled, onSend }: Props) {
  const [text, setText] = useState('')
  const [error, setError] = useState<string | null>(null)
  const listRef = useRef<HTMLOListElement>(null)

  // Baja al último mensaje cuando llega uno nuevo.
  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight })
  }, [messages.length])

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (!text.trim()) return
    setError(null)
    try {
      await onSend(text)
      setText('')
    } catch (err) {
      setError(errorText(err))
    }
  }

  return (
    <section className="panel chat">
      <h2>Chat</h2>
      <ol className="messages" ref={listRef} aria-live="polite">
        {messages.length === 0 && <li className="muted">Todavía no hay mensajes.</li>}
        {messages.map((m) => (
          <li key={m.id} className={m.user.id === meId ? 'mine' : ''}>
            <span className="meta">
              {m.user.id === meId ? 'Tú' : m.user.username} · {time(m.createdAt)}
            </span>
            <span className="bubble">{m.content}</span>
          </li>
        ))}
      </ol>
      {error && <p className="error">{error}</p>}
      <form onSubmit={submit} className="inline-form">
        <input
          aria-label="Mensaje"
          placeholder={disabled ? 'La sala está cerrada' : 'Escribe un mensaje'}
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={1000}
          disabled={disabled}
        />
        <button type="submit" disabled={disabled}>
          Enviar
        </button>
      </form>
    </section>
  )
}
