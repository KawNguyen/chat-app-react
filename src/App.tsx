import { BrowserRouter, Routes, Route } from "react-router-dom"
import AuthGuard from "./components/protected-route"
import MainLayout from "./layouts/main-layout"
import RealtimeLayout from "./layouts/realtime-layout"
import ChatPage from "./pages/chat-page"
import HomePage from "./pages/home-page"
import UsernameSetupPage from "./pages/username-setup-page"
import { UsernameGuard } from "./components/protected-route"
import AuthLayout from "./layouts/auth-layout"
import { SignInForm } from "./components/auth/sign-in-form"
import { SignupForm } from "./components/auth/sign-up-form"

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AuthGuard type="guest" />}>
          <Route element={<AuthLayout />}>
            <Route path="/sign-up" element={<SignupForm />} />
            <Route path="/sign-in" element={<SignInForm />} />
          </Route>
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
