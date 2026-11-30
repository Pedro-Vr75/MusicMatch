import { useCallback, useEffect, useState } from 'react'
import { api } from '../services/api'
import { emitAck, getSocket } from '../services/socket'
import type { ChatMessage, JamLink, JamMode, RoomDetails, Suggestion } from '../types/api'

/**
 * Carga una sala y la mantiene al día en tiempo real:
 * mensajes, sugerencias, votos, miembros y quién está conectado.
 */
export function useRoom(roomId: string) {
  const [room, setRoom] = useState<RoomDetails | null>(null)
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [suggestions, setSuggestions] = useState<Suggestion[]>([])
  const [onlineIds, setOnlineIds] = useState<string[]>([])
  const [connected, setConnected] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    const socket = getSocket()

    // 1) Datos iniciales por REST
    Promise.all([api.getRoom(roomId), api.listMessages(roomId), api.listSuggestions(roomId)])
      .then(([r, m, s]) => {
        if (cancelled) return
        setRoom(r.room)
        setMessages(m.messages)
        setSuggestions(s.suggestions)
      })
      .catch((err: Error) => !cancelled && setError(err.message))
      .finally(() => !cancelled && setLoading(false))

    // 2) Unirse al canal de la sala (y volver a unirse si se reconecta)
    const join = () => {
      setConnected(true)
      emitAck('room:join', { roomId }).catch((err: Error) => setError(err.message))
    }
    const onDisconnect = () => setConnected(false)
    const onMessage = (m: ChatMessage) => setMessages((prev) => (prev.some((x) => x.id === m.id) ? prev : [...prev, m]))
    const onSuggestion = (s: Suggestion) =>
      setSuggestions((prev) => (prev.some((x) => x.id === s.id) ? prev : [...prev, s]))
    const onVote = (v: { suggestionId: string; voterIds: string[] }) =>
      setSuggestions((prev) => prev.map((s) => (s.id === v.suggestionId ? { ...s, voterIds: v.voterIds } : s)))
    const onMembers = (p: { members: RoomDetails['members'] }) =>
      setRoom((prev) => (prev ? { ...prev, members: p.members } : prev))
    const onPresence = (p: { roomId: string; onlineUserIds: string[] }) => {
      if (p.roomId === roomId) setOnlineIds(p.onlineUserIds)
    }
    const onClosed = () => setRoom((prev) => (prev ? { ...prev, active: false } : prev))
    const onJam = (p: { roomId: string; jam: JamLink }) => {
      if (p.roomId === roomId) setRoom((prev) => (prev ? { ...prev, jam: p.jam } : prev))
    }

    if (socket.connected) join()
    socket.on('connect', join)
    socket.on('disconnect', onDisconnect)
    socket.on('message:new', onMessage)
    socket.on('suggestion:new', onSuggestion)
    socket.on('vote:updated', onVote)
    socket.on('room:members-updated', onMembers)
    socket.on('room:presence', onPresence)
    socket.on('room:closed', onClosed)
    socket.on('jam-link:shared', onJam)

    return () => {
      cancelled = true
      socket.emit('room:leave', { roomId })
      socket.off('connect', join)
      socket.off('disconnect', onDisconnect)
      socket.off('message:new', onMessage)
      socket.off('suggestion:new', onSuggestion)
      socket.off('vote:updated', onVote)
      socket.off('room:members-updated', onMembers)
      socket.off('room:presence', onPresence)
      socket.off('room:closed', onClosed)
      socket.off('jam-link:shared', onJam)
    }
  }, [roomId])

  const sendMessage = useCallback(
    (content: string) => emitAck<ChatMessage>('message:send', { roomId, content }),
    [roomId],
  )
  const suggest = useCallback(
    (input: { title: string; artist: string; externalUrl?: string }) =>
      emitAck<Suggestion>('suggestion:create', { roomId, ...input }),
    [roomId],
  )
  const vote = useCallback((suggestionId: string, value: boolean) => emitAck('vote:cast', { suggestionId, vote: value }), [])

  const shareJam = useCallback(
    (url: string, mode: JamMode) => emitAck<JamLink>('jam-link:share', { roomId, url, mode }),
    [roomId],
  )

  return { room, setRoom, messages, suggestions, onlineIds, connected, error, loading, sendMessage, suggest, vote, shareJam }
}
