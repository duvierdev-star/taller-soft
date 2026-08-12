"use client";

import { useEffect, useState, useCallback } from "react";

export interface UsuarioSession {
  id: string;
  nombre: string;
  email: string;
  rol: "admin" | "tecnico" | "recepcion";
  avatar?: string | null;
}

const ROL_LABELS: Record<string, string> = {
  admin: "Administrador",
  tecnico: "Técnico",
  recepcion: "Recepción",
};

export function useUsuario() {
  const [usuario, setUsuario] = useState<UsuarioSession | null>(null);

  const cargar = useCallback(() => {
    try {
      const raw = sessionStorage.getItem("usuario");
      if (raw) setUsuario(JSON.parse(raw));
    } catch {
      // sessionStorage no disponible o JSON inválido
    }
  }, []);

  useEffect(() => {
    cargar();
  }, [cargar]);

  /** Actualiza sessionStorage y el estado local con los nuevos datos */
  const actualizarUsuario = useCallback((datos: Partial<UsuarioSession>) => {
    setUsuario((prev) => {
      if (!prev) return prev;
      const actualizado = { ...prev, ...datos };
      try {
        sessionStorage.setItem("usuario", JSON.stringify(actualizado));
      } catch {/* noop */}
      return actualizado;
    });
  }, []);

  const rolLabel = usuario ? (ROL_LABELS[usuario.rol] ?? usuario.rol) : "Usuario";

  /** Iniciales para el avatar de texto */
  const iniciales = usuario
    ? usuario.nombre
        .split(" ")
        .slice(0, 2)
        .map((n) => n[0]?.toUpperCase() ?? "")
        .join("")
    : "?";

  return { usuario, rolLabel, iniciales, actualizarUsuario };
}
