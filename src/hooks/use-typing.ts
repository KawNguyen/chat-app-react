import { socket } from "@/lib/socket"
import { useCallback, useEffect, useRef, useState } from "react"

export interface TypingUser {
  id: string
  username: string | null
  email: string
}

interface TypingEvent {
  conversationId: string
  user: TypingUser
}

export function useTyping(conversationId?: string) {
  const [typingUsers, setTypingUsers] = useState<TypingUser[]>([])
  const lastSent = useRef(0)

  useEffect(() => {
    const timers = new Map<string, ReturnType<typeof setTimeout>>()

    const onTyping = (event: TypingEvent) => {
      if (event.conversationId !== conversationId) return

      const { user } = event

      setTypingUsers((users) => {
        if (users.some((item) => item.id === user.id)) {
          return users
        }

        return [...users, user]
      })

      clearTimeout(timers.get(user.id))

      timers.set(
        user.id,
        setTimeout(() => {
          setTypingUsers((users) => users.filter((item) => item.id !== user.id))

          timers.delete(user.id)
        }, 3000)
      )
    }

    socket.on("typing", onTyping)

    return () => {
      socket.off("typing", onTyping)

      timers.forEach(clearTimeout)
      timers.clear()
      setTypingUsers([])
    }
  }, [conversationId])

  const notifyTyping = useCallback(() => {
    if (!conversationId) return

    const now = Date.now()

    if (now - lastSent.current < 2000) return

    lastSent.current = now

    socket.emit("typing", { conversationId })
  }, [conversationId])

  return {
    typingUsers,
    isTyping: typingUsers.length > 0,
    notifyTyping,
  }
}
