// components/ClienteForm.tsx
"use client";

import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

const schema = z.object({
  nombre: z.string().min(1, "Nombre es requerido"),
  telefono: z.string().min(1, "Teléfono es requerido"),
  documento: z.string().min(1, "Documento es requerido"),
  correo: z.string().email().optional().or(z.literal("")),
});

type FormData = z.infer<typeof schema>;

interface ClienteFormProps {
  onSubmit: (data: Partial<FormData>) => Promise<void>;
}

export default function ClienteForm({ onSubmit }: ClienteFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const submitHandler = async (data: FormData) => {
    await onSubmit(data);
    reset();
  };

  return (
    <form onSubmit={handleSubmit(submitHandler)} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">
          Nombre
        </label>
        <input
          type="text"
          {...register("nombre")}
          className="mt-1 w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500"
        />
        {errors.nombre && (
          <p className="mt-1 text-xs text-red-600">{errors.nombre.message}</p>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">
          Teléfono
        </label>
        <input
          type="text"
          {...register("telefono")}
          className="mt-1 w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500"
        />
        {errors.telefono && (
          <p className="mt-1 text-xs text-red-600">{errors.telefono.message}</p>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">
          Documento
        </label>
        <input
          type="text"
          {...register("documento")}
          className="mt-1 w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500"
        />
        {errors.documento && (
          <p className="mt-1 text-xs text-red-600">{errors.documento.message}</p>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">
          Correo (opcional)
        </label>
        <input
          type="email"
          {...register("correo")}
          className="mt-1 w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500"
        />
        {errors.correo && (
          <p className="mt-1 text-xs text-red-600">{errors.correo.message}</p>
        )}
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full py-2 bg-cyan-600 text-white rounded-xl hover:bg-cyan-700 transition disabled:opacity-50"
      >
        {isSubmitting ? "Guardando…" : "Crear Cliente"}
      </button>
    </form>
  );
}
