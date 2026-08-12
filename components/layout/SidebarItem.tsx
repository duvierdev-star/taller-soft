// SidebarItem component reutilizable
"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { LucideIcon } from "lucide-react"

interface SidebarItemProps {
  name: string
  href: string
  icon: LucideIcon
  active?: boolean
}

export default function SidebarItem({ name, href, icon: Icon }: SidebarItemProps) {
  const pathname = usePathname()
  const isActive = pathname === href || pathname.startsWith(href)

  return (
    <Link
      href={href}
      className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors
        ${isActive ? "bg-cyan-500/15 text-cyan-400" : "text-slate-400 hover:bg-slate-800/60 hover:text-slate-200"}`}
    >
      <Icon className={`w-4.5 h-4.5 shrink-0 ${isActive ? "text-cyan-400" : "text-slate-500"}`} />
      {name}
    </Link>
  )
}
