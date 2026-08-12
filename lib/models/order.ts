import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IOrden extends Document {
  numeroOrden: string;
  fechaIngreso: Date;
  cliente: mongoose.Types.ObjectId; // reference to Cliente
  telefono: string;
  documento: string;
  correo: string;
  marca: string;
  modelo: string;
  imei: string;
  accesorios: string;
  codigo?: string;
  pin?: string;
  patron?: string;
  // additional fields can be added as needed
}

const OrdenSchema: Schema = new Schema(
  {
    numeroOrden: { type: String, required: true, unique: true },
    fechaIngreso: { type: Date, default: Date.now },
    cliente: { type: mongoose.Schema.Types.ObjectId, ref: 'Cliente', required: true },
    telefono: { type: String, required: true },
    documento: { type: String, required: true },
    correo: { type: String, required: true },
    marca: { type: String, required: true },
    modelo: { type: String, required: true },
    imei: { type: String, required: true },
    accesorios: { type: String },
    codigo: { type: String },
    pin: { type: String },
    patron: { type: String },
  },
  { timestamps: true }
);

export const Orden: Model<IOrden> = mongoose.models.Orden || mongoose.model<IOrden>('Orden', OrdenSchema);
