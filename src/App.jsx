import React, { useState, useMemo, useEffect } from 'react';
import {
  Plus,
  LayoutDashboard,
  List,
  CalendarDays,
  PieChart as PieIcon,
  Settings,
  DollarSign,
  Loader2,
  CreditCard,
  Wallet,
  Calendar,
  Divide,
  Trash2,
  X,
  CheckCircle,
  AlertTriangle,
  Eye,
  EyeOff,
} from 'lucide-react';
import {
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  collection,
  writeBatch,
  query,
  where,
  getDocs,
} from 'firebase/firestore';
import { signInAnonymously, onAuthStateChanged } from 'firebase/auth';

// SERVIÇOS
import { db, appId, auth } from './services/firebase';
import { useFinanceData } from './hooks/useFinanceData';
import { CATEGORIES } from './utils/constants';
import { getNextPayday, getCardDueDate } from './utils/helpers';

// TELAS
import { HomeTab } from './components/tabs/HomeTab';
import { SettingsTab } from './components/tabs/SettingsTab';
import { FutureTab } from './components/tabs/FutureTab';
import { HistoryTab } from './components/tabs/HistoryTab';
import { AnalyticsTab } from './components/tabs/AnalyticsTab';

const App = () => {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [userKey, setUserKey] = useState(
    localStorage.getItem('fluxoreal_key') || ''
  );
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [tempKey, setTempKey] = useState('');

  // --- ESTADOS GLOBAIS ---
  // Privacidade (Blur)
  const [privacyMode, setPrivacyMode] = useState(
    () => localStorage.getItem('fluxo_privacy') === 'true'
  );

  // EFEITO: FORÇA DARK MODE SEMPRE
  useEffect(() => {
    document.documentElement.classList.add('dark');
    localStorage.setItem('fluxo_theme', 'dark');
  }, []);

  // EFEITO PRIVACIDADE
  useEffect(() => {
    localStorage.setItem('fluxo_privacy', privacyMode);
  }, [privacyMode]);

  // AUTH
  useEffect(() => {
    const initAuth = async () => {
      try {
        await signInAnonymously(auth);
      } catch (e) {
        console.error(e);
      }
    };
    initAuth();
    onAuthStateChanged(auth, (u) => {
      setUser(u);
      setAuthLoading(false);
    });
  }, []);

  useEffect(() => {
    if (user && userKey) setIsAuthorized(true);
  }, [user, userKey]);

  // HOOK DE DADOS
  const {
    balance,
    transactions,
    scheduled,
    installments,
    monthlyStats,
    paydayConfig,
    cardConfig,
    setPaydayConfig,
    setCardConfig,
  } = useFinanceData(user, userKey, isAuthorized);

  // UI STATE
  const [activeTab, setActiveTab] = useState('home');
  const [showAdd, setShowAdd] = useState(false);
  const [popup, setPopup] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  // FORM STATE
  const [editingTransaction, setEditingTransaction] = useState(null);
  const [editingRecurring, setEditingRecurring] = useState(null);
  const [isRecurringMode, setIsRecurringMode] = useState(false);
  const [newType, setNewType] = useState('expense');
  const [paymentMethod, setPaymentMethod] = useState('debit');
  const [category, setCategory] = useState('others');
  const [desc, setDesc] = useState('');
  const [val, setVal] = useState('');
  const [dueDate, setDueDate] = useState(
    new Date().toISOString().split('T')[0]
  );
  const [recurDay, setRecurDay] = useState(new Date().getDate());
  const [isInstallment, setIsInstallment] = useState(false);
  const [numInstallments, setNumInstallments] = useState(2);
  const [paidInstallments, setPaidInstallments] = useState(0);

  // --- STATS ---
  const stats = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const nextPayday = getNextPayday(today, paydayConfig);
    const daysRemaining = Math.max(
      1,
      Math.ceil((nextPayday - today) / (1000 * 60 * 60 * 24))
    );
    const todayStr = new Date().toISOString().split('T')[0];
    const spentToday = transactions
      .filter(
        (t) =>
          t.date === todayStr &&
          t.type === 'expense' &&
          t.paymentMethod !== 'credit'
      )
      .reduce((acc, c) => acc + c.value, 0);
    const availableTotal = balance;
    const theoreticalLGD = Math.max(0, availableTotal / daysRemaining);
    const remainingToday = Math.max(0, theoreticalLGD - spentToday);
    const avgDailySpend =
      monthlyStats.expense / Math.max(1, new Date().getDate());
    const runwayDays =
      avgDailySpend > 0 ? Math.floor(balance / avgDailySpend) : 999;
    const healthScore =
      monthlyStats.income > 0
        ? ((monthlyStats.income - monthlyStats.expense) / monthlyStats.income) *
          100
        : 0;
    return {
      theoreticalLGD,
      remainingToday,
      daysRemaining,
      targetDate: nextPayday.toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
      }),
      spentToday,
      runwayDays,
      healthScore,
    };
  }, [balance, paydayConfig, transactions, monthlyStats]);

  const projectionData = useMemo(() => {
    let current = balance;
    return Array.from({ length: 30 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() + i);
      return {
        displayDate: d.toLocaleDateString('pt-BR', {
          day: '2-digit',
          month: '2-digit',
        }),
        balance: current,
      };
    });
  }, [balance]);

  const showPopup = (msg, type = 'success') => {
    setPopup({ msg, type });
    setTimeout(() => setPopup(null), 2500);
  };
  const exportCSV = () => {};
  const handleFileUpload = (e) => {};

  // SALVAR
  const handleAdd = async () => {
    if (!user || !desc || isNaN(parseFloat(val))) return;
    const numVal = parseFloat(val);
    const basePath = ['artifacts', appId, 'public', 'data'];
    const settingsDoc = doc(db, ...basePath, `settings_${userKey}`, 'main');

    try {
      if (isRecurringMode) {
        const payload = {
          description: desc,
          value: numVal,
          dayOfMonth: parseInt(recurDay),
          type: 'fixed',
        };
        if (editingRecurring)
          await updateDoc(
            doc(db, ...basePath, `sched_${userKey}`, editingRecurring.id),
            payload
          );
        else
          await addDoc(
            collection(db, ...basePath, `sched_${userKey}`),
            payload
          );
        showPopup('Recorrência salva!');
      } else {
        const now = new Date();
        const finalTimestamp =
          dueDate === now.toISOString().split('T')[0]
            ? now.toISOString()
            : new Date(dueDate).toISOString();
        const finalCount =
          newType === 'expense' && paymentMethod === 'credit' && isInstallment
            ? parseInt(numInstallments)
            : 1;
        const valuePerInstallment = numVal / finalCount;
        const alreadyPaid =
          newType === 'expense' && paymentMethod === 'credit' && isInstallment
            ? parseInt(paidInstallments)
            : 0;

        if (editingTransaction) {
          let correction = 0;
          if (editingTransaction.paymentMethod !== 'credit')
            correction +=
              editingTransaction.type === 'expense'
                ? editingTransaction.value
                : -editingTransaction.value;
          if (paymentMethod !== 'credit')
            correction += newType === 'expense' ? -numVal : numVal;
          await updateDoc(
            doc(db, ...basePath, `trans_${userKey}`, editingTransaction.id),
            {
              description: desc,
              value: numVal,
              date: dueDate,
              type: newType,
              paymentMethod,
              category: newType === 'expense' ? category : 'work',
            }
          );
          if (correction !== 0)
            await updateDoc(settingsDoc, { balance: balance + correction });
        } else {
          if (
            newType === 'expense' &&
            paymentMethod === 'credit' &&
            finalCount > 1
          ) {
            const groupId = Math.random().toString(36).substr(2, 9);
            const cardD = getCardDueDate(dueDate, cardConfig);
            await addDoc(collection(db, ...basePath, `inst_${userKey}`), {
              description: desc,
              totalValue: numVal,
              count: finalCount,
              valuePerMonth: valuePerInstallment,
              startDate: cardD.toISOString().split('T')[0],
              paid: alreadyPaid,
              originalDate: dueDate,
              groupId,
            });
            const remaining = finalCount - alreadyPaid;
            const batch = writeBatch(db);
            for (let i = 0; i < remaining; i++) {
              const installmentDate = new Date(dueDate);
              installmentDate.setMonth(installmentDate.getMonth() + i);
              const currentNumber = alreadyPaid + i + 1;
              const newRef = doc(
                collection(db, ...basePath, `trans_${userKey}`)
              );
              batch.set(newRef, {
                description: `${desc} (${currentNumber}/${finalCount})`,
                value: valuePerInstallment,
                date: installmentDate.toISOString().split('T')[0],
                timestamp: new Date().toISOString(),
                type: 'expense',
                paymentMethod: 'credit',
                category: category || 'others',
                installmentGroupId: groupId,
              });
            }
            await batch.commit();
          } else {
            await addDoc(collection(db, ...basePath, `trans_${userKey}`), {
              description: desc,
              value: numVal,
              date: dueDate,
              timestamp: finalTimestamp,
              type: newType,
              paymentMethod,
              category: newType === 'expense' ? category : 'work',
            });
            if (paymentMethod !== 'credit') {
              const diff = newType === 'expense' ? -numVal : numVal;
              await updateDoc(settingsDoc, { balance: balance + diff });
            }
          }
        }
        showPopup('Salvo com sucesso!');
      }
      setShowAdd(false);
      setDesc('');
      setVal('');
      setIsInstallment(false);
      setNumInstallments(2);
      setPaidInstallments(0);
    } catch (e) {
      console.error(e);
      showPopup('Erro ao salvar', 'error');
    }
  };

  const requestDelete = (col, id, item) => {
    if (col === 'trans' && item.installmentGroupId)
      setDeleteTarget({
        col,
        id,
        item,
        isGroup: true,
        groupId: item.installmentGroupId,
      });
    else if (col === 'inst')
      setDeleteTarget({
        col,
        id,
        item,
        isGroup: true,
        groupId: item.groupId,
        forceAll: true,
      });
    else setDeleteTarget({ col, id, item, isGroup: false });
  };

  const confirmDelete = async (deleteAll = false) => {
    if (!deleteTarget) return;
    const { col, id, item, groupId, forceAll } = deleteTarget;
    const basePath = ['artifacts', appId, 'public', 'data'];
    try {
      if ((deleteAll || forceAll) && groupId) {
        const q = query(
          collection(db, ...basePath, `trans_${userKey}`),
          where('installmentGroupId', '==', groupId)
        );
        const snapshot = await getDocs(q);
        const batch = writeBatch(db);
        snapshot.forEach((doc) => batch.delete(doc.ref));
        const qInst = query(
          collection(db, ...basePath, `inst_${userKey}`),
          where('groupId', '==', groupId)
        );
        const snapInst = await getDocs(qInst);
        snapInst.forEach((doc) => batch.delete(doc.ref));
        await batch.commit();
        showPopup('Plano removido!');
      } else {
        await deleteDoc(doc(db, ...basePath, `${col}_${userKey}`, id));
        if (col === 'trans' && item.paymentMethod !== 'credit') {
          const diff = item.type === 'expense' ? item.value : -item.value;
          await updateDoc(doc(db, ...basePath, `settings_${userKey}`, 'main'), {
            balance: balance + diff,
          });
        }
        showPopup('Item removido!');
      }
    } catch (e) {
      showPopup('Erro ao remover', 'error');
    }
    setDeleteTarget(null);
  };

  const openModal = (mode = 'new', item = null) => {
    setDesc('');
    setVal('');
    setIsInstallment(false);
    setNumInstallments(2);
    setPaidInstallments(0);
    if (mode === 'edit_trans') {
      setIsRecurringMode(false);
      setEditingTransaction(item);
      setEditingRecurring(null);
      setDesc(item.description);
      setVal(item.value);
      setDueDate(item.date);
      setNewType(item.type);
      setPaymentMethod(item.paymentMethod);
      setCategory(item.category || 'others');
    } else if (mode === 'edit_recur') {
      setIsRecurringMode(true);
      setEditingRecurring(item);
      setEditingTransaction(null);
      setDesc(item.description);
      setVal(item.value);
      setRecurDay(item.dayOfMonth);
    } else if (mode === 'new_recur') {
      setIsRecurringMode(true);
      setEditingRecurring(null);
      setEditingTransaction(null);
    } else {
      setIsRecurringMode(false);
      setEditingTransaction(null);
      setEditingRecurring(null);
      setDueDate(new Date().toISOString().split('T')[0]);
    }
    setShowAdd(true);
  };

  // LOGIN SCREEN
  if (!isAuthorized)
    return (
      <div className="h-screen bg-slate-900 flex items-center justify-center p-6 font-sans">
        <div className="bg-slate-800 rounded-[2rem] p-8 w-full max-w-sm text-center space-y-6">
          <div className="w-20 h-20 bg-emerald-50 rounded-3xl mx-auto flex items-center justify-center text-emerald-500 shadow-xl">
            <DollarSign size={40} />
          </div>
          <h1 className="text-3xl font-black text-white tracking-tight">
            CashControl
          </h1>
          {authLoading ? (
            <Loader2 className="animate-spin mx-auto text-emerald-500" />
          ) : (
            <>
              <p className="text-slate-400 text-sm">
                Digite sua chave de acesso.
              </p>
              <input
                value={tempKey}
                onChange={(e) => setTempKey(e.target.value)}
                placeholder="Sua Chave"
                className="w-full bg-slate-700 text-white p-4 rounded-xl font-bold text-center outline-none focus:ring-2 focus:ring-emerald-500"
              />
              <button
                onClick={() => {
                  localStorage.setItem('fluxoreal_key', tempKey);
                  setUserKey(tempKey);
                }}
                className="w-full bg-emerald-500 text-white p-4 rounded-xl font-bold hover:bg-emerald-600 shadow-lg"
              >
                Entrar
              </button>
            </>
          )}
        </div>
      </div>
    );

  return (
    <div className="min-h-screen bg-slate-950 font-sans text-white flex flex-col md:flex-row">
      {/* POPUP DE NOTIFICAÇÃO */}
      {popup && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 pointer-events-none">
          <div className="bg-slate-800 rounded-[2rem] p-6 shadow-2xl flex flex-col items-center gap-3 animate-in zoom-in-95 pointer-events-auto min-w-[200px] border border-slate-700">
            <div
              className={`w-14 h-14 rounded-full flex items-center justify-center ${
                popup.type === 'error'
                  ? 'bg-red-900/30 text-red-500'
                  : 'bg-emerald-900/30 text-emerald-500'
              }`}
            >
              {popup.type === 'error' ? (
                <AlertTriangle size={28} />
              ) : (
                <CheckCircle size={28} />
              )}
            </div>
            <p className="font-black text-white text-lg">{popup.msg}</p>
          </div>
        </div>
      )}

      {/* POPUP DE CONFIRMAÇÃO */}
      {deleteTarget && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-slate-800 rounded-[2.5rem] p-8 shadow-2xl w-full max-w-sm text-center space-y-6 animate-in zoom-in-95 border border-slate-700">
            <div className="w-20 h-20 bg-red-900/20 text-red-500 rounded-full flex items-center justify-center mx-auto shadow-inner">
              <Trash2 size={40} />
            </div>
            <div>
              <h3 className="text-xl font-black text-white mb-2">
                {deleteTarget.isGroup
                  ? 'Gerenciar Parcelamento'
                  : 'Excluir item?'}
              </h3>
              <p className="text-sm text-slate-400 font-medium">
                {deleteTarget.isGroup
                  ? 'Essa é uma compra parcelada. O que deseja fazer?'
                  : 'Essa ação não pode ser desfeita.'}
              </p>
            </div>
            <div className="flex flex-col gap-3">
              {deleteTarget.isGroup ? (
                <>
                  <button
                    onClick={() => confirmDelete(true)}
                    className="w-full py-4 rounded-xl font-black text-white bg-red-500 hover:bg-red-600 shadow-lg shadow-red-200"
                  >
                    EXCLUIR TODAS AS PARCELAS
                  </button>
                  {!deleteTarget.forceAll && (
                    <button
                      onClick={() => confirmDelete(false)}
                      className="w-full py-4 rounded-xl font-bold text-slate-200 bg-slate-700 hover:bg-slate-600"
                    >
                      Excluir só essa (Mês Atual)
                    </button>
                  )}
                </>
              ) : (
                <button
                  onClick={() => confirmDelete(false)}
                  className="w-full py-4 rounded-xl font-black text-white bg-red-500 hover:bg-red-600 shadow-lg shadow-red-200"
                >
                  SIM, EXCLUIR
                </button>
              )}
              <button
                onClick={() => setDeleteTarget(null)}
                className="w-full py-3 text-xs font-bold text-slate-400 hover:text-slate-600 transition-colors"
              >
                CANCELAR
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SIDEBAR */}
      <aside className="hidden md:flex flex-col w-72 bg-slate-900 border-r border-slate-800 p-6 h-screen sticky top-0 z-50">
        <h1 className="text-2xl font-black text-emerald-500 mb-10 flex items-center gap-2">
          <DollarSign
            className="fill-emerald-500 text-white p-0.5 bg-emerald-500 rounded-lg"
            size={32}
          />{' '}
          CashControl
        </h1>
        <nav className="space-y-2 flex-1">
          {[
            { id: 'home', label: 'Painel Geral', icon: LayoutDashboard },
            { id: 'analytics', label: 'Relatórios', icon: PieIcon },
            { id: 'history', label: 'Extrato', icon: List },
            { id: 'future', label: 'Planejamento', icon: CalendarDays },
            { id: 'settings', label: 'Ajustes', icon: Settings },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`w-full flex items-center gap-3 p-3.5 rounded-2xl font-bold transition-all ${
                activeTab === tab.id
                  ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-200'
                  : 'text-slate-500 hover:bg-slate-800'
              }`}
            >
              <tab.icon size={20} /> {tab.label}
            </button>
          ))}
        </nav>
      </aside>

      {/* MAIN CONTENT */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden bg-slate-950/50">
        {/* HEADER */}
        <header className="bg-slate-900 p-4 flex justify-between items-center border-b border-slate-800 sticky top-0 z-20">
          <div className="flex items-center gap-4">
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase">
                Saldo Total
              </p>
              <div className="flex items-center gap-3">
                <p
                  className={`text-xl font-black text-white transition-all ${
                    privacyMode ? 'blur-md select-none' : ''
                  }`}
                >
                  R$ {balance.toLocaleString('pt-BR')}
                </p>
                <button
                  onClick={() => setPrivacyMode(!privacyMode)}
                  className="text-slate-300 hover:text-white transition-colors"
                  title={privacyMode ? 'Mostrar Valores' : 'Ocultar Valores'}
                >
                  {privacyMode ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>
          </div>
          <button
            onClick={() => openModal('new')}
            className="bg-emerald-500 text-white p-3 rounded-full shadow-lg hover:scale-105 transition-transform"
          >
            <Plus />
          </button>
        </header>

        <main className="flex-1 overflow-y-auto p-4 pb-32 md:p-8 space-y-8">
          {activeTab === 'home' && (
            <HomeTab
              stats={stats}
              monthlyStats={monthlyStats}
              transactions={transactions}
              setActiveTab={setActiveTab}
              privacyMode={privacyMode}
            />
          )}
          {activeTab === 'analytics' && (
            <AnalyticsTab
              monthlyStats={monthlyStats}
              transactions={transactions}
              privacyMode={privacyMode}
            />
          )}
          {activeTab === 'history' && (
            <HistoryTab
              transactions={transactions}
              openModal={openModal}
              deleteItem={requestDelete}
              privacyMode={privacyMode}
            />
          )}
          {activeTab === 'future' && (
            <FutureTab
              projectionData={projectionData}
              scheduled={scheduled}
              installments={installments}
              openModal={openModal}
              deleteItem={requestDelete}
              privacyMode={privacyMode}
            />
          )}

          {activeTab === 'settings' && (
            <SettingsTab
              userKey={userKey}
              paydayConfig={paydayConfig}
              setPaydayConfig={setPaydayConfig}
              cardConfig={cardConfig}
              setCardConfig={setCardConfig}
              exportCSV={exportCSV}
              handleFileUpload={handleFileUpload}
              recalculateBalance={() => {
                let newBalance = transactions.reduce(
                  (acc, t) =>
                    t.paymentMethod !== 'credit'
                      ? t.type === 'income'
                        ? acc + t.value
                        : acc - t.value
                      : acc,
                  0
                );
                updateDoc(
                  doc(
                    db,
                    'artifacts',
                    appId,
                    'public',
                    'data',
                    `settings_${userKey}`,
                    'main'
                  ),
                  { balance: newBalance }
                );
                showPopup('Saldo recalculado!');
              }}
              logout={() => {
                localStorage.removeItem('fluxoreal_key');
                setIsAuthorized(false);
                setUserKey('');
              }}
              privacyMode={privacyMode}
              setPrivacyMode={setPrivacyMode}
            />
          )}
        </main>

        <nav className="md:hidden fixed bottom-0 left-0 w-full bg-slate-900 border-t border-slate-800 p-3 flex justify-around items-center z-50 shadow-[0_-5px_20px_rgba(0,0,0,0.05)] pb-safe">
          {[
            { id: 'home', icon: LayoutDashboard },
            { id: 'analytics', icon: PieIcon },
            { id: 'history', icon: List },
            { id: 'future', icon: CalendarDays },
            { id: 'settings', icon: Settings },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`p-3 rounded-2xl transition-all active:scale-95 ${
                activeTab === tab.id
                  ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-200 translate-y-[-5px]'
                  : 'text-slate-500 hover:text-slate-400'
              }`}
            >
              <tab.icon size={24} strokeWidth={activeTab === tab.id ? 3 : 2} />
            </button>
          ))}
        </nav>
      </div>

      {showAdd && (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm z-[60] flex items-end md:items-center justify-center p-0 md:p-4 animate-in fade-in">
          <div className="bg-slate-800 w-full max-w-md rounded-t-[2.5rem] md:rounded-[2.5rem] p-8 shadow-2xl relative max-h-[90vh] overflow-y-auto custom-scrollbar animate-in slide-in-from-bottom-10 border border-slate-700">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-black text-white">
                {isRecurringMode ? 'Recorrência' : 'Novo Lançamento'}
              </h2>
              <button
                onClick={() => setShowAdd(false)}
                className="bg-slate-700 p-2 rounded-full text-slate-400 hover:bg-slate-600"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-5">
              {!isRecurringMode && (
                <div className="flex bg-slate-700 p-1.5 rounded-2xl">
                  <button
                    onClick={() => setNewType('expense')}
                    className={`flex-1 py-3 rounded-xl text-xs font-black transition-all ${
                      newType === 'expense'
                        ? 'bg-slate-600 text-red-500 shadow-sm'
                        : 'text-slate-400 hover:text-slate-500'
                    }`}
                  >
                    SAÍDA
                  </button>
                  <button
                    onClick={() => setNewType('income')}
                    className={`flex-1 py-3 rounded-xl text-xs font-black transition-all ${
                      newType === 'income'
                        ? 'bg-emerald-500 text-white shadow-sm'
                        : 'text-slate-400 hover:text-slate-500'
                    }`}
                  >
                    ENTRADA
                  </button>
                </div>
              )}

              {/* CATEGORIAS */}
              {newType === 'expense' && !isRecurringMode && (
                <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
                  {CATEGORIES.map((cat) => (
                    <button
                      key={cat.id}
                      onClick={() => setCategory(cat.id)}
                      className={`flex-shrink-0 p-3 rounded-2xl border-2 transition-all flex flex-col items-center gap-1 min-w-[70px] ${
                        category === cat.id
                          ? 'border-emerald-500 bg-emerald-500 text-white'
                          : 'border-slate-700 text-slate-400 hover:border-slate-600'
                      }`}
                    >
                      <cat.icon size={20} />{' '}
                      <span className="text-[9px] font-bold">{cat.label}</span>
                    </button>
                  ))}
                </div>
              )}

              {/* PAGAMENTO */}
              {newType === 'expense' && !isRecurringMode && (
                <div className="flex gap-3">
                  <button
                    onClick={() => setPaymentMethod('debit')}
                    className={`flex-1 py-4 rounded-xl border-2 flex items-center justify-center gap-2 transition-all ${
                      paymentMethod === 'debit'
                        ? 'border-slate-600 bg-slate-600 text-white'
                        : 'border-slate-700 text-slate-400 hover:border-slate-600'
                    }`}
                  >
                    <Wallet size={18} />
                    <span className="text-[10px] font-black uppercase">
                      Débito
                    </span>
                  </button>
                  <button
                    onClick={() => setPaymentMethod('credit')}
                    className={`flex-1 py-4 rounded-xl border-2 flex items-center justify-center gap-2 transition-all ${
                      paymentMethod === 'credit'
                        ? 'border-indigo-600 bg-indigo-600 text-white'
                        : 'border-slate-700 text-slate-400 hover:border-slate-600'
                    }`}
                  >
                    <CreditCard size={18} />
                    <span className="text-[10px] font-black uppercase">
                      Crédito
                    </span>
                  </button>
                </div>
              )}

              {/* PARCELAMENTO */}
              {newType === 'expense' &&
                paymentMethod === 'credit' &&
                !isRecurringMode && (
                  <div className="bg-indigo-900/30 p-4 rounded-2xl border border-indigo-800 animate-in fade-in slide-in-from-top-4">
                    <p className="text-[10px] font-black text-indigo-400 uppercase mb-3">
                      Opções de Pagamento
                    </p>
                    <div className="flex gap-2 mb-4">
                      <button
                        onClick={() => setIsInstallment(false)}
                        className={`flex-1 py-2 rounded-lg text-xs font-bold transition-colors ${
                          !isInstallment
                            ? 'bg-indigo-800 text-white shadow-sm'
                            : 'text-indigo-400 hover:bg-indigo-900'
                        }`}
                      >
                        À VISTA
                      </button>
                      <button
                        onClick={() => setIsInstallment(true)}
                        className={`flex-1 py-2 rounded-lg text-xs font-bold transition-colors ${
                          isInstallment
                            ? 'bg-indigo-800 text-white shadow-sm'
                            : 'text-indigo-400 hover:bg-indigo-900'
                        }`}
                      >
                        PARCELADO
                      </button>
                    </div>
                    {isInstallment && (
                      <div className="space-y-3 pt-2 border-t border-indigo-800">
                        <div className="flex justify-between items-center">
                          <span className="text-xs font-bold text-indigo-200">
                            Total de Parcelas
                          </span>
                          <span className="text-lg font-black text-indigo-300">
                            {numInstallments}x
                          </span>
                        </div>
                        <input
                          type="range"
                          min="2"
                          max="24"
                          value={numInstallments}
                          onChange={(e) => setNumInstallments(e.target.value)}
                          className="w-full h-2 bg-indigo-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                        />
                        <div className="flex items-center justify-between bg-slate-700 p-3 rounded-xl border border-slate-600">
                          <span className="text-[10px] font-bold text-slate-400 uppercase w-1/2">
                            Já pagou alguma?
                          </span>
                          <input
                            type="number"
                            min="0"
                            max={numInstallments - 1}
                            value={paidInstallments}
                            onChange={(e) =>
                              setPaidInstallments(e.target.value)
                            }
                            className="w-16 bg-slate-600 p-2 rounded-lg font-bold text-center outline-none text-white focus:ring-2 focus:ring-indigo-200"
                          />
                        </div>
                        <div className="bg-slate-700 p-3 rounded-xl text-center border border-slate-600 shadow-sm">
                          <p className="text-[10px] font-bold text-slate-400 uppercase">
                            Valor da Parcela
                          </p>
                          <p className="text-xl font-black text-white">
                            {val > 0
                              ? (val / numInstallments).toLocaleString(
                                  'pt-BR',
                                  { style: 'currency', currency: 'BRL' }
                                )
                              : 'R$ 0,00'}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                )}

              <div className="space-y-4">
                <input
                  value={desc}
                  onChange={(e) => setDesc(e.target.value)}
                  placeholder="Descrição (ex: Mercado)"
                  className="w-full bg-slate-700 text-white p-4 rounded-2xl font-bold outline-none border-2 border-transparent focus:border-emerald-500 transition-colors"
                />
                <div className="grid grid-cols-2 gap-4">
                  <div className="relative">
                    <span className="absolute left-4 top-4 text-slate-400 font-bold">
                      R$
                    </span>
                    <input
                      type="number"
                      value={val}
                      onChange={(e) => setVal(e.target.value)}
                      placeholder="0,00"
                      className="w-full bg-slate-700 text-white p-4 pl-10 rounded-2xl font-black text-lg outline-none border-2 border-transparent focus:border-emerald-500 transition-colors"
                    />
                  </div>
                  {isRecurringMode ? (
                    <div className="relative">
                      <input
                        type="number"
                        min="1"
                        max="31"
                        value={recurDay}
                        onChange={(e) => setRecurDay(e.target.value)}
                        className="w-full bg-slate-700 text-white p-4 rounded-2xl font-bold outline-none"
                        placeholder="Dia"
                      />
                      <span className="absolute right-4 top-4 text-[10px] font-bold text-slate-400 uppercase">
                        Dia do Mês
                      </span>
                    </div>
                  ) : (
                    <input
                      type="date"
                      value={dueDate}
                      onChange={(e) => setDueDate(e.target.value)}
                      className="w-full bg-slate-700 text-white p-4 rounded-2xl font-bold text-xs outline-none border-2 border-transparent focus:border-emerald-500 transition-colors"
                    />
                  )}
                </div>
              </div>

              <button
                onClick={handleAdd}
                className="w-full bg-emerald-500 text-white py-5 rounded-2xl font-black uppercase tracking-widest text-sm hover:scale-[1.02] transition-transform shadow-xl shadow-emerald-200 mt-4"
              >
                CONFIRMAR LANÇAMENTO
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
