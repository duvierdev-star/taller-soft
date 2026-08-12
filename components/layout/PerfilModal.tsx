"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import {
  X,
  Camera,
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Trash2,
} from "lucide-react";
import { useUsuario } from "@/lib/hooks/useUsuario";

interface PerfilModalProps {
  open: boolean;
  onClose: () => void;
}

export default function PerfilModal({ open, onClose }: PerfilModalProps) {
  const { usuario, iniciales, actualizarUsuario } = useUsuario();

  // ----- Campos del formulario -----
  const [nombre, setNombre] = useState("");
  const [email, setEmail] = useState("");
  const [passwordActual, setPasswordActual] = useState("");
  const [passwordNueva, setPasswordNueva] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [avatarBase64, setAvatarBase64] = useState<string | null | undefined>(
    undefined
  ); // undefined = sin cambio, null = eliminar, string = nueva imagen

  // ----- UI states -----
  const [showPwd, setShowPwd] = useState(false);
  const [showNewPwd, setShowNewPwd] = useState(false);
  const [showConfirmPwd, setShowConfirmPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const fileRef = useRef<HTMLInputElement>(null);
  const modalRef = useRef<HTMLDivElement>(null);

  // Inicializar campos cuando se abre el modal
  useEffect(() => {
    if (open && usuario) {
      setNombre(usuario.nombre);
      setEmail(usuario.email);
      setPasswordActual("");
      setPasswordNueva("");
      setPasswordConfirm("");
      setAvatarPreview(usuario.avatar ?? null);
      setAvatarBase64(undefined);
      setError(null);
      setSuccess(null);
    }
  }, [open, usuario]);

  // Cerrar con Escape
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [open, onClose]);

  // Bloquear scroll del fondo
  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  // ----- Manejo de imagen -----
  const handleFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;

      if (!file.type.startsWith("image/")) {
        setError("Solo se permiten imágenes (JPG, PNG, WEBP)");
        return;
      }
      if (file.size > 2 * 1024 * 1024) {
        setError("La imagen no debe superar los 2 MB");
        return;
      }

      const reader = new FileReader();
      reader.onload = (ev) => {
        const result = ev.target?.result as string;
        setAvatarPreview(result);
        setAvatarBase64(result);
        setError(null);
      };
      reader.readAsDataURL(file);
    },
    []
  );

  const eliminarAvatar = () => {
    setAvatarPreview(null);
    setAvatarBase64(null); // null = eliminar de BD
    if (fileRef.current) fileRef.current.value = "";
  };

  // ----- Submit -----
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!usuario) return;

    // Validaciones cliente
    if (nombre.trim().length < 2) {
      setError("El nombre debe tener al menos 2 caracteres");
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      setError("El correo electrónico no es válido");
      return;
    }
    if (passwordNueva && passwordNueva !== passwordConfirm) {
      setError("Las contraseñas nuevas no coinciden");
      return;
    }
    if (passwordNueva && passwordNueva.length < 6) {
      setError("La nueva contraseña debe tener al menos 6 caracteres");
      return;
    }

    setLoading(true);

    try {
      const body: Record<string, unknown> = {
        id: usuario.id,
        nombre: nombre.trim(),
        email: email.trim(),
      };

      if (passwordNueva) {
        body.passwordActual = passwordActual;
        body.passwordNueva = passwordNueva;
      }

      // Solo enviar avatar si cambió
      if (avatarBase64 !== undefined) {
        body.avatar = avatarBase64;
      }

      const res = await fetch("/api/auth/perfil", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error ?? "Error al guardar los cambios");
        return;
      }

      // Actualizar sessionStorage y estado global
      actualizarUsuario({
        nombre: data.usuario.nombre,
        email: data.usuario.email,
        avatar: data.usuario.avatar,
      });

      setSuccess("¡Perfil actualizado correctamente!");
      setPasswordActual("");
      setPasswordNueva("");
      setPasswordConfirm("");
      setAvatarBase64(undefined);

      setTimeout(() => {
        setSuccess(null);
        onClose();
      }, 1500);
    } catch {
      setError("Error de conexión. Intenta de nuevo.");
    } finally {
      setLoading(false);
    }
  };

  if (!open) return null;

  return (
    /* Overlay */
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="perfil-modal-title"
    >
      {/* Fondo difuminado */}
      <div
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Panel */}
      <div
        ref={modalRef}
        className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200"
      >
        {/* Header degradado */}
        <div className="relative h-28 bg-gradient-to-br from-blue-600 via-blue-500 to-indigo-600 px-6 flex items-end pb-4">
          <div className="absolute inset-0 opacity-20"
            style={{
              backgroundImage:
                "radial-gradient(circle at 80% 20%, white 1px, transparent 1px), radial-gradient(circle at 20% 80%, white 1px, transparent 1px)",
              backgroundSize: "30px 30px",
            }}
          />
          <h2
            id="perfil-modal-title"
            className="text-white font-bold text-lg relative z-10"
          >
            Editar perfil
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="absolute top-3 right-3 w-8 h-8 rounded-xl bg-white/20 hover:bg-white/30 flex items-center justify-center text-white transition-colors z-10"
            aria-label="Cerrar"
          >
            <X size={16} />
          </button>
        </div>

        {/* Avatar – centrado sobre el header */}
        <div className="flex justify-center -mt-12 mb-4 relative z-10 px-6">
          <div className="relative group">
            {/* Imagen o iniciales */}
            {avatarPreview ? (
              <img
                src={avatarPreview}
                alt="Avatar"
                className="w-24 h-24 rounded-full object-cover border-4 border-white shadow-lg"
              />
            ) : (
              <div className="w-24 h-24 rounded-full bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center text-white text-2xl font-bold border-4 border-white shadow-lg select-none">
                {iniciales}
              </div>
            )}

            {/* Botón de cámara */}
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="absolute bottom-0 right-0 w-8 h-8 bg-blue-600 hover:bg-blue-700 rounded-full flex items-center justify-center text-white shadow-md transition-all hover:scale-110 border-2 border-white"
              aria-label="Cambiar foto"
            >
              <Camera size={14} />
            </button>

            {/* Botón eliminar (solo si hay avatar) */}
            {avatarPreview && (
              <button
                type="button"
                onClick={eliminarAvatar}
                className="absolute top-0 right-0 w-7 h-7 bg-red-500 hover:bg-red-600 rounded-full flex items-center justify-center text-white shadow-md transition-all hover:scale-110 border-2 border-white"
                aria-label="Eliminar foto"
              >
                <Trash2 size={11} />
              </button>
            )}
          </div>

          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleFileChange}
          />
        </div>

        {/* Formulario */}
        <form onSubmit={handleSubmit} className="px-6 pb-6 space-y-4">
          {/* Nombre */}
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1.5">
              Nombre completo
            </label>
            <div className="relative">
              <User
                size={15}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="text"
                required
                minLength={2}
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                placeholder="Tu nombre"
                className="w-full h-11 pl-9 pr-4 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-800 placeholder-slate-400 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 focus:bg-white transition-all"
              />
            </div>
          </div>

          {/* Email */}
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1.5">
              Correo electrónico
            </label>
            <div className="relative">
              <Mail
                size={15}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="correo@ejemplo.com"
                className="w-full h-11 pl-9 pr-4 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-800 placeholder-slate-400 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 focus:bg-white transition-all"
              />
            </div>
          </div>

          {/* Separador contraseña */}
          <div className="flex items-center gap-3 pt-1">
            <div className="flex-1 h-px bg-slate-200" />
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
              Cambiar contraseña
            </span>
            <div className="flex-1 h-px bg-slate-200" />
          </div>

          {/* Contraseña actual */}
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1.5">
              Contraseña actual{" "}
              <span className="font-normal text-slate-400">(solo si quieres cambiarla)</span>
            </label>
            <div className="relative">
              <Lock
                size={15}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type={showPwd ? "text" : "password"}
                value={passwordActual}
                onChange={(e) => setPasswordActual(e.target.value)}
                placeholder="••••••••"
                className="w-full h-11 pl-9 pr-10 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-800 placeholder-slate-400 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 focus:bg-white transition-all"
              />
              <button
                type="button"
                onClick={() => setShowPwd((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                {showPwd ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
          </div>

          {/* Nueva contraseña */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1.5">
                Nueva contraseña
              </label>
              <div className="relative">
                <input
                  type={showNewPwd ? "text" : "password"}
                  value={passwordNueva}
                  onChange={(e) => setPasswordNueva(e.target.value)}
                  placeholder="••••••••"
                  minLength={6}
                  className="w-full h-11 px-4 pr-10 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-800 placeholder-slate-400 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 focus:bg-white transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowNewPwd((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showNewPwd ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1.5">
                Confirmar
              </label>
              <div className="relative">
                <input
                  type={showConfirmPwd ? "text" : "password"}
                  value={passwordConfirm}
                  onChange={(e) => setPasswordConfirm(e.target.value)}
                  placeholder="••••••••"
                  className="w-full h-11 px-4 pr-10 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-800 placeholder-slate-400 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 focus:bg-white transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPwd((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showConfirmPwd ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>
          </div>

          {/* Mensajes */}
          {error && (
            <div className="flex items-start gap-2 bg-red-50 border border-red-200 text-red-700 text-xs font-medium px-3 py-2.5 rounded-xl">
              <AlertCircle size={14} className="mt-0.5 shrink-0" />
              {error}
            </div>
          )}
          {success && (
            <div className="flex items-start gap-2 bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-medium px-3 py-2.5 rounded-xl">
              <CheckCircle2 size={14} className="mt-0.5 shrink-0" />
              {success}
            </div>
          )}

          {/* Botones */}
          <div className="flex gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 h-11 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 h-11 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm flex items-center justify-center gap-2 transition-all disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 size={15} className="animate-spin" />
                  Guardando...
                </>
              ) : (
                "Guardar cambios"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
