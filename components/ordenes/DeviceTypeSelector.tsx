"use client";

import { useState } from "react";
import { Smartphone, Tablet, Monitor, Box } from "lucide-react";

type DeviceType = "celular" | "tablet" | "pc" | "otro";

interface DeviceTypeSelectorProps {
  value: DeviceType;
  onChange: (value: DeviceType) => void;
}

export default function DeviceTypeSelector({ value, onChange }: DeviceTypeSelectorProps) {
  const options: { label: string; value: DeviceType; Icon: typeof Smartphone }[] = [
    { label: "Celular", value: "celular", Icon: Smartphone },
    { label: "Tablet", value: "tablet", Icon: Tablet },
    { label: "PC", value: "pc", Icon: Monitor },
    { label: "Otro", value: "otro", Icon: Box },
  ];

  return (
    <div className="space-y-2">
      <p className="font-medium text-slate-700 dark:text-slate-200 mb-1">Tipo de equipo</p>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {options.map(({ label, value: optValue, Icon }) => {
          const selected = value === optValue;
          return (
            <button
              key={optValue}
              type="button"
              onClick={() => onChange(optValue)}
              className={`flex flex-col items-center justify-center p-3 rounded-xl border transition-colors
                ${selected ? "bg-cyan-500/15 border-cyan-400 text-cyan-600" : "bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700"}`}
            >
              <Icon className={`w-8 h-8 mb-2 ${selected ? "text-cyan-600" : "text-slate-500"}`} />
              <span className={`text-sm font-medium ${selected ? "text-cyan-600" : "text-slate-700 dark:text-slate-200"}`}> {label} </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
