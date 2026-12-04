import { useRealtime } from "@/hooks/use-realtime"
import { Outlet } from "react-router-dom"

export default function RealtimeLayout() {
  useRealtime(true)
  return <Outlet />
}
