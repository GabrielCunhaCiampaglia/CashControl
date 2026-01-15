import { useState, useEffect, useMemo } from 'react';
import { doc, onSnapshot, collection, setDoc } from 'firebase/firestore';
import { db, appId } from '../services/firebase';
import { getCategory } from '../utils/constants';

export function useFinanceData(user, userKey, isAuthorized) {
  const [balance, setBalance] = useState(0);
  const [paydayConfig, setPaydayConfig] = useState({
    type: 'last_day',
    value: 30,
  });
  const [cardConfig, setCardConfig] = useState({ closingDay: 1, dueDay: 10 });
  const [transactions, setTransactions] = useState([]);
  const [scheduled, setScheduled] = useState([]);
  const [installments, setInstallments] = useState([]);

  // Setup Listeners
  useEffect(() => {
    if (!isAuthorized || !user || !userKey) return;

    const basePath = ['artifacts', appId, 'public', 'data'];
    const settingsDoc = doc(db, ...basePath, `settings_${userKey}`, 'main');

    // Listener de Configurações e Saldo
    const unsubSettings = onSnapshot(settingsDoc, (snap) => {
      if (snap.exists()) {
        const d = snap.data();
        setBalance(d.balance || 0);
        if (d.paydayConfig) setPaydayConfig(d.paydayConfig);
        if (d.cardConfig) setCardConfig(d.cardConfig);
      } else {
        setDoc(settingsDoc, {
          balance: 0,
          paydayConfig: { type: 'last_day', value: 30 },
        });
      }
    });

    // Listener de Transações
    const unsubTrans = onSnapshot(
      collection(db, ...basePath, `trans_${userKey}`),
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        setTransactions(
          list.sort((a, b) => {
            const dateA = new Date(a.date).getTime();
            const dateB = new Date(b.date).getTime();
            if (dateA !== dateB) return dateB - dateA;
            return (
              new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
            );
          })
        );
      }
    );

    // Listeners de Agendamentos
    const unsubSched = onSnapshot(
      collection(db, ...basePath, `sched_${userKey}`),
      (snap) => setScheduled(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
    );

    const unsubInst = onSnapshot(
      collection(db, ...basePath, `inst_${userKey}`),
      (snap) =>
        setInstallments(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
    );

    return () => {
      unsubSettings();
      unsubTrans();
      unsubSched();
      unsubInst();
    };
  }, [isAuthorized, user, userKey]);

  // Cálculos Derivados (Memoized)
  const monthlyStats = useMemo(() => {
    const today = new Date();
    const currentMonth = today.getMonth();
    const currentYear = today.getFullYear();
    let income = 0,
      expense = 0;
    const categoryTotals = {};
    const weeklyActivity = [0, 0, 0, 0, 0, 0, 0];

    transactions.forEach((t) => {
      const d = new Date(t.date);
      if (d.getMonth() === currentMonth && d.getFullYear() === currentYear) {
        if (t.type === 'income') {
          income += t.value;
        } else {
          expense += t.value;
          const cat = t.category || 'others';
          categoryTotals[cat] = (categoryTotals[cat] || 0) + t.value;
          weeklyActivity[d.getDay()] += t.value;
        }
      }
    });

    const categoryData = Object.keys(categoryTotals)
      .map((key) => ({
        name: getCategory(key).label,
        value: categoryTotals[key],
        color: getCategory(key).color,
      }))
      .sort((a, b) => b.value - a.value);

    const weeklyData = weeklyActivity.map((val, i) => ({
      day: ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'][i],
      gasto: val,
    }));

    return {
      income,
      expense,
      balance: income - expense,
      categoryData,
      weeklyData,
    };
  }, [transactions]);

  return {
    balance,
    setBalance,
    paydayConfig,
    setPaydayConfig,
    cardConfig,
    setCardConfig,
    transactions,
    scheduled,
    installments,
    monthlyStats, // Exportamos os stats já calculados
  };
}
