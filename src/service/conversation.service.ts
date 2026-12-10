import type { CreateGroupPayload } from "@/hooks/use-conversation"
import { instance } from "@/lib/axios-instance"
import {
  AddMembersResultSchema,
  ConversationListSchema,
  ConversationMemberSchema,
  ConversationSchema,
} from "@/schemas/converastion.schema"

import type {
  ConversationMemberRole,
  TypeConversation,
} from "@/schemas/enum.schema"

export const conversationService = {
  async getConversations(params?: {
    page?: number
    limit?: number
    type?: TypeConversation
  }) {
    const response = await instance.get("/conversations", { params })
    return ConversationListSchema.parse(response.data)
  },

  async getConversationById(conversationId: string) {
    const response = await instance.get(`/conversations/${conversationId}`)
    return ConversationSchema.parse(response.data)
  },

  async updatePreferences(
    conversationId: string,
    preferences: { isMuted: boolean; isPinned: boolean }
  ) {
    const response = await instance.patch(
      `/conversations/${conversationId}/preferences`,
      preferences
    )
    return ConversationMemberSchema.parse(response.data)
  },

  async createDirect(otherUserId: string) {
    const response = await instance.post("/conversations/direct", {
      userId: otherUserId,
    })
    return ConversationSchema.parse(response.data)
  },

  async createGroup(payload: CreateGroupPayload) {
    const response = await instance.post("/conversations/group", payload)
    return ConversationSchema.parse(response.data)
  },

  async rename(conversationId: string, name: string) {
    const response = await instance.patch(`/conversations/${conversationId}`, {
      name,
    })
    return ConversationSchema.parse(response.data)
  },

  async uploadAvatar(conversationId: string, file: File) {
    const formData = new FormData()
    formData.append("file", file)
    const response = await instance.post(
      `/conversations/${conversationId}/avatar`,
      formData,
      { headers: { "Content-Type": "multipart/form-data" } }
    )
    return ConversationSchema.parse(response.data)
  },

  async remove(conversationId: string) {
    await instance.delete(`/conversations/${conversationId}`)
  },

  async addMembers(conversationId: string, userIds: string[]) {
    const response = await instance.post(
      `/conversations/${conversationId}/members`,
      { userIds }
    )
    return AddMembersResultSchema.parse(response.data)
  },

  async removeMember(conversationId: string, userId: string) {
    await instance.delete(`/conversations/${conversationId}/members/${userId}`)
  },

  async changeRole(
    conversationId: string,
    userId: string,
    role: Exclude<ConversationMemberRole, "owner">
  ) {
    const response = await instance.patch(
      `/conversations/${conversationId}/members/${userId}/role`,
      { role }
    )
    return ConversationMemberSchema.parse(response.data)
  },

  async leave(conversationId: string) {
    await instance.post(`/conversations/${conversationId}/leave`)
  },
}
