export interface IOrdenItemData {
  descripcion: string;
  cantidad: number;
  precioUnitario: number;
  subtotal: number;
  tipo?: string;
  productoId?: string;
}

export interface IOrdenPrintData {
  _id?: string;
  numeroOrden: number;
  fechaIngreso: string | Date;
  fechaEntregaEstimada?: string | Date;
  estado: string;
  cliente: {
    nombre: string;
    telefono: string;
    tipoDocumento?: string;
    numeroDocumento?: string;
    correo?: string;
    direccion?: string;
  };
  equipo: {
    tipo: string;
    marca: string;
    modelo: string;
    imeiSerie?: string;
    color?: string;
    accesorios?: string[];
  };
  fallaReportada?: string;
  reparacionTrabajo?: string;
  observaciones?: string;
  items?: IOrdenItemData[];
  seguridad?: {
    tipo?: string;
    pin?: string;
    contrasena?: string;
    patron?: number[];
  };
  financiero: {
    cotizacion?: number;
    abonado?: number;
    recargoMonto?: number;
    totalServicio: number;
    saldoPendiente: number;
  };
  formaPago?: string;
  tecnico?: string;
}

export function formatCurrency(amount: number = 0): string {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function cleanPhoneNumber(phone: string): string {
  let cleaned = phone.replace(/[^0-9]/g, '');
  if (cleaned.length === 10 && !cleaned.startsWith('57')) {
    cleaned = '57' + cleaned;
  }
  return cleaned;
}

export function generateWhatsAppMessage(orden: IOrdenPrintData): string {
  const fechaStr = new Date(orden.fechaIngreso).toLocaleDateString('es-CO', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  const total = formatCurrency(orden.financiero?.totalServicio ?? orden.financiero?.cotizacion ?? 0);
  const abono = formatCurrency(orden.financiero?.abonado ?? 0);
  const saldo = formatCurrency(orden.financiero?.saldoPendiente ?? 0);
  const equipo = (orden.equipo.marca + ' ' + orden.equipo.modelo).trim();
  const accesorios = orden.equipo.accesorios && orden.equipo.accesorios.length > 0
    ? orden.equipo.accesorios.join(', ')
    : 'Ninguno';

  let itemsText = '';
  if (orden.items && orden.items.length > 0) {
    itemsText = '\n🛠️ *Detalle de Cotización:*\n' +
      orden.items
        .map((it) => ' • ' + it.cantidad + 'x ' + it.descripcion + ' - ' + formatCurrency(it.subtotal || it.cantidad * it.precioUnitario))
        .join('\n') +
      '\n';
  }

  return '🛠️ *TALLERSOFT - COMPROBANTE DE SERVICIO TÉCNICO* 🛠️\n\n' +
    'Hola *' + orden.cliente.nombre + '*, tu orden de servicio ha sido registrada exitosamente:\n\n' +
    '📋 *Orden Nº:* #' + orden.numeroOrden + '\n' +
    '📅 *Fecha:* ' + fechaStr + '\n' +
    '📱 *Equipo:* ' + equipo + ' (' + orden.equipo.tipo + ')\n' +
    '🔍 *Falla reportada:* ' + (orden.fallaReportada || 'En diagnóstico') + '\n' +
    '🎒 *Accesorios:* ' + accesorios + '\n' +
    itemsText +
    '\n💰 *Total Cotización:* ' + total + '\n' +
    '💵 *Abono:* ' + abono + '\n' +
    '💳 *Saldo pendiente:* ' + saldo + '\n\n' +
    'Estado actual: *' + (orden.estado || 'RECIBIDO').toUpperCase() + '*\n\n' +
    '📍 *TallerSoft Servicio Técnico*\n' +
    'Te avisaremos cuando tu equipo esté listo. ¡Gracias por tu confianza!';
}

export function generateWhatsAppUrl(orden: IOrdenPrintData): string {
  const phone = cleanPhoneNumber(orden.cliente.telefono || '');
  const message = encodeURIComponent(generateWhatsAppMessage(orden));
  return 'https://api.whatsapp.com/send?phone=' + phone + '&text=' + message;
}

export function generateEmailHtml(orden: IOrdenPrintData): string {
  const fechaStr = new Date(orden.fechaIngreso).toLocaleDateString('es-CO', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  const total = formatCurrency(orden.financiero?.totalServicio ?? orden.financiero?.cotizacion ?? 0);
  const abono = formatCurrency(orden.financiero?.abonado ?? 0);
  const saldo = formatCurrency(orden.financiero?.saldoPendiente ?? 0);
  const equipo = (orden.equipo.marca + ' ' + orden.equipo.modelo).trim();

  let itemsHtml = '';
  if (orden.items && orden.items.length > 0) {
    itemsHtml = '<div class="card">' +
      '<div class="card-title">Detalle de Repuestos y Servicios</div>' +
      '<table class="financial-table">' +
      orden.items
        .map(
          (it) =>
            '<tr><td>' +
            it.cantidad +
            'x ' +
            it.descripcion +
            '</td><td style="text-align: right; font-weight: 600;">' +
            formatCurrency(it.subtotal || it.cantidad * it.precioUnitario) +
            '</td></tr>'
        )
        .join('') +
      '</table>' +
      '</div>';
  }

  return '<!DOCTYPE html>' +
'<html lang="es">' +
'<head>' +
'  <meta charset="UTF-8" />' +
'  <style>' +
'    body { font-family: Segoe UI, Tahoma, Geneva, Verdana, sans-serif; background-color: #f8fafc; margin: 0; padding: 20px; color: #1e293b; }' +
'    .container { max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 16px; overflow: hidden; border: 1px solid #e2e8f0; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05); }' +
'    .header { background: linear-gradient(135deg, #1e3a8a, #2563eb); color: #ffffff; padding: 30px 24px; text-align: center; }' +
'    .header h1 { margin: 0; font-size: 24px; letter-spacing: -0.5px; }' +
'    .header p { margin: 6px 0 0; font-size: 14px; opacity: 0.9; }' +
'    .content { padding: 24px; }' +
'    .badge { display: inline-block; background: #dbeafe; color: #1e40af; padding: 6px 14px; border-radius: 9999px; font-weight: 700; font-size: 14px; margin-bottom: 20px; }' +
'    .card { background: #f8fafc; border-radius: 12px; padding: 16px; margin-bottom: 16px; border: 1px solid #edf2f7; }' +
'    .card-title { font-size: 13px; font-weight: 700; text-transform: uppercase; color: #64748b; margin-bottom: 12px; letter-spacing: 0.5px; }' +
'    .row { display: flex; justify-content: space-between; margin-bottom: 8px; font-size: 14px; }' +
'    .row:last-child { margin-bottom: 0; }' +
'    .label { color: #64748b; }' +
'    .val { font-weight: 600; color: #0f172a; text-align: right; }' +
'    .financial-table { width: 100%; border-collapse: collapse; margin-top: 10px; }' +
'    .financial-table td { padding: 8px 0; border-bottom: 1px dashed #cbd5e1; font-size: 14px; }' +
'    .financial-table tr:last-child td { border-bottom: none; font-weight: 700; font-size: 16px; color: #2563eb; }' +
'    .footer { text-align: center; padding: 20px; font-size: 12px; color: #94a3b8; border-top: 1px solid #f1f5f9; background: #ffffff; }' +
'  </style>' +
'</head>' +
'<body>' +
'  <div class="container">' +
'    <div class="header">' +
'      <h1>TallerSoft Servicio Técnico</h1>' +
'      <p>Comprobante de Recepción y Servicio</p>' +
'    </div>' +
'    <div class="content">' +
'      <div style="text-align: center;">' +
'        <span class="badge">ORDEN #' + orden.numeroOrden + '</span>' +
'      </div>' +
'      <p style="font-size: 15px; line-height: 1.5;">' +
'        Estimado(a) <strong>' + orden.cliente.nombre + '</strong>, tu equipo ha sido recibido en nuestro taller con la siguiente información:' +
'      </p>' +
'      <div class="card">' +
'        <div class="card-title">Datos del Equipo</div>' +
'        <div class="row"><span class="label">Equipo:</span><span class="val">' + equipo + '</span></div>' +
'        <div class="row"><span class="label">Tipo:</span><span class="val" style="text-transform: capitalize;">' + orden.equipo.tipo + '</span></div>' +
'        <div class="row"><span class="label">Falla Reportada:</span><span class="val">' + (orden.fallaReportada || 'En diagnóstico') + '</span></div>' +
'      </div>' +
      itemsHtml +
'      <div class="card">' +
'        <div class="card-title">Resumen Financiero</div>' +
'        <table class="financial-table">' +
'          <tr><td>Total del Servicio:</td><td style="text-align: right;">' + total + '</td></tr>' +
'          <tr><td>Abono Inicial:</td><td style="text-align: right;">' + abono + '</td></tr>' +
'          <tr><td>Saldo Pendiente:</td><td style="text-align: right;">' + saldo + '</td></tr>' +
'        </table>' +
'      </div>' +
'      <div class="card" style="background: #eff6ff; border-color: #bfdbfe;">' +
'        <div class="card-title" style="color: #1e40af;">Información de Entrega</div>' +
'        <div class="row"><span class="label">Fecha de Ingreso:</span><span class="val">' + fechaStr + '</span></div>' +
'        <div class="row"><span class="label">Estado:</span><span class="val" style="color: #2563eb; text-transform: uppercase;">' + orden.estado + '</span></div>' +
'      </div>' +
'    </div>' +
'    <div class="footer">' +
'      <p>TallerSoft - Software de Gestión para Servicio Técnico</p>' +
'      <p>Conserve este correo como soporte para el retiro de su equipo.</p>' +
'    </div>' +
'  </div>' +
'</body>' +
'</html>';
}
