import { StatCardSkeleton, TableRowSkeleton } from '@/components/Skeleton';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import AdminHeader from '@/components/AdminHeader';
import AdminSidebar from '@/components/AdminSidebar';
import { BsFillRocketTakeoffFill } from "react-icons/bs";
import dynamic from 'next/dynamic';

const AIAnalysisPanel = dynamic(() => import('@/components/AIAnalysisPanel'), { ssr: false });

export default function AdminDashboard() {
  const router = useRouter();
  const [stats, setStats] = useState({
    totalRegistrations: 0,
    totalUsers: 0,
    pendingApprovals: 0,
    scheduledEvents: 0,
    totalRevenue: 0,
    recentEnrollments: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('adminToken');
    if (!token) {
      router.push('/auth/login');
      return;
    }
    fetchStats();
  }, [router]);

  const fetchStats = async () => {
    try {
      const token = localStorage.getItem('adminToken');
      const headers = { 'Authorization': `Bearer ${token}` };

      const [regRes, userRes, payRes, enrollRes] = await Promise.all([
        fetch('/api/admin/registrations', { headers }),
        fetch('/api/admin/users', { headers }),
        fetch('/api/admin/payments', { headers }),
        fetch('/api/admin/enrollments', { headers })
      ]);

      if (regRes.ok && userRes.ok && payRes.ok && enrollRes.ok) {
        const [regData, userData, payData, enrollData] = await Promise.all([
          regRes.json(), userRes.json(), payRes.json(), enrollRes.json()
        ]);

        const registrations = regData.registrations || [];
        const users = userData.users || [];
        const payments = payData.payments || [];
        const enrollments = enrollData.enrollments || [];

        const revenue = payments.reduce((acc, curr) => acc + (parseFloat(curr.amount) || 0), 0);

        setStats({
          totalRegistrations: registrations.length,
          totalUsers: users.length,
          pendingApprovals: registrations.filter(r => r.status === 'Pending').length,
          scheduledEvents: registrations.filter(r => r.status === 'Scheduled').length,
          totalRevenue: revenue,
          recentEnrollments: enrollments.slice(0, 5) 
        });
      }
    } catch (err) {

    } finally {

      setTimeout(() => setLoading(false), 1200);
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-dark font-sans text-white">
      <Head>
        <title>Admin Dashboard - Arena Blaze</title>
      </Head>
      <AdminHeader />
      <div className="flex flex-1">
        <AdminSidebar />
        <main className="flex-1 p-4 sm:p-6 md:p-10 w-full overflow-y-auto overflow-x-hidden bg-dark">
          {}
          <div className="bg-black text-white rounded-3xl sm:rounded-4xl p-6 sm:p-10 border-4 border-neon-yellow shadow-[6px_6px_0px_#000] sm:shadow-[12px_12px_0px_#000] mb-8 sm:mb-12 relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-4 sm:p-8 opacity-10 group-hover:opacity-20 transition-opacity">
              <span className="text-7xl sm:text-9xl text-white"><BsFillRocketTakeoffFill /></span>
            </div>
            <div className="relative z-10">
              <h1 className="text-3xl sm:text-5xl md:text-6xl font-black uppercase mb-2 sm:mb-4 tracking-tighter leading-tight">Admin <span className="text-neon-yellow">Master</span></h1>
              <p className="text-sm sm:text-xl font-bold uppercase tracking-widest text-gray-400">Command Center & Analytics Engine</p>
            </div>
          </div>

          {}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-8 mb-8 sm:mb-12">
            {loading ? (
              Array(4).fill(0).map((_, i) => <StatCardSkeleton key={i} />)
            ) : (
              <>
                <div className="bg-white/5 border-4 border-white/10 rounded-2xl sm:rounded-3xl p-5 sm:p-6 shadow-[6px_6px_0px_#22c55e] sm:shadow-[8px_8px_0px_#22c55e] relative">
                  <div className="absolute -top-3 -right-3 sm:-top-4 sm:-right-4 bg-green-500 text-white p-2 sm:p-3 rounded-xl sm:rounded-2xl border-4 border-black font-black text-sm sm:text-base">₹</div>
                  <h3 className="font-black uppercase text-[10px] sm:text-xs mb-1 sm:mb-2 text-gray-400">Gross Revenue</h3>
                  <div className="text-2xl sm:text-4xl font-black text-white">₹{stats.totalRevenue.toLocaleString()}</div>
                  <div className="mt-1 sm:mt-2 text-[9px] sm:text-[10px] uppercase font-bold text-green-600">Total processed</div>
                </div>

                <div className="bg-neon-yellow border-4 border-black rounded-2xl sm:rounded-3xl p-5 sm:p-6 shadow-[6px_6px_0px_#000] sm:shadow-[8px_8px_0px_#000]">
                  <h3 className="font-black uppercase text-[10px] sm:text-xs mb-1 sm:mb-2 text-black">Total Enrollments</h3>
                  <div className="text-2xl sm:text-4xl font-black text-black">{stats.totalRegistrations}</div>
                  <div className="mt-1 sm:mt-2 text-[9px] sm:text-[10px] uppercase font-bold text-black opacity-60">Success registrations</div>
                </div>

                <div className="bg-black text-white border-4 border-black rounded-2xl sm:rounded-3xl p-5 sm:p-6 shadow-[6px_6px_0px_#ffffff] sm:shadow-[8px_8px_0px_#ffffff]">
                  <h3 className="font-black uppercase text-[10px] sm:text-xs mb-1 sm:mb-2 text-gray-400">Total Athletes</h3>
                  <div className="text-2xl sm:text-4xl font-black text-white">{stats.totalUsers}</div>
                  <div className="mt-1 sm:mt-2 text-[9px] sm:text-[10px] uppercase font-bold text-neon-yellow">Platform members</div>
                </div>

                <div className="bg-white/5 border-4 border-white/10 rounded-2xl sm:rounded-3xl p-5 sm:p-6 shadow-[6px_6px_0px_#f97316] sm:shadow-[8px_8px_0px_#f97316]">
                  <h3 className="font-black uppercase text-[10px] sm:text-xs mb-1 sm:mb-2 text-gray-400">Scheduled</h3>
                  <div className="text-2xl sm:text-4xl font-black text-orange-500">{stats.scheduledEvents}</div>
                  <div className="mt-1 sm:mt-2 text-[9px] sm:text-[10px] uppercase font-bold text-orange-600">Active timers set</div>
                </div>
              </>
            )}
          </div>

          {/* AI Analysis Panel */}
          {!loading && <AIAnalysisPanel />}

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 bg-white/5 border-4 border-white/10 rounded-4xl p-8 shadow-[10px_10px_0px_rgba(255,255,255,0.05)]">
              <div className="flex justify-between items-center mb-8">
                <h2 className="text-2xl font-black uppercase tracking-tighter text-white">Recent Enrollments</h2>
                <Link href="/admin/enrollments" className="text-xs font-black uppercase underline hover:text-neon-yellow transition-colors">View All →</Link>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left font-bold uppercase text-xs">
                  <thead className="border-b-4 border-white/10">
                    <tr className="text-gray-400">
                      <th className="pb-4">Athlete / Event</th>
                      <th className="pb-4">Status</th>
                      <th className="pb-4">Payment</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y-2 divide-white/5">
                    {loading ? (
                      Array(5).fill(0).map((_, i) => <TableRowSkeleton key={i} />)
                    ) : (
                      stats.recentEnrollments.map((en, idx) => (
                        <tr key={idx} className="hover:bg-black transition-colors">
                          <td className="py-4">
                            <div className="font-black text-white">{en.userName}</div>
                            <div className="text-[10px] text-gray-400">{en.eventName}</div>
                          </td>
                          <td className="py-4">
                            <span className="bg-black text-neon-yellow px-2 py-0.5 rounded border border-neon-yellow text-[9px]">{en.status}</span>
                          </td>
                          <td className="py-4">
                            <div className={`text-[10px] ${en.paymentStatus === 'Completed' ? 'text-green-600' : 'text-red-500'}`}>{en.paymentStatus}</div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="space-y-6">
              <h2 className="text-2xl font-black uppercase tracking-tighter mb-6 text-white">Operations</h2>
              <Link href="/admin/registrations" className="block group">
                <div className="bg-white/5 border-4 border-white/10 rounded-2xl p-6 shadow-[6px_6px_0px_rgba(255,255,255,0.05)] group-hover:translate-x-2 group-hover:-translate-y-2 transition-all group-hover:bg-neon-yellow">
                  <div className="text-3xl mb-2">📋</div>
                  <h3 className="font-black uppercase text-lg text-white group-hover:text-black">Manage Timers</h3>
                  <p className="text-[10px] font-bold uppercase text-gray-400 group-hover:text-black">Schedule events & venues</p>
                </div>
              </Link>
              <Link href="/admin/events" className="block group">
                <div className="bg-white/5 border-4 border-white/10 rounded-2xl p-6 shadow-[6px_6px_0px_rgba(255,255,255,0.05)] group-hover:translate-x-2 group-hover:-translate-y-2 transition-all group-hover:bg-white group-hover:text-black">
                  <div className="text-3xl mb-2">⚙️</div>
                  <h3 className="font-black uppercase text-lg text-white group-hover:text-black">Global Config</h3>
                  <p className="text-[10px] font-bold uppercase text-gray-400 group-hover:text-gray-800">Set fees and deadlines</p>
                </div>
              </Link>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

