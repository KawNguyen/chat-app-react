import { useEffect, useRef } from "react"

import {
  useMessageScroller,
  useMessageScrollerScrollable,
} from "@/components/ui/message-scroller"

export function useScrollToLatestMessage(messageId?: string) {
  const { scrollToEnd } = useMessageScroller()
  const { end: canScrollToEnd } = useMessageScrollerScrollable()
  const previousMessageId = useRef(messageId)
  const wasAtBottom = useRef(true)

  useEffect(() => {
    if (messageId !== previousMessageId.current) {
      if (messageId && wasAtBottom.current) {
        scrollToEnd({ behavior: "smooth" })
      }

      previousMessageId.current = messageId
    }

    wasAtBottom.current = !canScrollToEnd
  }, [canScrollToEnd, messageId, scrollToEnd])
}
