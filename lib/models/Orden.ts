import mongoose, { Schema, Document, Model } from "mongoose";

// ─── Tipos TypeScript ───────────────────────────────────────────────────────

export type TipoEquipo = "celular" | "tablet" | "pc" | "otro";
export type EstadoOrden = "recibido" | "en_reparacion" | "listo" | "entregado" | "cancelado";
export type FormaPago = "efectivo" | "transferencia" | "tarjeta" | "credito" | "otro";
export type TipoDocumento =
  | "cc"
  | "ce"
  | "nit"
  | "pasaporte"
  | "pas"
  | "ti"
  | "rc"
  | "ppt"
  | "otro";
export type TipoSeguridad = "ninguno" | "patron" | "pin" | "contrasena";

export interface IOrdenItem {
  descripcion: string;
  cantidad: number;
  precioUnitario: number;
  subtotal: number;
  tipo?: "repuesto" | "servicio" | "producto" | "otro";
  productoId?: string;
}

export interface IOrden extends Document {
  // Número de orden
  numeroOrden: number;
  fechaIngreso: Date;
  fechaEntregaEstimada?: Date;
  fechaEntregaReal?: Date;
  estado: EstadoOrden;
  formaPago: FormaPago;

  // Datos del cliente
  cliente: {
    nombre: string;
    telefono: string;
    tipoDocumento: TipoDocumento;
    numeroDocumento: string;
    correo?: string;
    direccion?: string;
  };

  // Datos del equipo
  equipo: {
    tipo: TipoEquipo;
    marca: string;
    modelo: string;
    imeiSerie?: string;
    color?: string;
    accesorios: string[];
  };

  // Diagnóstico y trabajo
  estadoFisicoAlRecibir?: string;
  fallaReportada?: string;
  observaciones?: string;
  reparacionTrabajo?: string;
  servicioRapido?: string;

  // Repuestos y servicios cotizados
  items?: IOrdenItem[];

  // Seguridad del dispositivo
  seguridad: {
    tipo: TipoSeguridad;
    patron?: number[]; // índices del patrón en grilla 3x3 (0-8)
    pin?: string;
    contrasena?: string;
  };

  // Financiero
  financiero: {
    cotizacion: number;
    abonado: number;
    recargoPorcentaje: number;
    recargoMonto: number;
    totalServicio: number;
    saldoPendiente: number;
  };

  // Metadatos
  tecnico?: string;
  sucursal?: string;
  createdAt: Date;
  updatedAt: Date;
}


// ─── Schema ────────────────────────────────────────────────────────────────

const OrdenSchema = new Schema<IOrden>(
  {
    numeroOrden: {
      type: Number,
      required: true,
      unique: true,
    },
    fechaIngreso: {
      type: Date,
      required: true,
      default: Date.now,
    },
    fechaEntregaEstimada: { type: Date },
    fechaEntregaReal: { type: Date },
    estado: {
      type: String,
      enum: ["recibido", "en_reparacion", "listo", "entregado", "cancelado"],
      default: "recibido",
      required: true,
    },
    formaPago: {
      type: String,
      enum: ["efectivo", "transferencia", "tarjeta", "credito", "otro"],
      default: "efectivo",
      required: true,
    },

    // Cliente embebido (desnormalizado para performance en órdenes)
    cliente: {
      nombre: { type: String, required: true, trim: true },
      telefono: { type: String, required: true, trim: true },
      tipoDocumento: {
        type: String,
        lowercase: true,
        enum: ["cc", "ce", "nit", "pasaporte", "pas", "ti", "rc", "ppt", "otro"],
        default: "cc",
      },
      numeroDocumento: { type: String, trim: true },
      correo: { type: String, trim: true, lowercase: true },
      direccion: { type: String, trim: true },
    },

    // Equipo
    equipo: {
      tipo: {
        type: String,
        enum: ["celular", "tablet", "pc", "otro"],
        required: true,
        default: "celular",
      },
      marca: { type: String, required: true, trim: true },
      modelo: { type: String, required: true, trim: true },
      imeiSerie: { type: String, trim: true },
      color: { type: String, trim: true },
      accesorios: { type: [String], default: [] },
    },

    // Diagnóstico
    estadoFisicoAlRecibir: { type: String, trim: true },
    fallaReportada: { type: String, trim: true },
    observaciones: { type: String, trim: true },
    reparacionTrabajo: { type: String, trim: true },
    servicioRapido: { type: String, trim: true },

    // Repuestos y servicios cotizados
    items: [
      {
        descripcion: { type: String, required: true },
        cantidad: { type: Number, default: 1, min: 1 },
        precioUnitario: { type: Number, default: 0, min: 0 },
        subtotal: { type: Number, default: 0, min: 0 },
        tipo: { type: String, default: "repuesto" },
        productoId: { type: Schema.Types.ObjectId, ref: "Producto" },
      },
    ],

    // Seguridad
    seguridad: {
      tipo: {
        type: String,
        enum: ["ninguno", "patron", "pin", "contrasena"],
        default: "ninguno",
      },
      patron: { type: [Number], default: undefined },
      pin: { type: String },
      contrasena: { type: String },
    },

    // Financiero
    financiero: {
      cotizacion: { type: Number, default: 0 },
      abonado: { type: Number, default: 0 },
      recargoPorcentaje: { type: Number, default: 0 },
      recargoMonto: { type: Number, default: 0 },
      totalServicio: { type: Number, default: 0 },
      saldoPendiente: { type: Number, default: 0 },
    },


    tecnico: { type: String, trim: true },
    sucursal: { type: String, trim: true },
  },
  {
    timestamps: true,
    collection: "ordenes",
  }
);

// Índices para búsquedas frecuentes
OrdenSchema.index({ numeroOrden: 1 });
OrdenSchema.index({ "cliente.nombre": "text", "cliente.numeroDocumento": 1 });
OrdenSchema.index({ "equipo.imeiSerie": 1 });
OrdenSchema.index({ estado: 1 });
OrdenSchema.index({ fechaIngreso: -1 });

// ─── Modelo ───────────────────────────────────────────────────────────────

const Orden: Model<IOrden> =
  mongoose.models.Orden || mongoose.model<IOrden>("Orden", OrdenSchema);

export default Orden;
