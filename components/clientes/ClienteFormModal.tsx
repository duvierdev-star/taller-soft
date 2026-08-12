"use client";

import { useEffect, useState } from "react";
import { X, UserPlus, Save, AlertTriangle, RefreshCw } from "lucide-react";
import { ClienteItem } from "./ClienteDetailModal";

interface Props {
  clienteToEdit?: ClienteItem | null;
  onSuccess: () => void;
  onClose: () => void;
}

const TIPOS_DOCUMENTO = [
  { value: "cc", label: "Cédula de Ciudadanía (CC)" },
  { value: "ce", label: "Cédula de Extranjería (CE)" },
  { value: "nit", label: "NIT" },
  { value: "pasaporte", label: "Pasaporte" },
  { value: "ti", label: "Tarjeta de Identidad (TI)" },
  { value: "ppt", label: "PPT (Permiso Protección Temporal)" },
  { value: "otro", label: "Otro Documento" },
];

export default function ClienteFormModal({
  clienteToEdit,
  onSuccess,
  onClose,
}: Props) {
  const isEditing = Boolean(clienteToEdit);

  const [nombre, setNombre] = useState("");
  const [tipoDocumento, setTipoDocumento] = useState("cc");
  const [numeroDocumento, setNumeroDocumento] = useState("");
  const [telefono, setTelefono] = useState("");
  const [correo, setCorreo] = useState("");
  const [direccion, setDireccion] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (clienteToEdit) {
      setNombre(clienteToEdit.nombre || "");
      setTipoDocumento(clienteToEdit.tipoDocumento?.toLowerCase() || "cc");
      setNumeroDocumento(clienteToEdit.numeroDocumento || "");
      setTelefono(clienteToEdit.telefono || "");
      setCorreo(clienteToEdit.correo || "");
      setDireccion(clienteToEdit.direccion || "");
    } else {
      setNombre("");
      setTipoDocumento("cc");
      setNumeroDocumento("");
      setTelefono("");
      setCorreo("");
      setDireccion("");
    }
  }, [clienteToEdit]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nombre.trim() || !telefono.trim()) {
      setError("El nombre y el teléfono son obligatorios");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const url = isEditing
        ? `/api/clientes/${clienteToEdit!._id}`
        : "/api/clientes";
      const method = isEditing ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nombre: nombre.trim(),
          tipoDocumento,
          numeroDocumento: numeroDocumento.trim(),
          telefono: telefono.trim(),
          correo: correo.trim(),
          direccion: direccion.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Error al guardar el cliente");
      }

      onSuccess();
      onClose();
    } catch (err: any) {
      console.error(err);
      setError(err?.message || "Ocurrió un error al guardar el cliente");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="bg-white w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden border border-slate-100 animate-in fade-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* HEADER */}
        <div className="bg-slate-900 text-white p-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400">
              <UserPlus size={20} />
            </div>
            <div>
              <h2 className="text-base font-bold text-white leading-tight">
                {isEditing ? "Editar Cliente" : "Nuevo Cliente"}
              </h2>
              <p className="text-xs text-slate-400">
                {isEditing
                  ? "Actualiza la información de contacto del cliente"
                  : "Ingresa los datos personales para registrar al cliente"}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-white bg-slate-800 p-2 rounded-xl transition-colors"
          >
            <X size={16} />
          </button>
        </div>

        {/* FORM */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-red-50 text-red-700 border border-red-200 text-xs flex items-center gap-2">
              <AlertTriangle size={15} className="shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Nombre completo */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Nombre Completo <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="Ej. Juan Pérez"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              className="w-full h-10 px-3 text-sm rounded-xl border border-slate-200 bg-white outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-colors"
            />
          </div>

          {/* Documento (Tipo + Número) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Tipo de Documento
              </label>
              <select
                value={tipoDocumento}
                onChange={(e) => setTipoDocumento(e.target.value)}
                className="w-full h-10 px-3 text-sm rounded-xl border border-slate-200 bg-white outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 cursor-pointer transition-colors"
              >
                {TIPOS_DOCUMENTO.map((doc) => (
                  <option key={doc.value} value={doc.value}>
                    {doc.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Número de Documento
              </label>
              <input
                type="text"
                placeholder="Ej. 1098765432"
                value={numeroDocumento}
                onChange={(e) => setNumeroDocumento(e.target.value)}
                className="w-full h-10 px-3 text-sm rounded-xl border border-slate-200 bg-white outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-colors"
              />
            </div>
          </div>

          {/* Teléfono & Correo */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Teléfono / WhatsApp <span className="text-red-500">*</span>
              </label>
              <input
                type="tel"
                required
                placeholder="Ej. 3001234567"
                value={telefono}
                onChange={(e) => setTelefono(e.target.value)}
                className="w-full h-10 px-3 text-sm rounded-xl border border-slate-200 bg-white outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-colors"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Correo Electrónico
              </label>
              <input
                type="email"
                placeholder="Ej. cliente@correo.com"
                value={correo}
                onChange={(e) => setCorreo(e.target.value)}
                className="w-full h-10 px-3 text-sm rounded-xl border border-slate-200 bg-white outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-colors"
              />
            </div>
          </div>

          {/* Dirección */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Dirección de Residencia
            </label>
            <input
              type="text"
              placeholder="Ej. Calle 45 # 12-34"
              value={direccion}
              onChange={(e) => setDireccion(e.target.value)}
              className="w-full h-10 px-3 text-sm rounded-xl border border-slate-200 bg-white outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-colors"
            />
          </div>

          {/* FOOTER ACCIONES */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors"
            >
              Cancelar
            </button>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-2 px-5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 rounded-xl shadow-xs transition-colors"
            >
              {loading ? (
                <>
                  <RefreshCw size={14} className="animate-spin" />
                  Guardando…
                </>
              ) : (
                <>
                  <Save size={14} />
                  {isEditing ? "Actualizar Cliente" : "Guardar Cliente"}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
