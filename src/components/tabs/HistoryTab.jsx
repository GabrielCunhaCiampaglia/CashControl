import React, { useState, useMemo } from 'react';
import {
  ArrowUpCircle,
  Trash2,
  Edit2,
  Filter,
  Calendar,
  Search,
} from 'lucide-react';
import { getCategory } from '../../utils/constants';
import { DatePicker } from '../ui/DatePicker'; // <--- Import

export const HistoryTab = ({
  transactions,
  openModal,
  deleteItem,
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
  const [searchTerm, setSearchTerm] = useState('');

  const filteredTransactions = useMemo(() => {
    return transactions.filter((t) => {
      const matchDate =
        (!startDate || t.date >= startDate) && (!endDate || t.date <= endDate);
      const matchSearch = t.description
        .toLowerCase()
        .includes(searchTerm.toLowerCase());
      return matchDate && matchSearch;
    });
  }, [transactions, startDate, endDate, searchTerm]);

  const periodStats = useMemo(() => {
    let income = 0;
    let expense = 0;
    filteredTransactions.forEach((t) => {
      if (t.type === 'income') income += t.value;
      else expense += t.value;
    });
    return { income, expense, balance: income - expense };
  }, [filteredTransactions]);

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
  const clearFilters = () => {
    setStartDate('');
    setEndDate('');
    setSearchTerm('');
  };
  const blurClass = privacyMode ? 'blur-md select-none' : '';

  return (
    <div className="space-y-6 animate-in slide-in-from-right-4 max-w-5xl mx-auto">
      <div className="bg-slate-800 p-6 rounded-[2.5rem] shadow-sm border border-slate-700 flex flex-col gap-6">
        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="relative w-full md:w-auto flex-1">
            <Search
              className="absolute left-4 top-3.5 text-slate-400"
              size={18}
            />
            <input
              type="text"
              placeholder="Buscar..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-slate-900 pl-12 pr-4 py-3 rounded-2xl font-bold text-white outline-none focus:ring-2 focus:ring-indigo-900 transition-all placeholder:text-slate-500"
            />
          </div>
          <div className="flex gap-2 w-full md:w-auto justify-center">
            <button
              onClick={setThisWeek}
              className="flex-1 md:flex-none text-[10px] font-bold bg-slate-700 text-slate-300 px-4 py-3 rounded-xl hover:bg-slate-600 transition-colors uppercase tracking-wider"
            >
              Semana
            </button>
            <button
              onClick={setThisMonth}
              className="flex-1 md:flex-none text-[10px] font-bold bg-indigo-900/30 text-indigo-400 px-4 py-3 rounded-xl hover:bg-indigo-900/50 transition-colors uppercase tracking-wider"
            >
              Mês
            </button>
            <button
              onClick={clearFilters}
              className="flex-1 md:flex-none text-[10px] font-bold bg-slate-600 text-white px-4 py-3 rounded-xl hover:bg-slate-500 transition-colors uppercase tracking-wider"
            >
              Todos
            </button>
          </div>
        </div>

        <div className="flex flex-col md:flex-row items-center gap-4 bg-slate-900 p-2 rounded-2xl border border-slate-700">
          <div className="flex items-center gap-3 w-full px-4">
            <span className="text-xs font-bold text-slate-400 uppercase">
              De:
            </span>
            <DatePicker value={startDate} onChange={setStartDate} />
          </div>
          <div className="w-px h-8 bg-slate-700 hidden md:block"></div>
          <div className="h-px w-full bg-slate-700 md:hidden"></div>
          <div className="flex items-center gap-3 w-full px-4">
            <span className="text-xs font-bold text-slate-400 uppercase">
              Até:
            </span>
            <DatePicker value={endDate} onChange={setEndDate} />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div className="bg-emerald-900/20 p-4 rounded-2xl border border-emerald-900/50 text-center">
            <p className="text-[10px] font-black text-emerald-400 uppercase tracking-wider mb-1">
              Entradas
            </p>
            <p
              className={`text-sm md:text-lg font-black text-emerald-400 ${blurClass}`}
            >
              + R$ {periodStats.income.toLocaleString('pt-BR')}
            </p>
          </div>
          <div className="bg-red-900/20 p-4 rounded-2xl border border-red-900/50 text-center">
            <p className="text-[10px] font-black text-red-400 uppercase tracking-wider mb-1">
              Saídas
            </p>
            <p
              className={`text-sm md:text-lg font-black text-red-400 ${blurClass}`}
            >
              - R$ {periodStats.expense.toLocaleString('pt-BR')}
            </p>
          </div>
          <div
            className={`p-4 rounded-2xl border text-center ${
              periodStats.balance >= 0
                ? 'bg-indigo-900/20 border-indigo-900/50'
                : 'bg-orange-900/20 border-orange-900/50'
            }`}
          >
            <p
              className={`text-[10px] font-black uppercase tracking-wider mb-1 ${
                periodStats.balance >= 0 ? 'text-indigo-400' : 'text-orange-400'
              }`}
            >
              Resultado
            </p>
            <p
              className={`text-sm md:text-lg font-black ${
                periodStats.balance >= 0 ? 'text-indigo-400' : 'text-orange-400'
              } ${blurClass}`}
            >
              R$ {periodStats.balance.toLocaleString('pt-BR')}
            </p>
          </div>
        </div>
      </div>

      <div className="bg-slate-800 rounded-[2.5rem] shadow-sm border border-slate-700 overflow-hidden">
        {filteredTransactions.length === 0 ? (
          <div className="p-12 text-center flex flex-col items-center gap-4">
            <div className="w-16 h-16 bg-slate-700 rounded-full flex items-center justify-center text-slate-500">
              <Filter size={32} />
            </div>
            <div>
              <p className="text-slate-400 font-bold">
                Nenhum registro encontrado
              </p>
            </div>
          </div>
        ) : (
          filteredTransactions.map((t) => {
            const categoryData = getCategory(t.category);
            const CatIcon = categoryData ? categoryData.icon : LayoutDashboard;
            return (
              <div
                key={t.id}
                className="p-5 border-b border-slate-700 flex items-center gap-4 hover:bg-slate-700/50 transition-all group last:border-0"
              >
                <div
                  className={`w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 ${
                    t.type === 'income'
                      ? 'bg-emerald-900/30 text-emerald-400'
                      : 'bg-slate-700 text-slate-400'
                  }`}
                >
                  {t.type === 'income' ? (
                    <ArrowUpCircle size={20} />
                  ) : (
                    <CatIcon size={20} />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-white text-sm truncate">
                    {t.description}
                  </p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-[10px] font-bold text-slate-400 bg-slate-700 px-2 py-0.5 rounded-md uppercase">
                      {new Date(t.date).toLocaleDateString('pt-BR', {
                        day: '2-digit',
                        month: 'short',
                      })}
                    </span>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      {t.paymentMethod === 'credit' ? 'Crédito' : 'Débito'}
                    </span>
                  </div>
                </div>
                <div className="text-right flex items-center gap-4">
                  <p
                    className={`font-black text-sm md:text-base ${
                      t.type === 'income' ? 'text-emerald-400' : 'text-white'
                    } ${blurClass}`}
                  >
                    {t.type === 'income' ? '+' : '-'} R${' '}
                    {t.value.toLocaleString('pt-BR', {
                      minimumFractionDigits: 2,
                    })}
                  </p>
                  <div className="flex gap-1 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-all transform md:translate-x-4 md:group-hover:translate-x-0">
                    <button
                      onClick={() => openModal('edit_trans', t)}
                      className="p-2 bg-slate-700 border border-slate-600 text-indigo-500 rounded-xl hover:bg-indigo-900 shadow-sm transition-colors"
                    >
                      <Edit2 size={14} />
                    </button>
                    <button
                      onClick={() => deleteItem('trans', t.id, t)}
                      className="p-2 bg-slate-700 border border-slate-600 text-red-500 rounded-xl hover:bg-red-900 shadow-sm transition-colors"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
      <p className="text-center text-[10px] font-bold text-slate-600 uppercase tracking-widest pb-4">
        Exibindo {filteredTransactions.length} registros
      </p>
    </div>
  );
};
