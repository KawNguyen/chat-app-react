import { useRef, useState } from "react"
import type { SubmitEvent } from "react"
import { Loader2, Send } from "lucide-react"
// import { Marker, MarkerContent } from "../ui/marker"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupTextarea,
} from "@/components/ui/input-group"

type ChatComposerProps = {
  notifyTyping: () => void
  isPending: boolean
  isError: boolean
  onSend: (content: string, onSuccess: () => void) => void
}

export function ChatComposer({
  notifyTyping,
  isPending,
  isError,
  onSend,
}: ChatComposerProps) {
  const [draft, setDraft] = useState("")
  const draftInputRef = useRef<HTMLTextAreaElement>(null)

  const submitMessage = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault()

    const content = draft.trim()
    if (!content || isPending) return

    onSend(content, () => {
      setDraft("")
      if (draftInputRef.current) {
        draftInputRef.current.style.height = "auto"
      }
    })
  }

  return (
    <footer className="shrink-0 px-3 py-3">
      <form onSubmit={submitMessage}>
        <InputGroup className="min-h-12 rounded-3xl bg-muted/70 shadow-sm transition-colors focus-within:border-ring">
          <InputGroupTextarea
            ref={draftInputRef}
            aria-label="Write a message"
            className="max-h-36 min-h-10 overflow-y-auto px-3 py-2.5 text-sm leading-5"
            maxLength={2000}
            placeholder="Write a message..."
            rows={1}
            value={draft}
            onChange={(event) => {
              setDraft(event.target.value)
              if (event.target.value.trim()) {
                notifyTyping()
              }
              const textarea = event.currentTarget
              textarea.style.height = "auto"
              textarea.style.height = `${Math.min(textarea.scrollHeight, 144)}px`
            }}
            onKeyDown={(event) => {
              if (
                event.key === "Enter" &&
                !event.shiftKey &&
                !event.nativeEvent.isComposing
              ) {
                event.preventDefault()
                event.currentTarget.form?.requestSubmit()
              }
            }}
          />
          <InputGroupAddon align="inline-end" className="self-end">
            <InputGroupButton
              type="submit"
              size="icon-sm"
              className="size-10 rounded-full bg-primary text-primary-foreground transition-transform hover:scale-105 hover:bg-primary/90"
              disabled={!draft.trim() || isPending}
              aria-label="Send message"
            >
              {isPending ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Send className="size-4" />
              )}
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>

        {isError && (
          <p role="alert" className="mt-2 text-xs text-destructive">
            Could not send the message. Please try again.
          </p>
        )}
      </form>
    </footer>
  )
}
