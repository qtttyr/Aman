import { BooksIcon, HouseIcon, MapTrifoldIcon, SirenIcon } from "@phosphor-icons/react"
import { NavLink } from "react-router-dom"

import { cn } from "@/lib/utils"

const navItems = [
  { to: "/", label: "Home", icon: HouseIcon },
  { to: "/map", label: "Map", icon: MapTrifoldIcon },
  { to: "/academy", label: "Guide", icon: BooksIcon },
  { to: "/sos", label: "SOS", icon: SirenIcon },
]

export function Navbar() {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-background/92 px-2 py-2 backdrop-blur-xl md:left-1/2 md:w-fit md:-translate-x-1/2 md:rounded-t-xl md:border md:px-3">
      <div className="mx-auto grid max-w-sm grid-cols-4 gap-1 md:flex">
        {navItems.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              cn(
                "flex h-11 flex-col items-center justify-center gap-0.5 rounded-lg px-2 text-[11px] font-medium text-muted-foreground transition md:h-10 md:flex-row md:gap-1.5 md:px-3 md:text-sm",
                isActive && "bg-primary text-primary-foreground shadow-sm",
              )
            }
          >
            <Icon className="size-4.5 md:size-5" weight="bold" />
            <span>{label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  )
}
