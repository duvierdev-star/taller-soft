"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Wrench,
  Smartphone,
  ShieldCheck,
  Zap,
  Lock,
  Mail,
  User,
  ArrowRight,
  MessageCircle,
  Code2,
  Play,
  Sparkles,
  Users,
  ClipboardList,
  BarChart3,
  Package,
  X,
  CheckCircle2,
  Menu,
  Settings2,
  TrendingUp,
  Wallet,
  ChevronRight,
  MonitorSmartphone,
} from "lucide-react";

export default function HomePage() {
  const router = useRouter();

  const [activeTab, setActiveTab] = useState<"signin" | "signup">("signin");
  const [loading, setLoading] = useState(false);
  const [showAuth, setShowAuth] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authSuccess, setAuthSuccess] = useState<string | null>(null);

  // ==========================================
  // FORMULARIOS
  // ==========================================

  const [signInData, setSignInData] = useState({
    email: "",
    password: "",
  });

  const [signUpData, setSignUpData] = useState({
    nombre: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  // ==========================================
  // LOGIN
  // ==========================================

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(signInData),
      });

      const data = await res.json();

      if (!res.ok) {
        setAuthError(data.error || "Error al iniciar sesión");
        return;
      }

      // Guardar datos básicos del usuario en sessionStorage
      sessionStorage.setItem("usuario", JSON.stringify(data.usuario));
      router.push("/dashboard");
    } catch {
      setAuthError("Error de conexión. Verifica tu internet e intenta de nuevo.");
    } finally {
      setLoading(false);
    }
  };

  // ==========================================
  // REGISTRO
  // ==========================================

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthSuccess(null);

    if (signUpData.password !== signUpData.confirmPassword) {
      setAuthError("Las contraseñas no coinciden");
      return;
    }

    if (signUpData.password.length < 6) {
      setAuthError("La contraseña debe tener al menos 6 caracteres");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nombre: signUpData.nombre,
          email: signUpData.email,
          password: signUpData.password,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setAuthError(data.error || "Error al registrarse");
        return;
      }

      setAuthSuccess("¡Cuenta creada exitosamente! Ahora puedes iniciar sesión.");
      setSignUpData({ nombre: "", email: "", password: "", confirmPassword: "" });
      setTimeout(() => {
        setActiveTab("signin");
        setAuthSuccess(null);
      }, 2000);
    } catch {
      setAuthError("Error de conexión. Verifica tu internet e intenta de nuevo.");
    } finally {
      setLoading(false);
    }
  };

  // ==========================================
  // MODAL AUTH
  // ==========================================

  const openLogin = () => {
    setActiveTab("signin");
    setShowAuth(true);
    setMobileMenu(false);
  };

  const openRegister = () => {
    setActiveTab("signup");
    setShowAuth(true);
    setMobileMenu(false);
  };

  const closeAuth = () => {
    setShowAuth(false);
  };

  // Bloquea el scroll del fondo mientras el modal está abierto,
  // y permite cerrarlo con Escape.
  useEffect(() => {
    if (!showAuth) return;

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeAuth();
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [showAuth]);

  return (
    <main className="min-h-screen bg-[#f8fafc] text-[#172033] overflow-x-hidden scroll-smooth">
      {/* =====================================================
          NAVBAR
      ===================================================== */}

      <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 h-[76px] flex items-center justify-between">
          {/* LOGO */}

          <Link href="/" className="flex items-center gap-3">
            <div className="relative">
              <div className="absolute inset-0 bg-blue-500/20 blur-xl rounded-full" />

              <div className="relative w-11 h-11 rounded-xl bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center shadow-lg shadow-blue-500/20">
                <Wrench size={21} className="text-white" />
              </div>
            </div>

            <div>
              <h1 className="text-xl font-black tracking-tight text-slate-900">
                Taller<span className="text-blue-600">Soft</span>
              </h1>

              <p className="text-[10px] text-slate-500 font-medium tracking-wide">
                Servicio Técnico
              </p>
            </div>
          </Link>

          {/* NAVEGACIÓN DESKTOP */}

          <nav className="hidden md:flex items-center gap-8">
            <a
              href="#funciones"
              className="text-sm font-medium text-slate-600 hover:text-blue-600 transition-colors"
            >
              Funciones
            </a>

            <a
              href="#beneficios"
              className="text-sm font-medium text-slate-600 hover:text-blue-600 transition-colors"
            >
              Beneficios
            </a>

            <a
              href="#como-funciona"
              className="text-sm font-medium text-slate-600 hover:text-blue-600 transition-colors"
            >
              Cómo funciona
            </a>

            <a
              href="#contacto"
              className="text-sm font-medium text-slate-600 hover:text-blue-600 transition-colors"
            >
              Contacto
            </a>
          </nav>

          {/* BOTONES */}

          <div className="hidden md:flex items-center gap-2">
            <button
              type="button"
              onClick={openLogin}
              className="px-4 py-2.5 text-sm font-semibold text-slate-600 hover:text-blue-600 transition-colors"
            >
              Iniciar sesión
            </button>

            <button
              type="button"
              onClick={() => router.push("/dashboard")}
              className="group inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold shadow-lg shadow-blue-600/20 transition-all hover:-translate-y-0.5"
            >
              <Play size={14} fill="currentColor" />
              Ver Demo
              <ArrowRight
                size={14}
                className="group-hover:translate-x-1 transition-transform"
              />
            </button>
          </div>

          {/* MOBILE */}

          <button
            type="button"
            onClick={() => setMobileMenu(!mobileMenu)}
            className="md:hidden w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-700"
            aria-label="Abrir menú"
          >
            {mobileMenu ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        {/* MENÚ MOBILE */}

        {mobileMenu && (
          <div className="md:hidden border-t border-slate-200 bg-white px-5 py-5 shadow-xl">
            <div className="flex flex-col gap-1">
              <a
                href="#funciones"
                onClick={() => setMobileMenu(false)}
                className="px-4 py-3 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-50"
              >
                Funciones
              </a>

              <a
                href="#beneficios"
                onClick={() => setMobileMenu(false)}
                className="px-4 py-3 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-50"
              >
                Beneficios
              </a>

              <a
                href="#como-funciona"
                onClick={() => setMobileMenu(false)}
                className="px-4 py-3 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-50"
              >
                Cómo funciona
              </a>

              <a
                href="#contacto"
                onClick={() => setMobileMenu(false)}
                className="px-4 py-3 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-50"
              >
                Contacto
              </a>

              <div className="border-t border-slate-100 my-3" />

              <button
                type="button"
                onClick={openLogin}
                className="w-full py-3 rounded-xl border border-slate-200 text-sm font-bold text-slate-700"
              >
                Iniciar sesión
              </button>

              <button
                type="button"
                onClick={() => router.push("/dashboard")}
                className="w-full py-3 rounded-xl bg-blue-600 text-white text-sm font-bold mt-2 inline-flex items-center justify-center gap-2"
              >
                <Play size={14} fill="currentColor" />
                Ver Demo
              </button>
            </div>
          </div>
        )}
      </header>

      {/* =====================================================
          HERO
      ===================================================== */}

      <section className="relative overflow-hidden">
        {/* Decoración */}

        <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full bg-blue-100/70 blur-3xl pointer-events-none" />

        <div className="absolute top-40 -right-40 w-[500px] h-[500px] rounded-full bg-indigo-100/50 blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 pt-16 sm:pt-20 lg:pt-24 pb-20">
          <div className="grid lg:grid-cols-[0.9fr_1.1fr] gap-14 lg:gap-16 items-center">
            {/* TEXTO */}

            <div className="relative z-10">
              {/* BADGE */}

              <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-blue-50 border border-blue-100 text-blue-700 text-xs font-bold">
                <span className="w-2 h-2 rounded-full bg-blue-600 animate-pulse" />
                SOFTWARE PARA SERVICIO TÉCNICO
              </div>

              {/* TÍTULO */}

              <h2 className="mt-6 text-5xl sm:text-6xl lg:text-[64px] leading-[1.02] tracking-[-0.04em] font-black text-slate-900">
                Gestiona tu taller.
                <br />

                <span className="text-blue-600">
                  Controla cada reparación.
                </span>
              </h2>

              {/* DESCRIPCIÓN */}

              <p className="mt-7 max-w-xl text-base sm:text-lg leading-relaxed text-slate-600">
                TallerSoft centraliza las órdenes de servicio, clientes,
                equipos, IMEI, inventario y caja de tu negocio en una sola
                plataforma.
              </p>

              {/* BOTONES */}

              <div className="flex flex-col sm:flex-row gap-3 mt-8">
                <button
                  type="button"
                  onClick={() => router.push("/dashboard")}
                  className="group inline-flex items-center justify-center gap-3 px-6 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-xl shadow-blue-600/20 transition-all hover:-translate-y-0.5"
                >
                  <Sparkles size={17} />

                  Explorar TallerSoft

                  <ArrowRight
                    size={17}
                    className="group-hover:translate-x-1 transition-transform"
                  />
                </button>

                <button
                  type="button"
                  onClick={openRegister}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold text-sm transition-all"
                >
                  Crear una cuenta
                </button>
              </div>

              {/* BENEFICIOS PEQUEÑOS */}

              <div className="flex flex-wrap gap-x-6 gap-y-3 mt-8">
                <MiniBenefit text="Órdenes organizadas" />
                <MiniBenefit text="Historial de equipos" />
                <MiniBenefit text="Control de clientes" />
              </div>
            </div>

            {/* =================================================
                MOCKUP DEL DASHBOARD
            ================================================= */}

            <div className="relative">
              {/* Glow */}

              <div className="absolute -inset-10 bg-blue-500/10 blur-3xl rounded-full" />

              {/* TARJETA FLOTANTE */}

              <div className="hidden xl:flex absolute -left-10 top-20 z-20 items-center gap-3 px-4 py-3 bg-white rounded-2xl border border-slate-200 shadow-xl">
                <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center">
                  <TrendingUp size={18} className="text-emerald-600" />
                </div>

                <div>
                  <p className="text-[10px] text-slate-400 font-medium">
                    Gestión del taller
                  </p>

                  <p className="text-sm font-bold text-slate-800">
                    Todo bajo control
                  </p>
                </div>
              </div>

              {/* MOCKUP */}

              <div className="relative rounded-[26px] border border-slate-200 bg-white shadow-[0_30px_80px_-25px_rgba(15,23,42,0.25)] overflow-hidden">
                {/* TOP BAR */}

                <div className="h-14 bg-white border-b border-slate-200 flex items-center justify-between px-5">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center">
                      <Wrench size={15} className="text-white" />
                    </div>

                    <span className="text-sm font-bold text-slate-800">
                      Taller<span className="text-blue-600">Soft</span>
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-full bg-slate-100" />
                    <div className="w-16 h-2 rounded-full bg-slate-100" />
                  </div>
                </div>

                <div className="flex">
                  {/* MINI SIDEBAR */}

                  <div className="hidden sm:block w-40 bg-[#0f172a] min-h-[430px] p-4">
                    <div className="flex items-center gap-2 mb-8">
                      <div className="w-7 h-7 rounded-lg bg-blue-600 flex items-center justify-center">
                        <Wrench size={13} className="text-white" />
                      </div>

                      <span className="text-[10px] text-white font-bold">
                        TallerSoft
                      </span>
                    </div>

                    <p className="text-[7px] uppercase tracking-widest text-slate-500 font-bold mb-3">
                      Operación
                    </p>

                    <MiniSidebarItem
                      icon={<BarChart3 size={13} />}
                      text="Dashboard"
                    />

                    <MiniSidebarItem
                      active
                      icon={<ClipboardList size={13} />}
                      text="Órdenes"
                    />

                    <MiniSidebarItem
                      icon={<Smartphone size={13} />}
                      text="Equipos"
                    />

                    <p className="text-[7px] uppercase tracking-widest text-slate-500 font-bold mt-7 mb-3">
                      Gestión
                    </p>

                    <MiniSidebarItem
                      icon={<Users size={13} />}
                      text="Clientes"
                    />

                    <MiniSidebarItem
                      icon={<Package size={13} />}
                      text="Inventario"
                    />

                    <MiniSidebarItem
                      icon={<Wallet size={13} />}
                      text="Caja"
                    />
                  </div>

                  {/* CONTENIDO */}

                  <div className="flex-1 bg-[#f8fafc] p-5 sm:p-6 min-h-[430px]">
                    <div className="flex items-center justify-between mb-5">
                      <div>
                        <p className="text-[8px] uppercase tracking-widest text-slate-400 font-bold">
                          Resumen
                        </p>

                        <h3 className="text-lg font-black text-slate-800 mt-1">
                          Dashboard
                        </h3>
                      </div>

                      <div className="px-3 py-1.5 rounded-lg bg-blue-50 text-blue-600 text-[8px] font-bold">
                        HOY
                      </div>
                    </div>

                    {/* ESTADÍSTICAS */}

                    <div className="grid grid-cols-2 gap-3">
                      <DashboardStat
                        icon={<ClipboardList size={15} />}
                        color="blue"
                        value="128"
                        label="Órdenes"
                        trend="+12%"
                      />

                      <DashboardStat
                        icon={<Users size={15} />}
                        color="indigo"
                        value="356"
                        label="Clientes"
                      />

                      <DashboardStat
                        icon={<Smartphone size={15} />}
                        color="cyan"
                        value="94"
                        label="Equipos"
                      />

                      <DashboardStat
                        icon={<Wallet size={15} />}
                        color="emerald"
                        value="$8.4M"
                        label="Ingresos"
                      />
                    </div>

                    {/* ORDENES */}

                    <div className="mt-4 rounded-xl bg-white border border-slate-200 p-4">
                      <div className="flex items-center justify-between mb-4">
                        <p className="text-[10px] font-bold text-slate-800">
                          Últimas órdenes
                        </p>

                        <span className="text-[8px] text-blue-600 font-semibold">
                          Ver todas
                        </span>
                      </div>

                      <DashboardOrder
                        number="#1048"
                        device="iPhone 15 Pro"
                        status="En reparación"
                        statusClass="bg-blue-50 text-blue-600"
                      />

                      <DashboardOrder
                        number="#1047"
                        device="Samsung A55"
                        status="Diagnóstico"
                        statusClass="bg-amber-50 text-amber-600"
                      />

                      <DashboardOrder
                        number="#1046"
                        device="MacBook Air"
                        status="Listo"
                        statusClass="bg-emerald-50 text-emerald-600"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* TARJETA INFERIOR */}

              <div className="absolute -bottom-6 right-5 hidden lg:flex items-center gap-3 bg-white border border-slate-200 rounded-2xl px-4 py-3 shadow-xl">
                <div className="w-9 h-9 rounded-xl bg-blue-50 flex items-center justify-center">
                  <ShieldCheck size={17} className="text-blue-600" />
                </div>

                <div>
                  <p className="text-[9px] text-slate-400">
                    Información
                  </p>

                  <p className="text-xs font-bold text-slate-800">
                    Centralizada y organizada
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================
          BARRA DE CONFIANZA
      ===================================================== */}

      <section className="border-y border-slate-200 bg-white">
        <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 py-7">
          <div className="grid sm:grid-cols-3 gap-6">
            <TrustItem
              icon={<Zap size={18} />}
              title="Más productividad"
              description="Reduce tareas manuales."
            />

            <TrustItem
              icon={<ShieldCheck size={18} />}
              title="Mayor control"
              description="Toda la información centralizada."
            />

            <TrustItem
              icon={<MonitorSmartphone size={18} />}
              title="Pensado para técnicos"
              description="Diseñado para tu operación diaria."
            />
          </div>
        </div>
      </section>

      {/* =====================================================
          FUNCIONES
      ===================================================== */}

      <section
        id="funciones"
        className="scroll-mt-24 py-24 bg-[#f8fafc]"
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8">
          {/* ENCABEZADO */}

          <div className="max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-[0.18em] text-blue-600">
              Todo en un solo lugar
            </span>

            <h3 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-900 mt-3 tracking-tight">
              Las herramientas que tu taller necesita.
            </h3>

            <p className="mt-5 text-slate-500 leading-relaxed">
              Organiza la operación de tu negocio con módulos creados
              específicamente para el servicio técnico.
            </p>
          </div>

          {/* CARDS */}

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-12">
            <FeatureCard
              icon={<ClipboardList />}
              title="Órdenes de servicio"
              description="Registra reparaciones, diagnósticos, estados, técnicos y entregas."
            />

            <FeatureCard
              icon={<Smartphone />}
              title="Equipos e IMEI"
              description="Mantén un historial organizado de cada dispositivo atendido."
            />

            <FeatureCard
              icon={<Users />}
              title="Clientes"
              description="Consulta información, contacto e historial de servicios."
            />

            <FeatureCard
              icon={<Package />}
              title="Inventario"
              description="Controla repuestos, productos y existencias de tu taller."
            />

            <FeatureCard
              icon={<Wallet />}
              title="Caja"
              description="Registra ingresos, gastos y movimientos de tu negocio."
            />

            <FeatureCard
              icon={<BarChart3 />}
              title="Dashboard y reportes"
              description="Visualiza los indicadores más importantes de tu taller."
            />
          </div>
        </div>
      </section>

      {/* =====================================================
          BENEFICIOS
      ===================================================== */}

      <section
        id="beneficios"
        className="scroll-mt-24 py-24 bg-white border-y border-slate-200"
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            {/* TEXTO */}

            <div>
              <span className="text-xs font-bold uppercase tracking-[0.18em] text-blue-600">
                Diseñado para tu negocio
              </span>

              <h3 className="text-4xl sm:text-5xl font-black text-slate-900 mt-4 leading-[1.05] tracking-tight">
                Menos tiempo organizando.
                <br />

                <span className="text-blue-600">
                  Más tiempo reparando.
                </span>
              </h3>

              <p className="mt-6 text-slate-500 leading-relaxed max-w-xl">
                TallerSoft te permite tener una visión completa de tu taller
                sin depender de hojas de cálculo, notas o información
                dispersa.
              </p>

              <div className="mt-8 space-y-4">
                <BenefitRow text="Información centralizada" />
                <BenefitRow text="Seguimiento de cada reparación" />
                <BenefitRow text="Historial completo por equipo" />
                <BenefitRow text="Control de clientes y movimientos" />
              </div>

              <button
                type="button"
                onClick={() => router.push("/dashboard")}
                className="mt-9 inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold shadow-lg shadow-blue-600/20 transition-all"
              >
                Conocer el sistema
                <ArrowRight size={16} />
              </button>
            </div>

            {/* CARDS */}

            <div className="grid grid-cols-2 gap-4">
              <BenefitCard
                icon={<Settings2 />}
                number="01"
                title="Organiza"
                text="Centraliza todos los procesos de tu taller."
              />

              <BenefitCard
                icon={<ShieldCheck />}
                number="02"
                title="Controla"
                text="Conoce el estado de cada reparación."
              />

              <BenefitCard
                icon={<Zap />}
                number="03"
                title="Agiliza"
                text="Reduce tareas repetitivas y manuales."
              />

              <BenefitCard
                icon={<TrendingUp />}
                number="04"
                title="Crece"
                text="Obtén una visión clara de tu negocio."
              />
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================
          COMO FUNCIONA
      ===================================================== */}

      <section
        id="como-funciona"
        className="scroll-mt-24 py-24 bg-[#f8fafc]"
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto">
            <span className="text-xs font-bold uppercase tracking-[0.18em] text-blue-600">
              Simple y práctico
            </span>

            <h3 className="text-3xl sm:text-4xl font-black text-slate-900 mt-3">
              Empieza a organizar tu taller
            </h3>

            <p className="mt-4 text-slate-500">
              Una experiencia sencilla para que puedas comenzar rápidamente.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6 mt-14">
            <StepCard
              number="01"
              title="Registra"
              description="Crea la orden de servicio y registra los datos del cliente y equipo."
            />

            <StepCard
              number="02"
              title="Gestiona"
              description="Actualiza el diagnóstico, reparación, accesorios y estado del equipo."
            />

            <StepCard
              number="03"
              title="Entrega"
              description="Consulta el historial y completa la entrega de forma organizada."
            />
          </div>
        </div>
      </section>

      {/* =====================================================
          CTA
      ===================================================== */}

      <section className="px-5 sm:px-6 lg:px-8 py-20 bg-[#f8fafc]">
        <div className="max-w-7xl mx-auto">
          <div className="relative overflow-hidden rounded-[28px] bg-[#0f172a] px-7 py-14 sm:px-14 text-center">
            {/* Decoración */}

            <div className="absolute -top-32 -left-20 w-80 h-80 rounded-full bg-blue-600/20 blur-3xl" />

            <div className="absolute -bottom-40 -right-20 w-96 h-96 rounded-full bg-indigo-500/10 blur-3xl" />

            <div className="relative">
              <div className="mx-auto w-14 h-14 rounded-2xl bg-blue-600 flex items-center justify-center shadow-lg shadow-blue-600/30">
                <Wrench size={23} className="text-white" />
              </div>

              <h3 className="mt-6 text-3xl sm:text-4xl font-black text-white">
                Lleva tu taller al siguiente nivel
              </h3>

              <p className="max-w-xl mx-auto mt-4 text-slate-400">
                Explora TallerSoft y descubre una nueva forma de administrar
                tu servicio técnico.
              </p>

              <button
                type="button"
                onClick={() => router.push("/dashboard")}
                className="mt-8 inline-flex items-center gap-3 px-7 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-sm shadow-xl shadow-blue-900/30 transition-all"
              >
                <Play size={16} fill="currentColor" />
                Probar Demo
                <ArrowRight size={16} />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================
          FOOTER
      ===================================================== */}

      <footer
        id="contacto"
        className="border-t border-slate-200 bg-white"
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 py-12">
          <div className="grid md:grid-cols-3 gap-10">
            {/* MARCA */}

            <div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center">
                  <Wrench size={18} className="text-white" />
                </div>

                <div>
                  <p className="font-black text-slate-900">
                    Taller<span className="text-blue-600">Soft</span>
                  </p>

                  <p className="text-[10px] text-slate-500">
                    Servicio Técnico
                  </p>
                </div>
              </div>

              <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-500">
                Plataforma de gestión para talleres de servicio técnico de
                celulares y computadores.
              </p>
            </div>

            {/* DESARROLLADOR */}

            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-4">
                Desarrollo
              </p>

              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center">
                  <Code2 size={18} className="text-blue-600" />
                </div>

                <div>
                  <p className="text-sm font-bold text-slate-800">
                    Duvier Tavera
                  </p>

                  <p className="text-xs text-slate-500">
                    Tecnólogo en Desarrollo de Software
                  </p>
                </div>
              </div>
            </div>

            {/* CONTACTO */}

            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-4">
                Contacto
              </p>

              <div className="space-y-3">
                <a
                  href="https://wa.me/573013376768"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-sm text-slate-500 hover:text-emerald-600 transition-colors"
                >
                  <MessageCircle size={16} />
                  WhatsApp
                </a>

                <a
                  href="mailto:duvhier328@hotmail.com"
                  className="flex items-center gap-2 text-sm text-slate-500 hover:text-blue-600 transition-colors"
                >
                  <Mail size={16} />
                  Correo electrónico
                </a>
              </div>
            </div>
          </div>

          <div className="border-t border-slate-100 mt-10 pt-6 flex flex-col sm:flex-row justify-between gap-3 text-xs text-slate-400">
            <p>
              © {new Date().getFullYear()} TallerSoft. Todos los derechos
              reservados.
            </p>

            <p>
              Sistema de gestión para servicio técnico
            </p>
          </div>
        </div>
      </footer>

      {/* =====================================================
          MODAL LOGIN / REGISTRO
      ===================================================== */}

      {showAuth && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="auth-modal-title"
        >
          {/* FONDO */}

          <button
            type="button"
            aria-label="Cerrar ventana"
            onClick={closeAuth}
            className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm cursor-default"
          />

          {/* MODAL */}

          <div className="relative w-full max-w-md max-h-[90vh] overflow-y-auto rounded-3xl bg-white border border-slate-200 shadow-2xl">
            {/* HEADER */}

            <div className="flex items-center justify-between p-6 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center">
                  <Wrench size={18} className="text-white" />
                </div>

                <div>
                  <p className="text-xs font-bold text-blue-600">
                    TallerSoft
                  </p>

                  <h3
                    id="auth-modal-title"
                    className="text-lg font-black text-slate-900"
                  >
                    {activeTab === "signin"
                      ? "Bienvenido de nuevo"
                      : "Crear una cuenta"}
                  </h3>
                </div>
              </div>

              <button
                type="button"
                onClick={closeAuth}
                aria-label="Cerrar"
                className="w-9 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 transition-colors"
              >
                <X size={17} />
              </button>
            </div>

            <div className="p-6">
              {/* TABS */}

              <div className="grid grid-cols-2 p-1 rounded-xl bg-slate-100 mb-6">
                <button
                  type="button"
                  onClick={() => { setActiveTab("signin"); setAuthError(null); setAuthSuccess(null); }}
                  className={`py-2.5 rounded-lg text-xs font-bold transition-all ${
                    activeTab === "signin"
                      ? "bg-white text-blue-600 shadow-sm"
                      : "text-slate-500 hover:text-slate-700"
                  }`}
                >
                  Iniciar sesión
                </button>

                <button
                  type="button"
                  onClick={() => { setActiveTab("signup"); setAuthError(null); setAuthSuccess(null); }}
                  className={`py-2.5 rounded-lg text-xs font-bold transition-all ${
                    activeTab === "signup"
                      ? "bg-white text-blue-600 shadow-sm"
                      : "text-slate-500 hover:text-slate-700"
                  }`}
                >
                  Registrarse
                </button>
              </div>

              {/* ==========================================
                  LOGIN
              ========================================== */}

              {activeTab === "signin" ? (
                <form onSubmit={handleSignIn} className="space-y-5">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-2">
                      Correo electrónico
                    </label>

                    <div className="relative">
                      <Mail
                        size={16}
                        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                      />

                      <input
                        type="email"
                        required
                        placeholder="admin@tallersoft.com"
                        value={signInData.email}
                        onChange={(e) =>
                          setSignInData({
                            ...signInData,
                            email: e.target.value,
                          })
                        }
                        className="w-full h-12 pl-10 pr-4 rounded-xl bg-white border border-slate-200 text-sm text-slate-800 placeholder-slate-400 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-2">
                      Contraseña
                    </label>

                    <div className="relative">
                      <Lock
                        size={16}
                        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                      />

                      <input
                        type="password"
                        required
                        placeholder="••••••••"
                        value={signInData.password}
                        onChange={(e) =>
                          setSignInData({
                            ...signInData,
                            password: e.target.value,
                          })
                        }
                        className="w-full h-12 pl-10 pr-4 rounded-xl bg-white border border-slate-200 text-sm text-slate-800 placeholder-slate-400 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all"
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs">
                    <label className="flex items-center gap-2 text-slate-500 cursor-pointer">
                      <input
                        type="checkbox"
                        defaultChecked
                        className="accent-blue-600"
                      />
                      Recordar sesión
                    </label>

                    <button
                      type="button"
                      className="text-blue-600 font-semibold hover:underline"
                    >
                      ¿Olvidaste tu contraseña?
                    </button>
                  </div>

                  {/* MENSAJE DE ERROR LOGIN */}
                  {authError && activeTab === "signin" && (
                    <div className="flex items-start gap-2 bg-red-50 border border-red-200 text-red-700 text-xs font-medium px-3 py-2.5 rounded-xl">
                      <X size={14} className="mt-0.5 shrink-0" />
                      {authError}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full h-12 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm flex items-center justify-center gap-2 transition-all disabled:opacity-50"
                  >
                    {loading ? (
                      "Ingresando..."
                    ) : (
                      <>
                        Ingresar a TallerSoft
                        <ArrowRight size={16} />
                      </>
                    )}
                  </button>

                  <div className="text-center text-xs text-slate-500">
                    ¿No tienes una cuenta?{" "}
                    <button
                      type="button"
                      onClick={() => setActiveTab("signup")}
                      className="text-blue-600 font-bold hover:underline"
                    >
                      Crear cuenta
                    </button>
                  </div>
                </form>
              ) : (
                /* ==========================================
                   REGISTRO
                ========================================== */

                <form onSubmit={handleSignUp} className="space-y-5">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-2">
                      Nombre completo
                    </label>

                    <div className="relative">
                      <User
                        size={16}
                        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                      />

                      <input
                        type="text"
                        required
                        placeholder="Duvier Tavera"
                        value={signUpData.nombre}
                        onChange={(e) =>
                          setSignUpData({
                            ...signUpData,
                            nombre: e.target.value,
                          })
                        }
                        className="w-full h-12 pl-10 pr-4 rounded-xl bg-white border border-slate-200 text-sm text-slate-800 placeholder-slate-400 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-2">
                      Correo electrónico
                    </label>

                    <div className="relative">
                      <Mail
                        size={16}
                        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                      />

                      <input
                        type="email"
                        required
                        placeholder="correo@ejemplo.com"
                        value={signUpData.email}
                        onChange={(e) =>
                          setSignUpData({
                            ...signUpData,
                            email: e.target.value,
                          })
                        }
                        className="w-full h-12 pl-10 pr-4 rounded-xl bg-white border border-slate-200 text-sm text-slate-800 placeholder-slate-400 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all"
                      />
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-2">
                        Contraseña
                      </label>

                      <input
                        type="password"
                        required
                        placeholder="••••••••"
                        value={signUpData.password}
                        onChange={(e) =>
                          setSignUpData({
                            ...signUpData,
                            password: e.target.value,
                          })
                        }
                        className="w-full h-12 px-4 rounded-xl bg-white border border-slate-200 text-sm text-slate-800 placeholder-slate-400 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-2">
                        Confirmar
                      </label>

                      <input
                        type="password"
                        required
                        placeholder="••••••••"
                        value={signUpData.confirmPassword}
                        onChange={(e) =>
                          setSignUpData({
                            ...signUpData,
                            confirmPassword: e.target.value,
                          })
                        }
                        className="w-full h-12 px-4 rounded-xl bg-white border border-slate-200 text-sm text-slate-800 placeholder-slate-400 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all"
                      />
                    </div>
                  </div>

                  {/* MENSAJES DE ERROR / ÉXITO REGISTRO */}
                  {authError && activeTab === "signup" && (
                    <div className="flex items-start gap-2 bg-red-50 border border-red-200 text-red-700 text-xs font-medium px-3 py-2.5 rounded-xl">
                      <X size={14} className="mt-0.5 shrink-0" />
                      {authError}
                    </div>
                  )}
                  {authSuccess && (
                    <div className="flex items-start gap-2 bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-medium px-3 py-2.5 rounded-xl">
                      <CheckCircle2 size={14} className="mt-0.5 shrink-0" />
                      {authSuccess}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full h-12 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm flex items-center justify-center gap-2 transition-all disabled:opacity-50"
                  >
                    {loading ? (
                      "Creando cuenta..."
                    ) : (
                      <>
                        Crear mi cuenta
                        <ArrowRight size={16} />
                      </>
                    )}
                  </button>

                  <div className="text-center text-xs text-slate-500">
                    ¿Ya tienes una cuenta?{" "}
                    <button
                      type="button"
                      onClick={() => { setActiveTab("signin"); setAuthError(null); }}
                      className="text-blue-600 font-bold hover:underline"
                    >
                      Iniciar sesión
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

/* ============================================================
   MINI BENEFIT
============================================================ */

function MiniBenefit({ text }: { text: string }) {
  return (
    <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
      <CheckCircle2 size={15} className="text-emerald-500" />
      {text}
    </div>
  );
}

/* ============================================================
   TRUST ITEM
============================================================ */

function TrustItem({
  icon,
  title,
  description,
}: {
  icon: ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="flex items-center justify-center sm:justify-start gap-4">
      <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600">
        {icon}
      </div>

      <div>
        <p className="text-sm font-bold text-slate-800">{title}</p>
        <p className="text-xs text-slate-500 mt-0.5">{description}</p>
      </div>
    </div>
  );
}

/* ============================================================
   MINI SIDEBAR ITEM
============================================================ */

function MiniSidebarItem({
  icon,
  text,
  active = false,
}: {
  icon: ReactNode;
  text: string;
  active?: boolean;
}) {
  return (
    <div
      className={`flex items-center gap-2 px-2.5 py-2 rounded-lg mb-1 ${
        active
          ? "bg-blue-600 text-white"
          : "text-slate-400"
      }`}
    >
      {icon}

      <span className="text-[8px] font-medium">
        {text}
      </span>
    </div>
  );
}

/* ============================================================
   DASHBOARD STAT
============================================================ */

function DashboardStat({
  icon,
  color,
  value,
  label,
  trend,
}: {
  icon: ReactNode;
  color: "blue" | "indigo" | "cyan" | "emerald";
  value: string;
  label: string;
  trend?: string;
}) {
  const colorClasses = {
    blue: "bg-blue-50 text-blue-600",
    indigo: "bg-indigo-50 text-indigo-600",
    cyan: "bg-cyan-50 text-cyan-600",
    emerald: "bg-emerald-50 text-emerald-600",
  };

  return (
    <div className="p-3.5 rounded-xl bg-white border border-slate-200">
      <div className="flex items-start justify-between">
        <div
          className={`w-7 h-7 rounded-lg flex items-center justify-center ${colorClasses[color]}`}
        >
          {icon}
        </div>

        {trend && (
          <span className="text-[7px] font-bold text-emerald-600">
            {trend}
          </span>
        )}
      </div>

      <p className="text-xl font-black text-slate-800 mt-3">
        {value}
      </p>

      <p className="text-[8px] text-slate-400 mt-0.5">
        {label}
      </p>
    </div>
  );
}

/* ============================================================
   DASHBOARD ORDER
============================================================ */

function DashboardOrder({
  number,
  device,
  status,
  statusClass,
}: {
  number: string;
  device: string;
  status: string;
  statusClass: string;
}) {
  return (
    <div className="flex items-center justify-between py-2.5 border-t border-slate-100 first:border-t-0">
      <div className="flex items-center gap-2.5">
        <div className="w-7 h-7 rounded-lg bg-slate-100 flex items-center justify-center">
          <Smartphone size={12} className="text-slate-500" />
        </div>

        <div>
          <p className="text-[8px] font-bold text-slate-700">
            {number}
          </p>

          <p className="text-[8px] text-slate-400">
            {device}
          </p>
        </div>
      </div>

      <span
        className={`text-[7px] font-bold px-2 py-1 rounded-full ${statusClass}`}
      >
        {status}
      </span>
    </div>
  );
}

/* ============================================================
   FEATURE CARD
============================================================ */

function FeatureCard({
  icon,
  title,
  description,
}: {
  icon: ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="group p-6 rounded-2xl bg-white border border-slate-200 hover:border-blue-200 hover:shadow-xl hover:shadow-blue-500/5 transition-all duration-300">
      <div className="w-11 h-11 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-all">
        {icon}
      </div>

      <h4 className="text-base font-bold text-slate-900 mt-5">
        {title}
      </h4>

      <p className="text-sm text-slate-500 leading-relaxed mt-2">
        {description}
      </p>

      <div className="flex items-center gap-1 text-xs text-blue-600 font-semibold mt-5 opacity-0 group-hover:opacity-100 transition-opacity">
        Conocer más
        <ChevronRight size={14} />
      </div>
    </div>
  );
}

/* ============================================================
   BENEFIT ROW
============================================================ */

function BenefitRow({ text }: { text: string }) {
  return (
    <div className="flex items-center gap-3">
      <div className="w-7 h-7 rounded-lg bg-emerald-50 flex items-center justify-center">
        <CheckCircle2 size={15} className="text-emerald-600" />
      </div>

      <span className="text-sm font-medium text-slate-700">
        {text}
      </span>
    </div>
  );
}

/* ============================================================
   BENEFIT CARD
============================================================ */

function BenefitCard({
  icon,
  number,
  title,
  text,
}: {
  icon: ReactNode;
  number: string;
  title: string;
  text: string;
}) {
  return (
    <div className="relative min-h-[190px] p-6 rounded-2xl bg-slate-50 border border-slate-200 overflow-hidden hover:border-blue-200 hover:bg-white hover:shadow-xl hover:shadow-blue-500/5 transition-all">
      <span className="absolute right-4 top-2 text-6xl font-black text-slate-200/60">
        {number}
      </span>

      <div className="relative">
        <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600">
          {icon}
        </div>

        <h4 className="font-bold text-slate-900 mt-7">
          {title}
        </h4>

        <p className="text-xs text-slate-500 mt-2 leading-relaxed max-w-[180px]">
          {text}
        </p>
      </div>
    </div>
  );
}

/* ============================================================
   STEP CARD
============================================================ */

function StepCard({
  number,
  title,
  description,
}: {
  number: string;
  title: string;
  description: string;
}) {
  return (
    <div className="relative p-7 rounded-2xl bg-white border border-slate-200">
      <div className="flex items-center justify-between">
        <div className="w-11 h-11 rounded-xl bg-blue-600 text-white flex items-center justify-center font-black text-sm">
          {number}
        </div>

        <ArrowRight
          size={18}
          className="text-slate-300 hidden md:block"
        />
      </div>

      <h4 className="text-lg font-bold text-slate-900 mt-7">
        {title}
      </h4>

      <p className="text-sm text-slate-500 leading-relaxed mt-3">
        {description}
      </p>
    </div>
  );
}