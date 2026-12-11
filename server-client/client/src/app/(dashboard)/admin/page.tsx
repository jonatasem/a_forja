'use client';

import Link from "next/link";
import { useState, useEffect, useRef } from "react";
import { useRequireBarber } from "@/hooks/useAuth";
import { useAppointments } from "@/hooks/useAppointment";
import { useServices } from "@/hooks/useServices";
import { useClients } from "@/hooks/useClients";
import type { Appointment, AppointmentStatus } from "@/services/appointmentService";
import Image from "next/image";
import {
  LogOut,
  Calendar,
  Users,
  Scissors,
  Plus,
  X,
  History,
  Ban,
  Clock,
  ChevronDown,
  User as UserIcon,
  Menu,
} from "lucide-react";
import logoImg from "@/assets/corveloni-a-forja.png";
import { NewServiceModal } from "@/components/admin/NewServiceModal";
import NewTimeOff from "@/components/admin/NewTimeOff";
import { NewWorkLoadModal } from "@/components/admin/NewWorkLoadModal";

const STATUS_BADGE_STYLES: Record<AppointmentStatus, string> = {
  PENDING: "bg-amber-500/10 text-amber-400 border border-amber-500/20",
  CONFIRMED: "bg-blue-500/10 text-blue-400 border border-blue-500/20",
  FINISHED: "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20",
  CANCELED: "bg-red-500/10 text-red-400 border border-red-500/20",
};

function formatAppointmentDateTime(isoDate: string): {
  dateLabel: string;
  timeLabel: string;
} {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) {
    return { dateLabel: "--/--/----", timeLabel: "--:--" };
  }

  return {
    dateLabel: parsed.toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      timeZone: "UTC",
    }),
    timeLabel: parsed.toLocaleTimeString("pt-BR", {
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "UTC",
    }),
  };
}

