import { useState } from "react"
import { LogOut, Trash2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { ConfirmActionDialog } from "./confirm-action-dialog"

type Props = {
  canLeave: boolean
  canDelete: boolean
  leavePending: boolean
  deletePending: boolean
  onLeave: () => Promise<void>
  onDelete: () => Promise<void>
}

type Action = "leave" | "delete" | null

export function GroupActionsCard({
  canLeave,
  canDelete,
  leavePending,
  deletePending,
  onLeave,
  onDelete,
}: Props) {
  const [action, setAction] = useState<Action>(null)

  if (!canLeave && !canDelete) return null

  const isLeaving = action === "leave"
  const isDeleting = action === "delete"

  return (
    <>
      <section className="flex flex-col gap-3 rounded-xl border border-destructive/30 p-4">
        <div>
          <h3 className="text-sm font-medium text-destructive">
            Group actions
          </h3>
          <p className="text-sm text-muted-foreground">
            These actions affect your access to this conversation.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {canLeave && (
            <Button
              type="button"
              variant="outline"
              className="text-destructive"
              disabled={leavePending || deletePending}
              onClick={() => setAction("leave")}
            >
              <LogOut />
              Leave group
            </Button>
          )}
          {canDelete && (
            <Button
              type="button"
              variant="destructive"
              disabled={leavePending || deletePending}
              onClick={() => setAction("delete")}
            >
              <Trash2 />
              Delete group
            </Button>
          )}
        </div>
      </section>

      <ConfirmActionDialog
        open={isLeaving}
        onOpenChange={(open) => {
          if (!open) setAction(null)
        }}
        title="Leave this group?"
        description="You will no longer see this conversation or its messages. If you are the owner, ownership will be transferred to another member."
        confirmLabel="Leave group"
        onConfirm={onLeave}
      />
      <ConfirmActionDialog
        open={isDeleting}
        onOpenChange={(open) => {
          if (!open) setAction(null)
        }}
        title="Delete this group?"
        description="This permanently deletes the group and its messages for everyone. This action cannot be undone."
        confirmLabel="Delete group"
        onConfirm={onDelete}
      />
    </>
  )
}
