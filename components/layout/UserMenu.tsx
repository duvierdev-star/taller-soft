"use client"

import { Menu, X, Sun, Moon } from "lucide-react"
import { useState } from "react"

export default function UserMenu() {
  const [open, setOpen] = useState(false)

  return (
    <div className="relative">
      {/* Botón de avatar */}
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition"
        aria-label="Menú de usuario"
      >
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center text-white text-sm font-bold">
          A
        </div>
        <span className="hidden sm:block text-sm font-medium text-slate-700 dark:text-slate-200">
          Admin
        </span>
        {open ? <X size={18} /> : <Menu size={18} />}
      </button>

      {/* Dropdown */}
      {open && (
        <div className="absolute right-0 mt-2 w-48 rounded-xl bg-white dark:bg-slate-900 shadow-lg ring-1 ring-slate-200 dark:ring-slate-700 z-20">
          <ul className="py-1">
            <li>
              <a
                href="#"
                className="flex items-center px-4 py-2 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                Perfil
              </a>
            </li>
            <li>
              <a
                href="#"
                className="flex items-center px-4 py-2 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                Configuración
              </a>
            </li>
            <li>
              <button
                className="flex w-full items-center px-4 py-2 text-sm text-red-600 hover:bg-slate-100 dark:hover:bg-slate-800"
                onClick={() => {
                  // Aquí iría la lógica de logout con next-auth
                }}
              >
                Cerrar sesión
              </button>
            </li>
          </ul>
        </div>
      )}
    </div>
  )
}
