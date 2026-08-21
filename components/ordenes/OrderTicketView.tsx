"use client";

import React, { useEffect, useState } from "react";
import QRCode from "qrcode";
import { formatCurrency, IOrdenPrintData } from "@/lib/services/orderFormatters";

interface OrderTicketViewProps {
  orden: IOrdenPrintData;
  showPattern?: boolean;
}

export default function OrderTicketView({ orden, showPattern = true }: OrderTicketViewProps) {
  const [qrCodeUrl, setQrCodeUrl] = useState<string>("");

  useEffect(() => {
    QRCode.toDataURL(`ORDEN-${orden.numeroOrden}-${orden.cliente.telefono}`, {
      width: 120,
      margin: 1,
      color: { dark: "#000000", light: "#ffffff" },
    })
      .then((url) => setQrCodeUrl(url))
      .catch((err) => console.error("Error generando QR", err));
  }, [orden.numeroOrden, orden.cliente.telefono]);

  const fechaStr = new Date(orden.fechaIngreso).toLocaleString("es-CO", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  const accesorios =
    orden.equipo.accesorios && orden.equipo.accesorios.length > 0
      ? orden.equipo.accesorios.join(", ")
      : "Ninguno";

  return (
    <div
      id="printable-ticket"
      className="w-full max-w-[320px] mx-auto bg-white text-black p-4 font-mono text-[12px] leading-tight border border-slate-200 shadow-sm print:shadow-none print:border-none print:p-0 print:m-0 print:max-w-none print:w-[76mm]"
      style={{ fontFamily: "'Courier New', Courier, monospace" }}
    >
      {/* Encabezado del Negocio */}
      <div className="text-center pb-2 border-b border-dashed border-black">
        <h2 className="text-base font-black tracking-wider uppercase">TALLERSOFT</h2>
        <p className="text-[11px] font-bold">SERVICIO TÉCNICO ESPECIALIZADO</p>
        <p className="text-[10px]">NIT: 901.234.567-8</p>
        <p className="text-[10px]">Tel / WhatsApp: +57 300 123 4567</p>
        <p className="text-[10px]">Centro Comercial Calle 10 # 5-20</p>
      </div>

      {/* Datos de la Orden */}
      <div className="py-2 border-b border-dashed border-black text-center">
        <p className="text-xs font-bold uppercase">COMPROBANTE DE SERVICIO</p>
        <div className="text-xl font-black my-1 py-0.5 bg-black text-white inline-block px-3 rounded">
          ORDEN #{orden.numeroOrden}
        </div>
        <p className="text-[11px]">Fecha: {fechaStr}</p>
        <p className="text-[11px] font-bold">Estado: {orden.estado.toUpperCase()}</p>
      </div>

      {/* Cliente */}
      <div className="py-2 border-b border-dashed border-black space-y-0.5">
        <div className="flex justify-between">
          <span className="font-bold">CLIENTE:</span>
          <span className="text-right font-semibold">{orden.cliente.nombre}</span>
        </div>
        <div className="flex justify-between">
          <span>TELÉFONO:</span>
          <span>{orden.cliente.telefono}</span>
        </div>
        {orden.cliente.numeroDocumento && (
          <div className="flex justify-between">
            <span>DOC ({orden.cliente.tipoDocumento?.toUpperCase() || "CC"}):</span>
            <span>{orden.cliente.numeroDocumento}</span>
          </div>
        )}
      </div>

      {/* Equipo */}
      <div className="py-2 border-b border-dashed border-black space-y-0.5">
        <div className="flex justify-between">
          <span className="font-bold">EQUIPO:</span>
          <span className="text-right font-semibold">
            {orden.equipo.marca} {orden.equipo.modelo}
          </span>
        </div>
        <div className="flex justify-between">
          <span>TIPO:</span>
          <span className="capitalize">{orden.equipo.tipo}</span>
        </div>
        {orden.equipo.imeiSerie && (
          <div className="flex justify-between">
            <span>IMEI/SERIE:</span>
            <span className="text-right">{orden.equipo.imeiSerie}</span>
          </div>
        )}
        {orden.equipo.color && (
          <div className="flex justify-between">
            <span>COLOR:</span>
            <span>{orden.equipo.color}</span>
          </div>
        )}
        <div>
          <span>ACCESORIOS: </span>
          <span className="font-semibold">{accesorios}</span>
        </div>
      </div>

      {/* Falla y Trabajo */}
      <div className="py-2 border-b border-dashed border-black space-y-1">
        <div>
          <span className="font-bold">FALLA REPORTADA:</span>
          <p className="text-[11px] mt-0.5 whitespace-pre-wrap">
            {orden.fallaReportada || "Por diagnosticar"}
          </p>
        </div>
        {orden.reparacionTrabajo && (
          <div>
            <span className="font-bold">TRABAJO A REALIZAR:</span>
            <p className="text-[11px] mt-0.5 whitespace-pre-wrap">{orden.reparacionTrabajo}</p>
          </div>
        )}
        {showPattern && orden.seguridad && (
          <div className="pt-1 text-[11px]">
            <span className="font-bold">SEGURIDAD: </span>
            {orden.seguridad.pin ? (
              <span>PIN: {orden.seguridad.pin}</span>
            ) : orden.seguridad.contrasena ? (
              <span>Clave: {orden.seguridad.contrasena}</span>
            ) : orden.seguridad.tipo === "ninguno" ? (
              <span>Sin bloqueo</span>
            ) : (
              <span>Bloqueo configurado</span>
            )}
          </div>
        )}
      </div>

      {/* Desglose de Ítems / Repuestos Cotizados */}
      {orden.items && orden.items.length > 0 && (
        <div className="py-2 border-b border-dashed border-black space-y-1">
          <span className="font-bold block uppercase text-[11px]">COTIZACIÓN / REPUESTOS:</span>
          <div className="space-y-1">
            {orden.items.map((it, idx) => (
              <div key={idx} className="flex justify-between text-[11px]">
                <span className="truncate pr-2">
                  {it.cantidad}x {it.descripcion}
                </span>
                <span className="font-semibold shrink-0">
                  {formatCurrency(it.subtotal || it.cantidad * it.precioUnitario)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Financiero */}
      <div className="py-2 border-b border-dashed border-black space-y-1">
        <div className="flex justify-between font-bold text-xs">
          <span>TOTAL ESTIMADO:</span>
          <span>{formatCurrency(orden.financiero?.totalServicio || orden.financiero?.cotizacion || 0)}</span>
        </div>
        <div className="flex justify-between text-xs">
          <span>ABONO:</span>
          <span>{formatCurrency(orden.financiero?.abonado || 0)}</span>
        </div>
        <div className="flex justify-between font-black text-sm pt-1 border-t border-dotted border-black">
          <span>SALDO PENDIENTE:</span>
          <span>{formatCurrency(orden.financiero?.saldoPendiente || 0)}</span>
        </div>
      </div>

      {/* Código QR */}
      {qrCodeUrl && (
        <div className="py-2 flex flex-col items-center justify-center text-center">
          <img src={qrCodeUrl} alt="QR Orden" className="w-24 h-24" />
          <p className="text-[9px] text-slate-700 mt-1">Escanee para consultar estado</p>
        </div>
      )}

      {/* Cláusulas */}
      <div className="py-2 text-[9px] text-slate-700 leading-tight space-y-1">
        <p>1. Presentar este comprobante para retirar el equipo.</p>
        <p>2. Pasados 30 días no nos hacemos responsables por equipos no retirados.</p>
        <p>3. Garantía solo cubre el repuesto o servicio técnico realizado.</p>
      </div>

      {/* Firmas */}
      <div className="pt-6 pb-2 text-center text-[10px]">
        <div className="border-t border-black w-44 mx-auto pt-1 font-bold">
          FIRMA CLIENTE
        </div>
        <p className="text-[9px] text-slate-600 mt-0.5">{orden.cliente.nombre}</p>
        <p className="text-[9px] text-slate-500 mt-3 font-semibold">¡GRACIAS POR SU PREFERENCIA!</p>
      </div>
    </div>
  );
}
