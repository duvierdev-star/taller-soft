import mongoose, { Schema, Document, Model } from "mongoose";

export type CategoriaProducto =
  | "celulares"
  | "accesorios"
  | "parlantes"
  | "audifonos"
  | "cargadores"
  | "repuestos"
  | "otro";

export type EstadoProducto = "disponible" | "agotado" | "inactivo";

export interface IProducto extends Document {
  nombre: string;
  codigo?: string;
  categoria: CategoriaProducto;
  marca?: string;
  modelo?: string;
  precioCompra: number;
  precioVenta: number;
  stock: number;
  stockMinimo: number;
  descripcion?: string;
  estado: EstadoProducto;
  createdAt: Date;
  updatedAt: Date;
}

const ProductoSchema = new Schema<IProducto>(
  {
    nombre: {
      type: String,
      required: [true, "El nombre del producto es obligatorio"],
      trim: true,
    },
    codigo: {
      type: String,
      trim: true,
      index: true,
    },
    categoria: {
      type: String,
      enum: [
        "celulares",
        "accesorios",
        "parlantes",
        "audifonos",
        "cargadores",
        "repuestos",
        "otro",
      ],
      default: "accesorios",
      required: true,
    },
    marca: {
      type: String,
      trim: true,
    },
    modelo: {
      type: String,
      trim: true,
    },
    precioCompra: {
      type: Number,
      default: 0,
      min: 0,
    },
    precioVenta: {
      type: Number,
      required: [true, "El precio de venta es obligatorio"],
      default: 0,
      min: 0,
    },
    stock: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },
    stockMinimo: {
      type: Number,
      default: 3,
      min: 0,
    },
    descripcion: {
      type: String,
      trim: true,
    },
    estado: {
      type: String,
      enum: ["disponible", "agotado", "inactivo"],
      default: "disponible",
    },
  },
  {
    timestamps: true,
    collection: "productos", // Colección explícita en MongoDB
  }
);

// Middleware pre-save para actualizar estado según el stock
ProductoSchema.pre("save", function (this: IProducto) {
  if (this.stock <= 0) {
    this.estado = "agotado";
  } else if (this.estado === "agotado" && this.stock > 0) {
    this.estado = "disponible";
  }
});

export const Producto: Model<IProducto> =
  mongoose.models.Producto || mongoose.model<IProducto>("Producto", ProductoSchema);

export default Producto;