// Management dashboard for appointments, services, clients, shifts, and time-offs
export default function AdminDashboardPage() {
  const { user, loading: authLoading, signOut } = useRequireBarber();

  const {
    appointments,
    loading: appointmentsLoading,
    fetchAppointments,
    updateAppointmentStatus,
  } = useAppointments();

  const {
    services,
    loading: servicesLoading,
    refetch: refetchServices,
  } = useServices();

  const { clients, loading: clientsLoading } = useClients();

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  const [isServiceModalOpen, setIsServiceModalOpen] = useState(false);
  const [isTimeOffModalOpen, setIsTimeOffModalOpen] = useState(false);
  const [isWorkLoadModalOpen, setIsWorkLoadModalOpen] = useState(false);
  const [selectedClientHistory, setSelectedClientHistory] = useState<{
    name: string;
    appointments: Appointment[];
  } | null>(null);

  const dropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (!authLoading) {
      fetchAppointments();
    }
  }, [authLoading, fetchAppointments]);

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

  const handleUpdateStatus = async (
    appointmentId: string,
    status: AppointmentStatus
  ) => {
    await updateAppointmentStatus({ appointmentId, status });
  };

  const handleOpenClientHistory = (clientName: string, clientId: string) => {
    const clientApps = appointments.filter((app) => app.clientId === clientId);
    setSelectedClientHistory({ name: clientName, appointments: clientApps });
  };

  if (
    authLoading ||
    appointmentsLoading ||
    servicesLoading ||
    clientsLoading
  ) {
    return (
      <div className="min-h-screen bg-[#070708] text-white flex flex-col items-center justify-center space-y-3">
        <div className="w-8 h-8 border-3 border-amber-500 border-t-transparent rounded-full animate-spin" />
        <p className="text-xs font-semibold text-zinc-400 uppercase tracking-widest animate-pulse">
          Carregando painel de gestão...
        </p>
      </div>
    );
  }

  const todayStr = new Date().toISOString().split("T")[0];
  const todayAppointments = appointments.filter(
    (app) => typeof app.date === "string" && app.date.slice(0, 10) === todayStr
  );
  const activeServicesCount = services.filter((s) => s.active).length;
  const totalClientsCount = clients.length;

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
          <div className="flex items-center gap-3 group">
            <Image
              src={logoImg}
              alt="Corvelloni A Forja"
              width={150}
              height={50}
              className="h-10 md:h-12 w-auto object-contain transition-transform group-hover:scale-105"
            />
            <span className="hidden sm:inline-block px-3 py-1 bg-amber-500/10 border border-amber-500/30 rounded-full text-[10px] font-bold text-amber-400 uppercase tracking-wider">
              Painel de Gestão
            </span>
          </div>

          <div className="hidden md:flex items-center gap-4">
            <button
              type="button"
              onClick={() => setIsWorkLoadModalOpen(true)}
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-zinc-900/80 hover:bg-zinc-800 text-amber-400 border border-amber-500/30 text-xs font-bold uppercase transition-colors cursor-pointer"
            >
              <Clock className="w-4 h-4 text-amber-500" /> Horário
            </button>

            <button
              type="button"
              onClick={() => setIsTimeOffModalOpen(true)}
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-zinc-900/80 hover:bg-zinc-800 text-amber-400 border border-amber-500/30 text-xs font-bold uppercase transition-colors cursor-pointer"
            >
              <Ban className="w-4 h-4 text-amber-500" /> Folga
            </button>

            <button
              type="button"
              onClick={() => setIsServiceModalOpen(true)}
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-linear-to-r from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 text-white text-xs font-bold uppercase transition-all shadow-md shadow-amber-950/30 cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Serviço
            </button>

            <div className="relative ml-2" ref={dropdownRef}>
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
                    {user?.role || "BARBER"}
                  </p>
                  <p className="text-xs font-bold text-amber-400 truncate max-w-25">
                    {user?.name || "Barbeiro"}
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
                    Sessão Ativa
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
                Barbeiro: {user.name}
              </div>
            )}

            <button
              type="button"
              onClick={() => {
                setIsMenuOpen(false);
                setIsWorkLoadModalOpen(true);
              }}
              className="w-full py-3 bg-zinc-900 border border-zinc-800 text-amber-400 font-bold uppercase tracking-wider rounded-xl flex items-center justify-center gap-2 cursor-pointer text-xs"
            >
              <Clock size={16} /> Novo Horário
            </button>

            <button
              type="button"
              onClick={() => {
                setIsMenuOpen(false);
                setIsTimeOffModalOpen(true);
              }}
              className="w-full py-3 bg-zinc-900 border border-zinc-800 text-amber-400 font-bold uppercase tracking-wider rounded-xl flex items-center justify-center gap-2 cursor-pointer text-xs"
            >
              <Ban size={16} /> Cadastrar Folga
            </button>

            <button
              type="button"
              onClick={() => {
                setIsMenuOpen(false);
                setIsServiceModalOpen(true);
              }}
              className="w-full py-3.5 bg-amber-600 text-white font-bold uppercase tracking-wider rounded-xl shadow-lg shadow-amber-950/50 cursor-pointer text-xs flex items-center justify-center gap-2"
            >
              <Plus size={16} /> Novo Serviço
            </button>

            <Link
              href="/perfil"
              onClick={() => setIsMenuOpen(false)}
              className="w-full py-3 bg-zinc-900 border border-zinc-800 text-zinc-300 hover:text-white font-bold uppercase tracking-wider rounded-xl flex items-center justify-center gap-2 text-xs"
            >
              <UserIcon size={16} className="text-amber-400" /> Meu Perfil
            </Link>

            {user && (
              <button
                type="button"
                onClick={() => {
                  setIsMenuOpen(false);
                  signOut();
                }}
                className="w-full py-3 bg-red-500/10 border border-red-500/20 text-red-400 font-bold uppercase tracking-wider rounded-xl flex items-center justify-center gap-2 cursor-pointer text-xs mt-2"
              >
                <LogOut size={16} />
                Sair da Conta
              </button>
            )}
          </div>
        )}
      </nav>

      <main className="max-w-7xl mx-auto px-6 pt-32 pb-16 space-y-8">
        <div>
          <h1 className="text-2xl font-serif font-bold text-white">
            Gestão de Atendimentos
          </h1>
          <p className="text-xs text-zinc-400 mt-1">
            Consulte todos os agendamentos da barbearia e controle o fluxo de
            clientes.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
          <div className="p-6 rounded-2xl bg-[#121215] border border-zinc-800 space-y-2">
            <div className="flex items-center justify-between text-zinc-400">
              <span className="text-xs uppercase font-bold tracking-wider">
                Agendamentos Hoje
              </span>
              <Calendar className="w-5 h-5 text-amber-500" />
            </div>
            <p className="text-2xl font-bold text-white">
              {todayAppointments.length}
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-[#121215] border border-zinc-800 space-y-2">
            <div className="flex items-center justify-between text-zinc-400">
              <span className="text-xs uppercase font-bold tracking-wider">
                Clientes Cadastrados
              </span>
              <Users className="w-5 h-5 text-amber-500" />
            </div>
            <p className="text-2xl font-bold text-white">
              {totalClientsCount}
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-[#121215] border border-zinc-800 space-y-2">
            <div className="flex items-center justify-between text-zinc-400">
              <span className="text-xs uppercase font-bold tracking-wider">
                Serviços Ativos
              </span>
              <Scissors className="w-5 h-5 text-amber-500" />
            </div>
            <p className="text-2xl font-bold text-white">
              {activeServicesCount}
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-[#121215] border border-zinc-800 space-y-2">
            <div className="flex items-center justify-between text-zinc-400">
              <span className="text-xs uppercase font-bold tracking-wider">
                Expediente
              </span>
              <Clock className="w-5 h-5 text-amber-500" />
            </div>
            <p className="text-2xl font-bold text-white">Ativo</p>
          </div>
        </div>

        <div className="p-6 rounded-2xl bg-[#121215] border border-zinc-800 space-y-4">
          <h3 className="text-xs font-bold uppercase tracking-widest text-amber-500">
            Próximos Cortes e Atendimentos
          </h3>

          {appointments.length === 0 ? (
            <p className="text-xs text-zinc-500 py-6 text-center">
              Nenhum agendamento registrado na barbearia.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-zinc-800 text-[10px] uppercase font-bold text-zinc-400">
                    <th className="py-3 px-4">Cliente</th>
                    <th className="py-3 px-4">Serviço(s)</th>
                    <th className="py-3 px-4">Data / Hora</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800/60 text-xs">
                  {appointments.map((app) => {
                    const { dateLabel, timeLabel } = formatAppointmentDateTime(
                      app.date
                    );

                    return (
                      <tr
                        key={app.id}
                        className="hover:bg-zinc-900/40 transition-colors"
                      >
                        <td className="py-3 px-4">
                          <button
                            type="button"
                            onClick={() =>
                              handleOpenClientHistory(
                                app.client?.name || "Cliente",
                                app.clientId
                              )
                            }
                            className="text-left group cursor-pointer"
                          >
                            <p className="font-bold text-white group-hover:text-amber-400 transition-colors underline decoration-dotted underline-offset-4">
                              {app.client?.name || "Desconhecido"}
                            </p>
                            <p className="text-[10px] text-zinc-500">
                              {app.client?.phone || app.client?.email}
                            </p>
                          </button>
                        </td>
                        <td className="py-3 px-4 text-zinc-300">
                          {app.services?.map((s) => s.name).join(" + ") ||
                            "Serviço"}
                        </td>
                        <td className="py-3 px-4 font-medium text-amber-400">
                          {dateLabel} às {timeLabel}
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${
                              STATUS_BADGE_STYLES[app.status]
                            }`}
                          >
                            {app.status}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right space-x-2">
                          {app.status === "PENDING" && (
                            <button
                              type="button"
                              onClick={() =>
                                handleUpdateStatus(app.id, "CONFIRMED")
                              }
                              className="px-2.5 py-1 bg-blue-500/20 text-blue-400 hover:bg-blue-500/30 rounded-lg text-[10px] font-bold uppercase transition-colors cursor-pointer"
                              title="Confirmar"
                            >
                              Confirmar
                            </button>
                          )}
                          {app.status !== "FINISHED" &&
                            app.status !== "CANCELED" && (
                              <button
                                type="button"
                                onClick={() =>
                                  handleUpdateStatus(app.id, "FINISHED")
                                }
                                className="px-2.5 py-1 bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30 rounded-lg text-[10px] font-bold uppercase transition-colors cursor-pointer"
                                title="Concluir"
                              >
                                Concluir
                              </button>
                            )}
                          {app.status !== "CANCELED" && (
                            <button
                              type="button"
                              onClick={() =>
                                handleUpdateStatus(app.id, "CANCELED")
                              }
                              className="px-2.5 py-1 bg-red-500/20 text-red-400 hover:bg-red-500/30 rounded-lg text-[10px] font-bold uppercase transition-colors cursor-pointer"
                              title="Cancelar"
                            >
                              Cancelar
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>

      {isServiceModalOpen && (
        <NewServiceModal
          isOpen={isServiceModalOpen}
          onClose={() => setIsServiceModalOpen(false)}
          onSuccess={() => {
            refetchServices();
            setIsServiceModalOpen(false);
          }}
        />
      )}

      {isTimeOffModalOpen && user?.id && (
        <NewTimeOff
          barberId={user.id}
          isOpen={isTimeOffModalOpen}
          onClose={() => setIsTimeOffModalOpen(false)}
          onSuccess={() => {}}
        />
      )}

      {isWorkLoadModalOpen && user?.id && (
        <NewWorkLoadModal
          isOpen={isWorkLoadModalOpen}
          onClose={() => setIsWorkLoadModalOpen(false)}
          barberId={user.id}
          onSuccess={() => {}}
        />
      )}

      {selectedClientHistory && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#121215] border border-zinc-800 rounded-3xl p-6 w-full max-w-lg space-y-6 shadow-2xl relative animate-in fade-in zoom-in duration-200">
            <button
              type="button"
              onClick={() => setSelectedClientHistory(null)}
              className="absolute top-6 right-6 text-zinc-400 hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div>
              <h2 className="text-xl font-serif font-bold text-white flex items-center gap-2">
                <History className="w-5 h-5 text-amber-500" /> Histórico de:{" "}
                {selectedClientHistory.name}
              </h2>
              <p className="text-xs text-zinc-400 mt-1">
                Todos os agendamentos registrados para este cliente.
              </p>
            </div>

            <div className="max-h-80 overflow-y-auto space-y-3 pr-2">
              {selectedClientHistory.appointments.length === 0 ? (
                <p className="text-xs text-zinc-500 text-center py-8">
                  Nenhum atendimento registrado para este cliente.
                </p>
              ) : (
                selectedClientHistory.appointments.map((app) => {
                  const { dateLabel, timeLabel } = formatAppointmentDateTime(
                    app.date
                  );

                  return (
                    <div
                      key={app.id}
                      className="p-4 rounded-2xl bg-[#070708] border border-zinc-800 space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-white">
                          {app.services?.map((s) => s.name).join(" + ")}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase ${
                            STATUS_BADGE_STYLES[app.status]
                          }`}
                        >
                          {app.status}
                        </span>
                      </div>
                      <p className="text-xs text-amber-400/90 font-medium">
                        Data: {dateLabel} às {timeLabel}
                      </p>
                      <p className="text-[10px] text-zinc-500">
                        Barbeiro: {app.barber?.name}
                      </p>
                    </div>
                  );
                })
              )}
            </div>

            <button
              type="button"
              onClick={() => setSelectedClientHistory(null)}
              className="w-full py-3 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs font-bold uppercase transition-colors cursor-pointer"
            >
              Fechar
            </button>
          </div>
        </div>
      )}
    </div>
  );
}