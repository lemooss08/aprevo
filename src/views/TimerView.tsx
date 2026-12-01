import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { getSubjectColorName } from '../services/storage';
import {
  Play,
  Pause,
  Clock,
  BookOpen,
  CheckCircle2,
} from 'lucide-react';
import { formatSecondsToHMS, formatSecondsToHuman, formatTimeBR, isSameDay } from '../utils/formatters';

export const TimerView: React.FC = () => {
  const {
    subjects,
    sessions,
    activeTimer,
    timerSeconds,
    isTimerRunning,
    startTimer,
    pauseTimer,
    resumeTimer,
    finishTimer,
    discardTimer,
    setActiveTab,
  } = useApp();

  // Local form state for starting a session
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>(() => subjects[0]?.id || '');
  const [topic, setTopic] = useState<string>('');
  const [notes, setNotes] = useState<string>('');
  const [showDiscardConfirm, setShowDiscardConfirm] = useState<boolean>(false);

  const activeSubject = subjects.find((s) => s.id === activeTimer?.subjectId);
  const selectedSubject = subjects.find(subject => subject.id === selectedSubjectId);

  // Today sessions for inspiration
  const todaySessions = sessions.filter((s) => isSameDay(new Date(s.startedAt), new Date()));
  const todayTotalSeconds = todaySessions.reduce((acc, s) => acc + s.durationSeconds, 0);

  const handleStart = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSubjectId) return;
    const ok = startTimer(selectedSubjectId, topic, notes);
    if (ok) {
      setTopic('');
      setNotes('');
    }
  };

  const handleFinish = () => {
    finishTimer();
    setShowDiscardConfirm(false);
  };

  const handleConfirmDiscard = () => {
    discardTimer();
    setShowDiscardConfirm(false);
  };

  const applyPreset = (presetName: string) => {
    if (!topic.trim()) {
      setTopic(presetName);
    } else {
      setTopic((prev) => `${prev} • ${presetName}`);
    }
  };

  const card = 'min-w-0 rounded-2xl border border-[var(--border-main)] bg-[var(--surface-card)] p-5 sm:p-6';
  const heading = 'flex items-center gap-3 text-xl font-bold tracking-tight';
  const field = 'w-full min-w-0 rounded-xl border border-[var(--border-main)] bg-[var(--surface-muted)] px-3 py-2.5 text-sm';
  const row = 'grid gap-2 sm:grid-cols-[8rem_minmax(0,1fr)] sm:items-baseline';
  const button = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold';
  const primary = button + ' bg-indigo-600 text-[#fff] hover:bg-indigo-700 disabled:opacity-50';
  const secondary = button + ' border border-[var(--border-main)] hover:bg-[var(--surface-muted)]';

  return (
    <div className="space-y-5 text-[var(--text-primary)]">
      <div className={activeTimer ? '' : 'grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]'}>
        <section className={card + ' flex flex-col bg-[radial-gradient(ellipse_at_center,rgba(139,92,246,0.09),transparent_72%)]'}>
          <h2 className={heading}><Clock className="text-violet-500" />Cronômetro</h2>
          <div className="flex min-h-32 flex-1 flex-col items-center justify-center gap-3 py-4 text-center sm:min-h-48 sm:gap-4 sm:py-6">
            <p role="timer" aria-label="Tempo decorrido" className="text-[clamp(2.4rem,4.5vw,5rem)] font-bold leading-none tracking-tight tabular-nums">
              {formatSecondsToHMS(timerSeconds)}
            </p>
            <span className="rounded-full bg-[var(--surface-muted)] px-3.5 py-1.5 text-sm">
              {activeTimer ? (isTimerRunning ? 'Sessão em andamento' : 'Cronômetro pausado') : 'Pronto para iniciar'}
            </span>
            {activeTimer && <div className="max-w-full break-words">
              <p className="font-semibold">{activeTimer.topic}</p>
              <p className="text-sm text-[var(--text-secondary)]">{activeSubject?.name}</p>
              {activeTimer.notes && <p className="mt-1 text-sm">{activeTimer.notes}</p>}
            </div>}
          </div>
          {activeTimer && <div className="flex flex-wrap justify-center gap-2">
            <button className={secondary} onClick={isTimerRunning ? pauseTimer : resumeTimer}>
              {isTimerRunning ? <Pause size={18} /> : <Play size={18} />}{isTimerRunning ? 'Pausar' : 'Continuar'}
            </button>
            <button className={primary} onClick={handleFinish}><CheckCircle2 size={18} />Finalizar e salvar</button>
            <button className={secondary} onClick={() => setShowDiscardConfirm(true)}>Descartar</button>
          </div>}
          {activeTimer && showDiscardConfirm && <div className="mt-4 rounded-xl border border-rose-400/50 p-4 text-center">
            <p className="mb-2 text-sm">Descartar esta sessão? O tempo decorrido não será salvo.</p>
            <button className={secondary} onClick={() => setShowDiscardConfirm(false)}>Voltar</button>
            <button className={button + ' text-rose-700 dark:text-rose-300'} onClick={handleConfirmDiscard}>Sim, descartar</button>
          </div>}
        </section>
        {!activeTimer && <section className={card}>
          <h2 className={heading}><Play className="text-violet-500" />Nova sessão de foco</h2>
          {subjects.length === 0 ? <div className="mt-5 space-y-4">
            <p className="text-sm text-[var(--text-secondary)]">Cadastre uma matéria para iniciar sua primeira sessão.</p>
            <button className={primary} onClick={() => setActiveTab('subjects')}>Cadastrar matéria</button>
          </div> : <form onSubmit={handleStart} className="mt-5 space-y-4">
            <div className="flex flex-wrap gap-2">
              {['Pomodoro (25m)', 'Deep Work (50m)', 'Ultra Focus (90m)'].map(preset => (
                <button type="button" key={preset} className={secondary + ' flex-auto'} onClick={() => applyPreset(preset.startsWith('Pomodoro') ? 'Técnica ' + preset : preset)}>{preset}</button>
              ))}
            </div>
            <div className={row}>
              <label htmlFor="timer-subject">Matéria</label>
              <div className="min-w-0">
              <select id="timer-subject" aria-describedby="timer-subject-color" className={field} value={selectedSubjectId} required onChange={e => setSelectedSubjectId(e.target.value)}>
                {subjects.map(subject => <option key={subject.id} value={subject.id}>{subject.name}</option>)}
              </select>
              {selectedSubject && <p id="timer-subject-color" aria-live="polite" className="mt-1.5 flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                <span aria-hidden="true" className="h-3 w-3 rounded-full border border-current" style={{ backgroundColor: selectedSubject.color }} />
                Cor da matéria: {getSubjectColorName(selectedSubject.color)}
              </p>}
              </div>
            </div>
            <div className={row}>
              <label htmlFor="timer-topic">Conteúdo ou assunto</label>
              <input id="timer-topic" className={field} value={topic} required onChange={e => setTopic(e.target.value)} placeholder="O que você vai estudar?" />
            </div>
            <div className={row}>
              <label htmlFor="timer-notes">Observações <span className="text-sm">(opcional)</span></label>
              <textarea id="timer-notes" rows={3} className={field} value={notes} onChange={e => setNotes(e.target.value)} />
            </div>
            <button type="submit" className={primary + ' w-full'} disabled={!topic.trim()}><Play size={18} />Iniciar sessão</button>
          </form>}
        </section>}
      </div>
      <section className={card}>
        <h2 className={heading}><BookOpen className="text-violet-500" />Sessões realizadas hoje</h2>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">{formatSecondsToHuman(todayTotalSeconds)} em {todaySessions.length} {todaySessions.length === 1 ? 'sessão' : 'sessões'}</p>
        {todaySessions.length === 0 ? <p className="mt-5 text-sm text-[var(--text-secondary)]">Nenhuma sessão finalizada hoje.</p> :
          <table className="mt-5 w-full table-fixed text-left text-xs sm:text-sm">
            <thead className="border-b border-[var(--border-main)] text-[var(--text-secondary)]"><tr>
              <th className="w-1/2 pb-2 pr-3 sm:pr-6">Conteúdo / Assunto</th><th className="pb-2">Matéria</th><th className="pb-2 text-right">Duração</th>
            </tr></thead>
            <tbody>{todaySessions.map(session => {
              const subject = subjects.find(item => item.id === session.subjectId);
              return (
              <tr key={session.id} className="border-b border-[var(--border-main)] last:border-0">
                <td className="break-words py-3 pr-3 font-semibold sm:pr-6">
                  {session.topic}
                  {session.notes?.trim() && (
                    <p className="mt-1 whitespace-pre-wrap text-sm font-normal text-[var(--text-secondary)]">
                      <span className="font-medium">Observação: </span>{session.notes.trim()}
                    </p>
                  )}
                  <small className="block font-normal text-[var(--text-secondary)]">{formatTimeBR(session.startedAt)} até {formatTimeBR(session.endedAt)}</small>
                </td>
                <td className="break-words pr-2">
                  {subject?.name || 'Geral'}
                  {subject?.color && (
                    <span className="mt-1 flex items-center gap-1.5 text-xs text-[var(--text-secondary)]">
                      <span aria-hidden="true" className="h-3 w-3 shrink-0 rounded-full border border-current" style={{ backgroundColor: subject.color }} />
                      <span><span className="sr-only">Cor da matéria: </span>{getSubjectColorName(subject.color)}</span>
                    </span>
                  )}
                </td>
                <td className="text-right tabular-nums">{formatSecondsToHuman(session.durationSeconds)}</td>
              </tr>
              );
            })}</tbody>
          </table>}
      </section>
    </div>
  );
};
