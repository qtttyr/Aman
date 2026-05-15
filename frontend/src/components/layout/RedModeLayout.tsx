import { Outlet } from "react-router-dom"

import { Header } from "@/components/layout/Header"
import { Navbar } from "@/components/layout/Navbar"
import { useAppStore } from "@/store/useAppStore"

export function RedModeLayout() {
  const isRedMode = useAppStore((state) => state.isRedMode)

  return (
    <div className={isRedMode ? "dark app-shell red-mode text-foreground" : "dark app-shell text-foreground"}>
      <Header />
      <main className="mx-auto max-w-5xl px-3 pb-20 pt-3 sm:px-4 sm:pb-24 sm:pt-4">
        <Outlet />
      </main>
      <Navbar />
    </div>
  )
}
