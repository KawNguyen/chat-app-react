import { z } from "zod"
import { MessageBaseSchema } from "./base.schema"
import { MessageTypeSchema } from "./enum.schema"

export const MessageSchema = MessageBaseSchema.extend({
  conversationId: z.uuid(),
  senderId: z.uuid().nullable(),
})
export type Message = z.infer<typeof MessageSchema>

export const MessageListSchema = z.object({
  items: MessageSchema.array(),
  meta: z.object({
    limit: z.number().int(),
    hasMore: z.boolean(),
    nextBefore: z.coerce.date().nullable().optional(),
    nextAfter: z.coerce.date().nullable().optional(),
  }),
})

export const MessageDeletedSchema = z.object({
  id: z.uuid(),
  conversationId: z.uuid(),
})

export const MarkReadResultSchema = z.object({
  unreadCount: z.number().int().nonnegative(),
})

export const SendMessageSchema = z.object({
  content: z.string().min(1).max(5000),
  type: MessageTypeSchema.optional(),
  fileName: z.string().max(255).optional(),
})
export type SendMessagePayload = z.infer<typeof SendMessageSchema>
