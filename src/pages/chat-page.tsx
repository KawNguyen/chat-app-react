import { useCallback, useMemo } from "react"
import { useParams } from "react-router-dom"
import { Loader2 } from "lucide-react"

import { ChatComposer } from "@/components/chat/chat-composer"
import { ChatMessageList } from "@/components/chat/chat-message-list"
import { useConversation } from "@/hooks/use-conversation"
import { useMessage } from "@/hooks/use-message"
import { useUser } from "@/hooks/use-user"
import { useTyping } from "@/hooks/use-typing"
import { ChatHeader } from "@/components/chat/chat-header"
import { getErrorMessage } from "@/components/settings/settings-utils"
import { toast } from "@/components/ui/toast"

export default function ChatPage() {
  const { id } = useParams<{ id: string }>()
  const { user } = useUser()
  const { conversation, conversations, rename } = useConversation(id, {
    page: 1,
    limit: 100,
  })
  const { messagesQuery, messages, sendMessage, markRead } = useMessage(id)
  const { notifyTyping, typingUsers } = useTyping(id)
  const markReadMessage = markRead.mutate
  const markMessageRead = useCallback(
    (messageId: string) => {
      if (!id || !user?.id || messagesQuery.isPending) return

      markReadMessage(messageId)
    },
    [id, markReadMessage, messagesQuery.isPending, user?.id]
  )

  const otherMember = conversation.data?.members?.find(
    (member) => (member.userId ?? member.user?.id) !== user?.id
  )

  const title =
    conversation.data?.name ||
    otherMember?.user?.displayName ||
    otherMember?.user?.username ||
    otherMember?.user?.email ||
    "Conversation"
  const members = conversation.data?.members ?? []
  const unreadCount = useMemo(
    () =>
      (conversations.data?.items ?? []).reduce(
        (total, item) => total + (item.unreadCount ?? 0),
        0
      ),
    [conversations.data?.items]
  )

  const renameGroup = (name: string) => {
    rename.mutate(name, {
      onSuccess: () => {
        toast.add({
          title: "Group name updated",
          description: "The new name is now visible to group members.",
          type: "success",
        })
      },
      onError: (error) => {
        toast.add({
          title: "Could not rename group",
          description: getErrorMessage(error, "Please try again."),
          type: "error",
        })
      },
    })
  }

  const messageGroups = messages.reduce<(typeof messages)[]>(
    (groups, message) => {
      const currentGroup = groups[groups.length - 1]
      const previousMessage = currentGroup?.[currentGroup.length - 1]
      const timeBetweenMessages = previousMessage
        ? message.createdAt.getTime() - previousMessage.createdAt.getTime()
        : Infinity

      if (
        currentGroup &&
        previousMessage?.senderId === message.senderId &&
        timeBetweenMessages >= 0 &&
        timeBetweenMessages <= 5 * 60 * 1000
      ) {
        currentGroup.push(message)
      } else {
        groups.push([message])
      }

      return groups
    },
    []
  )
  if (!id) {
    return (
      <main className="flex flex-1 items-center justify-center">
        <p className="text-sm text-muted-foreground">Conversation not found.</p>
      </main>
    )
  }

  if (conversation.isPending) {
    return (
      <main className="flex flex-1 items-center justify-center">
        <Loader2 className="size-5 animate-spin text-muted-foreground" />
      </main>
    )
  }

  if (conversation.isError) {
    return (
      <main className="flex flex-1 items-center justify-center">
        <p className="text-sm text-destructive">
          Could not load this conversation.
        </p>
      </main>
    )
  }

  return (
    <main className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
      <ChatHeader
        conversationId={id}
        title={title}
        isGroup={conversation.data?.type === "group"}
        avatarUrl={
          conversation.data?.type === "group"
            ? conversation.data.avatarUrl
            : otherMember?.user?.avatarUrl
        }
        members={members}
        currentUserId={user?.id}
        onRenameGroup={renameGroup}
        isRenamingGroup={rename.isPending}
        unreadCount={unreadCount}
      />

      {markRead.isError && (
        <p role="alert" className="shrink-0 px-4 py-2 text-xs text-destructive">
          Could not mark messages as read.
        </p>
      )}

      <ChatMessageList
        groups={messageGroups}
        messages={messages}
        userId={user?.id}
        initials={title.slice(0, 2).toUpperCase()}
        isPending={messagesQuery.isPending}
        isError={messagesQuery.isError}
        hasNextPage={messagesQuery.hasNextPage}
        isFetchingNextPage={messagesQuery.isFetchingNextPage}
        onLoadOlder={() => void messagesQuery.fetchNextPage()}
        onMessageVisible={markMessageRead}
        typingUsers={typingUsers}
      />

      <ChatComposer
        notifyTyping={notifyTyping}
        isPending={sendMessage.isPending}
        isError={sendMessage.isError}
        onSend={(content, onSuccess) => {
          sendMessage.mutate({ content }, { onSuccess })
        }}
      />
    </main>
  )
}
