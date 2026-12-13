import { useCallback, useEffect, useRef, useState } from "react"

import { toast } from "@/components/ui/toast"
import {
  ACCEPTED_AVATAR_TYPES,
  MAX_AVATAR_SIZE,
} from "@/constants/conversation-setting"
import { queryClient } from "@/lib/query-client"
import { getErrorMessage } from "@/components/settings/settings-utils"
import { getMemberId } from "@/lib/utils"
import { conversationService } from "@/service/conversation.service"

import type {
  ConversationList,
  ConversationMember,
} from "@/schemas/converastion.schema"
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

export const setConversationUnreadCount = (
  conversationId: string,
  unreadCount: number
) =>
  queryClient.setQueriesData<ConversationList>(
    { queryKey: conversationKeys.lists() },
    (current) => {
      if (!current) return current

      let changed = false
      const items = current.items.map((conversation) => {
        if (
          conversation.id !== conversationId ||
          conversation.unreadCount === unreadCount
        ) {
          return conversation
        }

        changed = true
        return { ...conversation, unreadCount }
      })

      return changed ? { ...current, items } : current
    }
  )

export type EditableRole = Exclude<ConversationMemberRole, "owner">

export function useAvatarUpload(conversationId: string) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const previewRef = useRef<string | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const upload = useMutation({
    mutationFn: (file: File) =>
      conversationService.uploadAvatar(conversationId, file),
    onSuccess: invalidateConversations,
  })

  const resetInput = () => {
    if (fileInputRef.current) fileInputRef.current.value = ""
  }

  const clearPreview = useCallback(() => {
    if (previewRef.current) URL.revokeObjectURL(previewRef.current)
    previewRef.current = null
    setPreviewUrl(null)
  }, [])

  useEffect(
    () => () => {
      if (previewRef.current) URL.revokeObjectURL(previewRef.current)
    },
    []
  )

  const selectAvatar = (file?: File) => {
    if (!file) return

    if (!ACCEPTED_AVATAR_TYPES.includes(file.type)) {
      toast.add({
        title: "Unsupported file type",
        description: "Choose a JPEG, PNG, WebP, or GIF image.",
        type: "error",
      })
      resetInput()
      return
    }

    if (file.size > MAX_AVATAR_SIZE) {
      toast.add({
        title: "Image is too large",
        description: "Choose an image smaller than 10 MB.",
        type: "error",
      })
      resetInput()
      return
    }

    clearPreview()
    const url = URL.createObjectURL(file)
    previewRef.current = url
    setPreviewUrl(url)
    setSelectedFile(file)
    resetInput()
  }

  const confirmAvatar = () => {
    if (!selectedFile || upload.isPending) return

    upload.mutate(selectedFile, {
      onSuccess: () => {
        setSelectedFile(null)
        clearPreview()
        resetInput()
        toast.add({
          title: "Group photo updated",
          description: "The conversation avatar has been changed.",
          type: "success",
        })
      },
      onError: (error) => {
        toast.add({
          title: "Could not update group photo",
          description: getErrorMessage(error, "Please try again."),
          type: "error",
        })
      },
    })
  }

  const cancelAvatar = () => {
    if (upload.isPending) return
    setSelectedFile(null)
    clearPreview()
    resetInput()
  }

  return {
    fileInputRef,
    previewUrl,
    isPending: upload.isPending,
    selectAvatar,
    confirmAvatar,
    cancelAvatar,
  }
}

export type AvatarUpload = ReturnType<typeof useAvatarUpload>

export function useMemberRole(conversationId: string) {
  const changeRole = useMutation({
    mutationFn: ({ userId, role }: { userId: string; role: EditableRole }) =>
      conversationService.changeRole(conversationId, userId, role),
    onSuccess: invalidateConversations,
  })

  const updateRole = (member: ConversationMember, role: EditableRole) => {
    const userId = getMemberId(member)
    if (!userId) return

    changeRole.mutate(
      { userId, role },
      {
        onError: (error) => {
          toast.add({
            title: "Could not update member role",
            description: getErrorMessage(error, "Please try again."),
            type: "error",
          })
        },
      }
    )
  }

  return { updateRole, isPending: changeRole.isPending }
}

export function useConversationManagement(conversationId: string) {
  const addMembers = useMutation({
    mutationFn: (userIds: string[]) =>
      conversationService.addMembers(conversationId, userIds),
    onSuccess: invalidateConversations,
  })

  const removeMember = useMutation({
    mutationFn: (userId: string) =>
      conversationService.removeMember(conversationId, userId),
    onSuccess: invalidateConversations,
  })

  const leave = useMutation({
    mutationFn: () => conversationService.leave(conversationId),
    onSuccess: invalidateConversations,
  })

  const remove = useMutation({
    mutationFn: () => conversationService.remove(conversationId),
    onSuccess: invalidateConversations,
  })

  return { addMembers, removeMember, leave, remove }
}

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

  const management = useConversationManagement(conversationId!)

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

  return {
    conversations,
    conversation,
    createDirect,
    createGroup,
    updatePreferences,
    rename,
    addMembers: management.addMembers,
    removeMember: management.removeMember,
    changeRole,
    leave: management.leave,
    remove: management.remove,
  }
}
