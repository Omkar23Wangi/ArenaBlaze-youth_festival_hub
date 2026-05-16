import { useEffect, useState } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import AdminHeader from '@/components/AdminHeader';
import AdminSidebar from '@/components/AdminSidebar';
import { RiMenuSearchLine } from 'react-icons/ri';

export default function AdminPayments() {
    const router = useRouter();
    const [payments, setPayments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');

    useEffect(() => {
        const fetchPayments = async () => {
            const token = localStorage.getItem('adminToken');
            if (!token) {
                router.push('/auth/admin-login');
                return;
            }
            try {
                const res = await fetch('/api/admin/payments', {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                const data = await res.json();
                if (data.success) {
                    setPayments(data.payments);
                }
            } catch (err) {

            } finally {
                setLoading(false);
            }
        };
        fetchPayments();
    }, [router]);

    return (
        <>
            <Head>
                <title>Payments - Admin</title>
            </Head>
            <div className="flex flex-col min-h-screen bg-[#0a0a0a] font-sans text-white relative">
                <AdminHeader />
                <div className="flex flex-1">
                    <AdminSidebar />
                    <main className="flex-1 p-6 md:p-10 relative overflow-hidden bg-[#0a0a0a] h-screen overflow-y-auto w-full">
                        <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
                            <div>
                                <h1 className="text-5xl font-black uppercase tracking-tighter text-white">Payments</h1>
                                <p className="font-bold text-gray-400 uppercase">Financial transaction records</p>
                            </div>
                            <div className="relative group max-w-md w-full">
                                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-xl group-focus-within:text-neon-yellow transition-colors"><RiMenuSearchLine className='text-gray-500' /></span>
                                <input
                                    type="text"
                                    placeholder="Search Payments... "
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="w-full pl-12 pr-4 py-4 bg-white border-4 border-black rounded-2xl font-black uppercase tracking-tight focus:outline-none focus:shadow-[4px_4px_0px_#DFFF00] transition-all placeholder:text-gray-400"
                                />
                            </div>
                        </div>

                        {loading ? (
                            <div className="font-black text-xl uppercase">Loading payments...</div>
                        ) : (
                            <div className="bg-white border-4 border-black rounded-2xl shadow-[8px_8px_0px_#000] overflow-hidden">
                                <div className="overflow-x-auto w-full">
                                    <table className="w-full text-left font-bold uppercase text-sm whitespace-nowrap">
                                        <thead className="bg-neon-yellow border-b-4 border-black text-black">
                                            <tr>
                                                <th className="p-4 border-r-4 border-black">Transaction ID</th>
                                                <th className="p-4 border-r-4 border-black">User Name</th>
                                                <th className="p-4 border-r-4 border-black">Event</th>
                                                <th className="p-4 border-r-4 border-black">Amount</th>
                                                <th className="p-4 border-r-4 border-black">Method / Bank</th>
                                                <th className="p-4 border-r-4 border-black">Status</th>
                                                <th className="p-4">Date</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {payments
                                                .filter(payment =>
                                                    payment.eventName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                                                    payment.userName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                                                    (payment.razorpayPaymentId && payment.razorpayPaymentId.toLowerCase().includes(searchQuery.toLowerCase()))
                                                )
                                                .map((payment) => (
                                                    <tr key={payment._id} className="text-black border-b-4 border-black hover:bg-gray-100 transition-colors">
                                                        <td className="p-4 border-r-4 border-black font-mono">{payment.razorpayPaymentId || payment.razorpayOrderId}</td>
                                                        <td className="p-4 border-r-4 border-black">{payment.userName}</td>
                                                        <td className="p-4 border-r-4 border-black">{payment.eventName}</td>
                                                        <td className="p-4 border-r-4 border-black text-green-600">₹{parseFloat(payment.amount).toFixed(2)}</td>
                                                        <td className="p-4 border-r-4 border-black text-xs">
                                                            Method: {payment.method || 'Online'} <br />
                                                            Bank: {payment.bank || 'Cards/UPI'}
                                                        </td>
                                                        <td className="p-4 border-r-4 border-black">
                                                            <span className="px-2 py-1 bg-black text-neon-yellow border-2 border-black rounded-md">
                                                                {payment.status}
                                                            </span>
                                                        </td>
                                                        <td className="p-4">
                                                            {new Date(payment.createdAt).toLocaleString()}
                                                        </td>
                                                    </tr>
                                                ))}
                                            {payments.length === 0 && (
                                                <tr>
                                                    <td colSpan="7" className="p-8 text-center text-xl font-black">No payments found.</td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}
                    </main>
                </div>
            </div>
        </>
    );
}
