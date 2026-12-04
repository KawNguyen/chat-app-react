import { BrowserRouter, Routes, Route } from "react-router-dom"
import SignUpPage from "./pages/sign-up-page"
import SignInPage from "./pages/sign-in-page"
import AuthGuard from "./components/protected-route"
import MainLayout from "./layouts/main-layout"
import RealtimeLayout from "./layouts/realtime-layout"
import ChatPage from "./pages/chat-page"
import HomePage from "./pages/home-page"
import UsernameSetupPage from "./pages/username-setup-page"
import { UsernameGuard } from "./components/protected-route"

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AuthGuard type="guest" />}>
          <Route path="/sign-up" element={<SignUpPage />} />
          <Route path="/sign-in" element={<SignInPage />} />
        </Route>
        <Route element={<AuthGuard type="protected" />}>
          <Route path="/complete-username" element={<UsernameSetupPage />} />
          <Route element={<UsernameGuard />}>
            <Route element={<RealtimeLayout />}>
              <Route element={<MainLayout />}>
                <Route path="/" element={<HomePage />} />
                <Route path="/chat/:id" element={<ChatPage />} />
              </Route>
            </Route>
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
