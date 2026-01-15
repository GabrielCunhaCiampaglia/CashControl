import React, { useState, useEffect } from 'react';
import {
  Wallet,
  CreditCard,
  Upload,
  Download,
  LogOut,
  User,
  Target,
  Shield,
  AlertTriangle,
  RefreshCw,
  Info,
  Check,
  Save,
  Trash2,
} from 'lucide-react';
import {
  doc,
  updateDoc,
  deleteDoc,
  collection,
  getDocs,
  writeBatch,
} from 'firebase/firestore';
import { db, appId } from '../../services/firebase';

export const SettingsTab = ({
  userKey,
  paydayConfig,
  setPaydayConfig,
  cardConfig,
  setCardConfig,
  exportCSV,
  handleFileUpload,
  recalculateBalance,
  logout,
  privacyMode,
  setPrivacyMode,
}) => {
  const [userName, setUserName] = useState('');
  const [savingsGoal, setSavingsGoal] = useState(0);
  const [loadingReset, setLoadingReset] = useState(false);
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    const storedName = localStorage.getItem(`user_name_${userKey}`);
    const storedGoal = localStorage.getItem(`user_goal_${userKey}`);
    if (storedName) setUserName(storedName);
    if (storedGoal) setSavingsGoal(parseFloat(storedGoal));
  }, [userKey]);

  const savePreferences = () => {
    localStorage.setItem(`user_name_${userKey}`, userName);
    localStorage.setItem(`user_goal_${userKey}`, savingsGoal);
    setFeedback('Salvo com sucesso!');
    setTimeout(() => setFeedback(''), 2000);
  };

  const handleResetAccount = async () => {
    if (!confirm('TEM CERTEZA? Isso apagará TUDO para sempre.')) return;
    setLoadingReset(true);
    try {
      const batch = writeBatch(db);
      const basePath = ['artifacts', appId, 'public', 'data'];
      const cols = [`trans_${userKey}`, `inst_${userKey}`, `sched_${userKey}`];
      for (const colName of cols) {
        const q = collection(db, ...basePath, colName);
        const snapshot = await getDocs(q);
        snapshot.forEach((doc) => batch.delete(doc.ref));
      }
      const settingsRef = doc(db, ...basePath, `settings_${userKey}`, 'main');
      batch.update(settingsRef, { balance: 0 });
      await batch.commit();
      alert('Conta zerada. O app será reiniciado.');
      window.location.reload();
    } catch (e) {
      console.error(e);
      alert('Erro ao zerar conta.');
    } finally {
      setLoadingReset(false);
    }
  };

  const safePayday = paydayConfig || { type: 'last_day', value: 30 };
  const safeCard = cardConfig || { closingDay: 1, dueDay: 10 };

  const updatePayday = async (newType, value = null) => {
    const newVal = value !== null ? value : safePayday.value;
    const newConfig = { type: newType, value: newVal };
    setPaydayConfig(newConfig);
    try {
      await updateDoc(
        doc(
          db,
          'artifacts',
          appId,
          'public',
          'data',
          `settings_${userKey}`,
          'main'
        ),
        { paydayConfig: newConfig }
      );
    } catch (e) {}
  };

  const updateCard = async (field, value) => {
    const newConfig = { ...safeCard, [field]: value };
    setCardConfig(newConfig);
    try {
      await updateDoc(
        doc(
          db,
          'artifacts',
          appId,
          'public',
          'data',
          `settings_${userKey}`,
          'main'
        ),
        { cardConfig: newConfig }
      );
    } catch (e) {}
  };

  return (
    <div className="space-y-8 animate-in slide-in-from-right-4 max-w-5xl mx-auto pb-10 font-sans text-white">
      {/* HEADER */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-3xl font-black tracking-tight">Ajustes</h2>
          <p className="text-slate-500 font-medium">
            Personalize sua experiência.
          </p>
        </div>
        {feedback && (
          <div className="bg-emerald-900/30 text-emerald-400 px-4 py-2 rounded-xl font-bold flex items-center gap-2 animate-in fade-in slide-in-from-top-2 border border-emerald-500/30">
            <Check size={18} /> {feedback}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* 1. PERFIL E VISUAL */}
        <div className="bg-slate-800 p-6 rounded-[2rem] border border-slate-700 shadow-sm space-y-6">
          <div className="flex items-center gap-3 border-b border-slate-700 pb-4">
            <div className="p-2 bg-indigo-500/20 text-indigo-400 rounded-xl">
              <User size={20} />
            </div>
            <h3 className="font-bold text-slate-200">Perfil & Preferências</h3>
          </div>

          <div className="space-y-5">
            <div>
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider mb-2 block">
                Nome de Exibição
              </label>
              <input
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                placeholder="Ex: Seu Nome"
                className="w-full bg-slate-900 p-4 rounded-xl font-bold outline-none focus:ring-2 focus:ring-indigo-500 border-2 border-transparent transition-all text-white placeholder:text-slate-600"
              />
            </div>

            <div>
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider mb-2 block flex items-center gap-2">
                <Target size={12} /> Meta Mensal
              </label>
              <div className="relative">
                <span className="absolute left-4 top-4 text-slate-400 font-bold">
                  R$
                </span>
                <input
                  type="number"
                  value={savingsGoal}
                  onChange={(e) => setSavingsGoal(e.target.value)}
                  className="w-full bg-slate-900 p-4 pl-10 rounded-xl font-bold outline-none focus:ring-2 focus:ring-emerald-500 border-2 border-transparent transition-all text-white"
                />
              </div>
            </div>

            <button
              onClick={savePreferences}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white p-4 rounded-xl font-bold text-sm transition-transform active:scale-95 flex items-center justify-center gap-2 shadow-lg shadow-indigo-900/50"
            >
              <Save size={18} /> Salvar Alterações
            </button>
          </div>
        </div>

        {/* 2. CICLO FINANCEIRO */}
        <div className="bg-slate-800 p-6 rounded-[2rem] border border-slate-700 shadow-sm space-y-6">
          <div className="flex items-center gap-3 border-b border-slate-700 pb-4">
            <div className="p-2 bg-emerald-500/20 text-emerald-400 rounded-xl">
              <Wallet size={20} />
            </div>
            <h3 className="font-bold text-slate-200">Ciclo Financeiro</h3>
          </div>

          <div className="space-y-4">
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider mb-2">
                Início do Mês
              </p>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'business_5', label: '5º Dia Útil' },
                  { id: 'fixed', label: 'Dia Fixo' },
                  { id: 'last_day', label: 'Fim do Mês' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    onClick={() => updatePayday(opt.id)}
                    className={`p-3 rounded-xl border-2 font-bold text-[10px] uppercase transition-all ${
                      safePayday.type === opt.id
                        ? 'border-emerald-500 bg-emerald-500 text-white'
                        : 'border-slate-700 text-slate-400 hover:border-slate-600'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              {safePayday.type === 'fixed' && (
                <input
                  type="number"
                  min="1"
                  max="31"
                  placeholder="Dia"
                  value={safePayday.value || ''}
                  onChange={(e) =>
                    updatePayday('fixed', parseInt(e.target.value))
                  }
                  className="mt-2 w-full bg-slate-900 p-3 rounded-xl font-bold outline-none text-center border-2 border-transparent focus:border-emerald-500 text-white"
                />
              )}
            </div>

            <div className="pt-2 border-t border-slate-700">
              <div className="flex items-center gap-2 mb-3">
                <CreditCard size={14} className="text-slate-400" />
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider">
                  Datas do Cartão
                </p>
              </div>
              <div className="flex gap-4">
                <div className="flex-1">
                  <label className="text-[10px] font-bold text-slate-400 block mb-1">
                    Fechamento
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="31"
                    value={safeCard.closingDay || ''}
                    onChange={(e) =>
                      updateCard('closingDay', parseInt(e.target.value))
                    }
                    className="w-full bg-slate-900 p-3 rounded-xl font-bold outline-none text-center border-2 border-transparent focus:border-indigo-500 text-white"
                  />
                </div>
                <div className="flex-1">
                  <label className="text-[10px] font-bold text-slate-400 block mb-1">
                    Vencimento
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="31"
                    value={safeCard.dueDay || ''}
                    onChange={(e) =>
                      updateCard('dueDay', parseInt(e.target.value))
                    }
                    className="w-full bg-slate-900 p-3 rounded-xl font-bold outline-none text-center border-2 border-transparent focus:border-indigo-500 text-white"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 3. DADOS E BACKUP */}
        <div className="bg-slate-800 p-6 rounded-[2rem] border border-slate-700 shadow-sm space-y-6">
          <div className="flex items-center gap-3 border-b border-slate-700 pb-4">
            <div className="p-2 bg-blue-900/30 text-blue-400 rounded-xl">
              <Upload size={20} />
            </div>
            <h3 className="font-bold text-slate-200">Dados & Backup</h3>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <button
              onClick={exportCSV}
              className="group bg-slate-900 hover:bg-slate-700 p-4 rounded-2xl text-left transition-colors border-2 border-transparent hover:border-slate-600"
            >
              <Download
                size={24}
                className="text-slate-400 mb-2 group-hover:text-white transition-colors"
              />
              <p className="font-black text-white text-sm">Backup CSV</p>
              <p className="text-[10px] text-slate-400">Baixar dados</p>
            </button>
            <label className="group bg-slate-900 hover:bg-slate-700 p-4 rounded-2xl text-left transition-colors border-2 border-transparent hover:border-slate-600 cursor-pointer">
              <Upload
                size={24}
                className="text-slate-400 mb-2 group-hover:text-white transition-colors"
              />
              <p className="font-black text-white text-sm">Restaurar</p>
              <p className="text-[10px] text-slate-400">Importar arquivo</p>
              <input
                type="file"
                className="hidden"
                onChange={handleFileUpload}
                accept=".csv"
              />
            </label>
          </div>

          <div className="bg-orange-900/20 p-4 rounded-2xl border border-orange-800/50">
            <div className="flex items-start gap-3">
              <RefreshCw size={20} className="text-orange-500 mt-1" />
              <div>
                <p className="font-bold text-orange-400 text-sm">
                  Recalcular Saldo
                </p>
                <p className="text-[10px] text-orange-400/60 mb-3">
                  Use caso o valor do topo pareça errado.
                </p>
                <button
                  onClick={recalculateBalance}
                  className="bg-orange-900 text-orange-200 px-4 py-2 rounded-lg text-xs font-black shadow-sm hover:bg-orange-800 transition-colors"
                >
                  EXECUTAR CORREÇÃO
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* 4. SISTEMA */}
        <div className="space-y-6">
          <div className="bg-slate-800 p-6 rounded-[2rem] border border-slate-700 shadow-sm flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-900/30 text-purple-500 rounded-xl">
                <Shield size={20} />
              </div>
              <div>
                <p className="font-bold text-slate-200 text-sm">
                  Modo Privacidade
                </p>
                <p className="text-[10px] text-slate-400">
                  Ocultar valores na tela
                </p>
              </div>
            </div>
            <button
              onClick={() => setPrivacyMode(!privacyMode)}
              className={`w-12 h-6 rounded-full transition-colors relative ${
                privacyMode ? 'bg-purple-500' : 'bg-slate-600'
              }`}
            >
              <div
                className={`w-4 h-4 bg-white rounded-full absolute top-1 transition-all shadow-sm ${
                  privacyMode ? 'left-7' : 'left-1'
                }`}
              />
            </button>
          </div>

          <div className="bg-slate-800 p-6 rounded-[2rem] border border-slate-700 shadow-sm">
            <div className="flex items-center gap-3 mb-2">
              <Info size={16} className="text-slate-400" />
              <p className="font-bold text-slate-200 text-sm">
                Sobre o CashControl
              </p>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Versão 3.0 (Dark Edition) • Seus dados ficam salvos apenas neste
              navegador.
              <span className="block mt-1 font-mono bg-slate-900 px-2 py-1 rounded w-fit text-[10px] opacity-70">
                {userKey}
              </span>
            </p>
          </div>

          <div className="border-2 border-red-900/50 bg-red-900/10 p-6 rounded-[2rem]">
            <div className="flex items-center gap-2 mb-2 text-red-500">
              <AlertTriangle size={18} />
              <p className="font-black text-xs uppercase tracking-widest">
                Zona de Perigo
              </p>
            </div>
            <p className="text-xs text-red-400 mb-4">
              Deseja começar do zero? Isso apagará tudo.
            </p>
            <button
              onClick={handleResetAccount}
              disabled={loadingReset}
              className="w-full bg-red-950 border border-red-800 text-red-200 p-3 rounded-xl font-bold text-xs hover:bg-red-500 hover:text-white transition-all flex items-center justify-center gap-2"
            >
              {loadingReset ? (
                <RefreshCw className="animate-spin" size={16} />
              ) : (
                <Trash2 size={16} />
              )}
              ZERAR MINHA CONTA
            </button>
          </div>

          <button
            onClick={logout}
            className="w-full bg-slate-700 text-white p-4 rounded-[2rem] font-black flex items-center justify-center gap-2 hover:bg-slate-600 transition-colors shadow-lg"
          >
            <LogOut size={18} /> SAIR DO COFRE
          </button>
        </div>
      </div>
    </div>
  );
};
