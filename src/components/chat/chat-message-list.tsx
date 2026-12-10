import { useEffect, useRef } from "react"
import { Loader2, MessageCircle } from "lucide-react"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Bubble, BubbleContent } from "@/components/ui/bubble"
import { Message, MessageAvatar, MessageContent } from "@/components/ui/message"
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
  useMessageScrollerVisibility,
} from "@/components/ui/message-scroller"
import { useScrollToLatestMessage } from "@/hooks/use-scroll-to-latest-message"
import type { Message as ChatMessage } from "@/schemas/message.schema"
import { Marker, MarkerContent } from "../ui/marker"

type ChatMessageListProps = {
  groups: ChatMessage[][]
  messages: ChatMessage[]
  userId?: string
  initials: string
  isPending: boolean
  isError: boolean
  hasNextPage: boolean
  isFetchingNextPage: boolean
  typingUsers: { id: string; username: string | null; email: string }[]
  onLoadOlder: () => void
  onMessageVisible: (messageId: string) => void
}

function ScrollToLatestMessage({ messageId }: { messageId?: string }) {
  useScrollToLatestMessage(messageId)
  return null
}

function MarkVisibleMessagesRead({
  messages,
  onMessageVisible,
}: {
  messages: ChatMessage[]
  onMessageVisible: (messageId: string) => void
}) {
  const { visibleMessageIds } = useMessageScrollerVisibility()
  const lastMarkedMessageId = useRef<string | null>(null)
  const visibleMessageIdSet = new Set(visibleMessageIds)
  let latestVisibleMessageId: string | undefined

  for (const message of messages) {
    if (visibleMessageIdSet.has(message.id)) {
      latestVisibleMessageId = message.id
    }
  }

  useEffect(() => {
    if (!latestVisibleMessageId) return

    const latestVisibleIndex = messages.findIndex(
      (message) => message.id === latestVisibleMessageId
    )
    const lastMarkedIndex = messages.findIndex(
      (message) => message.id === lastMarkedMessageId.current
    )

    if (latestVisibleIndex <= lastMarkedIndex) return

    if (lastMarkedMessageId.current === null) {
      lastMarkedMessageId.current = latestVisibleMessageId
      onMessageVisible(latestVisibleMessageId)
      return
    }

    const timeoutId = window.setTimeout(() => {
      lastMarkedMessageId.current = latestVisibleMessageId
      onMessageVisible(latestVisibleMessageId)
    }, 200)

    return () => window.clearTimeout(timeoutId)
  }, [latestVisibleMessageId, messages, onMessageVisible])

  return null
}

