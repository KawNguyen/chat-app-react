import { Navigate, Outlet } from "react-router-dom"

import { useUser } from "@/hooks/use-user"

type AuthGuardProps = {
  type: "protected" | "guest"
  redirectTo?: string
}

export default function AuthGuard({ type, redirectTo }: AuthGuardProps) {
  const { user, isAuthenticated, isLoading } = useUser()

  if (isLoading) {
    return (
      <div className="flex min-h-svh items-center justify-center text-sm text-muted-foreground">
        Loading...
      </div>
    )
  }

  if (type === "protected" && !isAuthenticated) {
    return <Navigate to={redirectTo ?? "/sign-in"} replace />
  }

  if (type === "guest" && isAuthenticated) {
    const destination =
      redirectTo ?? (user?.username?.trim() ? "/" : "/complete-username")
    return <Navigate to={destination} replace />
  }

  return <Outlet />
}

export function UsernameGuard() {
  const { user, isLoading } = useUser()

  if (isLoading) {
    return (
      <div className="flex min-h-svh items-center justify-center text-sm text-muted-foreground">
        Loading...
      </div>
    )
  }

  if (!user?.username?.trim()) {
    return <Navigate to="/complete-username" replace />
  }

  return <Outlet />
}
