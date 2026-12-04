import { useState, type FormEvent } from "react"
import { Navigate, useNavigate } from "react-router-dom"
import axios from "axios"

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useChangeUsername, useUser } from "@/hooks/use-user"
import { Label } from "@/components/ui/label"

export default function UsernameSetupPage() {
  const navigate = useNavigate()
  const { user, isLoading } = useUser()
  const changeUsername = useChangeUsername()
  const [username, setUsername] = useState("")
  const [errorMessage, setErrorMessage] = useState("")

  if (isLoading) {
    return (
      <div className="flex min-h-svh items-center justify-center text-sm text-muted-foreground">
        Loading...
      </div>
    )
  }

  if (user?.username?.trim()) {
    return <Navigate to="/" replace />
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const normalizedUsername = username.trim()

    if (!normalizedUsername) {
      setErrorMessage("Username is required.")
      return
    }

    setErrorMessage("")

    try {
      await changeUsername.mutateAsync(normalizedUsername)
      navigate("/", { replace: true })
    } catch (error) {
      const responseMessage = axios.isAxiosError(error)
        ? error.response?.data?.message
        : undefined
      setErrorMessage(
        typeof responseMessage === "string"
          ? responseMessage
          : "Could not save your username. Please try again."
      )
    }
  }

  return (
    <main className="flex min-h-svh items-center justify-center bg-muted p-6">
      <Card className="w-full max-w-sm">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">Choose a username</CardTitle>
          <CardDescription>
            Set your username to continue to the app.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          <form onSubmit={handleSubmit}>
            <div className="flex flex-col gap-6">
              <div className="grid gap-2">
                <Label htmlFor="username">Username</Label>
                <Input
                  id="username"
                  name="username"
                  autoComplete="username"
                  autoFocus
                  required
                  value={username}
                  onChange={(event) => setUsername(event.target.value)}
                  aria-invalid={Boolean(errorMessage)}
                  aria-describedby={errorMessage ? "username-error" : undefined}
                />
                {errorMessage && (
                  <p
                    id="username-error"
                    role="alert"
                    className="text-sm text-destructive"
                  >
                    {errorMessage}
                  </p>
                )}
              </div>
            </div>
          </form>
        </CardContent>

        <CardFooter>
          <Button
            type="submit"
            className="w-full"
            disabled={!username.trim() || changeUsername.isPending}
          >
            {changeUsername.isPending ? "Saving..." : "Continue"}
          </Button>
        </CardFooter>
      </Card>
    </main>
  )
}
