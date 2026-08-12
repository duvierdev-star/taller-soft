import mongoose, { Schema, Document, Model } from 'mongoose';

export interface ICliente extends Document {
  nombre: string;
  tipoDocumento?: string;
  numeroDocumento?: string;
  documento?: string;
  telefono: string;
  correo?: string;
  direccion?: string;
  totalOrdenes?: number;
}

const ClienteSchema: Schema = new Schema(
  {
    nombre: { type: String, required: true },
    tipoDocumento: { type: String, default: 'cc' },
    numeroDocumento: { type: String },
    documento: { type: String },
    telefono: { type: String, required: true },
    correo: { type: String },
    direccion: { type: String },
    totalOrdenes: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const Cliente: Model<ICliente> = mongoose.models.Cliente || mongoose.model<ICliente>('Cliente', ClienteSchema);
export default Cliente;
