import React, { useState, useMemo } from 'react';
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
  CartesianGrid,
  Legend,
} from 'recharts';
import {
  TrendingUp,
  TrendingDown,
  Activity,
  CreditCard,
  Wallet,
  PieChart as PieIcon,
  Filter,
  Target,
  Percent,
} from 'lucide-react';
import { getCategory } from '../../utils/constants';
import { DatePicker } from '../ui/DatePicker'; // <--- Import

export const AnalyticsTab = ({ transactions, privacyMode }) => {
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
  const setThisWeek = () => {
    const curr = new Date();
    const first = curr.getDate() - curr.getDay();
    const last = first + 6;
    setStartDate(new Date(curr.setDate(first)).toISOString().split('T')[0]);
    setEndDate(new Date(curr.setDate(last)).toISOString().split('T')[0]);
  };
  const setAllTime = () => {
    setStartDate('');
    setEndDate('');
  };

  const filteredData = useMemo(() => {
    return transactions.filter((t) => {
      const tDate = t.date;
      return (
        (!startDate || tDate >= startDate) && (!endDate || tDate <= endDate)
      );
    });
  }, [transactions, startDate, endDate]);

  const kpis = useMemo(() => {
    let income = 0,
      expense = 0;
    filteredData.forEach((t) => {
      if (t.type === 'income') income += t.value;
      else expense += t.value;
    });
    const balance = income - expense;
    const savingsRate = income > 0 ? (balance / income) * 100 : 0;
    return { income, expense, balance, savingsRate };
  }, [filteredData]);

  const dailyFlowData = useMemo(() => {
    const data = {};
    const sorted = [...filteredData].sort(
      (a, b) => new Date(a.date) - new Date(b.date)
    );
    sorted.forEach((t) => {
      const dateObj = new Date(t.date);
      const dateStr = dateObj.toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
      });
      if (!data[dateStr])
        data[dateStr] = {
          date: dateStr,
          income: 0,
          expense: 0,
          fullDate: t.date,
        };
      if (t.type === 'income') data[dateStr].income += t.value;
      else data[dateStr].expense += t.value;
    });
    return Object.values(data);
  }, [filteredData]);

  const paymentStats = useMemo(() => {
    let credit = 0,
      debit = 0;
    filteredData.forEach((t) => {
      if (t.type === 'expense') {
        if (t.paymentMethod === 'credit') credit += t.value;
        else debit += t.value;
      }
    });
    const total = credit + debit;
    return {
      data: [
        { name: 'Crédito', value: credit, color: '#6366f1' },
        { name: 'Débito', value: debit, color: '#10b981' },
      ],
      total,
    };
  }, [filteredData]);

  const categoryStats = useMemo(() => {
    const totals = {};
    filteredData.forEach((t) => {
      if (t.type === 'expense') {
        const cat = t.category || 'others';
        totals[cat] = (totals[cat] || 0) + t.value;
      }
    });
    return Object.keys(totals)
      .map((key) => {
        const catInfo = getCategory(key);
        return {
          name: catInfo.label,
          value: totals[key],
          color: catInfo.color,
        };
      })
      .sort((a, b) => b.value - a.value);
  }, [filteredData]);

  const biggestExpense = useMemo(() => {
    const expenses = filteredData.filter((t) => t.type === 'expense');
    if (expenses.length === 0) return { description: '-', value: 0 };
    return expenses.reduce((prev, current) =>
      prev.value > current.value ? prev : current
    );
  }, [filteredData]);

  const avgDailySpend = useMemo(() => {
    if (dailyFlowData.length === 0) return 0;
    return kpis.expense / dailyFlowData.length;
  }, [kpis, dailyFlowData]);

  const formatMoney = (val) =>
    val.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  const blurClass = privacyMode ? 'blur-md select-none' : '';

  return (
    <div className="space-y-6 animate-in slide-in-from-right-4 max-w-7xl mx-auto pb-10">
      <div className="bg-slate-800 p-4 rounded-[2rem] shadow-sm border border-slate-700 flex flex-wrap justify-between items-center gap-4">
        <div className="flex items-center gap-2 px-2 min-w-fit">
          <Activity className="text-indigo-500" size={20} />{' '}
          <h2 className="text-lg font-black text-white">Inteligência</h2>
        </div>
        <div className="flex flex-wrap gap-3 items-center justify-end flex-1">
          <div className="flex items-center gap-2 bg-slate-900 p-1.5 rounded-2xl border border-slate-700 min-w-fit">
            <DatePicker value={startDate} onChange={setStartDate} />
            <span className="text-slate-500">-</span>
            <DatePicker value={endDate} onChange={setEndDate} />
          </div>
          <div className="flex gap-2 min-w-fit">
            <button
              onClick={setThisWeek}
              className="px-3 py-2 rounded-xl bg-slate-700 text-slate-400 text-[10px] font-bold hover:bg-slate-600 transition-colors uppercase"
            >
              Semana
            </button>
            <button
              onClick={setThisMonth}
              className="px-3 py-2 rounded-xl bg-indigo-900/30 text-indigo-400 text-[10px] font-bold hover:bg-indigo-900/50 transition-colors uppercase"
            >
              Mês
            </button>
            <button
              onClick={setAllTime}
              className="px-3 py-2 rounded-xl bg-slate-600 text-white text-[10px] font-bold hover:bg-slate-500 transition-colors uppercase"
            >
              Geral
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-slate-800 p-5 rounded-[2rem] border border-slate-700 shadow-sm flex flex-col justify-between h-32 relative overflow-hidden">
          <div className="flex justify-between items-start z-10">
            <div className="p-2 bg-indigo-900/30 text-indigo-400 rounded-xl">
              <Wallet size={18} />
            </div>
            <span
              className={`text-[10px] font-bold px-2 py-1 rounded-full ${
                kpis.balance >= 0
                  ? 'bg-emerald-900/30 text-emerald-400'
                  : 'bg-red-900/30 text-red-400'
              }`}
            >
              {kpis.balance >= 0 ? 'Lucro' : 'Déficit'}
            </span>
          </div>
          <div className="z-10">
            <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest">
              Resultado
            </p>
            <p
              className={`text-2xl font-black ${
                kpis.balance >= 0 ? 'text-white' : 'text-red-500'
              } ${blurClass}`}
            >
              {formatMoney(kpis.balance)}
            </p>
          </div>
        </div>
        <div className="bg-slate-800 p-5 rounded-[2rem] border border-slate-700 shadow-sm flex flex-col justify-between h-32">
          <div className="p-2 bg-orange-900/30 text-orange-400 rounded-xl w-fit">
            <Target size={18} />
          </div>
          <div>
            <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest">
              Média Diária
            </p>
            <p className={`text-2xl font-black text-white ${blurClass}`}>
              {formatMoney(avgDailySpend)}
            </p>
          </div>
        </div>
        <div className="bg-slate-800 p-5 rounded-[2rem] border border-slate-700 shadow-sm flex flex-col justify-between h-32">
          <div className="p-2 bg-red-900/30 text-red-400 rounded-xl w-fit">
            <TrendingDown size={18} />
          </div>
          <div>
            <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest truncate">
              Maior Gasto
            </p>
            <p
              className={`text-2xl font-black text-white truncate ${blurClass}`}
              title={formatMoney(biggestExpense.value)}
            >
              {formatMoney(biggestExpense.value)}
            </p>
            <p className="text-[10px] text-slate-400 truncate">
              {biggestExpense.description}
            </p>
          </div>
        </div>
        <div className="bg-slate-950 p-5 rounded-[2rem] shadow-lg flex flex-col justify-between h-32 text-white relative overflow-hidden border border-slate-800">
          <div className="p-2 bg-white/10 rounded-xl w-fit">
            <Percent size={18} />
          </div>
          <div className="z-10">
            <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest">
              Taxa de Economia
            </p>
            <div className="flex items-baseline gap-2">
              <p
                className={`text-2xl font-black ${
                  kpis.savingsRate < 0 ? 'text-red-400' : 'text-emerald-400'
                } ${blurClass}`}
              >
                {kpis.savingsRate.toFixed(1)}%
              </p>
            </div>
          </div>
        </div>
      </div>

      {filteredData.length === 0 ? (
        <div className="text-center py-20 opacity-50">
          <Filter size={48} className="mx-auto mb-4 text-slate-400" />
          <p className="font-bold text-lg text-slate-400">
            Sem dados neste período
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            <div className="xl:col-span-2 bg-slate-800 p-6 rounded-[2.5rem] shadow-sm border border-slate-700">
              <h3 className="font-bold text-white flex items-center gap-2 mb-6">
                <TrendingUp size={18} /> Fluxo de Caixa
              </h3>
              <div className={`h-64 sm:h-72 w-full ${blurClass}`}>
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={dailyFlowData}>
                    <defs>
                      <linearGradient
                        id="colorIncome"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="5%"
                          stopColor="#10b981"
                          stopOpacity={0.2}
                        />
                        <stop
                          offset="95%"
                          stopColor="#10b981"
                          stopOpacity={0}
                        />
                      </linearGradient>
                      <linearGradient
                        id="colorExpense"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="5%"
                          stopColor="#ef4444"
                          stopOpacity={0.2}
                        />
                        <stop
                          offset="95%"
                          stopColor="#ef4444"
                          stopOpacity={0}
                        />
                      </linearGradient>
                    </defs>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                      stroke="#334155"
                      opacity={0.2}
                    />
                    <XAxis
                      dataKey="date"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 10, fill: '#94a3b8' }}
                      minTickGap={20}
                    />
                    <YAxis
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 10, fill: '#94a3b8' }}
                      tickFormatter={(val) => `R$${val}`}
                      width={60}
                    />
                    <Tooltip
                      contentStyle={{
                        borderRadius: '16px',
                        border: 'none',
                        boxShadow: '0 10px 30px -10px rgba(0,0,0,0.5)',
                        backgroundColor: '#0f172a',
                        color: '#fff',
                      }}
                      formatter={(value) => formatMoney(value)}
                    />
                    <Area
                      type="monotone"
                      dataKey="income"
                      name="Entradas"
                      stroke="#10b981"
                      strokeWidth={3}
                      fillOpacity={1}
                      fill="url(#colorIncome)"
                    />
                    <Area
                      type="monotone"
                      dataKey="expense"
                      name="Saídas"
                      stroke="#ef4444"
                      strokeWidth={3}
                      fillOpacity={1}
                      fill="url(#colorExpense)"
                    />
                    <Legend iconType="circle" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
            <div className="bg-slate-800 p-6 rounded-[2.5rem] shadow-sm border border-slate-700 flex flex-col">
              <h3 className="font-bold text-white mb-2 flex items-center gap-2">
                <CreditCard size={18} /> Crédito vs Débito
              </h3>
              <div className={`flex-1 min-h-[250px] relative ${blurClass}`}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={paymentStats.data}
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                      stroke="none"
                    >
                      {paymentStats.data.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        borderRadius: '12px',
                        border: 'none',
                        backgroundColor: '#0f172a',
                        color: '#fff',
                      }}
                      formatter={(value) => formatMoney(value)}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <span className="text-[10px] font-bold text-slate-400 uppercase">
                    Total Gasto
                  </span>
                  <span className="text-lg font-black text-white">
                    {formatMoney(paymentStats.total)}
                  </span>
                </div>
              </div>
            </div>
          </div>
          <div className="bg-slate-800 p-6 rounded-[2.5rem] shadow-sm border border-slate-700">
            <h3 className="font-bold text-white mb-6 flex items-center gap-2">
              <PieIcon size={18} /> Top Gastos
            </h3>
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-x-12 gap-y-6">
              {categoryStats.slice(0, 6).map((cat, i) => (
                <div key={i} className="flex items-center gap-4 group">
                  <div
                    className="w-10 h-10 rounded-2xl flex items-center justify-center text-lg font-bold transition-transform group-hover:scale-110"
                    style={{
                      backgroundColor: cat.color + '20',
                      color: cat.color,
                    }}
                  >
                    {i + 1}
                  </div>
                  <div className="flex-1">
                    <div className="flex justify-between mb-1">
                      <span className="text-sm font-bold text-white">
                        {cat.name}
                      </span>
                      <span
                        className={`text-sm font-black text-white ${blurClass}`}
                      >
                        {formatMoney(cat.value)}
                      </span>
                    </div>
                    <div className="w-full bg-slate-700 h-2.5 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-1000"
                        style={{
                          width: `${(cat.value / kpis.expense) * 100}%`,
                          backgroundColor: cat.color,
                        }}
                      ></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
};
