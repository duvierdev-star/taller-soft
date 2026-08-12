"use client";

import React, { useState, useEffect } from "react";
import { Shield, Undo2, X } from "lucide-react";

export interface PatternLockProps {
  onPatternChange?: (pattern: string) => void;
  value?: string;
}

const SECURITY_LEVELS = {
  alta: {
    label: "Alta",
    text: "text-emerald-600",
    dot: "bg-emerald-500",
    badge: "bg-emerald-100 text-emerald-700",
  },
  media: {
    label: "Media",
    text: "text-amber-600",
    dot: "bg-amber-500",
    badge: "bg-amber-100 text-amber-700",
  },
  baja: {
    label: "Baja",
    text: "text-red-600",
    dot: "bg-red-500",
    badge: "bg-red-100 text-red-700",
  },
} as const;

function getSecurityLevel(count: number): keyof typeof SECURITY_LEVELS {
  if (count >= 6) return "alta";
  if (count >= 4) return "media";
  return "baja";
}

export const PatternLock: React.FC<PatternLockProps> = ({
  onPatternChange,
  value = "",
}) => {
  const [points, setPoints] = useState<number[]>(() => {
    if (!value) return [];
    return value
      .split("-")
      .map(Number)
      .filter((n) => !isNaN(n) && n >= 1 && n <= 9);
  });

  const [, setLastPoint] = useState<number | null>(() => {
    if (!value) return null;
    const pts = value
      .split("-")
      .map(Number)
      .filter((n) => !isNaN(n) && n >= 1 && n <= 9);
    return pts.length > 0 ? pts[pts.length - 1] : null;
  });

  useEffect(() => {
    if (!value) {
      setPoints([]);
      setLastPoint(null);
    } else {
      const parsed = value
        .split("-")
        .map(Number)
        .filter((n) => !isNaN(n) && n >= 1 && n <= 9);
      setPoints((prev) => {
        if (parsed.join("-") !== prev.join("-")) {
          setLastPoint(parsed.length > 0 ? parsed[parsed.length - 1] : null);
          return parsed;
        }
        return prev;
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  // Mapeo de puntos 3x3
  const pointPositions: Record<number, { x: number; y: number }> = {
    1: { x: 0, y: 0 },
    2: { x: 1, y: 0 },
    3: { x: 2, y: 0 },
    4: { x: 0, y: 1 },
    5: { x: 1, y: 1 },
    6: { x: 2, y: 1 },
    7: { x: 0, y: 2 },
    8: { x: 1, y: 2 },
    9: { x: 2, y: 2 },
  };

  const getPointsBetween = (p1: number, p2: number) => {
    const pos1 = pointPositions[p1];
    const pos2 = pointPositions[p2];
    const dx = pos2.x - pos1.x;
    const dy = pos2.y - pos1.y;
    const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
    const steps = gcd(Math.abs(dx), Math.abs(dy));

    if (steps <= 1) return [];

    const pointsBetween: number[] = [];
    for (let i = 1; i < steps; i++) {
      const x = pos1.x + (dx / steps) * i;
      const y = pos1.y + (dy / steps) * i;
      for (const [num, pos] of Object.entries(pointPositions)) {
        if (pos.x === x && pos.y === y) {
          pointsBetween.push(parseInt(num, 10));
        }
      }
    }
    return pointsBetween;
  };

  const handlePointClick = (num: number) => {
    if (points.includes(num)) return;

    const newPoints = [...points];

    if (newPoints.length > 0) {
      const lastNum = newPoints[newPoints.length - 1];
      const between = getPointsBetween(lastNum, num);

      for (const point of between) {
        if (!newPoints.includes(point)) {
          newPoints.push(point);
        }
      }
    }

    newPoints.push(num);
    setPoints(newPoints);
    setLastPoint(num);

    if (onPatternChange) {
      onPatternChange(newPoints.join("-"));
    }
  };

  const handleClear = () => {
    setPoints([]);
    setLastPoint(null);
    if (onPatternChange) {
      onPatternChange("");
    }
  };

  const handleUndo = () => {
    if (points.length > 0) {
      const newPoints = points.slice(0, -1);
      setPoints(newPoints);
      setLastPoint(
        newPoints.length > 0 ? newPoints[newPoints.length - 1] : null,
      );
      if (onPatternChange) {
        onPatternChange(newPoints.join("-"));
      }
    }
  };

  const isPointSelected = (num: number) => points.includes(num);

  const hasConnection = (num: number) => {
    if (points.length < 2) return false;
    const index = points.indexOf(num);
    if (index === 0) return false;
    return points[index - 1] !== undefined;
  };

  const getPointOrder = (num: number) => {
    const index = points.indexOf(num);
    return index !== -1 ? index + 1 : null;
  };

  const level = SECURITY_LEVELS[getSecurityLevel(points.length)];

  return (
    <div className="space-y-4">
      {/* Grid de puntos 3x3 */}
      <div className="relative w-56 h-56 sm:w-64 sm:h-64 mx-auto">
        <svg className="absolute inset-0 w-full h-full pointer-events-none">
          {points.length > 1 &&
            points.slice(0, -1).map((p, index) => {
              const nextP = points[index + 1];
              const pos1 = pointPositions[p];
              const pos2 = pointPositions[nextP];
              const size = 100 / 3; // porcentaje por celda
              const offset = size / 2;

              return (
                <line
                  key={`line-${index}`}
                  x1={`${pos1.x * size + offset}%`}
                  y1={`${pos1.y * size + offset}%`}
                  x2={`${pos2.x * size + offset}%`}
                  y2={`${pos2.y * size + offset}%`}
                  stroke="#2563EB"
                  strokeWidth="3"
                  strokeLinecap="round"
                  className="transition-all duration-150"
                />
              );
            })}
        </svg>

        <div className="grid grid-cols-3 gap-4 w-full h-full p-4 relative z-10">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => {
            const selected = isPointSelected(num);
            const order = getPointOrder(num);
            const hasConn = hasConnection(num);

            return (
              <button
                key={num}
                type="button"
                onClick={() => handlePointClick(num)}
                aria-label={`Punto ${num}${selected ? `, seleccionado en posición ${order}` : ""}`}
                className={`w-full aspect-square rounded-full border-[3px] flex items-center justify-center text-base font-bold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/50 focus-visible:ring-offset-2 ${
                  selected
                    ? "bg-blue-600 border-blue-600 text-white scale-95 shadow-lg shadow-blue-200"
                    : "bg-white border-slate-300 text-slate-400 hover:border-blue-400 hover:text-blue-500 hover:scale-105"
                } ${hasConn ? "shadow-md" : ""}`}
                disabled={selected}
              >
                {selected ? order : num}
              </button>
            );
          })}
        </div>
      </div>

      {/* Controles */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleUndo}
            disabled={points.length === 0}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium rounded-lg border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/50 ${
              points.length > 0
                ? "bg-white border-slate-200 text-slate-600 hover:bg-slate-50 hover:border-slate-300 active:scale-95"
                : "bg-slate-50 border-slate-200 text-slate-300 cursor-not-allowed"
            }`}
          >
            <Undo2 className="w-3.5 h-3.5" />
            Deshacer
          </button>
          <button
            type="button"
            onClick={handleClear}
            disabled={points.length === 0}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium rounded-lg border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500/50 ${
              points.length > 0
                ? "bg-red-50 border-red-200 text-red-600 hover:bg-red-100 active:scale-95"
                : "bg-slate-50 border-slate-200 text-slate-300 cursor-not-allowed"
            }`}
          >
            <X className="w-3.5 h-3.5" />
            Limpiar
          </button>
        </div>
        <span className="text-sm text-slate-500">
          {points.length > 0 ? (
            <span className="font-medium text-slate-700">
              {points.length} punto{points.length > 1 ? "s" : ""}
            </span>
          ) : (
            "Dibuja tu patrón"
          )}
        </span>
      </div>

      {/* Indicador de seguridad */}
      {points.length > 0 && (
        <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Shield className={`w-4 h-4 ${level.text}`} />
              <span className="text-sm font-medium text-slate-700">
                Seguridad
              </span>
              <span
                className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${level.badge}`}
              >
                {level.label}
              </span>
            </div>
            <span className="text-xs text-slate-400">
              {points.length}/9 puntos
            </span>
          </div>
          <div className="h-1.5 w-full bg-slate-200 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-300 ${level.dot}`}
              style={{ width: `${(points.length / 9) * 100}%` }}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default PatternLock;
