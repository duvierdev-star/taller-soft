"use client";

import { Settings, Database, User } from "lucide-react";
import { useUsuario } from "@/lib/hooks/useUsuario";

export default function ConfiguracionPage() {
  const { usuario, rolLabel } = useUsuario();

  return (
    <div className="p-6 space-y-6 min-h-screen bg-slate-50 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold text-slate-800 tracking-tight flex items-center gap-2.5">
          <Settings className="w-7 h-7 text-blue-600" />
          Configuración del Sistema
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Ajustes generales del taller, perfil y conexiones
        </p>
      </div>

      <div className="space-y-4">
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs">
          <h2 className="text-base font-bold text-slate-800 flex items-center gap-2 mb-4">
            <User className="w-4 h-4 text-blue-600" />
            Perfil de Usuario
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-xs text-slate-400 uppercase font-semibold">Nombre</span>
              <p className="font-medium text-slate-800 mt-0.5">{usuario?.nombre ?? "Administrador"}</p>
            </div>
            <div>
              <span className="text-xs text-slate-400 uppercase font-semibold">Email</span>
              <p className="font-medium text-slate-800 mt-0.5">{usuario?.email ?? "admin@tallersoft.com"}</p>
            </div>
            <div>
              <span className="text-xs text-slate-400 uppercase font-semibold">Rol</span>
              <p className="font-medium text-slate-800 mt-0.5">{rolLabel}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs">
          <h2 className="text-base font-bold text-slate-800 flex items-center gap-2 mb-4">
            <Database className="w-4 h-4 text-emerald-600" />
            Conexión de Base de Datos
          </h2>
          <p className="text-xs text-slate-500">
            Base de datos conectada en la nube (MongoDB Atlas). Para producción en Vercel, recuerde configurar la variable de entorno <code className="px-1.5 py-0.5 bg-slate-100 rounded text-slate-700 font-mono">MONGODB_URI</code> y habilitar el acceso de red 0.0.0.0/0 en MongoDB Atlas.
          </p>
        </div>
      </div>
    </div>
  );
}
