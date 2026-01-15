import React from 'react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  BarChart,
  CartesianGrid,
  XAxis,
  Bar,
  AreaChart,
  Area,
} from 'recharts';

export const CategoryPieChart = ({ data }) => (
  <ResponsiveContainer width="100%" height={250}>
    <PieChart>
      <Pie
        data={data}
        innerRadius={60}
        outerRadius={100}
        paddingAngle={5}
        dataKey="value"
      >
        {data.map((entry, index) => (
          <Cell key={`cell-${index}`} fill={entry.color} stroke="none" />
        ))}
      </Pie>
      <Tooltip
        contentStyle={{
          borderRadius: '12px',
          border: 'none',
          boxShadow: '0 10px 40px -10px rgba(0,0,0,0.1)',
        }}
      />
    </PieChart>
  </ResponsiveContainer>
);

export const WeeklyBarChart = ({ data }) => (
  <ResponsiveContainer width="100%" height={250}>
    <BarChart data={data}>
      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
      <XAxis
        dataKey="day"
        axisLine={false}
        tickLine={false}
        tick={{ fontSize: 10, fill: '#94a3b8' }}
      />
      <Tooltip
        cursor={{ fill: '#f8fafc' }}
        contentStyle={{ borderRadius: '12px', border: 'none' }}
      />
      <Bar dataKey="gasto" fill="#6366f1" radius={[4, 4, 0, 0]} barSize={20} />
    </BarChart>
  </ResponsiveContainer>
);

export const BalanceAreaChart = ({ data }) => (
  <ResponsiveContainer width="100%" height="100%">
    <AreaChart data={data}>
      <defs>
        <linearGradient id="colorFuture" x1="0" y1="0" x2="0" y2="1">
          <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
          <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
        </linearGradient>
      </defs>
      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
      <XAxis
        dataKey="displayDate"
        axisLine={false}
        tickLine={false}
        tick={{ fontSize: 10, fill: '#94a3b8' }}
        interval={10}
      />
      <Tooltip
        contentStyle={{
          borderRadius: '12px',
          border: 'none',
          boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
        }}
      />
      <Area
        type="monotone"
        dataKey="balance"
        stroke="#6366f1"
        strokeWidth={3}
        fill="url(#colorFuture)"
      />
    </AreaChart>
  </ResponsiveContainer>
);
