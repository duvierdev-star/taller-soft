import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { connectToDatabase } from '@/lib/mongodb';
import Usuario from '@/lib/models/Usuario';

export async function PUT(req: NextRequest) {
  try {
    const { id, nombre, email, passwordActual, passwordNueva, avatar } =
      await req.json();

    if (!id) {
      return NextResponse.json({ error: 'ID de usuario requerido' }, { status: 400 });
    }

    await connectToDatabase();

    const usuario = await Usuario.findById(id);
    if (!usuario) {
      return NextResponse.json({ error: 'Usuario no encontrado' }, { status: 404 });
    }

    // ----- Nombre -----
    if (nombre && nombre.trim().length >= 2) {
      usuario.nombre = nombre.trim();
    }

    // ----- Email -----
    if (email && email !== usuario.email) {
      const existe = await Usuario.findOne({
        email: email.toLowerCase().trim(),
        _id: { $ne: id },
      });
      if (existe) {
        return NextResponse.json(
          { error: 'Ese correo ya está en uso por otra cuenta' },
          { status: 409 }
        );
      }
      usuario.email = email.toLowerCase().trim();
    }

    // ----- Contraseña -----
    if (passwordNueva) {
      if (!passwordActual) {
        return NextResponse.json(
          { error: 'Debes ingresar tu contraseña actual para cambiarla' },
          { status: 400 }
        );
      }
      const valida = await bcrypt.compare(passwordActual, usuario.password);
      if (!valida) {
        return NextResponse.json(
          { error: 'La contraseña actual es incorrecta' },
          { status: 401 }
        );
      }
      if (passwordNueva.length < 6) {
        return NextResponse.json(
          { error: 'La nueva contraseña debe tener al menos 6 caracteres' },
          { status: 400 }
        );
      }
      usuario.password = await bcrypt.hash(passwordNueva, 12);
    }

    // ----- Avatar (base64) -----
    if (avatar !== undefined) {
      usuario.avatar = avatar; // null para eliminar, string base64 para guardar
    }

    await usuario.save();

    return NextResponse.json({
      message: 'Perfil actualizado correctamente',
      usuario: {
        id: usuario._id,
        nombre: usuario.nombre,
        email: usuario.email,
        rol: usuario.rol,
        avatar: usuario.avatar ?? null,
      },
    });
  } catch (error) {
    console.error('[PERFIL PUT] Error:', error);
    return NextResponse.json(
      { error: 'Error interno del servidor. Intenta de nuevo.' },
      { status: 500 }
    );
  }
}