export function ChatMessageList({
  groups,
  messages,
  userId,
  initials,
  isPending,
  isError,
  hasNextPage,
  isFetchingNextPage,
  typingUsers,
  onLoadOlder,
  onMessageVisible,
}: ChatMessageListProps) {
  const latestGroup = groups[groups.length - 1]
  const latestMessageId = latestGroup?.[latestGroup.length - 1]?.id

  return (
    <section aria-label="Messages" className="min-h-0 flex-1 overflow-hidden">
      <MessageScrollerProvider autoScroll defaultScrollPosition="end">
        <ScrollToLatestMessage messageId={latestMessageId} />
        <MarkVisibleMessagesRead
          messages={messages}
          onMessageVisible={onMessageVisible}
        />
        <MessageScroller className="h-full">
          <MessageScrollerViewport className="h-full">
            <MessageScrollerContent className="relative gap-5 px-4 py-2">
              {hasNextPage && (
                <MessageScrollerItem key="load-older">
                  <div className="flex justify-center py-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      disabled={isFetchingNextPage}
                      onClick={onLoadOlder}
                    >
                      {isFetchingNextPage ? (
                        <>
                          <Loader2 className="size-4 animate-spin" />
                          Loading...
                        </>
                      ) : (
                        "Load older messages"
                      )}
                    </Button>
                  </div>
                </MessageScrollerItem>
              )}

              {isError && (
                <MessageScrollerItem key="error">
                  <p
                    role="alert"
                    className="text-center text-sm text-destructive"
                  >
                    Could not load messages.
                  </p>
                </MessageScrollerItem>
              )}

              {groups.length === 0 && !isPending && (
                <MessageScrollerItem key="empty">
                  <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
                    <div className="flex size-12 items-center justify-center rounded-full bg-muted">
                      <MessageCircle className="size-6 text-muted-foreground" />
                    </div>

                    <div>
                      <p className="text-sm font-medium">No messages yet</p>
                      <p className="text-xs text-muted-foreground">
                        Say hello and start a conversation!
                      </p>
                    </div>
                  </div>
                </MessageScrollerItem>
              )}

              {isPending && (
                <MessageScrollerItem key="loading">
                  <div className="flex justify-center py-8">
                    <Loader2
                      aria-label="Loading messages"
                      className="size-5 animate-spin text-muted-foreground"
                    />
                  </div>
                </MessageScrollerItem>
              )}

              {groups.flatMap((group) => {
                const isMine = group[0].senderId === userId

                return group.map((message, index) => {
                  const isFirst = index === 0
                  const isLast = index === group.length - 1
                  const bubbleCorners =
                    group.length === 1
                      ? "rounded-xl"
                      : isMine
                        ? isFirst
                          ? "rounded-tl-xl rounded-tr-xl rounded-bl-xl rounded-br-md"
                          : isLast
                            ? "rounded-tl-xl rounded-tr-md rounded-bl-xl rounded-br-xl"
                            : "rounded-tl-xl rounded-tr-md rounded-bl-xl rounded-br-md"
                        : isFirst
                          ? "rounded-tl-xl rounded-tr-xl rounded-bl-md rounded-br-xl"
                          : isLast
                            ? "rounded-tl-md rounded-tr-xl rounded-bl-xl rounded-br-xl"
                            : "rounded-tl-md rounded-tr-xl rounded-bl-md rounded-br-xl"

                  return (
                    <MessageScrollerItem
                      key={message.id}
                      messageId={message.id}
                      className={isLast ? undefined : "-mb-4"}
                    >
                      <Message
                        align={isMine ? "end" : "start"}
                        className="gap-2"
                      >
                        {!isMine && (
                          <MessageAvatar
                            className={`mb-5 size-8 shrink-0 ${isLast ? "" : "invisible"}`}
                          >
                            {isLast && (
                              <Avatar className="size-8">
                                <AvatarFallback className="text-[10px]">
                                  {initials}
                                </AvatarFallback>
                              </Avatar>
                            )}
                          </MessageAvatar>
                        )}

                        <MessageContent
                          className={`max-w-[88%] gap-1 sm:max-w-[78%] 2xl:max-w-[70%] ${
                            isMine ? "items-end" : "items-start"
                          }`}
                        >
                          <Bubble
                            variant={isMine ? "default" : "secondary"}
                            className="max-w-full"
                          >
                            <BubbleContent
                              className={`px-4 py-2.5 text-sm leading-6 wrap-anywhere whitespace-pre-wrap ${bubbleCorners}`}
                            >
                              {message.content}
                            </BubbleContent>
                          </Bubble>
                          {isLast && (
                            <time className="px-1 text-[11px] text-muted-foreground">
                              {message.createdAt.toLocaleTimeString([], {
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </time>
                          )}
                        </MessageContent>
                      </Message>
                    </MessageScrollerItem>
                  )
                })
              })}
              {typingUsers.length > 0 && (
                <Marker
                  role="status"
                  className="absolute bottom-0 left-0 w-full overflow-hidden px-3"
                >
                  <MarkerContent className="shimmer">
                    <span className="font-medium">
                      {typingUsers
                        .map((user) => user.username || user.email)
                        .join(", ")}
                    </span>{" "}
                    {typingUsers.length === 1 ? "is" : "are"} typing...
                  </MarkerContent>
                </Marker>
              )}
            </MessageScrollerContent>
          </MessageScrollerViewport>

          <MessageScrollerButton />
        </MessageScroller>
      </MessageScrollerProvider>
    </section>
  )
}
