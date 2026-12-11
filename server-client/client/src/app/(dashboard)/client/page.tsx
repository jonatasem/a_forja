'use client';

import { useState, useEffect, useRef } from "react";
import { useRequireClient } from "@/hooks/useAuth";
import Image from "next/image";
import Link from "next/link";
import {
  Calendar,
  X,
  Menu,
  Scissors,
  Clock,
  MapPin,
  Phone,
  Star,
  ChevronRight,
  ShieldCheck,
  Award,
  Users,
  LogOut,
  ChevronDown,
  User as UserIcon,
  BookmarkCheck,
} from "lucide-react";
import logoImg from "@/assets/corveloni-a-forja.png";
import heroImg from "@/assets/heroa.png";
import { NewAppointment } from "@/components/NewAppointment";

const SERVICES_LIST = [
  {
    name: "Corte Corvelloni",
    price: "R$ 60",
    duration: "45 min",
    desc: "Consultoria de estilo, lavagem especial e acabamento na navalha.",
  },
  {
    name: "Barba Imperial",
    price: "R$ 45",
    duration: "35 min",
    desc: "Toalha quente, óleos essenciais, massagem facial e alinhamento.",
  },
  {
    name: "Combo A Forja (Corte + Barba)",
    price: "R$ 95",
    duration: "1h 15min",
    desc: "A experiência completa de cuidado e relaxamento masculino.",
  },
  {
    name: "Pigmentação / Camuflagem",
    price: "R$ 35",
    duration: "25 min",
    desc: "Disfarce natural para falhas na barba ou cabelo.",
  },
];

const INSTAGRAM_POSTS = [
  {
    id: 1,
    url: "https://images.unsplash.com/photo-1621605815971-fbc98d665033?q=80&w=600",
    alt: "Degradê e barba",
    tag: "@corvelloni_forja",
  },
  {
    id: 2,
    url: "https://images.unsplash.com/photo-1503951914875-452162b0f3f1?q=80&w=600",
    alt: "Corte clássico",
    tag: "@corvelloni_forja",
  },
  {
    id: 3,
    url: "https://images.unsplash.com/photo-1622286342621-4bd786c2447c?q=80&w=600",
    alt: "Barba e toalha quente",
    tag: "@corvelloni_forja",
  },
  {
    id: 4,
    url: "https://images.unsplash.com/photo-1593702295094-aea22597af65?q=80&w=600",
    alt: "Corte moderno",
    tag: "@corvelloni_forja",
  },
  {
    id: 5,
    url: "https://images.unsplash.com/photo-1621605815971-fbc98d665033?q=80&w=600",
    alt: "Fade cabelo e barba",
    tag: "@corvelloni_forja",
  },
  {
    id: 6,
    url: "https://images.unsplash.com/photo-1503951914875-452162b0f3f1?q=80&w=600",
    alt: "Trabalho de tesoura",
    tag: "@corvelloni_forja",
  },
];

const TESTIMONIALS = [
  {
    name: "Ricardo Alves",
    role: "Cliente",
    comment:
      "O melhor atendimento da região. A experiência da toalha quente na barba é incomparável!",
    rating: 5,
  },
  {
    name: "Matheus Silva",
    role: "Cliente",
    comment:
      "Pontualidade e profissionalismo nota 10. O ambiente é muito agradável e o café é excelente.",
    rating: 5,
  },
  {
    name: "Lucas Mendes",
    role: "Cliente",
    comment:
      "Barbeiros realmente mestres no que fazem. Não troco a Corvelloni por nada.",
    rating: 5,
  },
];

