import React from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Save } from "lucide-react"; // Asegúrate de tener lucide-react instalado

interface ClienteFormProps {
  onSuccess: () => void;
}

const schema = z.object({
  nombre: z.string().min(1, "Nombre es requerido"),
  telefono: z.string().min(1, "Teléfono es requerido"),
  documento: z.string().min(1, "Documento es requerido"),
  correo: z.string().email("Correo inválido").optional().or(z.literal("")),
});

type FormValues = z.infer<typeof schema>;

// ------------------------------------------------------------------
// Componentes auxiliares (copiados de OrdenForm)
// ------------------------------------------------------------------

function FieldLabel({
  children,
  hint,
  htmlFor,
}: {
  children: React.ReactNode;
  hint?: string;
  htmlFor?: string;
}) {
  return (
    <div className="space-y-1">
      <label
        htmlFor={htmlFor}
        className="block text-sm font-semibold text-slate-700"
      >
        {children}
      </label>
      {hint && <p className="text-xs text-slate-400">{hint}</p>}
    </div>
  );
}

function ErrorText({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="text-xs text-red-600 mt-1">{message}</p>;
}

// ------------------------------------------------------------------
// Clases de estilo (iguales a las de OrdenForm)
// ------------------------------------------------------------------

const inputClass =
  "w-full h-10 px-3 rounded-lg border border-slate-200 bg-white text-sm text-slate-800 placeholder:text-slate-400 outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition";

function fieldClass(hasError?: boolean) {
  return `${inputClass} ${
    hasError
      ? "border-red-500 focus:border-red-500 focus:ring-red-500/30"
      : ""
  }`;
}

// ------------------------------------------------------------------
// Componente principal
// ------------------------------------------------------------------

export default function ClienteForm({ onSuccess }: ClienteFormProps) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: FormValues) => {
    try {
      const res = await fetch("/api/clientes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const err = await res.json();
        console.error("Error creando cliente", err);
        return;
      }
      reset();
      onSuccess();
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      {/* Contenedor principal con el mismo estilo que OrdenForm */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200/80 overflow-hidden">
        <div className="p-6 sm:p-8 space-y-8">
          {/* Sección: Datos del Cliente (similar a las secciones de OrdenForm) */}
          <section>
            <div className="flex items-center gap-2 mb-5">
              {/* Puedes usar un ícono de usuario o el que prefieras */}
              <svg
                className="w-5 h-5 text-blue-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                />
              </svg>
              <h2 className="text-base font-bold text-blue-600 uppercase tracking-wide">
                Nuevo Cliente
              </h2>
            </div>
            <p className="text-xs text-slate-400 -mt-3 mb-5">
              Los campos marcados con{" "}
              <span className="text-red-500 font-semibold">*</span> son
              obligatorios.
            </p>

            {/* Grid de campos (igual al de OrdenForm) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Nombre */}
              <div className="space-y-1.5">
                <FieldLabel htmlFor="cliente-nombre">
                  Nombre completo <span className="text-red-500">*</span>
                </FieldLabel>
                <input
                  id="cliente-nombre"
                  type="text"
                  placeholder="Ej: Juan Pérez"
                  className={fieldClass(!!errors.nombre)}
                  {...register("nombre")}
                />
                <ErrorText message={errors.nombre?.message} />
              </div>

              {/* Teléfono */}
              <div className="space-y-1.5">
                <FieldLabel htmlFor="cliente-telefono">
                  Teléfono <span className="text-red-500">*</span>
                </FieldLabel>
                <input
                  id="cliente-telefono"
                  type="tel"
                  placeholder="Ej: 311 234 5678"
                  className={fieldClass(!!errors.telefono)}
                  {...register("telefono")}
                />
                <ErrorText message={errors.telefono?.message} />
              </div>

              {/* Documento */}
              <div className="space-y-1.5">
                <FieldLabel htmlFor="cliente-documento">
                  Documento <span className="text-red-500">*</span>
                </FieldLabel>
                <input
                  id="cliente-documento"
                  type="text"
                  placeholder="Ej: 12.345.678"
                  className={fieldClass(!!errors.documento)}
                  {...register("documento")}
                />
                <ErrorText message={errors.documento?.message} />
              </div>

              {/* Correo */}
              <div className="space-y-1.5">
                <FieldLabel htmlFor="cliente-correo">
                  Correo electrónico{" "}
                  <span className="font-normal text-slate-400">(opcional)</span>
                </FieldLabel>
                <input
                  id="cliente-correo"
                  type="email"
                  placeholder="Ej: juan@email.com"
                  className={fieldClass(!!errors.correo)}
                  {...register("correo")}
                />
                <ErrorText message={errors.correo?.message} />
              </div>
            </div>
          </section>
        </div>

        {/* Pie con el botón (igual al de OrdenForm) */}
        <div className="px-6 sm:px-8 pb-8">
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full h-12 flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-semibold text-sm rounded-xl transition shadow-sm disabled:opacity-60 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/50 focus-visible:ring-offset-2"
          >
            <Save className="w-4 h-4" />
            {isSubmitting ? "Guardando…" : "Crear Cliente"}
          </button>
          {Object.keys(errors).length > 0 && (
            <p className="mt-2 text-sm text-red-500 text-center">
              Complete los campos obligatorios marcados en rojo.
            </p>
          )}
        </div>
      </div>
    </form>
  );
}