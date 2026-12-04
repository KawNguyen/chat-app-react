import { z } from "zod"
import { UserBaseSchema } from "./base.schema"

export const FriendshipStatusSchema = z.enum([
  "none",
  "pending_sent",
  "pending_received",
  "accepted",
])

export const FindUserSchema = UserBaseSchema.extend({
  friendshipStatus: FriendshipStatusSchema,
  friendRequestId: z.uuid().nullable(),
})

export const FindUsersResponseSchema = z.object({
  items: z.array(FindUserSchema),
  meta: z.object({
    total: z.number(),
    page: z.number(),
    limit: z.number(),
    totalPages: z.number(),
  }),
})

export type FindUser = z.infer<typeof FindUserSchema>
export type FindUsersResponse = z.infer<typeof FindUsersResponseSchema>
