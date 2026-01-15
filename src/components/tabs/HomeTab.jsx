import React, { useState, useMemo } from 'react';
import {
  TrendingUp,
  Clock,
  Wallet,
  ArrowUpCircle,
  ArrowDownCircle,
  CheckCircle,
  AlertTriangle,
  LayoutDashboard,
  PieChart as PieIcon,
  Activity,
  ArrowRight,
  ShieldCheck,
  AlertOctagon,
} from 'lucide-react';
import { StatCard } from '../ui/StatCard';
import { BarChart, Bar, XAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { getCategory } from '../../utils/constants';
import { DatePicker } from '../ui/DatePicker';

export const HomeTab = ({
  stats,
  monthlyStats,
  transactions,
  setActiveTab,
  privacyMode,
}) => {
  const getFirstDay = () => {
    const date = new Date();
    return new Date(date.getFullYear(), date.getMonth(), 1)
      .toISOString()
      .split('T')[0];
  };
  const getLastDay = () => {
    const date = new Date();
    return new Date(date.getFullYear(), date.getMonth() + 1, 0)
      .toISOString()
      .split('T')[0];
  };
  const [startDate, setStartDate] = useState(getFirstDay());
  const [endDate, setEndDate] = useState(getLastDay());
  const setThisMonth = () => {
    setStartDate(getFirstDay());
    setEndDate(getLastDay());
  };

  const filteredData = useMemo(() => {
    return transactions.filter((t) => {
      const tDate = t.date;
      return (
        (!startDate || tDate >= startDate) && (!endDate || tDate <= endDate)
      );
    });
  }, [transactions, startDate, endDate]);

  const dashboardData = useMemo(() => {
    let income = 0;
    let expense = 0;
    const weeklyMap = {};
    const categoryMap = {};
    const sorted = [...filteredData].sort(
      (a, b) => new Date(b.date) - new Date(a.date)
    );

    sorted.forEach((t) => {
      if (t.type === 'income') income += t.value;
      else expense += t.value;
      const dayIndex = new Date(t.date).getDay();
      const days = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
      if (!weeklyMap[dayIndex])
        weeklyMap[dayIndex] = {
          day: days[dayIndex],
          gasto: 0,
          index: dayIndex,
        };
      if (t.type === 'expense') weeklyMap[dayIndex].gasto += t.value;
      if (t.type === 'expense') {
        const cat = t.category || 'others';
        categoryMap[cat] = (categoryMap[cat] || 0) + t.value;
      }
    });

    return {
      income,
      expense,
      balance: income - expense,
      weeklyData: Object.values(weeklyMap).sort((a, b) => a.index - b.index),
      categoryData: Object.keys(categoryMap)
        .map((key) => ({
          name: getCategory(key).label,
          value: categoryMap[key],
          color: getCategory(key).color,
          icon: getCategory(key).icon,
        }))
        .sort((a, b) => b.value - a.value),
      recentTransactions: sorted.slice(0, 5),
    };
  }, [filteredData]);

  // --- LÓGICA DE SAÚDE FINANCEIRA AVANÇADA ---
  const getFinancialHealth = (income, expense) => {
    if (income === 0)
      return {
        title: 'Sem Dados',
        msg: 'Registre suas entradas para calcular sua saúde financeira.',
        color: 'text-slate-400',
        bg: 'bg-slate-800',
        border: 'border-slate-700',
        icon: Wallet,
      };

    const balance = income - expense;
    const savingsRate = (balance / income) * 100;

    if (savingsRate >= 20)
      return {
        title: 'EXCELENTE 🏆',
        msg: `Parabéns! Você poupou ${savingsRate.toFixed(
          1
        )}% da sua renda. Esse é o caminho dourado para a liberdade financeira.`,
        color: 'text-emerald-400',
        bg: 'bg-emerald-900/20',
        border: 'border-emerald-500/30',
        icon: ShieldCheck,
      };

    if (savingsRate >= 10)
      return {
        title: 'MUITO BOM 🚀',
        msg: `Ótimo ritmo! Você guardou ${savingsRate.toFixed(
          1
        )}%. Continue assim para construir uma reserva sólida.`,
        color: 'text-teal-400',
        bg: 'bg-teal-900/20',
        border: 'border-teal-500/30',
        icon: TrendingUp,
      };

    if (savingsRate > 0)
      return {
        title: 'ESTÁVEL 👍',
        msg: `Você fechou no azul (${savingsRate.toFixed(
          1
        )}%), mas a margem é pequena. Tente cortar supérfluos para subir de nível.`,
        color: 'text-blue-400',
        bg: 'bg-blue-900/20',
        border: 'border-blue-500/30',
        icon: CheckCircle,
      };

    if (savingsRate === 0)
      return {
        title: 'NO LIMITE ⚠️',
        msg: 'Empate técnico. Você não gerou dívidas, mas não poupou nada. Cuidado com imprevistos.',
        color: 'text-yellow-400',
        bg: 'bg-yellow-900/20',
        border: 'border-yellow-500/30',
        icon: AlertTriangle,
      };

    if (savingsRate > -15)
      return {
        title: 'ATENÇÃO 🚨',
        msg: `Seus gastos superaram seus ganhos. Reveja despesas não essenciais imediatamente para não acumular dívidas.`,
        color: 'text-orange-400',
        bg: 'bg-orange-900/20',
        border: 'border-orange-500/30',
        icon: AlertTriangle,
      };

    return {
      title: 'CRÍTICO 🆘',
      msg: `Alerta vermelho! Sua saúde financeira precisa de socorro urgente. É hora de um plano de contenção drástico.`,
      color: 'text-red-500',
      bg: 'bg-red-900/20',
      border: 'border-red-500/30',
      icon: AlertOctagon,
    };
  };

  const health = getFinancialHealth(
    dashboardData.income,
    dashboardData.expense
  );
  const formatMoney = (val) =>
    val.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  const blurClass = privacyMode ? 'blur-md select-none' : '';

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 max-w-7xl mx-auto pb-10">
      {/* HEADER */}
      <div className="flex flex-col md:flex-row justify-between items-center gap-4 bg-slate-800 p-5 rounded-[2rem] border border-slate-700 shadow-lg">
        <div>
          <h2 className="text-xl font-black text-white flex items-center gap-2">
            <LayoutDashboard className="text-emerald-500" size={24} /> Visão
            Geral
          </h2>
          <p className="text-xs text-slate-400 font-bold ml-8">
            Resumo financeiro
          </p>
        </div>

        <div className="flex items-center gap-2 bg-slate-900 p-1.5 rounded-2xl border border-slate-700">
          <DatePicker value={startDate} onChange={setStartDate} />
          <span className="text-slate-600 font-bold">-</span>
          <DatePicker value={endDate} onChange={setEndDate} />
          <button
            onClick={setThisMonth}
            className="hidden md:block bg-emerald-500/10 text-emerald-400 px-3 py-2 rounded-xl text-[10px] font-black border border-emerald-500/20 hover:bg-emerald-500/20 transition-colors uppercase ml-1"
          >
            Mês Atual
          </button>
        </div>
      </div>

      {/* HERO CARD */}
      <div className="bg-slate-950 rounded-[2.5rem] p-8 text-white shadow-2xl relative overflow-hidden group border border-slate-800">
        <div className="relative z-10 grid md:grid-cols-2 gap-8 items-center">
          <div>
            <p className="text-emerald-400 text-[10px] font-black uppercase tracking-widest mb-2 flex items-center gap-2 bg-emerald-400/10 w-fit px-3 py-1 rounded-lg">
              <Clock size={12} /> Status do Ciclo Atual
            </p>
            <p
              className={`text-5xl md:text-6xl font-black tracking-tighter mb-4 ${blurClass}`}
            >
              R${' '}
              {stats.remainingToday.toLocaleString('pt-BR', {
                maximumFractionDigits: 0,
              })}
            </p>
            <p className="text-slate-400 font-medium text-sm">
              Disponível para gastar <strong>hoje</strong>.
            </p>
          </div>
          <div className="space-y-4 bg-white/5 p-6 rounded-3xl backdrop-blur-sm border border-white/10">
            <div className="flex justify-between text-xs font-bold text-slate-300 uppercase tracking-wider">
              <span>Progresso do Mês</span>
              <span>{stats.daysRemaining} dias restantes</span>
            </div>
            <div className="w-full bg-slate-800 h-3 rounded-full overflow-hidden">
              <div
                className="bg-emerald-500 h-full transition-all duration-1000 relative"
                style={{
                  width: `${Math.min(
                    100,
                    (stats.remainingToday / (stats.theoreticalLGD || 1)) * 100
                  )}%`,
                }}
              >
                <div className="absolute right-0 top-0 h-full w-2 bg-white/50 animate-pulse" />
              </div>
            </div>
            <div className="flex justify-between items-center pt-2">
              <span
                className={`text-[10px] text-slate-400 font-bold uppercase ${blurClass}`}
              >
                Meta: {formatMoney(stats.theoreticalLGD)}
              </span>
              <span
                className={`text-[10px] text-slate-400 font-bold uppercase ${blurClass}`}
              >
                Gasto Hj: {formatMoney(stats.spentToday)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* CARDS DE RESUMO */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* ENTRADAS */}
        <div className="bg-slate-800 p-6 rounded-[2.5rem] border border-slate-700 shadow-lg relative overflow-hidden group">
          <div className="flex justify-between items-start mb-4">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 flex items-center justify-center text-emerald-400">
              <ArrowUpCircle size={24} />
            </div>
            <span className="text-[10px] font-black uppercase text-emerald-500 bg-emerald-500/10 px-2 py-1 rounded-lg border border-emerald-500/20">
              Receitas
            </span>
          </div>
          <p className="text-slate-400 text-xs font-bold uppercase tracking-wider">
            Entradas
          </p>
          <p className={`text-3xl font-black text-white mt-1 ${blurClass}`}>
            {formatMoney(dashboardData.income)}
          </p>
        </div>

        {/* SAÍDAS */}
        <div className="bg-slate-800 p-6 rounded-[2.5rem] border border-slate-700 shadow-lg relative overflow-hidden group">
          <div className="flex justify-between items-start mb-4">
            <div className="w-12 h-12 rounded-2xl bg-red-500/10 flex items-center justify-center text-red-400">
              <ArrowDownCircle size={24} />
            </div>
            <span className="text-[10px] font-black uppercase text-red-500 bg-red-500/10 px-2 py-1 rounded-lg border border-red-500/20">
              Despesas
            </span>
          </div>
          <p className="text-slate-400 text-xs font-bold uppercase tracking-wider">
            Saídas
          </p>
          <p className={`text-3xl font-black text-white mt-1 ${blurClass}`}>
            {formatMoney(dashboardData.expense)}
          </p>
        </div>

        {/* BALANÇO */}
        <div className="bg-slate-800 p-6 rounded-[2.5rem] border border-slate-700 shadow-lg relative overflow-hidden group">
          <div className="flex justify-between items-start mb-4">
            <div
              className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
                dashboardData.balance >= 0
                  ? 'bg-indigo-500/10 text-indigo-400'
                  : 'bg-orange-500/10 text-orange-400'
              }`}
            >
              {dashboardData.balance >= 0 ? (
                <CheckCircle size={24} />
              ) : (
                <AlertTriangle size={24} />
              )}
            </div>
            <span
              className={`text-[10px] font-black uppercase px-3 py-1.5 rounded-lg border 
                        ${
                          dashboardData.balance >= 0
                            ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                            : 'bg-red-500/20 text-red-300 border-red-500/30'
                        }`}
            >
              {dashboardData.balance >= 0 ? 'Positivo' : 'Negativo'}
            </span>
          </div>
          <p className="text-slate-400 text-xs font-bold uppercase tracking-wider">
            Balanço
          </p>
          <p className={`text-3xl font-black text-white mt-1 ${blurClass}`}>
            {formatMoney(dashboardData.balance)}
          </p>
        </div>
      </div>

      {/* CARD DE SAÚDE FINANCEIRA INTELIGENTE (NOVO E ELABORADO) */}
      <div
        className={`p-6 rounded-[2.5rem] border flex flex-col md:flex-row items-center md:items-start gap-6 shadow-md transition-all ${health.bg} ${health.border}`}
      >
        <div
          className={`p-4 rounded-3xl bg-slate-900/50 backdrop-blur-sm ${health.color}`}
        >
          <health.icon size={32} />
        </div>
        <div className="text-center md:text-left">
          <p
            className={`text-xs font-black uppercase mb-2 tracking-widest ${health.color}`}
          >
            SAÚDE FINANCEIRA: {health.title}
          </p>
          <p className="text-sm md:text-base text-slate-300 font-medium leading-relaxed">
            {health.msg}
          </p>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-6">
          <div className="bg-slate-800 p-6 rounded-[2.5rem] shadow-sm border border-slate-700 flex flex-col">
            <h3 className="font-bold text-white mb-6 flex items-center gap-2">
              <PieIcon size={18} /> Onde você gastou?
            </h3>
            <div className="space-y-5 flex-1">
              {dashboardData.categoryData.slice(0, 4).map((cat, i) => (
                <div key={i} className="flex items-center gap-4">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center text-lg font-bold"
                    style={{
                      backgroundColor: cat.color + '20',
                      color: cat.color,
                    }}
                  >
                    <cat.icon size={18} />
                  </div>
                  <div className="flex-1">
                    <div className="flex justify-between mb-1">
                      <span className="text-sm font-bold text-slate-200">
                        {cat.name}
                      </span>
                      <span
                        className={`text-sm font-black text-white ${blurClass}`}
                      >
                        {formatMoney(cat.value)}
                      </span>
                    </div>
                    <div className="w-full bg-slate-700 h-2 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${
                            (cat.value / dashboardData.expense) * 100
                          }%`,
                          backgroundColor: cat.color,
                        }}
                      ></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="bg-slate-800 p-6 rounded-[2.5rem] shadow-sm border border-slate-700 flex flex-col h-64">
            <h3 className="font-bold text-white mb-4 flex items-center gap-2">
              <Activity size={18} /> Ritmo da Semana
            </h3>
            <div className="flex-1 min-h-[120px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dashboardData.weeklyData}>
                  <XAxis
                    dataKey="day"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 10, fill: '#94a3b8', fontWeight: 'bold' }}
                  />
                  <Tooltip
                    cursor={{ fill: '#1e293b' }}
                    contentStyle={{
                      borderRadius: '12px',
                      border: 'none',
                      boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
                      backgroundColor: '#0f172a',
                      color: '#fff',
                    }}
                    formatter={(val) => formatMoney(val)}
                  />
                  <Bar
                    dataKey="gasto"
                    fill="#6366f1"
                    radius={[6, 6, 6, 6]}
                    barSize={20}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
        <div className="bg-slate-800 p-6 rounded-[2.5rem] shadow-sm border border-slate-700 flex flex-col h-full">
          <h3 className="font-bold text-white mb-6 flex items-center gap-2">
            <ArrowRight size={18} /> Últimos Lançamentos
          </h3>
          <div className="space-y-4 overflow-y-auto flex-1 pr-2 custom-scrollbar">
            {dashboardData.recentTransactions.map((t, idx) => (
              <div
                key={idx}
                className="flex items-center gap-3 p-3 rounded-2xl hover:bg-slate-700 transition-colors border border-transparent hover:border-slate-600"
              >
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                    t.type === 'income'
                      ? 'text-emerald-400 bg-emerald-900/30'
                      : 'text-slate-400 bg-slate-700'
                  }`}
                >
                  {t.type === 'income' ? (
                    <ArrowUpCircle size={18} />
                  ) : (
                    <ArrowDownCircle size={18} />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-slate-200 truncate">
                    {t.description}
                  </p>
                  <p className="text-[10px] text-slate-400 font-bold uppercase">
                    {new Date(t.date).toLocaleDateString('pt-BR', {
                      day: '2-digit',
                      month: 'short',
                    })}
                  </p>
                </div>
                <p
                  className={`text-xs font-black ${
                    t.type === 'income' ? 'text-emerald-400' : 'text-white'
                  } ${blurClass}`}
                >
                  {t.type === 'income' ? '+' : '-'} {formatMoney(t.value)}
                </p>
              </div>
            ))}
          </div>
          <button
            onClick={() => setActiveTab('history')}
            className="mt-4 w-full py-3 bg-slate-700 text-slate-300 rounded-xl text-[10px] font-black uppercase hover:bg-slate-600 transition-colors"
          >
            Ver Extrato Completo
          </button>
        </div>
      </div>
    </div>
  );
};
