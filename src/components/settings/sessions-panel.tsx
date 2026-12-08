import { useState } from "react"
import { LogOut } from "lucide-react"
import { useNavigate } from "react-router-dom"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { toast } from "@/components/ui/toast"
import { useAuth } from "@/hooks/use-auth"
import { getErrorMessage } from "./settings-utils"

export function SessionsPanel() {
  const navigate = useNavigate()
  const { signoutEverywhere } = useAuth()
  const [confirming, setConfirming] = useState(false)

  const signOut = () => {
    signoutEverywhere.mutate(undefined, {
      onSuccess: () => {
        toast.add({
          title: "Signed out everywhere",
          description: "All active sessions have been signed out.",
          type: "success",
        })
        navigate("/sign-in", { replace: true })
      },
      onError: (error) => {
        toast.add({
          title: "Could not sign out everywhere",
          description: getErrorMessage(error, "Please try again."),
          type: "error",
        })
      },
    })
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Active sessions</CardTitle>
        <CardDescription>
          Sign out this device and revoke sessions on your other devices.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <div className="flex items-start gap-3 rounded-lg border p-4">
          <LogOut className="mt-0.5 size-4 text-muted-foreground" />
          <div className="flex-1 space-y-1">
            <p className="text-sm font-medium">Sign out everywhere</p>
            <p className="text-sm text-muted-foreground">
              You will need to sign in again on each device.
            </p>
          </div>
          {!confirming && (
            <Button
              variant="destructive"
              size="sm"
              onClick={() => setConfirming(true)}
            >
              Sign out
            </Button>
          )}
        </div>
        {confirming && (
          <div
            role="alert"
            className="flex flex-col gap-3 rounded-lg border border-destructive/30 bg-destructive/5 p-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <p className="text-sm">
              Revoke every active session, including this one?
            </p>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={signoutEverywhere.isPending}
                onClick={() => setConfirming(false)}
              >
                Cancel
              </Button>
              <Button
                variant="destructive"
                size="sm"
                disabled={signoutEverywhere.isPending}
                onClick={signOut}
              >
                {signoutEverywhere.isPending
                  ? "Signing out..."
                  : "Confirm sign out"}
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
