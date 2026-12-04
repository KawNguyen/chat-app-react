export type MessageType = "text" | "image" | "video" | "audio" | "file"

export interface Message {
  id: string
  conversationId: string
  senderId: string | null
  content: string
  type: MessageType
  fileName: string | null
  editedAt: string | null
  createdAt: string
}

export interface Conversation {
  id: string
  name: string | null
  type: "direct" | "group"
  createdAt: string
  members: { id: string; userId: string; role: "owner" | "admin" | "member" }[]
}