// Client landing dashboard for Barbearia Corvelloni - A Forja
export default function DashboardPage() {
  const { user, loading, signOut } = useRequireClient();

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isAppointmentOpen, setIsAppointmentOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  const dropdownRef = useRef<HTMLDivElement | null>(null);

  // Update navbar appearance when scrolling past threshold
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Close profile dropdown on outside click or Escape key
  useEffect(() => {
    if (!isDropdownOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsDropdownOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isDropdownOpen]);

  const handleOpenAppointment = () => setIsAppointmentOpen(true);
  const handleCloseAppointment = () => setIsAppointmentOpen(false);
  const handleAppointmentSuccess = () => {
    setIsAppointmentOpen(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#070708] text-white flex flex-col items-center justify-center space-y-3">
        <div className="w-8 h-8 border-3 border-amber-500 border-t-transparent rounded-full animate-spin" />
        <p className="text-xs font-semibold text-zinc-400 animate-pulse tracking-widest uppercase">
          Verificando credenciais...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#070708] text-white font-sans selection:bg-amber-500 selection:text-black">
      <nav
        className={`fixed top-0 left-0 w-full z-50 transition-all duration-300 ${
          isScrolled
            ? "bg-[#070708]/85 backdrop-blur-xl border-b border-amber-500/10 shadow-lg shadow-amber-950/20 py-3"
            : "bg-transparent py-5"
        }`}
      >
        <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
          <Link href="#home" className="flex items-center gap-3 group">
            <Image
              src={logoImg}
              alt="Corvelloni A Forja"
              width={150}
              height={50}
              className="h-12 md:h-14 w-auto object-contain transition-transform group-hover:scale-105"
            />
          </Link>

          <div className="hidden md:flex items-center gap-8 text-sm font-semibold text-zinc-300">
            <Link
              href="#servicos"
              className="hover:text-amber-400 transition-colors"
            >
              Serviços
            </Link>
            <Link
              href="#sobre"
              className="hover:text-amber-400 transition-colors"
            >
              Sobre
            </Link>

            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setIsDropdownOpen((prev) => !prev)}
                aria-expanded={isDropdownOpen}
                aria-haspopup="menu"
                className="flex items-center gap-2.5 group cursor-pointer bg-zinc-900/80 border border-amber-500/20 hover:border-amber-400/50 py-1.5 px-3 rounded-2xl transition-all"
              >
                <div className="w-8 h-8 rounded-full bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 font-bold text-xs">
                  {user?.name ? (
                    user.name.charAt(0).toUpperCase()
                  ) : (
                    <UserIcon size={14} />
                  )}
                </div>
                <div className="text-left hidden lg:block">
                  <p className="text-[10px] text-zinc-400 uppercase tracking-wider">
                    Conta
                  </p>
                  <p className="text-xs font-bold text-amber-400 truncate max-w-25">
                    {user?.name || "Cliente"}
                  </p>
                </div>
                <ChevronDown
                  size={14}
                  className={`text-amber-400 transition-transform duration-300 ${
                    isDropdownOpen
                      ? "rotate-180"
                      : "group-hover:translate-y-0.5"
                  }`}
                />
              </button>

              <div
                role="menu"
                className={`absolute right-0 mt-3 w-56 rounded-2xl bg-[#0b0b0e]/95 backdrop-blur-xl border border-amber-500/20 shadow-xl shadow-black/80 p-2 flex flex-col gap-1 transition-all duration-300 origin-top-right ${
                  isDropdownOpen
                    ? "opacity-100 scale-100 translate-y-0 pointer-events-auto"
                    : "opacity-0 scale-95 -translate-y-2 pointer-events-none"
                }`}
              >
                <div className="px-3 py-2 border-b border-zinc-800/80 mb-1">
                  <p className="text-[10px] text-zinc-500 uppercase tracking-wider">
                    Logado como
                  </p>
                  <p className="text-xs font-bold text-white truncate">
                    {user?.name}
                  </p>
                </div>

                <Link
                  href="/perfil"
                  role="menuitem"
                  onClick={() => setIsDropdownOpen(false)}
                  className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-zinc-300 hover:text-white hover:bg-zinc-900 transition-colors text-xs font-medium"
                >
                  <UserIcon size={15} className="text-amber-400" />
                  <span>Meu Perfil</span>
                </Link>

                <Link
                  href="/history"
                  role="menuitem"
                  onClick={() => setIsDropdownOpen(false)}
                  className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-zinc-300 hover:text-white hover:bg-zinc-900 transition-colors text-xs font-medium"
                >
                  <BookmarkCheck size={15} className="text-amber-400" />
                  <span>Meus Agendamentos</span>
                </Link>

                <div className="h-px bg-zinc-800/80 my-1" />

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setIsDropdownOpen(false);
                    signOut();
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-colors text-xs font-medium cursor-pointer text-left"
                >
                  <LogOut size={15} />
                  <span>Sair da Conta</span>
                </button>
              </div>
            </div>
          </div>

          <button
            type="button"
            aria-label={isMenuOpen ? "Fechar menu" : "Abrir menu"}
            aria-expanded={isMenuOpen}
            className="md:hidden p-2 text-zinc-300 hover:text-white bg-zinc-900/80 border border-zinc-800 rounded-xl cursor-pointer"
            onClick={() => setIsMenuOpen((prev) => !prev)}
          >
            {isMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        {isMenuOpen && (
          <div className="md:hidden bg-[#0a0a0d]/95 backdrop-blur-2xl border-b border-amber-500/20 p-6 flex flex-col gap-3 text-sm font-medium animate-in slide-in-from-top-4 shadow-2xl">
            {user && (
              <div className="py-2 border-b border-zinc-800 text-amber-400 font-bold text-xs uppercase tracking-wider">
                Olá, {user.name}
              </div>
            )}
            <Link
              href="#servicos"
              onClick={() => setIsMenuOpen(false)}
              className="py-2 text-zinc-300 hover:text-amber-400"
            >
              Serviços
            </Link>
            <Link
              href="#sobre"
              onClick={() => setIsMenuOpen(false)}
              className="py-2 text-zinc-300 hover:text-amber-400"
            >
              Sobre a Barbearia
            </Link>
            <Link
              href="/perfil"
              onClick={() => setIsMenuOpen(false)}
              className="py-2 text-zinc-300 hover:text-amber-400"
            >
              Meu Perfil
            </Link>
            <Link
              href="/history"
              onClick={() => setIsMenuOpen(false)}
              className="py-2 text-zinc-300 hover:text-amber-400"
            >
              Meus Agendamentos
            </Link>

            <button
              type="button"
              onClick={() => {
                setIsMenuOpen(false);
                handleOpenAppointment();
              }}
              className="mt-2 w-full py-3.5 bg-linear-to-r from-amber-600 to-amber-700 text-white font-bold uppercase tracking-wider rounded-xl shadow-lg shadow-amber-950/50 cursor-pointer text-xs"
            >
              Agendar Horário
            </button>

            {user && (
              <button
                type="button"
                onClick={() => {
                  setIsMenuOpen(false);
                  signOut();
                }}
                className="w-full py-3 bg-zinc-900 border border-zinc-800 text-red-400 font-bold uppercase tracking-wider rounded-xl flex items-center justify-center gap-2 cursor-pointer text-xs"
              >
                <LogOut size={16} />
                Sair da Conta
              </button>
            )}
          </div>
        )}
      </nav>

      <section
        id="home"
        className="relative min-h-screen flex items-center justify-center overflow-hidden pt-28 pb-16"
      >
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-35 scale-105"
          style={{ backgroundImage: `url(${heroImg.src})` }}
        />

        <div className="absolute inset-0 bg-linear-to-r from-[#070708] via-[#070708]/80 to-transparent z-0" />
        <div className="absolute inset-0 bg-linear-to-t from-[#070708] via-transparent to-[#070708]/70 z-0" />
        <div className="absolute top-1/4 -left-32 h-96 w-96 rounded-full bg-amber-600/15 blur-[120px] pointer-events-none" />
        <div className="absolute bottom-1/4 right-0 h-96 w-96 rounded-full bg-amber-700/10 blur-[120px] pointer-events-none" />

        <div className="relative z-10 max-w-7xl mx-auto px-6 w-full">
          <div className="max-w-3xl space-y-8">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/20 backdrop-blur-md">
              <ShieldCheck className="w-4 h-4 text-amber-400" />
              <span className="text-[11px] font-bold uppercase tracking-[0.25em] text-amber-400">
                Estilo • Tradição • Excelência
              </span>
            </div>

            <h1 className="text-4xl sm:text-6xl lg:text-7xl font-serif font-extrabold leading-[1.08] tracking-tight text-white">
              ONDE O SEU ESTILO <br />
              <span className="bg-linear-to-r from-amber-200 via-amber-400 to-amber-600 bg-clip-text text-transparent italic font-normal">
                É FORJADO
              </span>
            </h1>

            {user?.name && (
              <p className="text-amber-400 font-semibold text-sm tracking-wide">
                Bem-vindo de volta,{" "}
                <span className="text-white">{user.name}</span>!
              </p>
            )}

            <p className="text-sm md:text-base text-zinc-300 font-light tracking-wide max-w-xl leading-relaxed">
              Mais que uma barbearia, um ambiente de convivência, alta precisão e
              respeito à sua identidade. Agende em poucos cliques.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 pt-2">
              <button
                type="button"
                onClick={handleOpenAppointment}
                className="px-8 py-4 rounded-xl bg-linear-to-r from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 text-white font-bold text-xs uppercase tracking-widest transition-all shadow-xl shadow-amber-950/50 hover:shadow-amber-500/20 text-center flex items-center justify-center gap-2 group cursor-pointer"
              >
                <span>Agendar Horário</span>
                <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </button>

              <a
                href="#servicos"
                className="px-8 py-4 rounded-xl border border-amber-500/30 hover:border-amber-500/60 bg-amber-500/5 hover:bg-amber-500/10 text-white font-bold text-xs uppercase tracking-widest transition-all text-center flex items-center justify-center gap-2"
              >
                Ver Serviços & Preços
              </a>
            </div>

            <div className="pt-8 border-t border-zinc-800/80 grid grid-cols-3 gap-4 max-w-md">
              <div>
                <p className="text-xl font-bold text-amber-400">100%</p>
                <p className="text-[10px] uppercase text-zinc-500 tracking-wider">
                  Satisfação
                </p>
              </div>
              <div>
                <p className="text-xl font-bold text-amber-400">4.9 ★</p>
                <p className="text-[10px] uppercase text-zinc-500 tracking-wider">
                  Avaliação Google
                </p>
              </div>
              <div>
                <p className="text-xl font-bold text-amber-400">+3k</p>
                <p className="text-[10px] uppercase text-zinc-500 tracking-wider">
                  Atendimentos
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section
        id="sobre"
        className="py-24 bg-[#09090b] border-t border-zinc-900 relative overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="relative">
              <div className="aspect-4/3 rounded-3xl overflow-hidden border border-amber-500/20 shadow-2xl relative bg-zinc-900">
                <img
                  src="https://images.unsplash.com/photo-1585747860715-2ba37e788b70?q=80&w=800"
                  alt="Ambiente da Barbearia"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-linear-to-t from-black/80 via-transparent to-transparent" />
                <div className="absolute bottom-6 left-6 right-6 p-4 rounded-2xl bg-[#121215]/90 backdrop-blur-md border border-amber-500/20">
                  <p className="text-xs font-bold text-amber-400 uppercase tracking-wider">
                    O Conceito A Forja
                  </p>
                  <p className="text-xs text-zinc-300 mt-1">
                    Técnicas clássicas combinadas com a sofisticação moderna.
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <span className="text-xs font-bold uppercase tracking-[0.3em] text-amber-500 flex items-center gap-2">
                <Scissors className="w-4 h-4" /> Nossa História
              </span>
              <h2 className="text-3xl sm:text-4xl font-serif font-bold text-white leading-tight">
                MISTURA DE TRADIÇÃO, CAFÉ E CULTURA MASCULINA
              </h2>
              <p className="text-zinc-400 text-sm leading-relaxed">
                Na{" "}
                <strong className="text-amber-400 font-semibold">
                  Corvelloni • A Forja
                </strong>
                , entendemos que o corte de cabelo e o alinhamento da barba não
                são apenas estética — são um ritual de renovação e confiança.
              </p>
              <p className="text-zinc-400 text-sm leading-relaxed">
                Nossos barbeiros passam por treinamento constante para entregar
                cortes precisos, degradês perfeitos e barboterapia relaxante
                com produtos de altíssima qualidade.
              </p>

              <div className="grid grid-cols-2 gap-4 pt-4">
                <div className="p-4 rounded-2xl bg-zinc-900/60 border border-zinc-800">
                  <Award className="w-6 h-6 text-amber-400 mb-2" />
                  <h4 className="text-xs font-bold text-white uppercase">
                    Mestres Barbeiros
                  </h4>
                  <p className="text-[11px] text-zinc-500 mt-1">
                    Profissionais especialistas em visagismo.
                  </p>
                </div>
                <div className="p-4 rounded-2xl bg-zinc-900/60 border border-zinc-800">
                  <Users className="w-6 h-6 text-amber-400 mb-2" />
                  <h4 className="text-xs font-bold text-white uppercase">
                    Atendimento Premium
                  </h4>
                  <p className="text-[11px] text-zinc-500 mt-1">
                    Bebidas selecionadas e ambiente climatizado.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section
        id="servicos"
        className="py-24 bg-[#070708] relative border-t border-zinc-900"
      >
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16 space-y-3">
            <span className="text-xs font-bold uppercase tracking-[0.3em] text-amber-500">
              Tabela de Serviços
            </span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-white">
              NOSSOS SERVIÇOS EXCLUSIVOS
            </h2>
            <p className="text-xs md:text-sm text-zinc-400 max-w-md mx-auto">
              Escolha o tratamento ideal para o seu visual com transparência e
              qualidade garantida
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {SERVICES_LIST.map((service) => (
              <div
                key={service.name}
                className="p-6 rounded-2xl bg-[#121215] border border-zinc-800/80 hover:border-amber-500/40 transition-all group flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-lg font-serif font-bold text-white group-hover:text-amber-400 transition-colors">
                      {service.name}
                    </h3>
                    <span className="text-lg font-extrabold text-amber-400">
                      {service.price}
                    </span>
                  </div>
                  <p className="text-xs text-zinc-400 leading-relaxed mb-4">
                    {service.desc}
                  </p>
                </div>

                <div className="flex items-center justify-between border-t border-zinc-800/60 pt-4 mt-2">
                  <span className="text-[11px] text-zinc-500 flex items-center gap-1.5 font-medium">
                    <Clock className="w-3.5 h-3.5 text-amber-500" />{" "}
                    {service.duration}
                  </span>
                  <button
                    type="button"
                    onClick={handleOpenAppointment}
                    className="text-xs font-bold text-amber-400 hover:text-amber-300 flex items-center gap-1 uppercase tracking-wider transition-colors cursor-pointer"
                  >
                    Agendar <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section
        id="galeria"
        className="py-24 bg-[#09090b] border-t border-zinc-900"
      >
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16 space-y-3">
            <span className="text-xs font-bold uppercase tracking-[0.3em] text-amber-500">
              Redes Sociais
            </span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-white">
              FORJADOS NO INSTAGRAM
            </h2>
            <p className="text-xs md:text-sm text-zinc-400 max-w-md mx-auto">
              Inspire-se com alguns dos nossos trabalhos recentes
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-6">
            {INSTAGRAM_POSTS.map((post) => (
              <div
                key={post.id}
                className="group relative aspect-square overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-950 shadow-lg"
              >
                <img
                  src={post.url}
                  alt={post.alt}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 group-hover:brightness-75"
                />
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-2 text-white p-4 text-center">
                  <span className="text-xs font-bold uppercase tracking-wider">
                    {post.tag}
                  </span>
                  <span className="text-[10px] text-zinc-300">{post.alt}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section
        id="avaliacoes"
        className="py-24 bg-[#070708] border-t border-zinc-900"
      >
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16 space-y-3">
            <span className="text-xs font-bold uppercase tracking-[0.3em] text-amber-500">
              Opinião dos Clientes
            </span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-white">
              QUEM EXPERIMENTOU, APROVA
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((t) => (
              <div
                key={t.name}
                className="p-6 rounded-2xl bg-[#121215] border border-zinc-800 flex flex-col justify-between"
              >
                <div className="space-y-4">
                  <div className="flex gap-1">
                    {Array.from({ length: t.rating }).map((_, i) => (
                      <Star
                        key={i}
                        className="w-4 h-4 fill-amber-400 text-amber-400"
                      />
                    ))}
                  </div>
                  <p className="text-xs text-zinc-300 italic leading-relaxed">
                    &quot;{t.comment}&quot;
                  </p>
                </div>
                <div className="pt-4 border-t border-zinc-800/80 mt-4">
                  <p className="text-xs font-bold text-white">{t.name}</p>
                  <p className="text-[10px] text-zinc-500 uppercase">{t.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section
        id="agendamento"
        className="py-20 bg-linear-to-b from-[#09090b] to-[#070708] border-t border-zinc-900 relative"
      >
        <div className="max-w-5xl mx-auto px-6">
          <div className="rounded-3xl bg-linear-to-r from-[#18181c] via-[#121215] to-[#18181c] p-8 md:p-12 border border-amber-500/30 shadow-2xl text-center space-y-6 relative overflow-hidden">
            <div className="absolute -top-24 -right-24 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

            <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 mx-auto">
              <Calendar className="w-8 h-8" />
            </div>

            <div className="max-w-xl mx-auto space-y-2">
              <h2 className="text-2xl md:text-4xl font-serif font-bold text-white">
                PRONTO PARA O SEU PRÓXIMO CORTE?
              </h2>
              <p className="text-xs md:text-sm text-zinc-400">
                Sem filas de espera. Escolha o horário conveniente no seu
                celular ou computador.
              </p>
            </div>

            <button
              type="button"
              onClick={handleOpenAppointment}
              className="px-10 py-4 rounded-xl bg-linear-to-r from-amber-600 to-amber-700 text-white font-bold text-xs uppercase tracking-widest hover:from-amber-500 hover:to-amber-600 transition-all shadow-xl shadow-amber-950/50 hover:scale-105 cursor-pointer"
            >
              Agendar Horário Agora
            </button>
          </div>
        </div>
      </section>

      <footer
        id="contato"
        className="border-t border-zinc-900 bg-[#050506] text-zinc-400 text-xs py-12"
      >
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="space-y-4">
            <Image
              src={logoImg}
              alt="Corvelloni A Forja"
              width={140}
              height={50}
              className="h-16 w-auto object-contain"
            />
            <p className="text-zinc-500 leading-relaxed text-[11px]">
              O seu espaço exclusivo para cuidados masculinos. Tradição, estilo
              e o corte ideal para a sua presença.
            </p>
          </div>

          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">
              Localização & Contato
            </h4>
            <p className="flex items-center gap-2 text-zinc-400">
              <MapPin className="w-4 h-4 text-amber-500" /> Rua Principal, 1000
              - Centro
            </p>
            <p className="flex items-center gap-2 text-zinc-400">
              <Phone className="w-4 h-4 text-amber-500" /> (00) 99999-9999
            </p>
          </div>

          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">
              Horário de Funcionamento
            </h4>
            <p className="text-zinc-400">Segunda a Sexta: 09h00 às 20h00</p>
            <p className="text-zinc-400">Sábado: 08h00 às 18h00</p>
            <p className="text-zinc-500">Domingo: Fechado</p>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-6 pt-8 mt-8 border-t border-zinc-900/80 text-center text-[11px] text-zinc-600">
          Corvelloni • A Forja © {new Date().getFullYear()} — Todos os
          direitos reservados.
        </div>
      </footer>

      <NewAppointment
        isOpen={isAppointmentOpen}
        onClose={handleCloseAppointment}
        onSuccess={handleAppointmentSuccess}
      />
    </div>
  );
}