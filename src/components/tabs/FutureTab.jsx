import React, { useState, useMemo } from 'react';
import {
  Calendar as CalendarIcon,
  TrendingUp,
  CreditCard,
  Repeat,
  Wallet,
  Trash2,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ComposedChart,
  ReferenceLine,
} from 'recharts';
import { DatePicker } from '../ui/DatePicker'; // <--- Import

export const FutureTab = ({
  projectionData,
  scheduled,
  installments,
  openModal,
  deleteItem,
  privacyMode,
}) => {
  const getToday = () => new Date().toISOString().split('T')[0];
  const getFutureDate = (days) => {
    const d = new Date();
    d.setDate(d.getDate() + days);
    return d.toISOString().split('T')[0];
  };

  const [startDate, setStartDate] = useState(getToday());
  const [endDate, setEndDate] = useState(getFutureDate(30));

  const projectionEngine = useMemo(() => {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const daysDiff = Math.ceil((end - start) / (1000 * 60 * 60 * 24));

    let currentBalance = projectionData[0]?.balance || 0;
    const timeline = [];
    let totalFixed = 0;
    let totalInstallments = 0;

    for (let i = 0; i <= daysDiff; i++) {
      const currentDate = new Date(start);
      currentDate.setDate(start.getDate() + i);
      const dateStr = currentDate.toISOString().split('T')[0];
      const dayOfMonth = currentDate.getDate();
      let dailyChange = 0;

      scheduled.forEach((item) => {
        if (item.dayOfMonth === dayOfMonth) {
          const val = parseFloat(item.value);
          dailyChange -= val;
          totalFixed += val;
        }
      });
      installments.forEach((inst) => {
        const dueDay = new Date(inst.startDate).getDate();
        if (dayOfMonth === dueDay) {
          const parcelValue =
            inst.valuePerMonth || inst.totalValue / inst.count;
          dailyChange -= parcelValue;
          totalInstallments += parcelValue;
        }
      });

      currentBalance += dailyChange;
      timeline.push({
        date: dateStr,
        displayDate: currentDate.toLocaleDateString('pt-BR', {
          day: '2-digit',
          month: '2-digit',
        }),
        balance: currentBalance,
      });
    }
    return {
      timeline,
      totalFixed,
      totalInstallments,
      projectedBalance: currentBalance,
    };
  }, [startDate, endDate, scheduled, installments, projectionData]);

  const formatMoney = (val) =>
    val.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  const blurClass = privacyMode ? 'blur-md select-none' : '';

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 max-w-7xl mx-auto pb-10">
      <div className="bg-slate-800 p-6 rounded-[2.5rem] shadow-sm border border-slate-700 flex flex-col md:flex-row justify-between items-center gap-6">
        <div>
          <h2 className="text-2xl font-black text-white flex items-center gap-2">
            <CalendarIcon className="text-indigo-500" /> Planejamento
          </h2>
          <p className="text-slate-500 text-sm font-medium">
            Controle de parcelas e custos fixos.
          </p>
        </div>
        <div className="flex items-center gap-3 bg-slate-900 p-1.5 rounded-2xl border border-slate-700 hover:border-indigo-500/30 transition-colors">
          <DatePicker value={startDate} onChange={setStartDate} />
          <span className="text-slate-500 font-bold">ATÉ</span>
          <DatePicker value={endDate} onChange={setEndDate} />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-indigo-600 p-6 rounded-[2.5rem] text-white shadow-xl shadow-indigo-900/20 relative overflow-hidden">
          <div className="relative z-10">
            <p className="text-indigo-200 text-xs font-black uppercase tracking-widest mb-2 flex items-center gap-2">
              <TrendingUp size={14} /> Saldo Projetado
            </p>
            <p className={`text-4xl font-black ${blurClass}`}>
              {formatMoney(projectionEngine.projectedBalance)}
            </p>
            <p className="text-indigo-200 text-xs mt-2 opacity-80">
              Previsão para o fim do período.
            </p>
          </div>
          <div className="absolute -right-5 -bottom-5 opacity-10 rotate-12">
            <Wallet size={150} />
          </div>
        </div>
        <div className="bg-slate-800 p-6 rounded-[2.5rem] border border-slate-700 shadow-sm flex flex-col justify-center">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-purple-900/30 text-purple-500 rounded-xl">
              <CreditCard size={20} />
            </div>
            <span className="text-xs font-black text-slate-400 uppercase">
              Cartão (Período)
            </span>
          </div>
          <p className={`text-2xl font-black text-white ${blurClass}`}>
            {formatMoney(projectionEngine.totalInstallments)}
          </p>
        </div>
        <div className="bg-slate-800 p-6 rounded-[2.5rem] border border-slate-700 shadow-sm flex flex-col justify-center">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-orange-900/30 text-orange-500 rounded-xl">
              <Repeat size={20} />
            </div>
            <span className="text-xs font-black text-slate-400 uppercase">
              Fixos (Período)
            </span>
          </div>
          <p className={`text-2xl font-black text-white ${blurClass}`}>
            {formatMoney(projectionEngine.totalFixed)}
          </p>
        </div>
      </div>

      <div className="bg-slate-800 p-6 rounded-[2.5rem] shadow-sm border border-slate-700">
        <h3 className="font-bold text-white mb-6 flex items-center gap-2">
          <TrendingUp size={18} /> Linha do Tempo
        </h3>
        <div
          className={`w-full overflow-x-auto pb-4 custom-scrollbar ${blurClass}`}
        >
          <div
            style={{
              minWidth: `${Math.max(
                1000,
                projectionEngine.timeline.length * 50
              )}px`,
              height: '350px',
            }}
          >
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart
                data={projectionEngine.timeline}
                margin={{ top: 20, right: 20, bottom: 20, left: 0 }}
              >
                <defs>
                  <linearGradient id="colorBalance" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#334155"
                  opacity={0.2}
                />
                <XAxis
                  dataKey="displayDate"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 11, fill: '#94a3b8', fontWeight: 'bold' }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 11, fill: '#94a3b8' }}
                  tickFormatter={(val) => `R$${val / 1000}k`}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: '16px',
                    border: 'none',
                    backgroundColor: '#1e293b',
                    color: '#fff',
                  }}
                  formatter={(value) => formatMoney(value)}
                />
                <ReferenceLine y={0} stroke="#ef4444" strokeDasharray="3 3" />
                <Area
                  type="monotone"
                  dataKey="balance"
                  name="Saldo"
                  stroke="#6366f1"
                  strokeWidth={4}
                  fill="url(#colorBalance)"
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-slate-800 p-6 rounded-[2.5rem] shadow-sm border border-slate-700 flex flex-col h-[400px]">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-bold text-white flex items-center gap-2">
              <CreditCard size={18} /> Compras Parceladas Ativas
            </h3>
          </div>
          <div className="overflow-y-auto pr-2 custom-scrollbar flex-1 space-y-3">
            {installments.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-slate-500 opacity-50">
                <CreditCard size={40} className="mb-2" />
                <p className="text-xs font-bold">Nenhum plano ativo</p>
              </div>
            ) : (
              installments.map((inst, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between p-4 bg-slate-700 rounded-2xl border border-slate-600 group relative"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-white dark:bg-slate-600 rounded-xl flex items-center justify-center text-indigo-500 shadow-sm font-black text-xs">
                      {inst.count}x
                    </div>
                    <div>
                      <p className="font-bold text-white text-sm">
                        {inst.description}
                      </p>
                      <p className="text-[10px] font-bold text-slate-400 uppercase">
                        {formatMoney(
                          inst.valuePerMonth || inst.totalValue / inst.count
                        )}
                        /mês
                      </p>
                    </div>
                  </div>
                  <div className="text-right flex items-center gap-3">
                    <div className={blurClass}>
                      <p className="text-xs font-black text-white">Restante</p>
                      <p className="text-xs text-slate-400 font-medium">
                        {formatMoney(
                          inst.totalValue -
                            (inst.paid || 0) *
                              (inst.valuePerMonth ||
                                inst.totalValue / inst.count)
                        )}
                      </p>
                    </div>
                    <button
                      onClick={() => deleteItem('inst', inst.id, inst)}
                      className="p-2 bg-red-900/30 text-red-500 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-900/50"
                      title="Excluir Plano"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
        <div className="bg-slate-800 p-6 rounded-[2.5rem] shadow-sm border border-slate-700 flex flex-col h-[400px]">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-bold text-white flex items-center gap-2">
              <Repeat size={18} /> Custos Fixos Mensais
            </h3>
            <button
              onClick={() => openModal('new_recur')}
              className="text-[10px] font-black bg-slate-600 text-white px-3 py-1.5 rounded-lg hover:bg-slate-500 transition-colors"
            >
              + NOVO
            </button>
          </div>
          <div className="overflow-y-auto pr-2 custom-scrollbar flex-1 space-y-3">
            {scheduled.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-slate-500 opacity-50">
                <Repeat size={40} className="mb-2" />
                <p className="text-xs font-bold">Sem contas fixas</p>
              </div>
            ) : (
              scheduled.map((item, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between p-4 bg-slate-700 rounded-2xl border border-slate-600 group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-orange-900/30 text-orange-500 rounded-xl flex items-center justify-center font-black text-sm">
                      {item.dayOfMonth}
                    </div>
                    <div>
                      <p className="font-bold text-white text-sm">
                        {item.description}
                      </p>
                      <p className="text-[10px] font-bold text-slate-400 uppercase">
                        Todo dia {item.dayOfMonth}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <p className={`font-black text-white ${blurClass}`}>
                      {formatMoney(item.value)}
                    </p>
                    <button
                      onClick={() => deleteItem('sched', item.id, item)}
                      className="text-slate-400 hover:text-red-500 transition-colors"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
