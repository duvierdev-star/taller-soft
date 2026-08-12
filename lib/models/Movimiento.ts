import mongoose, { Schema, Document, Model } from "mongoose";

export type TipoMovimiento = "ingreso" | "egreso";
export type FormaPagoCaja = "efectivo" | "transferencia" | "tarjeta" | "otro";
export type CategoriaCaja =
  | "orden_servicio"
  | "venta_accesorio"
  | "gasto_operativo"
  | "nomina"
  | "servicios"
  | "otro";

export interface IMovimiento extends Document {
  tipo: TipoMovimiento;
  concepto: string;
  monto: number;
  formaPago: FormaPagoCaja;
  categoria: CategoriaCaja;
  referencia?: mongoose.Types.ObjectId;
  numeroOrden?: number;
  usuario: string;
  fecha: Date;
  notas?: string;
  createdAt: Date;
  updatedAt: Date;
}

const MovimientoSchema = new Schema<IMovimiento>(
  {
    tipo: {
      type: String,
      enum: ["ingreso", "egreso"],
      required: true,
    },
    concepto: {
      type: String,
      required: true,
      trim: true,
    },
    monto: {
      type: Number,
      required: true,
      min: [0, "El monto no puede ser negativo"],
    },
    formaPago: {
      type: String,
      enum: ["efectivo", "transferencia", "tarjeta", "otro"],
      default: "efectivo",
      required: true,
    },
    categoria: {
      type: String,
      enum: [
        "orden_servicio",
        "venta_accesorio",
        "gasto_operativo",
        "nomina",
        "servicios",
        "otro",
      ],
      default: "otro",
      required: true,
    },
    referencia: {
      type: Schema.Types.ObjectId,
      ref: "Orden",
      default: null,
    },
    numeroOrden: {
      type: Number,
      default: null,
    },
    usuario: {
      type: String,
      required: true,
      trim: true,
    },
    fecha: {
      type: Date,
      required: true,
      default: Date.now,
    },
    notas: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
    collection: "caja",
  }
);

MovimientoSchema.index({ fecha: -1 });
MovimientoSchema.index({ tipo: 1, fecha: -1 });
MovimientoSchema.index({ categoria: 1 });

const Movimiento: Model<IMovimiento> =
  mongoose.models.Movimiento ||
  mongoose.model<IMovimiento>("Movimiento", MovimientoSchema);

export default Movimiento;
