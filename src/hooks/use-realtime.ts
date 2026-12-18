import { useEffect } from "react"

import { queryClient } from "@/lib/query-client"
import {
  messageKeys,
  newestCreatedAt,
  removeMessage,
  upsertMessage,
  type MessagePages,
} from "@/lib/message-cache"

import { socket } from "@/lib/socket"
import { messageService } from "@/service/message.service"

import { MessageDeletedSchema, MessageSchema } from "@/schemas/message.schema"
import {
  ConversationUpdatedSchema,
  type ConversationList,
} from "@/schemas/converastion.schema"

import {
  FriendEventSchema,
  OnlineFriendStatusSchema,
  type OnlineFriendStatus,
} from "@/schemas/friend.schema"

import { AppEvents } from "@/constants/app-envent"
import { friendKeys, updateFriendCaches, userKeys } from "@/lib/friend-cache"
import { playMessageNotification } from "@/lib/message-notification"
import {
  conversationKeys,
  invalidateConversationLists,
  invalidateConversations,
} from "./use-conversation"

async function catchUp() {
  const loaded = queryClient.getQueriesData<MessagePages>({
    queryKey: messageKeys.all,
  })

  await Promise.all(
    loaded.map(async ([key, data]) => {
      const after = newestCreatedAt(data)

      if (!after) return

      const missed = await messageService.messages(key[1] as string, { after })

      missed.forEach(upsertMessage)
    })
  )

  invalidateConversations()
}

function refreshOnlineFriends() {
  socket.emit(AppEvents.OnlineFriends)
}

function updateConversationList(raw: unknown) {
  const parsed = ConversationUpdatedSchema.safeParse(raw)

  if (!parsed.success) {
    console.warn("[socket] bad conversation update payload", parsed.error)
    return
  }

  const { conversationId, lastMessage } = parsed.data

  queryClient.setQueriesData<ConversationList>(
    { queryKey: conversationKeys.lists() },
    (current) => {
      if (!current) return current

      const conversation = current.items.find(
        (item) => item.id === conversationId
      )
      if (!conversation) return current

      const currentLastMessage = conversation.lastMessage
      const incomingTime = lastMessage.createdAt.getTime()
      const currentTime = currentLastMessage?.createdAt.getTime()
      if (
        currentLastMessage &&
        currentTime !== undefined &&
        (currentTime > incomingTime ||
          (currentTime === incomingTime &&
            currentLastMessage.id >= lastMessage.id))
      ) {
        return current
      }

      const sender =
        lastMessage.sender ??
        conversation.members?.find(
          (member) =>
            (member.userId ?? member.user?.id) === lastMessage.senderId
        )?.user

      return {
        ...current,
        items: current.items
          .map((item) =>
            item.id === conversationId
              ? { ...item, lastMessage: { ...lastMessage, sender } }
              : item
          )
          .sort(
            (a, b) =>
              (b.lastMessage?.createdAt ?? b.createdAt).getTime() -
              (a.lastMessage?.createdAt ?? a.createdAt).getTime()
          ),
      }
    }
  )
}

