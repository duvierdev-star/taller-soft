import React, { useEffect, useState } from 'react';

interface Cliente {
  _id: string;
  nombre: string;
  telefono: string;
  documento: string;
  correo: string;
}

export default function ClientTable() {
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch('/api/clientes');
        if (!res.ok) throw new Error('Error fetching clientes');
        const data = await res.json();
        // API returns {clientes, total, ...}
        setClientes(data.clientes || []);
      } catch (e) {
        setError((e as Error).message);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return <p className="text-slate-500 dark:text-slate-400">Cargando clientes…</p>;
  }
  if (error) {
    return <p className="text-rose-600">{error}</p>;
  }

  return (
    <div className="overflow-x-auto rounded-xl shadow-sm bg-white dark:bg-slate-800">
      <table className="min-w-full table-auto">
        <thead className="bg-slate-100 dark:bg-slate-700">
          <tr>
            <th className="px-4 py-2 text-left font-medium text-slate-700 dark:text-slate-200">Nombre</th>
            <th className="px-4 py-2 text-left font-medium text-slate-700 dark:text-slate-200">Teléfono</th>
            <th className="px-4 py-2 text-left font-medium text-slate-700 dark:text-slate-200">Documento</th>
            <th className="px-4 py-2 text-left font-medium text-slate-700 dark:text-slate-200">Correo</th>
          </tr>
        </thead>
        <tbody>
          {clientes.map((c) => (
            <tr key={c._id} className="border-t border-slate-200 dark:border-slate-600">
              <td className="px-4 py-2 text-slate-800 dark:text-slate-100">{c.nombre}</td>
              <td className="px-4 py-2 text-slate-800 dark:text-slate-100">{c.telefono}</td>
              <td className="px-4 py-2 text-slate-800 dark:text-slate-100">{c.documento}</td>
              <td className="px-4 py-2 text-slate-800 dark:text-slate-100">{c.correo}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
