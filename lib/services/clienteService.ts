import { Cliente, ICliente } from "@/lib/models/Cliente";

export interface ClienteOrdenData {
  nombre: string;
  telefono: string;
  numeroDocumento?: string;
  documento?: string;
  tipoDocumento?: string;
  correo?: string;
  direccion?: string;
}

function buildFilter(clienteData: ClienteOrdenData): Record<string, string> {
  const numeroDocumento =
    clienteData.numeroDocumento?.trim() ||
    clienteData.documento?.trim() ||
    "";

  if (numeroDocumento) {
    return { numeroDocumento };
  }

  return { telefono: clienteData.telefono.trim() };
}

export async function upsertClienteFromOrden(
  clienteData: ClienteOrdenData,
  options?: { incrementOrdenes?: boolean }
): Promise<ICliente> {
  const incrementOrdenes = options?.incrementOrdenes ?? true;
  const numeroDocumento =
    clienteData.numeroDocumento?.trim() ||
    clienteData.documento?.trim() ||
    "";
  const tipoDocumento = clienteData.tipoDocumento
    ? String(clienteData.tipoDocumento).toLowerCase()
    : "cc";

  const filter = buildFilter(clienteData);
  const existing = await Cliente.findOne(filter);

  if (existing) {
    if (clienteData.nombre?.trim()) existing.nombre = clienteData.nombre.trim();
    if (numeroDocumento) existing.numeroDocumento = numeroDocumento;
    if (clienteData.correo?.trim()) existing.correo = clienteData.correo.trim();
    if (clienteData.direccion?.trim()) existing.direccion = clienteData.direccion.trim();
    existing.tipoDocumento = tipoDocumento;
    if (incrementOrdenes) {
      existing.totalOrdenes = (existing.totalOrdenes ?? 0) + 1;
    }
    await existing.save();
    return existing;
  }

  const nuevoCliente = await Cliente.create({
    nombre: clienteData.nombre.trim(),
    telefono: clienteData.telefono.trim(),
    numeroDocumento,
    tipoDocumento,
    correo: clienteData.correo?.trim() ?? "",
    direccion: clienteData.direccion?.trim() ?? "",
    totalOrdenes: incrementOrdenes ? 1 : 0,
  });

  return nuevoCliente;
}