export function useRealtime(enabled: boolean) {
  useEffect(() => {
    if (!enabled) return

    const onConnect = () => {
      void catchUp().catch((error) =>
        console.warn("[socket] catch-up failed", error)
      )
    }

    const onDisconnect = () => {
      queryClient.setQueryData(friendKeys.online, [])
    }

    const onConnectError = (error: Error) => {
      console.warn("[socket] connection failed", error)
    }

    const onException = (error: unknown) => {
      console.warn("[socket] exception", error)
    }

    const onMessageCreated = (raw: unknown) => {
      const parsed = MessageSchema.safeParse(raw)

      if (parsed.success) {
        const currentUser = queryClient.getQueryData<{ id?: string }>([
          "auth",
          "me",
        ])

        if (currentUser?.id && parsed.data.senderId !== currentUser.id) {
          playMessageNotification()
        }

        upsertMessage(parsed.data)
        updateConversationList({
          conversationId: parsed.data.conversationId,
          lastMessage: parsed.data,
        })
      } else {
        console.warn("[socket] bad message payload", parsed.error)
      }

      void invalidateConversationLists()
    }

    const onMessageUpdated = (raw: unknown) => {
      const parsed = MessageSchema.safeParse(raw)

      if (parsed.success) {
        upsertMessage(parsed.data)
      } else {
        console.warn("[socket] bad message payload", parsed.error)
      }

      void invalidateConversationLists()
    }

    const onDeleted = (raw: unknown) => {
      const parsed = MessageDeletedSchema.safeParse(raw)

      if (!parsed.success) {
        console.warn("[socket] bad deleted message payload", parsed.error)
        return
      }

      removeMessage(parsed.data.conversationId, parsed.data.id)

      invalidateConversations()
    }

    const onConversationUpdated = (raw: unknown) => {
      updateConversationList(raw)
    }

    const onMembersChanged = ({
      conversationId,
    }: {
      conversationId: string
    }) => {
      queryClient.removeQueries({
        queryKey: messageKeys.list(conversationId),
      })

      invalidateConversations()
    }

    const onPresenceChanged = (raw: unknown) => {
      const parsed = OnlineFriendStatusSchema.safeParse(raw)

      if (!parsed.success) {
        console.warn("[socket] bad presence payload", parsed.error)
        return
      }

      queryClient.setQueryData<OnlineFriendStatus[]>(
        friendKeys.online,
        (current = []) => [
          ...current.filter((status) => status.userId !== parsed.data.userId),
          parsed.data,
        ]
      )
    }

    const onOnlineFriends = (raw: unknown) => {
      const parsed = OnlineFriendStatusSchema.array().safeParse(raw)

      if (parsed.success) {
        queryClient.setQueryData(friendKeys.online, parsed.data)
      } else {
        console.warn("[socket] bad online friends payload", parsed.error)
      }
    }

    const onPresenceReady = () => {
      refreshOnlineFriends()
    }

    const handleFriendEvent = (
      raw: unknown,
      kind: "requested" | "responded" | "deleted"
    ) => {
      const parsed = FriendEventSchema.safeParse(raw)

      if (!parsed.success) {
        console.warn("[socket] bad friend payload", parsed.error)
        return
      }

      const currentUser = queryClient.getQueryData<{ id?: string }>([
        "auth",
        "me",
      ])
      if (!currentUser?.id) {
        console.warn(
          "[socket] received friend event before current user loaded"
        )
        void Promise.all([
          queryClient.invalidateQueries({ queryKey: friendKeys.all }),
          queryClient.invalidateQueries({ queryKey: userKeys.find }),
        ]).catch((error) =>
          console.warn("[socket] friend cache recovery failed", error)
        )
        return
      }

      updateFriendCaches(parsed.data, kind, currentUser.id)

      if (parsed.data.status === "accepted") {
        refreshOnlineFriends()
      }
    }
    const onFriendRequested = (raw: unknown) =>
      handleFriendEvent(raw, "requested")
    const onFriendResponded = (raw: unknown) =>
      handleFriendEvent(raw, "responded")
    const onFriendDeleted = (raw: unknown) => handleFriendEvent(raw, "deleted")

    socket.on("connect", onConnect)
    socket.on("disconnect", onDisconnect)
    socket.on("connect_error", onConnectError)
    socket.on("exception", onException)

    socket.on(AppEvents.PresenceReady, onPresenceReady)

    socket.on(AppEvents.OnlineFriends, onOnlineFriends)

    socket.on(AppEvents.PresenceChanged, onPresenceChanged)

    socket.on(AppEvents.MessageCreated, onMessageCreated)

    socket.on(AppEvents.MessageUpdated, onMessageUpdated)

    socket.on(AppEvents.MessageDeleted, onDeleted)

    socket.on(AppEvents.ConversationUpdated, onConversationUpdated)

    socket.on(AppEvents.MembersChanged, onMembersChanged)

    socket.on(AppEvents.FriendRequested, onFriendRequested)

    socket.on(AppEvents.FriendResponded, onFriendResponded)

    socket.on(AppEvents.FriendDeleted, onFriendDeleted)

    socket.connect()

    return () => {
      socket.off("connect", onConnect)
      socket.off("disconnect", onDisconnect)
      socket.off("connect_error", onConnectError)
      socket.off("exception", onException)

      socket.off(AppEvents.PresenceReady, onPresenceReady)

      socket.off(AppEvents.OnlineFriends, onOnlineFriends)

      socket.off(AppEvents.PresenceChanged, onPresenceChanged)

      socket.off(AppEvents.MessageCreated, onMessageCreated)

      socket.off(AppEvents.MessageUpdated, onMessageUpdated)

      socket.off(AppEvents.MessageDeleted, onDeleted)

      socket.off(AppEvents.ConversationUpdated, onConversationUpdated)

      socket.off(AppEvents.MembersChanged, onMembersChanged)

      socket.off(AppEvents.FriendRequested, onFriendRequested)

      socket.off(AppEvents.FriendResponded, onFriendResponded)

      socket.off(AppEvents.FriendDeleted, onFriendDeleted)

      socket.disconnect()
    }
  }, [enabled])
}
