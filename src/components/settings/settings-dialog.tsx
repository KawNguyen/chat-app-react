import { useState, type CSSProperties } from "react"

import { Button } from "@/components/ui/button"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
} from "@/components/ui/sidebar"
import { ImagePanel } from "./image-panel"
import { PasswordPanel } from "./password-panel"
import { ProfilePanel } from "./profile-panel"
import { SessionsPanel } from "./sessions-panel"
import { settingsTabs, type SettingsTab } from "./settings-tabs"
import type { SettingsDialogProps } from "./settings.types"

export function SettingsDialog({
  user,
  open,
  onOpenChange,
}: SettingsDialogProps) {
  const [activeTab, setActiveTab] = useState<SettingsTab>("profile")
  const activeSection = settingsTabs.find((tab) => tab.id === activeTab)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="h-[min(680px,calc(100dvh-2rem))] overflow-hidden p-0 md:max-h-[min(720px,calc(100dvh-2rem))] md:max-w-225">
        <DialogTitle className="sr-only">Profile settings</DialogTitle>
        <DialogDescription className="sr-only">
          Manage your profile, image, password, and active sessions.
        </DialogDescription>
        <SidebarProvider
          className="items-start"
          style={{ "--sidebar-width": "13rem" } as CSSProperties}
        >
          <Sidebar collapsible="none" className="hidden border-r md:flex">
            <SidebarContent>
              <SidebarGroup>
                <SidebarGroupContent>
                  <SidebarMenu>
                    {settingsTabs.map((tab) => (
                      <SidebarMenuItem key={tab.id}>
                        <SidebarMenuButton
                          isActive={activeTab === tab.id}
                          onClick={() => setActiveTab(tab.id)}
                        >
                          <tab.icon />
                          <span>{tab.label}</span>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    ))}
                  </SidebarMenu>
                </SidebarGroupContent>
              </SidebarGroup>
            </SidebarContent>
          </Sidebar>

          <main className="flex h-full min-w-0 flex-1 flex-col overflow-hidden">
            <header className="flex h-16 shrink-0 items-center gap-2 border-b">
              <div className="flex items-center gap-2 px-4">
                <Breadcrumb>
                  <BreadcrumbList>
                    <BreadcrumbItem className="hidden md:block">
                      <BreadcrumbLink href="#">Settings</BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator className="hidden md:block" />
                    <BreadcrumbItem>
                      <BreadcrumbPage>{activeSection?.label}</BreadcrumbPage>
                    </BreadcrumbItem>
                  </BreadcrumbList>
                </Breadcrumb>
              </div>
            </header>

            <nav
              aria-label="Profile settings"
              className="grid grid-cols-2 gap-1 border-b p-2 md:hidden"
            >
              {settingsTabs.map((tab) => (
                <Button
                  key={tab.id}
                  variant={activeTab === tab.id ? "secondary" : "ghost"}
                  size="sm"
                  className="justify-start"
                  onClick={() => setActiveTab(tab.id)}
                >
                  <tab.icon />
                  {tab.label}
                </Button>
              ))}
            </nav>

            <div className="flex-1 overflow-y-auto p-4 sm:p-6">
              <div className="mx-auto w-full max-w-2xl">
                {activeTab === "profile" && <ProfilePanel user={user} />}
                {activeTab === "image" && <ImagePanel user={user} />}
                {activeTab === "password" && <PasswordPanel />}
                {activeTab === "sessions" && <SessionsPanel />}
              </div>
            </div>
          </main>
        </SidebarProvider>
      </DialogContent>
    </Dialog>
  )
}
