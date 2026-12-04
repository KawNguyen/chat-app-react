import { z } from "zod"

import {
  ConversationBaseSchema,
  ConversationMemberBaseSchema,
  MessageBaseSchema,
  UserBaseSchema,
} from "./base.schema"
import { MessageSchema } from "./message.schema"
import { paginated } from "./paginate.schema"

const ConversationUserSchema = UserBaseSchema.extend({
  updatedAt: z.coerce.date().optional(),
})

export const ConversationMemberSchema = ConversationMemberBaseSchema.extend({
  conversationId: z.uuid().optional(),
  userId: z.uuid().optional(),
  user: ConversationUserSchema.optional(),
})
export type ConversationMember = z.infer<typeof ConversationMemberSchema>

const ConversationLastMessageSchema = MessageBaseSchema.extend({
  sender: ConversationUserSchema.nullable().optional(),
})

export const ConversationSchema = ConversationBaseSchema.extend({
  id: z.uuid(),
  name: z.string().nullable(),
  unreadCount: z.number().int().nonnegative().optional(),
  lastMessage: ConversationLastMessageSchema.nullable().optional(),
  members: ConversationMemberSchema.array().optional(),
})
export type Conversation = z.infer<typeof ConversationSchema>

export const ConversationListSchema = paginated(ConversationSchema)
export type ConversationList = z.infer<typeof ConversationListSchema>

export const ConversationUpdatedSchema = z.object({
  conversationId: z.uuid(),
  lastMessage: MessageSchema,
})

export const CreateGroupSchema = z.object({
  name: z.string().min(1).max(100),
  memberIds: z.array(z.uuid()).min(2).max(200),
})
export type CreateGroupPayload = z.infer<typeof CreateGroupSchema>

export const AddMembersResultSchema = z.object({ added: z.array(z.uuid()) })
