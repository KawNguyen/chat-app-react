import { queryClient } from "@/lib/query-client"
import { conversationService } from "@/service/conversation.service"

import type {
  ConversationMemberRole,
  TypeConversation,
} from "@/schemas/enum.schema"

import type { CreateGroupPayload } from "@/schemas/converastion.schema"

import { useMutation, useQuery } from "@tanstack/react-query"

export type ConversationQueryParams = {
  page?: number
  limit?: number
  type?: TypeConversation
}

export type { CreateGroupPayload }

export const conversationKeys = {
  all: ["conversations"] as const,

  lists: () => [...conversationKeys.all] as const,

  list: (params?: ConversationQueryParams) =>
    [...conversationKeys.lists(), params] as const,

  details: () => ["conversation"] as const,

  detail: (conversationId?: string) =>
    [...conversationKeys.details(), conversationId] as const,
}

export const invalidateConversations = async () => {
  await Promise.all([
    invalidateConversationLists(),
    queryClient.invalidateQueries({
      queryKey: conversationKeys.details(),
    }),
  ])
}

export const invalidateConversationLists = () =>
  queryClient.invalidateQueries({
    queryKey: conversationKeys.all,
  })

export const useConversation = (
  conversationId?: string,
  params?: ConversationQueryParams
) => {
  const conversations = useQuery({
    queryKey: conversationKeys.list(params),
    queryFn: () => conversationService.getConversations(params),
    staleTime: 5 * 60 * 1000,
    retry: false,
  })

  const conversation = useQuery({
    queryKey: conversationKeys.detail(conversationId),
    queryFn: () => conversationService.getConversationById(conversationId!),
    staleTime: 5 * 60 * 1000,
    retry: false,
    enabled: !!conversationId,
  })

  const createDirect = useMutation({
    mutationFn: (otherUserId: string) =>
      conversationService.createDirect(otherUserId),
    onSuccess: invalidateConversations,
  })

  const createGroup = useMutation({
    mutationFn: (payload: CreateGroupPayload) =>
      conversationService.createGroup(payload),
    onSuccess: invalidateConversations,
  })

  const updatePreferences = useMutation({
    mutationFn: ({
      conversationId: targetId,
      isMuted,
      isPinned,
    }: {
      conversationId: string
      isMuted: boolean
      isPinned: boolean
    }) =>
      conversationService.updatePreferences(targetId, { isMuted, isPinned }),
    onSuccess: invalidateConversations,
  })

  const rename = useMutation({
    mutationFn: (name: string) =>
      conversationService.rename(conversationId!, name),
    onSuccess: invalidateConversations,
  })

  const addMembers = useMutation({
    mutationFn: (userIds: string[]) =>
      conversationService.addMembers(conversationId!, userIds),
    onSuccess: invalidateConversations,
  })

  const removeMember = useMutation({
    mutationFn: (userId: string) =>
      conversationService.removeMember(conversationId!, userId),
    onSuccess: invalidateConversations,
  })

  const changeRole = useMutation({
    mutationFn: ({
      userId,
      role,
    }: {
      userId: string
      role: Exclude<ConversationMemberRole, "owner">
    }) => conversationService.changeRole(conversationId!, userId, role),
    onSuccess: invalidateConversations,
  })

  const leave = useMutation({
    mutationFn: () => conversationService.leave(conversationId!),
    onSuccess: invalidateConversations,
  })

  const remove = useMutation({
    mutationFn: () => conversationService.remove(conversationId!),
    onSuccess: invalidateConversations,
  })

  return {
    conversations,
    conversation,
    createDirect,
    createGroup,
    updatePreferences,
    rename,
    addMembers,
    removeMember,
    changeRole,
    leave,
    remove,
  }
}
