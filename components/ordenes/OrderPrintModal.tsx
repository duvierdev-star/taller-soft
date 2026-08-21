"use client";

import React, { useState } from "react";
import {
  Printer,
  Receipt,
  FileText,
  MessageCircle,
  Mail,
  X,
  Check,
  Send,
  Loader2,
  Share2,
  Copy,
  ExternalLink,
} from "lucide-react";
import OrderTicketView from "./OrderTicketView";
import OrderDocumentView from "./OrderDocumentView";
import {
  generateWhatsAppUrl,
  generateWhatsAppMessage,
  IOrdenPrintData,
} from "@/lib/services/notificationService";

interface OrderPrintModalProps {
  orden: IOrdenPrintData;
  isOpen: boolean;
  onClose: () => void;
  isNewOrder?: boolean;
}

export default function OrderPrintModal({
  orden,
  isOpen,
  onClose,
  isNewOrder = false,
}: OrderPrintModalProps) {
  const [format, setFormat] = useState<"ticket" | "normal">("ticket");
  const [email, setEmail] = useState<string>(orden.cliente?.correo || "");
  const [sendingEmail, setSendingEmail] = useState(false);
  const [emailSentStatus, setEmailSentStatus] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const handlePrint = () => {
    window.print();
  };

  const handleSendWhatsApp = () => {
    const url = generateWhatsAppUrl(orden);
    window.open(url, "_blank");
  };

  const handleSendEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) {
      alert("Por favor ingrese un correo válido");
      return;
    }
    setSendingEmail(true);
    setEmailSentStatus(null);
    try {
      const res = await fetch(`/api/ordenes/${orden._id || "temp"}/notificar`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ canal: "email", email }),
      });

      const data = await res.json();
      if (data.simulated && data.mailtoUrl) {
        window.open(data.mailtoUrl, "_blank");
        setEmailSentStatus("Se abrió tu cliente de correo (Mail/Outlook/Gmail) con el comprobante listo.");
      } else if (res.ok && data.success) {
        setEmailSentStatus("¡Comprobante enviado exitosamente por correo al cliente!");
      } else {
        throw new Error(data.error || "No se pudo enviar el correo");
      }
    } catch (err: any) {
      console.error(err);
      // Fallback a mailto
      const mailtoUrl = `mailto:${email}?subject=${encodeURIComponent(
        "Comprobante de Orden #" + orden.numeroOrden + " - TallerSoft"
      )}&body=${encodeURIComponent(generateWhatsAppMessage(orden))}`;
      window.open(mailtoUrl, "_blank");
      setEmailSentStatus("Cliente de correo abierto para enviar el comprobante.");
    } finally {
      setSendingEmail(false);
    }
  };

  const handleCopyText = () => {
    const text = generateWhatsAppMessage(orden);
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto print:p-0 print:bg-white print:static">
      <div className="relative w-full max-w-4xl bg-white rounded-2xl shadow-2xl border border-slate-200 flex flex-col max-h-[92vh] overflow-hidden print:border-none print:shadow-none print:max-h-none print:w-full">
        
        {/* Cabecera del Modal (Oculto en Impresión) */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50/90 print:hidden shrink-0">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-slate-800">
                {isNewOrder ? "¡Orden Registrada con Éxito!" : `Imprimir / Notificar Orden #${orden.numeroOrden}`}
              </h2>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-100 text-blue-700">
                #{orden.numeroOrden}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Seleccione el formato para imprimir o envíe el comprobante al cliente.
            </p>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-200/60 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Barra de Acciones y Selección de Formato (Oculto en Impresión) */}
        <div className="px-6 py-3 border-b border-slate-200 bg-white flex flex-wrap items-center justify-between gap-3 print:hidden shrink-0">
          {/* Tabs Formato */}
          <div className="flex items-center bg-slate-100 p-1 rounded-xl">
            <button
              onClick={() => setFormat("ticket")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                format === "ticket"
                  ? "bg-white text-blue-600 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Receipt className="w-4 h-4" /> Formato Ticket (POS)
            </button>
            <button
              onClick={() => setFormat("normal")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                format === "normal"
                  ? "bg-white text-blue-600 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <FileText className="w-4 h-4" /> Formato Normal (A4)
            </button>
          </div>

          {/* Botones de Acción Inmediata */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white text-xs font-bold shadow-sm shadow-blue-500/20 transition-all cursor-pointer"
            >
              <Printer className="w-4 h-4" /> Imprimir ({format === "ticket" ? "Ticket" : "A4"})
            </button>

            <button
              onClick={handleSendWhatsApp}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white text-xs font-bold shadow-sm shadow-emerald-500/20 transition-all cursor-pointer"
              title="Enviar por WhatsApp"
            >
              <MessageCircle className="w-4 h-4" /> WhatsApp
            </button>

            <button
              onClick={handleCopyText}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-all cursor-pointer"
              title="Copiar texto resumen"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
              {copied ? "Copiado" : "Copiar"}
            </button>
          </div>
        </div>

        {/* Sección de Enviar por Correo Electrónico (Oculto en Impresión) */}
        <div className="px-6 py-3 bg-blue-50/60 border-b border-blue-100 print:hidden shrink-0">
          <form onSubmit={handleSendEmail} className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-700 min-w-fit">
              <Mail className="w-4 h-4 text-blue-600" /> Enviar por Correo:
            </div>
            <input
              type="email"
              placeholder="cliente@ejemplo.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="flex-1 min-w-[200px] px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            />
            <button
              type="submit"
              disabled={sendingEmail}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold rounded-xl transition-all disabled:opacity-50 cursor-pointer"
            >
              {sendingEmail ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
              Enviar Comprobante
            </button>
          </form>
          {emailSentStatus && (
            <p className="text-[11px] text-emerald-700 font-medium mt-1.5 flex items-center gap-1">
              <Check className="w-3.5 h-3.5" /> {emailSentStatus}
            </p>
          )}
        </div>

        {/* Área Visual de Impresión / Previsualización */}
        <div className="flex-1 overflow-y-auto p-6 bg-slate-100 flex items-center justify-center print:bg-white print:p-0 print:overflow-visible">
          <div className="w-full flex justify-center print:w-full">
            {format === "ticket" ? (
              <OrderTicketView orden={orden} />
            ) : (
              <OrderDocumentView orden={orden} />
            )}
          </div>
        </div>

        {/* Pie del modal con botón de cerrar */}
        <div className="px-6 py-3 border-t border-slate-200 bg-white flex justify-between items-center print:hidden shrink-0">
          <span className="text-xs text-slate-400">
            {format === "ticket" ? "Formato Ticket (58/80mm Térmico)" : "Formato Hoja Completa (A4 Estándar)"}
          </span>
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
          >
            Cerrar
          </button>
        </div>

      </div>
    </div>
  );
}
