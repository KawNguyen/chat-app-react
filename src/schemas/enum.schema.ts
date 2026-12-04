import { z } from "zod"

export const RoleSchema = z.enum(["user", "admin"])
export type Role = z.infer<typeof RoleSchema>

export const TypeConversationSchema = z.enum(["direct", "group"])
export type TypeConversation = z.infer<typeof TypeConversationSchema>

export const MessageTypeSchema = z.enum([
  "text",
  "image",
  "video",
  "audio",
  "file",
])
export type MessageType = z.infer<typeof MessageTypeSchema>

export const FriendStatusSchema = z.enum(["pending", "accepted", "rejected"])
export type FriendStatus = z.infer<typeof FriendStatusSchema>

export const ConversationMemberRoleSchema = z.enum(["owner", "admin", "member"])
export type ConversationMemberRole = z.infer<
  typeof ConversationMemberRoleSchema
>
