import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { connectToDatabase } from '@/lib/mongodb';
import Usuario from '@/lib/models/Usuario';

export async function POST(req: NextRequest) {
  try {
    const { email, password } = await req.json();

    // Validaciones básicas
    if (!email || !password) {
      return NextResponse.json(
        { error: 'El correo y la contraseña son requeridos' },
        { status: 400 }
      );
    }

    await connectToDatabase();

    // Buscar el usuario por email
    const usuario = await Usuario.findOne({
      email: email.toLowerCase().trim(),
      activo: true,
    });

    if (!usuario) {
      return NextResponse.json(
        { error: 'Correo o contraseña incorrectos' },
        { status: 401 }
      );
    }

    // Verificar contraseña
    const passwordValida = await bcrypt.compare(password, usuario.password);

    if (!passwordValida) {
      return NextResponse.json(
        { error: 'Correo o contraseña incorrectos' },
        { status: 401 }
      );
    }

    return NextResponse.json(
      {
        message: 'Inicio de sesión exitoso',
        usuario: {
          id: usuario._id,
          nombre: usuario.nombre,
          email: usuario.email,
          rol: usuario.rol,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('[LOGIN] Error:', error);
    return NextResponse.json(
      { error: 'Error interno del servidor. Intenta de nuevo.' },
      { status: 500 }
    );
  }
}
