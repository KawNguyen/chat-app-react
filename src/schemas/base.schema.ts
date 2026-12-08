import { z } from "zod"

import {
  ConversationMemberRoleSchema,
  FriendStatusSchema,
  MessageTypeSchema,
  RoleSchema,
  TypeConversationSchema,
} from "./enum.schema"

export const UserBaseSchema = z.object({
  id: z.uuid(),
  email: z.string().email(),
  emailVerified: z.boolean().default(false),
  username: z.string().nullable().optional(),
  displayName: z.string().nullable().optional(),
  avatarUrl: z.string().nullable().optional(),
  role: RoleSchema.default("user"),
  createdAt: z.coerce.date(),
})

export type UserBase = z.infer<typeof UserBaseSchema>

export const MessageBaseSchema = z.object({
  id: z.uuid(),
  content: z.string(),
  type: MessageTypeSchema.default("text"),
  isRead: z.boolean().default(false).optional(),
  fileName: z.string().nullable().optional(),
  sender: UserBaseSchema.nullable().optional(),
  createdAt: z.coerce.date(),
  editedAt: z.coerce.date().nullable().optional(),
})

export type MessageBase = z.infer<typeof MessageBaseSchema>

export const FriendBaseSchema = z.object({
  id: z.uuid(),
  status: FriendStatusSchema.default("pending"),
  createdAt: z.coerce.date(),
})

export type FriendBase = z.infer<typeof FriendBaseSchema>

export const ConversationBaseSchema = z.object({
  id: z.string(),
  name: z.string(),
  avatarUrl: z.string().nullable().optional(),
  type: TypeConversationSchema.default("direct"),
  createdAt: z.coerce.date(),
})

export type ConversationBase = z.infer<typeof ConversationBaseSchema>

export const ConversationMemberBaseSchema = z.object({
  id: z.uuid(),
  role: ConversationMemberRoleSchema.default("member"),
  lastReadMessageId: z.uuid().nullable().optional(),
  isMuted: z.boolean().default(false),
  muteUntil: z.coerce.date().nullable().optional(),
  isPinned: z.boolean().default(false),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
})

export type ConversationMemberBase = z.infer<
  typeof ConversationMemberBaseSchema
>
