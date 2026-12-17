import { z } from "zod"

import { FriendBaseSchema, UserBaseSchema } from "./base.schema"
import { FriendStatusSchema } from "./enum.schema"
import { paginated } from "./paginate.schema"

// Public part of a user, as returned by the friends API.
export const FriendListUserSchema = UserBaseSchema.pick({
  id: true,
  email: true,
  username: true,
  displayName: true,
  avatarUrl: true,
})
export type FriendListUser = z.infer<typeof FriendListUserSchema>

export const FriendDirectionSchema = z.enum(["incoming", "outgoing"])

export const FriendItemSchema = z.object({
  id: z.uuid(),
  status: FriendStatusSchema,
  direction: FriendDirectionSchema.optional(),
  createdAt: z.coerce.date().optional(),
  user: FriendListUserSchema,
})
export type FriendItem = z.infer<typeof FriendItemSchema>

export const FriendListSchema = paginated(FriendItemSchema)
export type FriendList = z.infer<typeof FriendListSchema>

export const OnlineFriendStatusSchema = z.object({
  userId: z.uuid(),
  online: z.boolean(),
})
export type OnlineFriendStatus = z.infer<typeof OnlineFriendStatusSchema>

export const FriendRequestSchema = FriendBaseSchema.extend({
  requesterId: z.uuid(),
  addresseeId: z.uuid(),
})
export type FriendRequest = z.infer<typeof FriendRequestSchema>

export const FriendEventSchema = z.object({
  friendId: z.uuid(),
  requesterId: z.uuid(),
  addresseeId: z.uuid(),
  status: FriendStatusSchema,
  createdAt: z.coerce.date(),
  requester: FriendListUserSchema,
  addressee: FriendListUserSchema,
})
export type FriendEvent = z.infer<typeof FriendEventSchema>
