import React from 'react';
import { useApp } from '../context/AppContext';
import {
  Clock,
  Calendar as CalendarIcon,
  GraduationCap, Pencil, ChartColumn, Trophy, Play, ArrowUpRight, BookOpen, FolderKanban,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LabelList,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import {
  formatSecondsToHuman,
  formatSecondsToHMS,
  formatDateBR,
  isSameDay,
  getStartOfWeek,
} from '../utils/formatters';

interface DashboardViewProps {
  onOpenNewStudy: () => void;
}

const cardClass = 'min-w-0 rounded-2xl border border-[var(--border-main)] bg-[var(--surface-card)] p-5';
const metricLabel = 'flex items-center gap-2.5 text-sm font-medium [&>svg]:shrink-0 [&>svg]:text-violet-600 dark:[&>svg]:text-violet-300';

export const DashboardView: React.FC<DashboardViewProps> = ({ onOpenNewStudy }) => {
  const { sessions, subjects, settings, accountName, setActiveTab } = useApp();

  const now = new Date();
  const startOfWeek = getStartOfWeek(now);

  // Today stats
  const todaySessions = sessions.filter((s) => isSameDay(new Date(s.startedAt), now));
  const todaySeconds = todaySessions.reduce((acc, curr) => acc + curr.durationSeconds, 0);

  // Week stats
  const weekSessions = sessions.filter((s) => new Date(s.startedAt) >= startOfWeek);
  const weekSeconds = weekSessions.reduce((acc, curr) => acc + curr.durationSeconds, 0);

  // Total stats
  const totalSeconds = sessions.reduce((acc, curr) => acc + curr.durationSeconds, 0);

  // Daily Goal calculation
  const dailyGoalSeconds = settings.dailyGoalMinutes * 60;
  const goalPercentage = dailyGoalSeconds > 0 ? Math.min(100, Math.round((todaySeconds / dailyGoalSeconds) * 100)) : 0;

  // 7-day chart data
  const last7DaysData = Array.from({ length: 7 }).map((_, index) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - index));
    d.setHours(0, 0, 0, 0);

    const dayName = new Intl.DateTimeFormat('pt-BR', { weekday: 'short' }).format(d);
    const dayDate = `${d.getDate()}/${d.getMonth() + 1}`;

    const daySessions = sessions.filter((s) => isSameDay(new Date(s.startedAt), d));
    const daySec = daySessions.reduce((acc, s) => acc + s.durationSeconds, 0);
    const dayHours = Number((daySec / 3600).toFixed(2));

    return {
      name: `${dayName[0].toUpperCase() + dayName.slice(1, 3)} (${dayDate})`,
      shortName: index === 6 ? 'Hoje' : dayName.slice(0, 3),
      horas: dayHours,
      minutos: Math.round(daySec / 60),
    };
  });

  // Top Subject
  const topSubject = (() => {
    const map = new Map<string, number>();
    sessions.forEach((s) => map.set(s.subjectId, (map.get(s.subjectId) || 0) + s.durationSeconds));
    let bestId = '';
    let maxSec = 0;
    map.forEach((sec, id) => {
      if (sec > maxSec) {
        maxSec = sec;
        bestId = id;
      }
    });
    const sub = subjects.find((s) => s.id === bestId);
    return sub?.name || 'Nenhuma';
  })();

  // Recent 5 sessions
  const recentSessions = [...sessions]
    .sort((a, b) => new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime())
    .slice(0, 5);

  const getSubject = (id: string) => subjects.find((s) => s.id === id);

  return (
    <div className="space-y-6">
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-violet-400/30 bg-gradient-to-r from-violet-50 to-indigo-50 px-5 py-5 dark:from-[#27252e] dark:to-[#28243c]">
        <h2 className="flex min-w-0 items-center gap-3 text-xl font-bold tracking-tight sm:text-2xl">
          <GraduationCap className="h-8 w-8 shrink-0 text-violet-600 dark:text-violet-300" />
          <span className="break-words min-w-0">Bem-vindo, {accountName ?? settings.userName}!</span>
        </h2>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => setActiveTab('timer')} className="flex min-h-11 items-center gap-2 rounded-xl bg-indigo-600 px-5 text-sm font-bold text-[#fff] hover:bg-indigo-700">
            <Play size={17} fill="currentColor" /> Cronômetro
          </button>
          <button onClick={onOpenNewStudy} className="flex min-h-11 items-center gap-2 rounded-xl border border-violet-400 px-4 text-sm font-semibold hover:bg-violet-500/10">
            <Pencil size={16} /> Registrar
          </button>
        </div>
      </section>

      {/* Onboarding Callout if 0 subjects */}
      {subjects.length === 0 && (
        <div className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-[#262626] border border-brand-500/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-glow-sm">
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-brand-500/20 text-brand-300 flex items-center justify-center shrink-0">
              <FolderKanban className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white">Cadastre sua primeira matéria</h4>
              <p className="text-xs text-slate-400 mt-0.5">
                Para começar a registrar seus tempos e usar o cronômetro, crie as disciplinas que você está estudando.
              </p>
            </div>
          </div>
          <button
            onClick={() => setActiveTab('subjects')}
            className="px-4 py-2.5 rounded-xl button-primary text-xs font-bold transition-all shadow-sm whitespace-nowrap active:scale-[0.98]"
          >
            + Criar Primeira Matéria
          </button>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 max-sm:[&>section:first-child]:col-span-2 max-sm:[&>section:last-child]:col-span-2 xl:grid-cols-[1.65fr_1fr_1fr_1fr]">
        <section className={cardClass}>
          <h3 className={metricLabel}><Clock size={20} />Tempo hoje</h3>
          <p className="mt-3 text-4xl font-bold tracking-tight tabular-nums">{formatSecondsToHMS(todaySeconds)}</p>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-1 text-sm text-[var(--text-secondary)]">
            <span>Meta diária: {formatSecondsToHuman(todaySeconds)} de {formatSecondsToHuman(dailyGoalSeconds)}</span>
            <b>{goalPercentage}%</b>
          </div>
          <div role="progressbar" aria-label="Meta diária" aria-valuenow={goalPercentage} aria-valuemin={0} aria-valuemax={100} className="mt-2 h-2.5 overflow-hidden rounded-full bg-[var(--surface-muted)]">
            <div className="h-full rounded-full bg-violet-500 dark:bg-violet-400" style={{ width: `${goalPercentage}%` }} />
          </div>
        </section>
        {[
          { label: 'Esta semana', value: formatSecondsToHuman(weekSeconds), icon: CalendarIcon },
          { label: 'Total de horas', value: `${(totalSeconds / 3600).toLocaleString('pt-BR', { maximumFractionDigits: 1 })}h`, icon: ChartColumn },
          { label: 'Disciplina líder', value: topSubject, icon: Trophy },
        ].map(({ label, value, icon: Icon }) => (
          <section key={label} className={cardClass}>
            <h3 className={metricLabel}><Icon size={20} />{label}</h3>
            <p className="mt-5 break-words text-2xl font-bold tracking-tight">{value}</p>
          </section>
        ))}
      </div>

      {/* 2-Columns: Chart 7 Days + Recent Activity */}
      <div className="grid grid-cols-1 xl:grid-cols-[3fr_2fr] gap-4">
        {/* Left Column: Chart */}
        <div className="min-w-0 p-5 rounded-2xl bg-[#222222] border border-[#383838] flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-white">Tempo de estudo</h3>
              <p className="text-xs text-slate-400">Últimos 7 dias</p>
            </div>
            <button
              onClick={() => setActiveTab('stats')}
              className="text-xs font-medium text-brand-400 hover:text-brand-300 flex items-center gap-1"
            >
              Ver estatísticas
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={last7DaysData} margin={{ top: 22, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="aprevoGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#a78bfa" />
                    <stop offset="100%" stopColor="#8b5cf6" />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#323232" vertical={false} />
                <XAxis
                  dataKey="shortName"
                  stroke="#64748b"
                  fontSize={12}
                  tickLine={false}
                  axisLine={{ stroke: '#383838' }}
                />
                <YAxis
                  stroke="#64748b"
                  fontSize={12}
                  tickLine={false}
                  axisLine={{ stroke: '#383838' }}
                  tickFormatter={(val) => `${val}h`}
                />
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0].payload;
                      return (
                        <div className="p-3 bg-[#1e1e1e] border border-[#383838] rounded-xl text-xs">
                          <p className="font-semibold text-white mb-1">{data.name}</p>
                          <p className="text-brand-300 font-mono font-medium">
                            {data.horas}h ({data.minutos} min)
                          </p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Bar
                  dataKey="horas"
                  fill="url(#aprevoGradient)"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={52}
                >
                  <LabelList dataKey="minutos" position="top" fontSize={11} fill="var(--text-secondary)"
                    formatter={(minutes: number) => minutes > 0 ? formatSecondsToHuman(minutes * 60) : ''} />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right Column: Recent Activities */}
        <div className="p-6 rounded-2xl bg-[#222222] border border-[#383838] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-white">Atividades recentes</h3>
              <button
                onClick={() => setActiveTab('studies')}
                className="text-xs font-medium text-brand-400 hover:text-brand-300 flex items-center gap-1"
              >
                Ver todos
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {recentSessions.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-xs text-slate-500">Nenhuma sessão registrada ainda.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {recentSessions.map((session) => {
                  const sub = getSubject(session.subjectId);


                  return (
                    <div
                      key={session.id}
                      className="py-3 border-b border-[var(--border-main)] last:border-0 flex items-center gap-3"
                    >
                      <BookOpen size={22} className="shrink-0 text-violet-600 dark:text-violet-300" />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold text-white truncate">{session.topic}</p>
                        <p className="text-[11px] text-slate-400 truncate mt-0.5">
                          {sub?.name || 'Matéria geral'}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <span className="text-xs font-mono font-bold text-brand-300">
                          {formatSecondsToHuman(session.durationSeconds)}
                        </span>
                        <p className="text-[10px] text-slate-500 mt-0.5">
                          {formatDateBR(session.startedAt)}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="mt-4 pt-3 border-t border-[#383838] flex items-center gap-2">
            <button
              onClick={() => setActiveTab('calendar')}
              className="flex-1 py-2 rounded-xl bg-[#2c2c2c] hover:bg-[#343434] text-slate-300 text-xs font-medium text-center transition-colors border border-[#414141]"
            >
              Abrir Calendário
            </button>
            <button
              onClick={() => setActiveTab('timer')}
              className="flex-1 py-2 rounded-xl button-secondary text-xs font-semibold text-center transition-colors border"
            >
              Estudar Agora
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
