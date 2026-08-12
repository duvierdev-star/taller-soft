"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  ClipboardList,
  Users,
  Laptop,
  Boxes,
  Wallet,
  BarChart3,
  Settings,
  PlusCircle,
  Wrench,
  LogOut,
  X,
} from "lucide-react";
import { useUsuario } from "@/lib/hooks/useUsuario";

const menuGroups = [
  {
    label: "Operación",
    items: [
      { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
      { name: "Nueva Orden", href: "/ordenes/nueva", icon: PlusCircle },
      { name: "Órdenes", href: "/ordenes", icon: ClipboardList },
    ],
  },
  {
    label: "Gestión",
    items: [
      { name: "Clientes", href: "/clientes", icon: Users },
      { name: "Equipos", href: "/equipos", icon: Laptop },
      { name: "Inventario", href: "/inventario", icon: Boxes },
      { name: "Caja", href: "/caja", icon: Wallet },
    ],
  },
  {
    label: "Sistema",
    items: [
      { name: "Reportes", href: "/reportes", icon: BarChart3 },
      { name: "Configuración", href: "/configuracion", icon: Settings },
    ],
  },
];

interface SidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
}

export default function Sidebar({ isOpen = false, onClose }: SidebarProps) {
  const pathname = usePathname();
  const { usuario, rolLabel, iniciales } = useUsuario();

  const isActive = (href: string) => {
    if (href === "/dashboard") return pathname === "/dashboard";
    if (href === "/ordenes") return pathname === "/ordenes";
    return pathname.startsWith(href);
  };

  const handleNavClick = () => {
    if (onClose) onClose();
  };

  const renderNavContent = (isMobileView = false) => (
    <div className="flex flex-col h-full bg-[#0f172a] text-white">
      {/* Header */}
      <div className="h-20 flex items-center justify-between px-5 border-b border-slate-800/60 shrink-0">
        <div className="flex items-center">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center shadow-lg shadow-blue-900/30">
            <Wrench className="w-5 h-5 text-white" />
          </div>
          <div className="ml-3">
            <h1 className="font-bold text-lg tracking-tight leading-tight">
              TallerSoft
            </h1>
            <span className="text-[11px] text-slate-500 tracking-wide">
              Servicio Técnico
            </span>
          </div>
        </div>

        {isMobileView && (
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
            aria-label="Cerrar menú"
          >
            <X size={20} />
          </button>
        )}
      </div>

      {/* Nav links */}
      <nav className="flex-1 px-3 py-4 overflow-y-auto space-y-6 [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-slate-700/60 [&::-webkit-scrollbar-thumb]:rounded-full">
        {menuGroups.map((group) => (
          <div key={group.label}>
            <p className="px-3 mb-2 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
              {group.label}
            </p>
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    onClick={handleNavClick}
                    className={`group relative flex items-center gap-3 rounded-lg pl-3 pr-3 py-2.5 text-sm font-medium
                      transition-colors duration-150 ease-out
                      focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/60
                      ${
                        active
                          ? "bg-blue-600/15 text-white"
                          : "text-slate-400 hover:bg-slate-800/50 hover:text-slate-100"
                      }`}
                  >
                    <span
                      className={`absolute left-0 top-1/2 -translate-y-1/2 h-5 w-[3px] rounded-full bg-blue-500 transition-opacity duration-150
                        ${active ? "opacity-100" : "opacity-0"}`}
                    />
                    <Icon
                      size={18}
                      className={`shrink-0 transition-colors duration-150 ${
                        active
                          ? "text-blue-400"
                          : "text-slate-500 group-hover:text-slate-300"
                      }`}
                    />
                    <span>{item.name}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Footer: usuario + logout */}
      <div className="p-3 border-t border-slate-800/60 space-y-1 shrink-0">
        <div className="flex items-center gap-3 px-3 py-2 rounded-lg">
          {/* Avatar */}
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center text-white text-xs font-bold border-2 border-blue-500 shrink-0 select-none overflow-hidden">
            {usuario?.avatar ? (
              <img
                src={usuario.avatar}
                alt="Avatar"
                className="w-full h-full object-cover"
              />
            ) : (
              iniciales
            )}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-medium text-slate-200 truncate">
              {usuario?.nombre ?? "Usuario"}
            </p>
            <p className="text-[11px] text-slate-500 truncate">{rolLabel}</p>
          </div>
        </div>

        <Link
          href="/"
          onClick={handleNavClick}
          className="flex items-center gap-3 w-full rounded-lg px-3 py-2.5 text-sm font-medium text-slate-400 hover:bg-red-500/10 hover:text-red-400 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500/50"
        >
          <LogOut size={18} className="shrink-0" />
          <span>Cerrar sesión</span>
        </Link>
      </div>
    </div>
  );

  return (
    <>
      {/* DESKTOP SIDEBAR */}
      <aside className="hidden md:flex w-64 text-white flex-col shrink-0 border-r border-slate-800/60">
        {renderNavContent(false)}
      </aside>

      {/* MOBILE DRAWER */}
      {isOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-slate-900/70 backdrop-blur-xs transition-opacity animate-in fade-in"
            onClick={onClose}
          />
          {/* Drawer content */}
          <div className="relative w-64 max-w-[80vw] h-full shadow-2xl z-10 animate-in slide-in-from-left duration-200">
            {renderNavContent(true)}
          </div>
        </div>
      )}
    </>
  );
}
