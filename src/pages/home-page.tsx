import { useState } from "react"

import { Moon } from "lucide-react"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Separator } from "@/components/ui/separator"
import { ConversationSidebar } from "@/components/sidebar/conversation/conversation-sidebar"
import { useIsMobile } from "@/hooks/use-mobile"

const conversations = [
  { name: "KA", width: "w-3/4" },
  { name: "MN", width: "w-full" },
  { name: "HD", width: "w-2/3" },
  { name: "QH", width: "w-3/4" },
  { name: "DV", width: "w-1/2" },
]

export default function HomePage() {
  const isMobile = useIsMobile()
  const [activeConversation, setActiveConversation] = useState<string | null>(
    null
  )

  if (isMobile) {
    return (
      <ConversationSidebar
        activeConversation={activeConversation}
        onSelectConversation={setActiveConversation}
        mobilePage
      />
    )
  }

  return (
    <main className="flex h-full w-full flex-col items-center justify-center overflow-hidden bg-background px-6">
      <div className="flex w-full max-w-3xl flex-col items-center text-center">
        {/* Heading */}
        <h1 className="text-2xl font-medium tracking-tight text-foreground">
          Chào mừng đến với <span className="font-semibold">Chat</span>
        </h1>

        <p className="mt-4 max-w-xl text-sm leading-6 text-muted-foreground">
          Khám phá những tiện ích hỗ trợ làm việc và trò chuyện cùng người thân,
          bạn bè để tối ưu hóa cho máy tính của bạn.
        </p>

        {/* Illustration */}
        <div className="relative my-10 flex w-full max-w-lg items-center justify-center">
          <Card className="w-full max-w-105 overflow-hidden rounded-xl py-0 shadow-lg">
            <CardContent className="flex h-64 p-0 sm:h-72">
              {/* Sidebar illustration */}
              <div className="w-[34%] shrink-0 bg-muted/40 p-3">
                <Skeleton className="mb-4 h-5 w-full" />

                <div className="space-y-3">
                  {conversations.map((conversation) => (
                    <div
                      key={conversation.name}
                      className="flex items-center gap-2"
                    >
                      <Avatar className="size-7">
                        <AvatarFallback className="text-[9px]">
                          {conversation.name}
                        </AvatarFallback>
                      </Avatar>

                      <div className="min-w-0 flex-1 space-y-1.5">
                        <Skeleton className={`h-2 ${conversation.width}`} />
                        <Skeleton className="h-2 w-full opacity-60" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <Separator orientation="vertical" />

              {/* Chat illustration */}
              <div className="flex min-w-0 flex-1 flex-col p-3">
                <div className="flex items-center gap-2 pb-3">
                  <Avatar className="size-7">
                    <AvatarFallback>GN</AvatarFallback>
                  </Avatar>

                  <div className="flex-1 space-y-1.5">
                    <Skeleton className="h-2 w-20" />
                    <Skeleton className="h-1.5 w-12" />
                  </div>
                </div>

                <Separator />

                <div className="flex flex-1 flex-col justify-end gap-3 py-3">
                  <Skeleton className="h-7 w-32 rounded-lg rounded-bl-none" />

                  <Skeleton className="ml-auto h-8 w-40 rounded-lg rounded-br-none bg-primary/20" />

                  <Skeleton className="h-7 w-24 rounded-lg rounded-bl-none" />

                  <Skeleton className="ml-auto h-8 w-32 rounded-lg rounded-br-none bg-primary/20" />
                </div>

                <div className="h-8 rounded-md border bg-muted/50" />
              </div>
            </CardContent>
          </Card>

          {/* Floating moon */}
          <div className="absolute top-1/2 -right-3 flex size-16 -translate-y-1/2 items-center justify-center rounded-full bg-muted shadow-lg">
            <Moon className="size-8 fill-current" />
          </div>
        </div>

        {/* Feature */}
        <h2 className="text-lg font-medium text-primary">
          Trò chuyện mọi lúc, mọi nơi
        </h2>

        <p className="mt-2 text-sm text-muted-foreground">
          Kết nối với mọi người dễ dàng trên máy tính.
        </p>
      </div>
    </main>
  )
}
