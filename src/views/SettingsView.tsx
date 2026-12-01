import React, { useEffect, useState } from 'react';
import {
  EmailAuthProvider,
  reauthenticateWithCredential,
  reload,
  updateProfile,
  verifyBeforeUpdateEmail,
} from 'firebase/auth';
import { FirebaseError } from 'firebase/app';
import { useApp } from '../context/AppContext';
import { accountUsername, isLegacyAccountEmail, isValidEmail } from '../services/accountName';
import { firebaseAuth } from '../services/firebase';
import {
  User,
  Sun,
  Moon,
  Download,
  Trash2,
  ShieldAlert,
  CheckCircle2,
  LogOut,
} from 'lucide-react';
import { Modal } from '../components/Modal';

export const SettingsView: React.FC = () => {
  const {
    accountName,
    cloudStatus,
    hasLegacyData,
    importLegacyData,
    logout,
    settings,
    updateSettings,
    resetAllData,
    exportDataCSV,
    exportDataJSON,
    sessions,
    subjects,
  } = useApp();

  const [userName, setUserName] = useState<string>(settings.userName);
  const [dailyGoalMinutes, setDailyGoalMinutes] = useState<number>(settings.dailyGoalMinutes);
  const [showClearConfirm, setShowClearConfirm] = useState<boolean>(false);
  const [accountEmail, setAccountEmail] = useState(firebaseAuth?.currentUser?.email ?? null);
  const [newEmail, setNewEmail] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [sendingEmail, setSendingEmail] = useState(false);
  const [confirmationEmail, setConfirmationEmail] = useState('');
  const [emailError, setEmailError] = useState('');

  useEffect(() => {
    const user = firebaseAuth?.currentUser;
    if (!user || !isLegacyAccountEmail(user.email)) return;
    let active = true;
    const refreshEmail = async () => {
      try {
        await reload(user);
        if (active && firebaseAuth?.currentUser === user) setAccountEmail(user.email);
      } catch {
        // A later focus or sign-in can refresh the account after a network failure.
      }
    };
    void refreshEmail();
    window.addEventListener('focus', refreshEmail);
    return () => {
      active = false;
      window.removeEventListener('focus', refreshEmail);
    };
  }, []);

  const handleRegisterEmail = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const user = firebaseAuth?.currentUser;
    if (!user || sendingEmail) return;

    const email = newEmail.trim();
    setEmailError('');
    setConfirmationEmail('');
    if (!isValidEmail(email) || isLegacyAccountEmail(email)) {
      setEmailError('Informe um endereço de e-mail válido.');
      return;
    }

    setSendingEmail(true);
    try {
      await reload(user);
      const previousEmail = user.email;
      setAccountEmail(previousEmail);
      if (!previousEmail || !isLegacyAccountEmail(previousEmail) || firebaseAuth?.currentUser !== user) return;

      await reauthenticateWithCredential(user, EmailAuthProvider.credential(previousEmail, currentPassword));
      if (!user.displayName) await updateProfile(user, { displayName: accountUsername(previousEmail) });
      await verifyBeforeUpdateEmail(user, email);
      setConfirmationEmail(email);
    } catch (error) {
      const code = error instanceof FirebaseError ? error.code : '';
      switch (code) {
        case 'auth/invalid-credential':
        case 'auth/wrong-password':
          setEmailError('Confira sua senha atual e tente novamente.');
          break;
        case 'auth/email-already-in-use':
          setEmailError('Este e-mail já está cadastrado em outra conta.');
          break;
        case 'auth/too-many-requests':
          setEmailError('Muitas tentativas. Aguarde um pouco e tente novamente.');
          break;
        default:
          setEmailError('Não foi possível enviar a confirmação. Tente novamente.');
      }
    } finally {
      setCurrentPassword('');
      setSendingEmail(false);
    }
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (accountName === null && !userName.trim()) return;
    updateSettings({
      ...(accountName === null ? { userName: userName.trim() } : {}),
      dailyGoalMinutes: Math.max(1, dailyGoalMinutes),
    });
  };

  const handleToggleTheme = (theme: 'dark' | 'light') => {
    updateSettings({ theme });
  };

  const handleConfirmReset = () => {
    resetAllData();
    setShowClearConfirm(false);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <section className="rounded-3xl border border-[#383838] bg-[#222222] p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h3 className="text-base font-bold text-white">Minha conta</h3>
            {accountName === null ? (
              <p className="mt-2 text-sm text-slate-300">O login aguarda a configuração do Firebase. Seus estudos ficam neste navegador.</p>
            ) : <>
              <p className="mt-1 break-all text-sm text-slate-300">@{accountName}</p>
              <p role="status" className="mt-2 text-xs text-slate-400">
              {{
                loading: 'Carregando dados da conta...',
                saving: 'Aguardando confirmação na nuvem...',
                saved: 'Dados da conta atualizados.',
                error: 'A nuvem está indisponível. Suas alterações ficam neste navegador.',
              }[cloudStatus]}
              </p>
            </>}
          </div>
          {accountName !== null && <button type="button" onClick={() => void logout()} className="flex items-center gap-2 rounded-xl border border-neutral-700 px-4 py-2 text-sm font-medium text-white hover:bg-neutral-800">
            <LogOut aria-hidden="true" className="h-4 w-4" />
            Sair da conta
          </button>}
        </div>
        {accountName !== null && isLegacyAccountEmail(accountEmail) && (
          <form onSubmit={handleRegisterEmail} className="mt-4 space-y-3 border-t border-[#383838] pt-4">
            <div>
              <h4 className="text-sm font-semibold text-white">Cadastrar e-mail</h4>
              <p className="mt-1 text-sm text-slate-300">Após confirmar o endereço pelo link, use seu e-mail para entrar na conta e recuperar a senha.</p>
            </div>
            <label className="block text-sm text-slate-300">
              E-mail
              <input type="email" autoComplete="email" required maxLength={254} value={newEmail}
                onChange={(event) => setNewEmail(event.target.value)} disabled={sendingEmail}
                className="mt-1 block w-full rounded-xl border border-neutral-700 bg-[#1b1b1b] px-3 py-2 text-white" />
            </label>
            <label className="block text-sm text-slate-300">
              Senha atual
              <input type="password" autoComplete="current-password" required value={currentPassword}
                onChange={(event) => setCurrentPassword(event.target.value)} disabled={sendingEmail}
                className="mt-1 block w-full rounded-xl border border-neutral-700 bg-[#1b1b1b] px-3 py-2 text-white" />
            </label>
            <button type="submit" disabled={sendingEmail} className="rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-60">
              {sendingEmail ? 'Enviando…' : 'Enviar link de confirmação'}
            </button>
            {emailError && <p role="alert" className="text-sm text-red-300">{emailError}</p>}
            {confirmationEmail && <p role="status" className="break-all text-sm text-slate-300">Enviamos um link para {confirmationEmail}. Abra o link para concluir o cadastro.</p>}
          </form>
        )}
        {accountName !== null && accountEmail && !isLegacyAccountEmail(accountEmail) && (
          <p className="mt-4 break-all border-t border-[#383838] pt-4 text-sm text-slate-300">E-mail cadastrado <strong>{accountEmail}</strong></p>
        )}
        {hasLegacyData && (
          <div className="mt-4 border-t border-[#383838] pt-4">
            <p className="text-sm text-slate-300">Há estudos salvos neste navegador antes da criação de contas.</p>
            <button type="button" onClick={importLegacyData} className="mt-2 text-sm font-semibold text-brand-300 hover:underline">
              Importar estudos para esta conta
            </button>
          </div>
        )}
      </section>

      {/* Profile & Name Card */}
      <div className="p-6 rounded-3xl bg-[#222222] border border-[#383838]">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-9 h-9 rounded-xl bg-brand-500/10 text-brand-400 flex items-center justify-center">
            <User className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white tracking-tight">Perfil do Usuário</h3>
            <p className="text-xs text-slate-400">Nome exibido no dashboard e meta diária de estudo</p>
          </div>
        </div>

        <form onSubmit={handleSaveProfile} className="space-y-4">
          <div>
            <label htmlFor="profile-name" className="block text-xs font-semibold text-slate-300 mb-1.5">
              {accountName === null ? 'Nome ou Apelido' : 'Nome de usuário da conta'}
            </label>
            <input
              id="profile-name"
              type="text"
              value={accountName ?? userName}
              readOnly={accountName !== null}
              onChange={(e) => setUserName(e.target.value)}
              required
              placeholder="Seu nome"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#2c2c2c] border border-[#414141] text-sm text-white focus:outline-none focus:border-brand-500"
            />
          </div>

          <div>
            <label htmlFor="settings-daily-goal" className="block text-xs font-semibold text-slate-300 mb-1.5">
              Meta Diária Padrão (Minutos)
            </label>
            <input id="settings-daily-goal"
              type="number"
              min={10}
              max={1440}
              value={dailyGoalMinutes}
              onChange={(e) => setDailyGoalMinutes(parseInt(e.target.value) || 0)}
              required
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#2c2c2c] border border-[#414141] text-sm text-white focus:outline-none focus:border-brand-500"
            />
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl button-primary font-bold text-xs shadow-sm transition-all"
            >
              Salvar Alterações
            </button>
          </div>
        </form>
      </div>

      {/* Theme Selection */}
      <div className="p-6 rounded-3xl bg-[#222222] border border-[#383838]">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-9 h-9 rounded-xl bg-brand-500/10 text-brand-400 flex items-center justify-center">
            {settings.theme === 'dark' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
          </div>
          <div>
            <h3 className="text-base font-bold text-white tracking-tight">Tema & Visual</h3>
            <p className="text-xs text-slate-400">Escolha a aparência da interface</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => handleToggleTheme('dark')}
            className={`p-4 rounded-2xl border text-left flex items-center justify-between transition-all ${
              settings.theme === 'dark'
                ? 'button-secondary-active shadow-sm'
                : 'bg-[#2c2c2c] border-[#414141] text-slate-400 hover:text-white'
            }`}
          >
            <div className="flex items-center gap-3">
              <Moon className="w-5 h-5 text-brand-400" />
              <div>
                <p className="text-xs font-bold text-white">Modo Escuro (Padrão)</p>
                <p className="text-[11px] text-slate-400">Minimalista escuro com destaque violeta</p>
              </div>
            </div>
            {settings.theme === 'dark' && <CheckCircle2 className="w-4 h-4 text-brand-400" />}
          </button>

          <button
            type="button"
            onClick={() => handleToggleTheme('light')}
            className={`p-4 rounded-2xl border text-left flex items-center justify-between transition-all ${
              settings.theme === 'light'
                ? 'button-secondary-active shadow-sm'
                : 'bg-[#2c2c2c] border-[#414141] text-slate-400 hover:text-white'
            }`}
          >
            <div className="flex items-center gap-3">
              <Sun className="w-5 h-5 text-amber-400" />
              <div>
                <p className="text-xs font-bold text-white">Modo Claro</p>
                <p className="text-[11px] text-slate-400">Visual iluminado para ambientes abertos</p>
              </div>
            </div>
            {settings.theme === 'light' && <CheckCircle2 className="w-4 h-4 text-brand-400" />}
          </button>
        </div>
      </div>

      {/* Export & Backup */}
      <div className="p-6 rounded-3xl bg-[#222222] border border-[#383838]">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
            <Download className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white tracking-tight">Exportação & Backup</h3>
            <p className="text-xs text-slate-400">
              Faça backup completo das suas sessões e matérias
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="p-4 rounded-2xl bg-[#2c2c2c] border border-[#414141] flex flex-col justify-between">
            <div>
              <p className="text-xs font-bold text-white">Planilha CSV</p>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Compatível com Excel, Numbers e Google Planilhas.
              </p>
            </div>
            <button
              onClick={exportDataCSV}
              className="mt-4 flex items-center justify-center gap-2 py-2 rounded-xl bg-[#343434] hover:bg-[#414141] text-white text-xs font-semibold transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Baixar CSV</span>
            </button>
          </div>

          <div className="p-4 rounded-2xl bg-[#2c2c2c] border border-[#414141] flex flex-col justify-between">
            <div>
              <p className="text-xs font-bold text-white">Backup Completo JSON</p>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Exporta matérias, sessões e preferências.
              </p>
            </div>
            <button
              onClick={exportDataJSON}
              className="mt-4 flex items-center justify-center gap-2 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-sm transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Baixar JSON</span>
            </button>
          </div>
        </div>
      </div>

      {/* Danger Zone: Clear Data */}
      <div className="p-6 rounded-3xl bg-[#191114] border border-rose-500/20">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-9 h-9 rounded-xl bg-rose-500/10 text-rose-400 flex items-center justify-center">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-rose-300 tracking-tight">Zona Crítica</h3>
            <p className="text-xs text-rose-400/80">Limpeza de dados de estudo</p>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-[#201317] border border-rose-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold text-white">Restaurar APREVO de Fábrica</p>
            <p className="text-[11px] text-rose-300/80 mt-0.5">
              Remove as sessões e matérias e restaura as preferências padrão.
            </p>
          </div>

          <button
            onClick={() => setShowClearConfirm(true)}
            className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-semibold text-xs transition-all"
          >
            <Trash2 className="w-4 h-4" />
            <span>Limpar Dados</span>
          </button>
        </div>
      </div>

      {/* Confirmation Modal */}
      <Modal
        isOpen={showClearConfirm}
        onClose={() => setShowClearConfirm(false)}
        title="Confirmar Limpeza de Dados"
        description={accountName === null
          ? 'Esta ação remove as sessões e matérias deste navegador e restaura as preferências padrão.'
          : 'Esta ação remove as sessões e matérias da conta em todos os dispositivos e restaura as preferências padrão.'}
        maxWidth="max-w-md"
      >
        <div className="pt-2 flex items-center justify-end gap-3">
          <button
            onClick={() => setShowClearConfirm(false)}
            className="px-4 py-2 rounded-xl bg-[#303030] hover:bg-[#3c3c3c] text-slate-300 text-xs font-medium"
          >
            Cancelar
          </button>
          <button
            onClick={handleConfirmReset}
            className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold"
          >
            Sim, Limpar Tudo
          </button>
        </div>
      </Modal>
    </div>
  );
};
