import { NextRequest, NextResponse } from "next/server";
import nodemailer from "nodemailer";
import { connectToDatabase } from "@/lib/mongodb";
import Orden from "@/lib/models/Orden";
import {
  generateWhatsAppUrl,
  generateWhatsAppMessage,
  generateEmailHtml,
  IOrdenPrintData,
} from "@/lib/services/orderFormatters";

export const dynamic = "force-dynamic";

type RouteContext = { params: Promise<{ id: string }> };

export async function POST(request: NextRequest, { params }: RouteContext) {
  try {
    await connectToDatabase();
    const { id } = await params;
    const body = await request.json().catch(() => ({}));
    const { canal, email, telefono } = body;

    const orden = await Orden.findById(id).lean();
    if (!orden) {
      return NextResponse.json({ error: "Orden no encontrada" }, { status: 404 });
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const ordenData: IOrdenPrintData = {
      ...orden,
      cliente: {
        ...orden.cliente,
        telefono: telefono || orden.cliente?.telefono,
        correo: email || orden.cliente?.correo,
      },
    } as any;

    if (canal === "whatsapp") {
      const url = generateWhatsAppUrl(ordenData);
      const message = generateWhatsAppMessage(ordenData);
      return NextResponse.json({ success: true, url, message });
    }

    if (canal === "email") {
      const targetEmail = email || orden.cliente?.correo;
      if (!targetEmail) {
        return NextResponse.json(
          { error: "El cliente no tiene un correo electrónico válido" },
          { status: 400 }
        );
      }

      const smtpHost = process.env.SMTP_HOST;
      const smtpPort = Number(process.env.SMTP_PORT || 587);
      const smtpUser = process.env.SMTP_USER;
      const smtpPass = process.env.SMTP_PASS;
      const fromEmail = process.env.SMTP_FROM || "notificaciones@tallersoft.com";

      const mailtoUrl = "mailto:" + targetEmail +
        "?subject=" + encodeURIComponent("Comprobante de Orden #" + orden.numeroOrden + " - TallerSoft") +
        "&body=" + encodeURIComponent(generateWhatsAppMessage(ordenData));

      if (!smtpHost || !smtpUser || !smtpPass) {
        return NextResponse.json({
          success: true,
          simulated: true,
          message: "SMTP no configurado en el servidor. Abriendo cliente de correo...",
          mailtoUrl,
        });
      }

      const transporter = nodemailer.createTransport({
        host: smtpHost,
        port: smtpPort,
        secure: smtpPort === 465,
        auth: {
          user: smtpUser,
          pass: smtpPass,
        },
      });

      const html = generateEmailHtml(ordenData);

      await transporter.sendMail({
        from: '"TallerSoft" <' + fromEmail + '>',
        to: targetEmail,
        subject: "Comprobante de Servicio - Orden #" + orden.numeroOrden,
        html,
      });

      return NextResponse.json({ success: true, simulated: false, mailtoUrl });
    }

    return NextResponse.json({
      success: true,
      whatsappUrl: generateWhatsAppUrl(ordenData),
      whatsappMessage: generateWhatsAppMessage(ordenData),
    });
  } catch (error: any) {
    console.error("Error al enviar notificación:", error);
    return NextResponse.json(
      { error: error?.message || "Error al procesar notificación" },
      { status: 500 }
    );
  }
}
