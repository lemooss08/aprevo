import React from 'react';
import { useApp } from '../context/AppContext';
import { ArrowUpRight, BookOpen } from 'lucide-react';
import './DashboardView.css';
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

export const DashboardView: React.FC<DashboardViewProps> = ({ onOpenNewStudy }) => {
  const { sessions, subjects, settings, setActiveTab } = useApp();

  const now = new Date();
  const startOfWeek = getStartOfWeek(now);

  // Previous week start & end for comparison
  const prevWeekStart = new Date(startOfWeek);
  prevWeekStart.setDate(prevWeekStart.getDate() - 7);
  const prevWeekEnd = new Date(startOfWeek);

  // Today stats
  const todaySessions = sessions.filter((s) => isSameDay(new Date(s.startedAt), now));
  const todaySeconds = todaySessions.reduce((acc, curr) => acc + curr.durationSeconds, 0);

  // Week stats
  const weekSessions = sessions.filter((s) => new Date(s.startedAt) >= startOfWeek);
  const weekSeconds = weekSessions.reduce((acc, curr) => acc + curr.durationSeconds, 0);

  // Previous week stats for percentage comparison
  const prevWeekSessions = sessions.filter((s) => {
    const d = new Date(s.startedAt);
    return d >= prevWeekStart && d < prevWeekEnd;
  });
  const prevWeekSeconds = prevWeekSessions.reduce((acc, curr) => acc + curr.durationSeconds, 0);

  const weekGrowth = prevWeekSeconds > 0
    ? Math.round(((weekSeconds - prevWeekSeconds) / prevWeekSeconds) * 100)
    : weekSeconds > 0
    ? 100
    : 0;

  // Total stats
  const totalSeconds = sessions.reduce((acc, curr) => acc + curr.durationSeconds, 0);
  const totalSessionsCount = sessions.length;

  // Daily Goal calculation
  const dailyGoalSeconds = settings.dailyGoalMinutes * 60;
  const goalPercentage = dailyGoalSeconds > 0 ? Math.min(100, Math.round((todaySeconds / dailyGoalSeconds) * 100)) : 0;
  const goalMet = todaySeconds >= dailyGoalSeconds && dailyGoalSeconds > 0;

  // 7-day chart data
  const last7DaysData = Array.from({ length: 7 }).map((_, index) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - index));
    d.setHours(0, 0, 0, 0);

    const dayName = new Intl.DateTimeFormat('pt-BR', { weekday: 'short' }).format(d);
    const dayDate = `${d.getDate()}/${d.getMonth() + 1}`;

    const daySessions = sessions.filter((s) => isSameDay(new Date(s.startedAt), d));
    const daySec = daySessions.reduce((acc, s) => acc + s.durationSeconds, 0);

    return {
      name: `${dayName[0].toUpperCase() + dayName.slice(1, 3)} (${dayDate})`,
      shortName: dayName.slice(0, 3),
      seconds: daySec,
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
    return {
      name: sub?.name || 'Nenhuma',
      totalFormatted: formatSecondsToHuman(maxSec),
    };
  })();

  // Recent 5 sessions
  const recentSessions = [...sessions]
    .sort((a, b) => new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime())
    .slice(0, 5);

  const getSubject = (id: string) => subjects.find((s) => s.id === id);

  const chartMax = Math.max(1, ...last7DaysData.map(day => day.seconds));

  return (
    <div className="study-panel">
      <div className="study-panel-date">{now.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })}</div>
      <div className="study-panel-lead">
        <section>
          <h2>Tempo de estudo hoje</h2>
          <strong className="study-panel-clock">{formatSecondsToHMS(todaySeconds)}</strong>
          <div className="study-panel-goal">
            <span>{goalMet ? 'Meta diária concluída' : 'Meta diária'} · {formatSecondsToHuman(dailyGoalSeconds)}</span>
            <b>{goalPercentage}%</b>
          </div>
          <progress aria-label="Progresso da meta diária" max={100} value={goalPercentage} />
          <small>{todaySessions.length} {todaySessions.length === 1 ? 'sessão hoje' : 'sessões hoje'}</small>
        </section>
        <div className="study-panel-actions">
          <h3>{subjects.length ? 'Estudar agora' : 'Cadastre sua primeira matéria'}</h3>
          {!subjects.length && <p>Crie uma matéria para começar a registrar seus estudos.</p>}
          <button className="study-panel-primary" onClick={() => setActiveTab(subjects.length ? 'timer' : 'subjects')}>
            {subjects.length ? 'Abrir cronômetro' : 'Criar matéria'} <ArrowUpRight size={18} />
          </button>
          <button onClick={onOpenNewStudy}>Registrar estudo <BookOpen size={16} /></button>
        </div>
      </div>
      <dl className="study-panel-metrics">
        <div><dt>Esta semana</dt><dd>{formatSecondsToHuman(weekSeconds)}</dd><small>{weekSessions.length} {weekSessions.length === 1 ? 'sessão' : 'sessões'}{prevWeekSeconds > 0 && ` · ${weekGrowth > 0 ? '+' : ''}${weekGrowth}% em relação à semana anterior`}</small></div>
        <div><dt>Tempo acumulado</dt><dd>{formatSecondsToHuman(totalSeconds)}</dd><small>{totalSessionsCount} {totalSessionsCount === 1 ? 'sessão registrada' : 'sessões registradas'}</small></div>
        <div><dt>Matéria mais estudada</dt><dd>{topSubject.name}</dd><small>{topSubject.name === 'Nenhuma' ? 'Sem registros' : topSubject.totalFormatted}</small></div>
      </dl>
      <div className="study-panel-history">
        <section>
          <h3>Últimos sete dias</h3>
          <ul className="study-panel-chart" aria-label="Tempo de estudo por dia">{last7DaysData.map(day => (
            <li key={day.name} title={day.name}>
              <small>{formatSecondsToHuman(day.seconds)}</small>
              <div className="study-panel-track"><i style={{ height: `${100 * day.seconds / chartMax}%` }} /></div>
              <span>{day.shortName}</span>
            </li>
          ))}</ul>
          <button onClick={() => setActiveTab('stats')}>Ver estatísticas <ArrowUpRight size={15} /></button>
        </section>
        <section>
          <h3>Atividades recentes</h3>
          {recentSessions.length ? <ul className="study-panel-list">{recentSessions.map(session => (
            <li key={session.id}><div><b>{session.topic}</b><small>{getSubject(session.subjectId)?.name || 'Matéria geral'} · {formatDateBR(session.startedAt)}</small></div><strong>{formatSecondsToHuman(session.durationSeconds)}</strong></li>
          ))}</ul> : <p>Nenhuma sessão registrada ainda.</p>}
          <div className="study-panel-links"><button onClick={() => setActiveTab('studies')}>Ver estudos <ArrowUpRight size={15} /></button><button onClick={() => setActiveTab('calendar')}>Calendário <ArrowUpRight size={15} /></button></div>
        </section>
      </div>
    </div>
  );
};
