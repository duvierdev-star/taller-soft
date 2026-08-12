"use client";

import { useEffect, useRef, useState } from "react";
import { Bell, ChevronDown, Menu, User, LogOut } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useUsuario } from "@/lib/hooks/useUsuario";
import PerfilModal from "./PerfilModal";

const PAGE_TITLES: Record<string, string> = {
  "/dashboard": "Dashboard",
  "/ordenes/nueva": "Nueva Orden",
  "/ordenes": "Órdenes",
  "/clientes": "Clientes",
  "/equipos": "Equipos",
  "/inventario": "Inventario",
  "/caja": "Caja",
  "/reportes": "Reportes",
  "/configuracion": "Configuración",
  "/ventas": "Ventas",
};

function getPageTitle(pathname: string): string {
  if (PAGE_TITLES[pathname]) return PAGE_TITLES[pathname];

  const match = Object.entries(PAGE_TITLES).find(([path]) =>
    pathname.startsWith(path)
  );
  return match?.[1] ?? "TallerSoft";
}

interface NavbarProps {
  onOpenSidebar?: () => void;
}

export default function Navbar({ onOpenSidebar }: NavbarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const title = getPageTitle(pathname);
  const { usuario, rolLabel, iniciales } = useUsuario();

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [perfilOpen, setPerfilOpen] = useState(false);

  const dropdownRef = useRef<HTMLDivElement>(null);

  // Cerrar dropdown al hacer clic afuera
  useEffect(() => {
    if (!dropdownOpen) return;
    const handler = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [dropdownOpen]);

  const handleCerrarSesion = () => {
    sessionStorage.removeItem("usuario");
    router.push("/");
  };

  const handleEditarPerfil = () => {
    setDropdownOpen(false);
    setPerfilOpen(true);
  };

  // Avatar: imagen si existe, iniciales si no
  const avatarContent = usuario?.avatar ? (
    <img
      src={usuario.avatar}
      alt="Avatar"
      className="w-full h-full object-cover"
    />
  ) : (
    <span className="text-white text-xs font-bold select-none">{iniciales}</span>
  );

  return (
    <>
      <header className="h-16 border-b border-slate-200 bg-white/80 backdrop-blur-sm flex items-center justify-between px-4 sm:px-6 shrink-0 z-10">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          {/* Botón hamburguesa */}
          <button
            type="button"
            onClick={onOpenSidebar}
            className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-600 hover:bg-slate-100 active:bg-slate-200 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/50"
            aria-label="Abrir menú de navegación"
          >
            <Menu size={20} />
          </button>

          <div className="w-px h-6 bg-slate-200 hidden sm:block" />

          <h1 className="text-base sm:text-lg font-semibold text-slate-800 truncate">
            {title}
          </h1>
        </div>

        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          {/* Campana */}
          <button
            type="button"
            className="relative w-9 h-9 rounded-lg flex items-center justify-center text-slate-500 hover:bg-slate-100 active:bg-slate-200 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/50"
            aria-label="Notificaciones"
          >
            <Bell size={18} />
            <span className="absolute top-0.5 right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-red-500 text-white text-[10px] font-bold ring-2 ring-white flex items-center justify-center">
              3
            </span>
          </button>

          <div className="w-px h-6 bg-slate-200 mx-1" />

          {/* Botón de usuario + dropdown */}
          <div ref={dropdownRef} className="relative">
            <button
              id="navbar-user-menu-btn"
              type="button"
              onClick={() => setDropdownOpen((v) => !v)}
              className="flex items-center gap-2 sm:gap-2.5 p-1 sm:pl-1.5 sm:pr-2.5 rounded-lg hover:bg-slate-100 active:bg-slate-200 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/50"
              aria-haspopup="true"
              aria-expanded={dropdownOpen}
            >
              {/* Avatar */}
              <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center border-2 border-blue-500 shrink-0 overflow-hidden">
                {avatarContent}
              </div>

              <div className="text-left hidden sm:block">
                <p className="text-xs sm:text-sm font-semibold text-slate-700 leading-none">
                  {usuario?.nombre ?? "Usuario"}
                </p>
                <p className="text-[11px] text-slate-400 leading-none mt-1">
                  {rolLabel}
                </p>
              </div>

              <ChevronDown
                size={16}
                className={`text-slate-400 hidden sm:block transition-transform duration-200 ${
                  dropdownOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {/* Dropdown */}
            {dropdownOpen && (
              <div className="absolute right-0 top-full mt-2 w-56 bg-white rounded-xl shadow-lg border border-slate-200 z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-150 origin-top-right">
                {/* Info del usuario */}
                <div className="px-4 py-3 border-b border-slate-100">
                  <p className="text-sm font-semibold text-slate-800 truncate">
                    {usuario?.nombre ?? "Usuario"}
                  </p>
                  <p className="text-xs text-slate-500 truncate mt-0.5">
                    {usuario?.email ?? ""}
                  </p>
                  <span className="inline-block mt-1.5 text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-100 text-blue-700">
                    {rolLabel}
                  </span>
                </div>

                {/* Opciones */}
                <div className="py-1.5">
                  <button
                    id="navbar-editar-perfil-btn"
                    type="button"
                    onClick={handleEditarPerfil}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 transition-colors"
                  >
                    <User size={15} className="text-slate-400" />
                    Editar perfil
                  </button>
                </div>

                <div className="border-t border-slate-100 py-1.5">
                  <button
                    id="navbar-cerrar-sesion-btn"
                    type="button"
                    onClick={handleCerrarSesion}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors"
                  >
                    <LogOut size={15} />
                    Cerrar sesión
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Modal de edición de perfil */}
      <PerfilModal open={perfilOpen} onClose={() => setPerfilOpen(false)} />
    </>
  );
}