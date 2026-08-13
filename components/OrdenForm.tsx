"use client";

import React, { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import {
  Calendar,
  User,
  Smartphone,
  Shield,
  FileText,
  Save,
  ClipboardList,
  Wrench,
  MoreHorizontal,
  Check,
  Search,
  X,
  UserCheck,
} from "lucide-react";
import type { ICliente } from "@/lib/models/Cliente";
import PatternLock from "./PatternLock";

export interface OrdenFormData {
  clienteNombre: string;
  clienteTelefono: string;
  clienteTipoDocumento?: string;
  clienteDocumento: string;
  clienteCorreo: string;
  equipoTipo: "celular" | "tablet" | "pc" | "otro" | "";
  equipoMarca: string;
  equipoModelo: string;
  equipoColor: string;
  equipoSerie: string;
  tipoBloqueo?: string;
  codigoDesbloqueo: string;
  tieneHuella: "" | "si" | "no";
  fallaReportada: string;
  reparacionTrabajo: string;
}

interface OrdenFormProps {
  onSubmit: (data: unknown) => Promise<void>;
  clientes: ICliente[];
  numeroOrdenSugerido?: number;
}

const ACCESORIOS = [
  { name: "Cargador", icon: "/icons/accesorios/cargador.png" },
  { name: "Funda", icon: "/icons/accesorios/funda.png" },
  { name: "Audífonos", icon: "/icons/accesorios/audifonos.png" },
  { name: "Cable USB", icon: "/icons/accesorios/cable-usb.png" },
  { name: "Memoria SD", icon: "/icons/accesorios/memoria-sd.png" },
] as const;

const TIPOS_EQUIPO = [
  { value: "celular", label: "Celular" },
  { value: "tablet", label: "Tablet" },
  { value: "pc", label: "Computadora" },
  { value: "otro", label: "Otro" },
] as const;

const DOCUMENTO_PLACEHOLDERS: Record<string, string> = {
  CC: "Ej: 12.345.678",
  TI: "Ej: 1.234.567",
  RC: "Ej: 1234567890",
  CE: "Ej: 123.456.789",
  PAS: "Ej: AB123456",
  PPT: "Ej: 1234567890",
  NIT: "Ej: 123.456.789-0",
};

function normalizeText(text: string) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function formatOrderNumber(num: number) {
  const year = new Date().getFullYear();
  return `${year}-${String(num).padStart(4, "0")}`;
}

function formatFechaIngreso(date: Date) {
  return date.toLocaleString("es-CO", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });
}

function SectionHeader({
  icon,
  title,
}: {
  icon: React.ReactNode;
  title: React.ReactNode;
}) {
  return (
    <div className="flex items-center gap-2 mb-4">
      <span className="text-blue-600">{icon}</span>
      <h2 className="text-sm font-bold uppercase tracking-wide text-blue-600">
        {title}
      </h2>
    </div>
  );
}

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

const inputClass =
  "w-full h-10 px-3 rounded-lg border border-slate-200 bg-white text-sm text-slate-800 placeholder:text-slate-400 outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition";

const selectClass =
  "w-full h-10 px-3 rounded-lg border border-slate-200 bg-white text-sm text-slate-800 outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition appearance-none";

function fieldClass(hasError?: boolean) {
  return `${inputClass} ${
    hasError
      ? "border-red-500 focus:border-red-500 focus:ring-red-500/30"
      : ""
  }`;
}

