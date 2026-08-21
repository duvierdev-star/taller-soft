"use client";

import React, { useEffect, useState } from "react";
import QRCode from "qrcode";
import { formatCurrency, IOrdenPrintData } from "@/lib/services/orderFormatters";
import { Wrench, Shield, CheckCircle2, Phone, Mail, MapPin, Layers } from "lucide-react";

interface OrderDocumentViewProps {
  orden: IOrdenPrintData;
}

export default function OrderDocumentView({ orden }: OrderDocumentViewProps) {
  const [qrCodeUrl, setQrCodeUrl] = useState<string>("");

  useEffect(() => {
    QRCode.toDataURL(`ORDEN-${orden.numeroOrden}-${orden.cliente.telefono}`, {
      width: 130,
      margin: 1,
      color: { dark: "#0f172a", light: "#ffffff" },
    })
      .then((url) => setQrCodeUrl(url))
      .catch((err) => console.error("Error generando QR", err));
  }, [orden.numeroOrden, orden.cliente.telefono]);

  const fechaIngresoStr = new Date(orden.fechaIngreso).toLocaleDateString("es-CO", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  const accesorios =
    orden.equipo.accesorios && orden.equipo.accesorios.length > 0
      ? orden.equipo.accesorios.join(", ")
      : "Ninguno especificado";

  return (
    <div
      id="printable-document"
      className="w-full max-w-[800px] mx-auto bg-white text-slate-900 p-8 rounded-2xl border border-slate-200 shadow-md print:shadow-none print:border-none print:p-6 print:m-0 print:max-w-none print:w-full print:rounded-none"
    >
      {/* Encabezado Membretado */}
      <div className="flex items-start justify-between border-b-2 border-blue-600 pb-5 mb-6">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-md">
            <Wrench className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-black tracking-tight text-slate-900">TallerSoft</h1>
            <p className="text-xs font-semibold text-blue-600 uppercase tracking-wider">
              Servicio Técnico Especializado en Dispositivos
            </p>
            <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500 mt-1">
              <span className="flex items-center gap-1">
                <Phone className="w-3 h-3 text-slate-400" /> +57 300 123 4567
              </span>
              <span className="flex items-center gap-1">
                <Mail className="w-3 h-3 text-slate-400" /> contacto@tallersoft.com
              </span>
              <span className="flex items-center gap-1">
                <MapPin className="w-3 h-3 text-slate-400" /> Calle 10 # 5-20 Local 102
              </span>
            </div>
          </div>
        </div>

        <div className="text-right">
          <div className="inline-block bg-blue-50 border border-blue-200 rounded-xl px-4 py-2 text-right">
            <span className="text-[10px] uppercase font-bold text-blue-600 tracking-wider block">
              Orden de Servicio
            </span>
            <span className="text-2xl font-black text-blue-700">#{orden.numeroOrden}</span>
          </div>
          <p className="text-xs text-slate-500 mt-1.5 font-medium">{fechaIngresoStr}</p>
        </div>
      </div>

      {/* Grilla: Cliente y Equipo */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-6">
        {/* Tarjeta Cliente */}
        <div className="bg-slate-50/80 rounded-xl p-4 border border-slate-200/80">
          <h2 className="text-xs font-bold uppercase tracking-wider text-blue-700 flex items-center gap-1.5 mb-3">
            <CheckCircle2 className="w-4 h-4" /> Datos del Cliente
          </h2>
          <div className="space-y-1.5 text-xs">
            <div className="flex justify-between py-0.5 border-b border-slate-200/50">
              <span className="text-slate-500">Nombre:</span>
              <span className="font-bold text-slate-800 text-right">{orden.cliente.nombre}</span>
            </div>
            <div className="flex justify-between py-0.5 border-b border-slate-200/50">
              <span className="text-slate-500">Teléfono:</span>
              <span className="font-semibold text-slate-800">{orden.cliente.telefono}</span>
            </div>
            <div className="flex justify-between py-0.5 border-b border-slate-200/50">
              <span className="text-slate-500">Documento:</span>
              <span className="text-slate-800">
                {orden.cliente.tipoDocumento?.toUpperCase() || "CC"} {orden.cliente.numeroDocumento || "—"}
              </span>
            </div>
            {orden.cliente.correo && (
              <div className="flex justify-between py-0.5">
                <span className="text-slate-500">Correo:</span>
                <span className="text-slate-800 text-right">{orden.cliente.correo}</span>
              </div>
            )}
          </div>
        </div>

        {/* Tarjeta Dispositivo */}
        <div className="bg-slate-50/80 rounded-xl p-4 border border-slate-200/80">
          <h2 className="text-xs font-bold uppercase tracking-wider text-blue-700 flex items-center gap-1.5 mb-3">
            <Shield className="w-4 h-4" /> Datos del Dispositivo
          </h2>
          <div className="space-y-1.5 text-xs">
            <div className="flex justify-between py-0.5 border-b border-slate-200/50">
              <span className="text-slate-500">Equipo:</span>
              <span className="font-bold text-slate-800 text-right">
                {orden.equipo.marca} {orden.equipo.modelo}
              </span>
            </div>
            <div className="flex justify-between py-0.5 border-b border-slate-200/50">
              <span className="text-slate-500">Tipo:</span>
              <span className="font-semibold capitalize text-slate-800">{orden.equipo.tipo}</span>
            </div>
            <div className="flex justify-between py-0.5 border-b border-slate-200/50">
              <span className="text-slate-500">IMEI / Serie:</span>
              <span className="text-slate-800">{orden.equipo.imeiSerie || "No registrado"}</span>
            </div>
            <div className="flex justify-between py-0.5">
              <span className="text-slate-500">Accesorios:</span>
              <span className="text-slate-800 text-right font-medium">{accesorios}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Diagnóstico y Trabajo Técnico */}
      <div className="space-y-3 mb-6">
        <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-xs">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
            Falla Reportada por el Cliente
          </h3>
          <p className="text-xs text-slate-800 font-medium whitespace-pre-wrap leading-relaxed">
            {orden.fallaReportada || "Sin falla específica descrita. Diagnóstico general en taller."}
          </p>
        </div>

        {orden.reparacionTrabajo && (
          <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-xs">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
              Trabajo Técnico a Realizar
            </h3>
            <p className="text-xs text-slate-800 font-medium whitespace-pre-wrap leading-relaxed">
              {orden.reparacionTrabajo}
            </p>
          </div>
        )}
      </div>

      {/* Tabla de Cotización de Repuestos y Servicios */}
      {orden.items && orden.items.length > 0 && (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden mb-6">
          <div className="bg-slate-50 px-4 py-2.5 border-b border-slate-200 flex items-center gap-2">
            <Layers className="w-4 h-4 text-blue-600" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
              Desglose de Cotización: Repuestos y Mano de Obra
            </h3>
          </div>
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50/50 text-slate-500 uppercase font-semibold border-b border-slate-200">
              <tr>
                <th className="px-4 py-2.5">Descripción / Concepto</th>
                <th className="px-4 py-2.5 text-center">Tipo</th>
                <th className="px-4 py-2.5 text-center">Cant.</th>
                <th className="px-4 py-2.5 text-right">Precio Unitario</th>
                <th className="px-4 py-2.5 text-right">Subtotal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {orden.items.map((it, index) => (
                <tr key={index}>
                  <td className="px-4 py-2.5 font-medium text-slate-800">{it.descripcion}</td>
                  <td className="px-4 py-2.5 text-center text-slate-500 capitalize">{it.tipo || "Repuesto"}</td>
                  <td className="px-4 py-2.5 text-center font-semibold text-slate-700">{it.cantidad}</td>
                  <td className="px-4 py-2.5 text-right text-slate-600">{formatCurrency(it.precioUnitario)}</td>
                  <td className="px-4 py-2.5 text-right font-bold text-slate-800">
                    {formatCurrency(it.subtotal || it.cantidad * it.precioUnitario)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Resumen Financiero y QR */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-center mb-6 bg-slate-900 text-white rounded-xl p-5">
        <div className="md:col-span-2 space-y-2 text-xs">
          <div className="flex justify-between py-1 border-b border-slate-800">
            <span className="text-slate-400">Total Cotizado del Servicio:</span>
            <span className="font-semibold text-slate-200 text-sm">
              {formatCurrency(orden.financiero?.totalServicio || orden.financiero?.cotizacion || 0)}
            </span>
          </div>
          <div className="flex justify-between py-1 border-b border-slate-800">
            <span className="text-slate-400">Abono Inicial Recibido:</span>
            <span className="font-semibold text-emerald-400 text-sm">
              {formatCurrency(orden.financiero?.abonado || 0)}
            </span>
          </div>
          <div className="flex justify-between py-1 pt-2">
            <span className="font-bold text-slate-300 text-sm uppercase">Saldo Pendiente:</span>
            <span className="font-black text-blue-400 text-base">
              {formatCurrency(orden.financiero?.saldoPendiente || 0)}
            </span>
          </div>
        </div>

        {qrCodeUrl && (
          <div className="flex flex-col items-center justify-center text-center pl-4 border-t md:border-t-0 md:border-l border-slate-800 pt-3 md:pt-0">
            <img src={qrCodeUrl} alt="QR Orden" className="w-20 h-20 bg-white p-1 rounded-lg" />
            <span className="text-[10px] text-slate-400 mt-1">Consulta en Línea</span>
          </div>
        )}
      </div>

      {/* Términos y Condiciones */}
      <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-[10px] text-slate-500 leading-relaxed mb-8">
        <h4 className="font-bold text-slate-700 uppercase mb-1">Términos y Condiciones del Servicio:</h4>
        <ul className="list-disc pl-4 space-y-0.5">
          <li>Es indispensable presentar este documento físico o el ticket digital para el retiro del equipo.</li>
          <li>El taller no se hace responsable por pérdidas de información o datos no respaldados previamente por el cliente.</li>
          <li>Equipos no reclamados después de 30 días calendario incurren en costo de bodegaje o disposición final según la ley.</li>
          <li>La garantía cubre únicamente la mano de obra y repuestos instalados por nuestro servicio técnico.</li>
        </ul>
      </div>

      {/* Firmas */}
      <div className="grid grid-cols-2 gap-10 pt-8 border-t border-slate-200 text-center text-xs">
        <div>
          <div className="border-t border-slate-800 w-48 mx-auto pt-1 font-bold text-slate-800">
            Firma del Cliente
          </div>
          <p className="text-[11px] text-slate-500 mt-0.5">{orden.cliente.nombre}</p>
          <p className="text-[10px] text-slate-400">Acepto términos y condiciones</p>
        </div>

        <div>
          <div className="border-t border-slate-800 w-48 mx-auto pt-1 font-bold text-slate-800">
            Firma Recibido / Técnico
          </div>
          <p className="text-[11px] text-slate-500 mt-0.5">{orden.tecnico || "TallerSoft Técnico"}</p>
          <p className="text-[10px] text-slate-400">Servicio Técnico Autorizado</p>
        </div>
      </div>
    </div>
  );
}
