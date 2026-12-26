import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar,
} from 'recharts';
import { Users, Stethoscope, Calendar, CreditCard } from 'lucide-react';
import { useClinic } from '../context/ClinicContext';

const REVENUE_TREND = [
  { month: 'Jul', revenue: 142000, expenses: 68000 },
  { month: 'Aug', revenue: 168000, expenses: 72000 },
  { month: 'Sep', revenue: 155000, expenses: 69000 },
  { month: 'Oct', revenue: 189000, expenses: 74000 },
  { month: 'Nov', revenue: 210000, expenses: 81000 },
  { month: 'Dec', revenue: 245000, expenses: 85000 },
];

export default function Dashboard() {
  const { data } = useClinic();
  const cardsRef = useRef(null);

  useEffect(() => {
    if (!cardsRef.current) return;
    const ctx = gsap.context(() => {
      gsap.from('.kpi-card', {
        y: 18,
        opacity: 0,
        duration: 0.5,
        stagger: 0.08,
        ease: 'power2.out',
      });
    }, cardsRef);
    return () => ctx.revert();
  }, []);

  const totalRevenue = (data.billing || []).reduce((sum, b) => sum + Number(b.paidAmount || 0), 0);

  const kpis = [
    { label: 'Total Patients', value: data.patients?.length || 0, icon: Users, color: 'text-sky-600 bg-sky-50' },
    { label: 'Active Doctors', value: data.doctors?.length || 0, icon: Stethoscope, color: 'text-emerald-600 bg-emerald-50' },
    { label: 'Appointments', value: data.appointments?.length || 0, icon: Calendar, color: 'text-violet-600 bg-violet-50' },
    { label: 'Collected Revenue', value: `₹${totalRevenue.toLocaleString('en-IN')}`, icon: CreditCard, color: 'text-amber-600 bg-amber-50' },
  ];

  const moduleSummary = [
    { name: 'Pharmacy', count: data.pharmacy?.length || 0 },
    { name: 'Lab Tests', count: data.laboratory?.length || 0 },
    { name: 'Staff', count: data.staff?.length || 0 },
    { name: 'Inventory', count: data.inventory?.length || 0 },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">Clinic Overview</h2>
        <p className="mt-1 text-sm text-slate-500">
          Golden Ratio (φ = 1.618) balanced analytics & operational summary
        </p>
      </div>

      {/* KPI Grid */}
      <div ref={cardsRef} className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="kpi-card rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">{label}</span>
              <div className={`rounded-xl p-2.5 ${color}`}>
                <Icon className="h-5 w-5" />
              </div>
            </div>
            <p className="mt-3 text-2xl font-bold text-slate-900">{value}</p>
          </div>
        ))}
      </div>

      {/* 61.8% / 38.2% Golden Ratio Grid */}
      <div className="golden-grid">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <h3 className="mb-4 text-base font-bold text-slate-900">Revenue vs Expenses (61.8% Major Panel)</h3>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={REVENUE_TREND}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} stroke="#64748b" />
                <YAxis tick={{ fontSize: 12 }} stroke="#64748b" />
                <Tooltip />
                <Area type="monotone" dataKey="revenue" stroke="#0284c7" fill="#e0f2fe" strokeWidth={2} />
                <Area type="monotone" dataKey="expenses" stroke="#f59e0b" fill="#fef3c7" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <h3 className="mb-4 text-base font-bold text-slate-900">Operations Mix (38.2% Minor Panel)</h3>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={moduleSummary}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} stroke="#64748b" />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} stroke="#64748b" />
                <Tooltip />
                <Bar dataKey="count" fill="#0ea5e9" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