export default function OrdenForm({
  onSubmit,
  clientes = [],
  numeroOrdenSugerido = 1,
}: OrdenFormProps) {
  const [fechaIngreso] = useState(() => new Date());
  const [accesorios, setAccesorios] = useState<Record<string, boolean>>({
    Cargador: false,
    Funda: false,
    Audífonos: false,
    "Cable USB": false,
    Caja: false,
    "Memoria SD": false,
  });
  const [otrosAccesorios, setOtrosAccesorios] = useState(false);
  const [otrosAccesoriosTexto, setOtrosAccesoriosTexto] = useState("");
  const [patronValue, setPatronValue] = useState("");
  const [clienteSearch, setClienteSearch] = useState("");
  const [showClienteDropdown, setShowClienteDropdown] = useState(false);
  const [clienteSeleccionado, setClienteSeleccionado] =
    useState<ICliente | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    trigger,
    formState: { isSubmitting, errors },
  } = useForm<OrdenFormData>({
    defaultValues: {
      clienteNombre: "",
      clienteTelefono: "",
      clienteTipoDocumento: "CC",
      clienteDocumento: "",
      clienteCorreo: "",
      equipoTipo: "",
      equipoMarca: "",
      equipoModelo: "",
      equipoColor: "",
      equipoSerie: "",
      tipoBloqueo: "",
      codigoDesbloqueo: "",
      tieneHuella: "",
      fallaReportada: "",
      reparacionTrabajo: "",
    },
  });

  const fallaReportada = watch("fallaReportada") ?? "";
  const reparacionTrabajo = watch("reparacionTrabajo") ?? "";
  const tipoDocumento = watch("clienteTipoDocumento") || "CC";
  const tipoBloqueo = watch("tipoBloqueo");
  const equipoTipoSeleccionado = watch("equipoTipo");
  const esCelular = equipoTipoSeleccionado === "celular";

  const toggleAccesorio = (name: string) => {
    setAccesorios((prev) => ({ ...prev, [name]: !prev[name] }));
  };

  const clientesFiltrados = useMemo(() => {
    const term = normalizeText(clienteSearch.trim());
    if (term.length < 2) return [];
    return clientes
      .filter((c) => {
        const nombre = normalizeText(c.nombre || "");
        const documento = normalizeText(c.numeroDocumento || "");
        const telefono = normalizeText(c.telefono || "");
        return (
          nombre.includes(term) ||
          documento.includes(term) ||
          telefono.includes(term)
        );
      })
      .slice(0, 6);
  }, [clienteSearch, clientes]);

  const handleSelectCliente = (cliente: ICliente) => {
    setClienteSeleccionado(cliente);
    setValue("clienteNombre", cliente.nombre, { shouldValidate: true });
    setValue("clienteTelefono", cliente.telefono, { shouldValidate: true });
    setValue("clienteDocumento", cliente.numeroDocumento ?? "");
    setValue(
      "clienteTipoDocumento",
      (cliente.tipoDocumento || "CC").toUpperCase()
    );
    setValue("clienteCorreo", cliente.correo ?? "");
    setClienteSearch("");
    setShowClienteDropdown(false);
  };

  const handleClearCliente = () => {
    setClienteSeleccionado(null);
    setValue("clienteNombre", "");
    setValue("clienteTelefono", "");
    setValue("clienteDocumento", "");
    setValue("clienteTipoDocumento", "CC");
    setValue("clienteCorreo", "");
  };

  const onFormSubmit = async (data: OrdenFormData) => {
    const selectedAccs = Object.entries(accesorios)
      .filter(([, checked]) => checked)
      .map(([name]) => name);

    if (otrosAccesorios && otrosAccesoriosTexto.trim()) {
      selectedAccs.push(`Otros: ${otrosAccesoriosTexto.trim()}`);
    } else if (otrosAccesorios) {
      selectedAccs.push("Otros");
    }

    const tipoBloqueoVal =
      (data.tipoBloqueo as "ninguno" | "patron" | "pin" | "contrasena") ||
      "ninguno";
    let patronArr: number[] | undefined;
    let pinVal: string | undefined;
    let contrasenaVal: string | undefined;

    if (tipoBloqueoVal === "patron" && data.codigoDesbloqueo) {
      patronArr = data.codigoDesbloqueo
        .split("-")
        .map((p) => parseInt(p, 10))
        .filter((n) => !isNaN(n));
    } else if (tipoBloqueoVal === "pin") {
      pinVal = data.codigoDesbloqueo || undefined;
    } else if (tipoBloqueoVal === "contrasena") {
      contrasenaVal = data.codigoDesbloqueo || undefined;
    }

    const payload = {
      fechaIngreso,
      fechaEntregaEstimada: new Date(Date.now() + 3 * 86400000),
      estado: "recibido",
      formaPago: "efectivo",
      cliente: {
        nombre: data.clienteNombre,
        telefono: data.clienteTelefono,
        numeroDocumento: data.clienteDocumento,
        correo: data.clienteCorreo || undefined,
        tipoDocumento: (data.clienteTipoDocumento || "cc").toLowerCase(),
      },
      equipo: {
        tipo: data.equipoTipo,
        marca: data.equipoMarca,
        modelo: data.equipoModelo,
        color: data.equipoColor,
        imeiSerie: data.equipoSerie,
        accesorios: selectedAccs,
      },
      fallaReportada: data.fallaReportada,
      reparacionTrabajo: data.reparacionTrabajo,
      observaciones:
        data.tieneHuella === "si"
          ? "Equipo con huella dactilar registrada."
          : data.tieneHuella === "no"
            ? "Equipo sin huella dactilar."
            : undefined,
      seguridad: {
        tipo: tipoBloqueoVal,
        patron: patronArr,
        pin: pinVal,
        contrasena: contrasenaVal,
      },
      financiero: {
        cotizacion: 0,
        abonado: 0,
        totalServicio: 0,
        saldoPendiente: 0,
      },
    };

    await onSubmit(payload);
  };

  const onFormError = (formErrors: typeof errors) => {
    const firstErrorField = Object.keys(formErrors)[0];
    if (!firstErrorField) return;
    const el = document.getElementById(firstErrorField);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
      (el as HTMLElement).focus({ preventScroll: true });
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onFormSubmit, onFormError)}
      className="max-w-5xl mx-auto"
    >
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200/80 overflow-hidden">
        <div className="p-6 sm:p-8 space-y-8">
          {/* NUEVA ORDEN */}
          <section>
            <div className="flex items-center gap-2 mb-5">
              <ClipboardList className="w-5 h-5 text-blue-600" />
              <h2 className="text-base font-bold text-blue-600 uppercase tracking-wide">
                Nueva Orden
              </h2>
            </div>
            <p className="text-xs text-slate-400 -mt-3 mb-5">
              Los campos marcados con{" "}
              <span className="text-red-500 font-semibold">*</span> son
              obligatorios.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="space-y-1">
                <FieldLabel hint="Generado automáticamente">
                  N° de Orden
                </FieldLabel>
                <input
                  type="text"
                  readOnly
                  value={formatOrderNumber(numeroOrdenSugerido)}
                  className="w-full h-10 px-3 rounded-lg border border-slate-200 bg-slate-100 text-sm font-medium text-slate-600 cursor-not-allowed"
                />
              </div>

              <div className="space-y-1">
                <FieldLabel hint="Fecha y hora actual">
                  Fecha de Ingreso
                </FieldLabel>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                  <input
                    type="text"
                    readOnly
                    value={formatFechaIngreso(fechaIngreso)}
                    className="w-full h-10 pl-9 pr-3 rounded-lg border border-slate-200 bg-slate-50 text-sm text-slate-700 cursor-not-allowed"
                  />
                </div>
              </div>
            </div>
          </section>

          <hr className="border-slate-100" />

          {/* DATOS DEL CLIENTE */}
          <section>
            <SectionHeader
              icon={<User className="w-4 h-4" />}
              title="Datos del Cliente"
            />

            {/* Buscador de clientes existentes */}
            <div className="mb-4">
              {clienteSeleccionado ? (
                <div className="flex items-center justify-between gap-3 rounded-lg border border-blue-200 bg-blue-50 px-4 py-2.5">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <UserCheck className="w-4 h-4 text-blue-600 shrink-0" />
                    <p className="text-sm text-blue-800 truncate">
                      Cliente existente:{" "}
                      <span className="font-semibold">
                        {clienteSeleccionado.nombre}
                      </span>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleClearCliente}
                    className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:text-blue-900 shrink-0"
                  >
                    <X className="w-3.5 h-3.5" />
                    Cambiar
                  </button>
                </div>
              ) : (
                <div className="relative">
                  <label
                    htmlFor="buscarCliente"
                    className="block text-sm font-semibold text-slate-700 mb-1.5"
                  >
                    Buscar cliente existente{" "}
                    <span className="font-normal text-slate-400">
                      (opcional)
                    </span>
                  </label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      id="buscarCliente"
                      type="text"
                      placeholder="Buscar por nombre, teléfono o documento..."
                      value={clienteSearch}
                      onChange={(e) => {
                        setClienteSearch(e.target.value);
                        setShowClienteDropdown(true);
                      }}
                      onFocus={() => setShowClienteDropdown(true)}
                      onBlur={() =>
                        setTimeout(() => setShowClienteDropdown(false), 150)
                      }
                      className={`${inputClass} pl-9`}
                      autoComplete="off"
                    />
                  </div>

                  {showClienteDropdown && clienteSearch.trim().length >= 2 && (
                    <div className="absolute z-20 mt-1 w-full rounded-lg border border-slate-200 bg-white shadow-lg overflow-hidden">
                      {clientesFiltrados.length > 0 ? (
                        clientesFiltrados.map((c) => (
                          <button
                            key={c._id?.toString()}
                            type="button"
                            onMouseDown={() => handleSelectCliente(c)}
                            className="w-full text-left px-4 py-2.5 hover:bg-slate-50 transition-colors border-b border-slate-50 last:border-b-0"
                          >
                            <p className="text-sm font-medium text-slate-700">
                              {c.nombre}
                            </p>
                            <p className="text-xs text-slate-400">
                              {c.tipoDocumento?.toUpperCase()}:{" "}
                              {c.numeroDocumento} · {c.telefono}
                            </p>
                          </button>
                        ))
                      ) : (
                        <p className="px-4 py-3 text-sm text-slate-400">
                          No se encontraron clientes. Completa los campos
                          abajo para registrar uno nuevo.
                        </p>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="clienteNombre"
                  className="block text-sm font-semibold text-slate-700"
                >
                  Nombre completo <span className="text-red-500">*</span>
                </label>
                <input
                  id="clienteNombre"
                  type="text"
                  placeholder="Ej: Juan Pérez"
                  {...register("clienteNombre", {
                    required: "El nombre es obligatorio",
                  })}
                  className={fieldClass(!!errors.clienteNombre)}
                />
                <ErrorText message={errors.clienteNombre?.message} />
              </div>
              <div className="space-y-1.5">
                <label
                  htmlFor="clienteTelefono"
                  className="block text-sm font-semibold text-slate-700"
                >
                  Teléfono <span className="text-red-500">*</span>
                </label>
                <input
                  id="clienteTelefono"
                  type="tel"
                  placeholder="Ej: 311 234 5678"
                  {...register("clienteTelefono", {
                    required: "El teléfono es obligatorio",
                    pattern: {
                      value: /^[0-9\s+-]{7,15}$/,
                      message:
                        "Ingresa un teléfono válido (solo números, 7-15 dígitos)",
                    },
                  })}
                  onChange={(e) => {
                    e.target.value = e.target.value
                      .replace(/[^0-9\s+-]/g, "")
                      .slice(0, 15);
                  }}
                  className={fieldClass(!!errors.clienteTelefono)}
                />
                <ErrorText message={errors.clienteTelefono?.message} />
              </div>
              <div className="space-y-1.5">
                <label
                  htmlFor="clienteTipoDocumento"
                  className="block text-sm font-semibold text-slate-700"
                >
                  Tipo de documento
                </label>
                <select
                  id="clienteTipoDocumento"
                  {...register("clienteTipoDocumento")}
                  className={inputClass}
                  defaultValue="CC"
                >
                  <optgroup label="Personas Naturales">
                    <option value="CC">CC - Cédula de Ciudadanía</option>
                    <option value="TI">TI - Tarjeta de Identidad</option>
                    <option value="RC">
                      RC - Registro Civil de Nacimiento
                    </option>
                    <option value="CE">CE - Cédula de Extranjería</option>
                    <option value="PAS">PAS - Pasaporte</option>
                    <option value="PPT">
                      PPT - Permiso por Protección Temporal
                    </option>
                  </optgroup>
                  <optgroup label="Personas Jurídicas">
                    <option value="NIT">
                      NIT - Número de Identificación Tributaria
                    </option>
                  </optgroup>
                </select>
              </div>
              <div className="space-y-1.5">
                <label
                  htmlFor="clienteDocumento"
                  className="block text-sm font-semibold text-slate-700"
                >
                  Número de documento
                </label>
                <input
                  id="clienteDocumento"
                  type="text"
                  placeholder={
                    DOCUMENTO_PLACEHOLDERS[tipoDocumento] ||
                    "Ingrese el número"
                  }
                  {...register("clienteDocumento")}
                  className={inputClass}
                />
              </div>
              <div className="space-y-1.5">
                <label
                  htmlFor="clienteCorreo"
                  className="block text-sm font-semibold text-slate-700"
                >
                  Correo electrónico
                </label>
                <input
                  id="clienteCorreo"
                  type="email"
                  placeholder="Ej: juan@email.com"
                  {...register("clienteCorreo", {
                    validate: (value) =>
                      !value ||
                      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) ||
                      "Ingresa un correo válido (ej: nombre@dominio.com)",
                  })}
                  className={fieldClass(!!errors.clienteCorreo)}
                />
                <ErrorText message={errors.clienteCorreo?.message} />
              </div>
            </div>
          </section>

          <hr className="border-slate-100" />

          {/* DATOS DEL EQUIPO */}
          <section>
            <SectionHeader
              icon={<Smartphone className="w-4 h-4" />}
              title="Datos del Equipo"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
              <div className="space-y-1.5">
                <label
                  htmlFor="equipoTipo"
                  className="block text-sm font-semibold text-slate-700"
                >
                  Tipo de equipo <span className="text-red-500">*</span>
                </label>
                <select
                  id="equipoTipo"
                  {...register("equipoTipo", {
                    required: "Seleccione el tipo de equipo",
                    onChange: () => trigger("equipoSerie"),
                  })}
                  className={`${selectClass} ${
                    errors.equipoTipo ? "border-red-500" : ""
                  }`}
                  defaultValue=""
                >
                  <option value="" disabled>
                    Seleccionar tipo
                  </option>
                  {TIPOS_EQUIPO.map((t) => (
                    <option key={t.value} value={t.value}>
                      {t.label}
                    </option>
                  ))}
                </select>
                <ErrorText message={errors.equipoTipo?.message} />
              </div>
              <div className="space-y-1.5">
                <label
                  htmlFor="equipoMarca"
                  className="block text-sm font-semibold text-slate-700"
                >
                  Marca <span className="text-red-500">*</span>
                </label>
                <input
                  id="equipoMarca"
                  type="text"
                  placeholder="Ej: Samsung"
                  {...register("equipoMarca", {
                    required: "La marca es obligatoria",
                  })}
                  className={fieldClass(!!errors.equipoMarca)}
                />
                <ErrorText message={errors.equipoMarca?.message} />
              </div>
              <div className="space-y-1.5">
                <label
                  htmlFor="equipoModelo"
                  className="block text-sm font-semibold text-slate-700"
                >
                  Modelo <span className="text-red-500">*</span>
                </label>
                <input
                  id="equipoModelo"
                  type="text"
                  placeholder="Ej: Galaxy A54"
                  {...register("equipoModelo", {
                    required: "El modelo es obligatorio",
                  })}
                  className={fieldClass(!!errors.equipoModelo)}
                />
                <ErrorText message={errors.equipoModelo?.message} />
              </div>
              <div className="space-y-1.5">
                <label
                  htmlFor="equipoColor"
                  className="block text-sm font-semibold text-slate-700"
                >
                  Color del Equipo
                </label>
                <input
                  id="equipoColor"
                  type="text"
                  placeholder="Ej: Negro, Azul, Dorado, Blanco"
                  {...register("equipoColor")}
                  className={fieldClass(!!errors.equipoColor)}
                />
                <ErrorText message={errors.equipoColor?.message} />
              </div>
              <div className="space-y-1.5">
                <label
                  htmlFor="equipoSerie"
                  className="block text-sm font-semibold text-slate-700"
                >
                  {esCelular ? "IMEI" : "Número de Serie"}{" "}
                  <span className="text-red-500">*</span>
                </label>
                <input
                  id="equipoSerie"
                  type="text"
                  placeholder={
                    esCelular ? "Ej: 356789123456789" : "Ej: SN2024ABX771"
                  }
                  {...register("equipoSerie", {
                    required: esCelular
                      ? "El IMEI es obligatorio"
                      : "El número de serie es obligatorio",
                    pattern: esCelular
                      ? {
                          value: /^\d{15}$/,
                          message:
                            "El IMEI debe tener exactamente 15 dígitos numéricos",
                        }
                      : {
                          value: /^[A-Za-z0-9-]{4,30}$/,
                          message:
                            "Usa entre 4 y 30 caracteres (letras, números o guiones)",
                        },
                  })}
                  className={fieldClass(!!errors.equipoSerie)}
                  onChange={(e) => {
                    const raw = e.target.value;
                    const value = esCelular
                      ? raw.replace(/\D/g, "").slice(0, 15)
                      : raw.toUpperCase().slice(0, 30);
                    e.target.value = value;
                  }}
                  maxLength={esCelular ? 15 : 30}
                  inputMode={esCelular ? "numeric" : "text"}
                />
                <ErrorText message={errors.equipoSerie?.message} />
                {esCelular && (
                  <div className="flex items-center justify-between">
                    <p className="text-xs text-slate-500">
                      {watch("equipoSerie")?.length || 0}/15 dígitos
                    </p>
                    {watch("equipoSerie")?.length === 15 && (
                      <span className="text-xs text-green-600 flex items-center gap-1">
                        ✓ Formato válido
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-3">
              <label className="block text-sm font-semibold text-slate-700">
                Accesorios incluidos
              </label>
              <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-3">
                {ACCESORIOS.map((acc) => {
                  const checked = accesorios[acc.name];
                  return (
                    <label
                      key={acc.name}
                      className={`relative flex flex-col items-center justify-center gap-2 aspect-square rounded-xl border-2 cursor-pointer select-none transition-all
                        ${
                          checked
                            ? "border-blue-500 bg-blue-50 shadow-sm shadow-blue-100"
                            : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50"
                        }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleAccesorio(acc.name)}
                        className="sr-only"
                      />
                      {checked && (
                        <span className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-blue-600 flex items-center justify-center">
                          <Check className="w-2.5 h-2.5 text-white" strokeWidth={3} />
                        </span>
                      )}
                      <span className="flex items-center justify-center w-12 h-12 rounded-full bg-slate-50 border border-slate-100">
                        <img
                          src={acc.icon}
                          alt={acc.name}
                          className="w-9 h-9 object-contain"
                        />
                      </span>
                      <span
                        className={`text-xs font-medium text-center leading-tight px-1 ${
                          checked ? "text-blue-700" : "text-slate-600"
                        }`}
                      >
                        {acc.name}
                      </span>
                    </label>
                  );
                })}

                <label
                  className={`relative flex flex-col items-center justify-center gap-2 aspect-square rounded-xl border-2 cursor-pointer select-none transition-all
                    ${
                      otrosAccesorios
                        ? "border-blue-500 bg-blue-50 shadow-sm shadow-blue-100"
                        : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50"
                    }`}
                >
                  <input
                    type="checkbox"
                    checked={otrosAccesorios}
                    onChange={() => setOtrosAccesorios(!otrosAccesorios)}
                    className="sr-only"
                  />
                  {otrosAccesorios && (
                    <span className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-blue-600 flex items-center justify-center">
                      <Check className="w-2.5 h-2.5 text-white" strokeWidth={3} />
                    </span>
                  )}
                  <span
                    className={`flex items-center justify-center w-12 h-12 rounded-full transition-colors ${
                      otrosAccesorios ? "bg-blue-600" : "bg-slate-100"
                    }`}
                  >
                    <MoreHorizontal
                      className={`w-6 h-6 ${
                        otrosAccesorios ? "text-white" : "text-slate-500"
                      }`}
                      strokeWidth={2}
                    />
                  </span>
                  <span
                    className={`text-xs font-medium ${
                      otrosAccesorios ? "text-blue-700" : "text-slate-600"
                    }`}
                  >
                    Otros
                  </span>
                </label>
              </div>

              {otrosAccesorios && (
                <input
                  type="text"
                  placeholder="Especificar otros accesorios..."
                  value={otrosAccesoriosTexto}
                  onChange={(e) => setOtrosAccesoriosTexto(e.target.value)}
                  className={inputClass}
                />
              )}
            </div>
          </section>

          <hr className="border-slate-100" />

          {/* SEGURIDAD DEL EQUIPO */}
          <section>
            <SectionHeader
              icon={<Shield className="w-4 h-4" />}
              title="Seguridad del Equipo"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="tipoBloqueo"
                  className="block text-sm font-semibold text-slate-700"
                >
                  Tipo de bloqueo
                </label>
                <select
                  id="tipoBloqueo"
                  {...register("tipoBloqueo")}
                  className={selectClass}
                  defaultValue=""
                  onChange={(e) => {
                    setValue("tipoBloqueo", e.target.value);
                    if (e.target.value !== "patron") {
                      setPatronValue("");
                      setValue("codigoDesbloqueo", "");
                    }
                  }}
                >
                  <option value="" disabled>
                    Seleccionar tipo
                  </option>
                  <option value="pin">PIN (4-6 dígitos)</option>
                  <option value="patron">Patrón de desbloqueo</option>
                  <option value="contrasena">Contraseña</option>
                  <option value="ninguno">Sin bloqueo</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="codigoDesbloqueo"
                  className="block text-sm font-semibold text-slate-700"
                >
                  {tipoBloqueo === "patron" ? "Patrón" : "Código"}
                </label>
                {tipoBloqueo === "patron" ? (
                  <div>
                    <input
                      id="codigoDesbloqueo"
                      type="text"
                      placeholder="Ej: 1-2-3-6-9"
                      name="codigoDesbloqueo"
                      className={inputClass}
                      value={patronValue}
                      readOnly
                    />
                    {patronValue && (
                      <p className="text-xs text-blue-600 mt-1">
                        🔢 Patrón: {patronValue.split("-").join(" → ")}
                      </p>
                    )}
                  </div>
                ) : tipoBloqueo === "ninguno" || !tipoBloqueo ? (
                  <div className="h-10 flex items-center px-3 rounded-lg border border-dashed border-slate-200 bg-slate-50">
                    <span className="text-sm text-slate-400">
                      {tipoBloqueo === "ninguno"
                        ? "El equipo no tiene bloqueo"
                        : "Selecciona un tipo de bloqueo"}
                    </span>
                  </div>
                ) : (
                  <input
                    id="codigoDesbloqueo"
                    type={tipoBloqueo === "pin" ? "password" : "text"}
                    placeholder={
                      tipoBloqueo === "pin" ? "Ej: 1234" : "Ej: MiClave123"
                    }
                    {...register("codigoDesbloqueo")}
                    className={inputClass}
                  />
                )}
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="tieneHuella"
                  className="block text-sm font-semibold text-slate-700"
                >
                  ¿Tiene huella?
                </label>
                <select
                  id="tieneHuella"
                  {...register("tieneHuella")}
                  className={selectClass}
                  defaultValue=""
                >
                  <option value="" disabled>
                    Seleccionar
                  </option>
                  <option value="si">Sí</option>
                  <option value="no">No</option>
                </select>
              </div>
            </div>

            {/* SIMULADOR DE PATRÓN */}
            {tipoBloqueo === "patron" && (
              <div className="mt-4 p-4 bg-white border border-slate-200 rounded-lg">
                <h4 className="text-sm font-semibold text-slate-700 mb-3">
                  🔒 Dibuja tu patrón de desbloqueo
                </h4>
                <PatternLock
                  onPatternChange={(pattern) => {
                    setPatronValue(pattern);
                    setValue("codigoDesbloqueo", pattern);
                  }}
                  value={patronValue}
                />

                <div className="mt-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                  <p className="text-xs text-blue-700">
                    💡 <span className="font-medium">Cómo usar:</span> Toca los
                    puntos en orden para crear tu patrón. Debes conectar al
                    menos 4 puntos. Los números se mostrarán automáticamente.
                  </p>
                </div>
              </div>
            )}
          </section>

          <hr className="border-slate-100" />

          {/* DESCRIPCIÓN DE LA FALLA */}
          <section>
            <SectionHeader
              icon={<FileText className="w-4 h-4" />}
              title={
                <>
                  Descripción de la Falla{" "}
                  <span className="text-red-500 normal-case">*</span>
                </>
              }
            />

            <div className="relative">
              <label htmlFor="fallaReportada" className="sr-only">
                Descripción de la falla
              </label>
              <textarea
                id="fallaReportada"
                rows={5}
                maxLength={500}
                placeholder="Describa detalladamente la falla que presenta el equipo..."
                {...register("fallaReportada", {
                  required: "Describa la falla reportada",
                  maxLength: 500,
                })}
                className={`w-full px-4 py-3 rounded-lg border bg-white text-sm text-slate-800 placeholder:text-slate-400 outline-none focus:ring-2 transition resize-none ${
                  errors.fallaReportada
                    ? "border-red-500 focus:border-red-500 focus:ring-red-500/30"
                    : "border-slate-200 focus:border-blue-500 focus:ring-blue-500/30"
                }`}
              />
              <span className="absolute bottom-3 right-3 text-xs text-slate-400">
                {fallaReportada.length} / 500
              </span>
            </div>
            <ErrorText message={errors.fallaReportada?.message} />
          </section>

          <hr className="border-slate-100" />

          {/* REPARACIÓN / TRABAJO */}
          <section>
            <SectionHeader
              icon={<Wrench className="w-4 h-4" />}
              title="Reparación / Trabajo"
            />

            <div className="relative">
              <label htmlFor="reparacionTrabajo" className="sr-only">
                Reparación o trabajo realizado
              </label>
              <textarea
                id="reparacionTrabajo"
                rows={5}
                maxLength={500}
                placeholder="Diagnóstico técnico y reparaciones realizadas (solo para técnicos)..."
                {...register("reparacionTrabajo", {
                  required: false,
                  maxLength: 500,
                })}
                className="w-full px-4 py-3 rounded-lg border border-amber-200 bg-amber-50/30 text-sm text-slate-800 placeholder:text-slate-400 outline-none focus:ring-2 focus:ring-amber-500/30 focus:border-amber-500 transition resize-none"
              />
              <span className="absolute bottom-3 right-3 text-xs text-slate-400">
                {reparacionTrabajo.length} / 500
              </span>
            </div>

            <p className="mt-2 text-xs text-amber-600 flex items-center gap-1">
              <span className="inline-block w-1.5 h-1.5 rounded-full bg-amber-400"></span>
              Este campo es visible solo para técnicos
            </p>
          </section>
        </div>

        {/* Guardar Orden */}
        <div className="px-6 sm:px-8 pb-8">
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full h-12 flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-semibold text-sm rounded-xl transition shadow-sm disabled:opacity-60 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/50 focus-visible:ring-offset-2"
          >
            <Save className="w-4 h-4" />
            {isSubmitting ? "Guardando..." : "Guardar Orden"}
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
