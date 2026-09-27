import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import AdminHeader from '@/components/AdminHeader';
import Footer from '@/components/Footer';
import AdminSidebar from '@/components/AdminSidebar';
import { useToast } from '@/context/ToastContext';
import { AiOutlineLoading3Quarters } from 'react-icons/ai';
import Head from 'next/head';

export default function RegisteredUsers() {
    const router = useRouter();
    const { showToast } = useToast();
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    const [showBlockModal, setShowBlockModal] = useState(false);
    const [selectedUser, setSelectedUser] = useState(null);
    const [blockDuration, setBlockDuration] = useState('1');
    const [processing, setProcessing] = useState(false);

    useEffect(() => {
        const token = localStorage.getItem('adminToken');
        if (!token) {
            router.push('/auth/login');
            return;
        }
        fetchUsers();
    }, [router]);

    const fetchUsers = async () => {
        try {
            const token = localStorage.getItem('adminToken');
            const response = await fetch('/api/admin/users', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (response.ok) {
                const data = await response.json();
                setUsers(data.users || []);
            }
        } catch (err) {

        } finally {
            setLoading(false);
        }
    };

    const handleBlockAction = async (userId, action, duration = '1') => {
        setProcessing(true);
        try {
            const token = localStorage.getItem('adminToken');
            const response = await fetch('/api/admin/users/block', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ userId, action, duration })
            });

            const data = await response.json();
            if (response.ok) {
                showToast(data.message, 'success');
                setShowBlockModal(false);
                fetchUsers();
            } else {
                showToast(data.message || 'Action failed', 'error');
            }
        } catch (err) {
            showToast('Something went wrong', 'error');
        } finally {
            setProcessing(false);
        }
    };

    const filteredUsers = users.filter(user =>
        user.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (loading) return (
        <div className="flex h-screen items-center justify-center bg-black">
            <h1 className="text-neon-yellow text-4xl font-black uppercase animate-pulse">Loading Arena Blaze Access Control...</h1>
        </div>
    );

    return (
        <div className="flex flex-col min-h-screen bg-dark font-sans text-white relative">
            <Head>
                <title>Registered Users - Admin</title>
            </Head>
            <AdminHeader />
            <div className="flex flex-1 relative z-10 w-full overflow-y-auto">
                <AdminSidebar className="hidden lg:block" />
                <main className="flex-1 p-6 md:p-10 relative overflow-hidden bg-dark">
                    <div className="mb-10">
                        <h1 className="text-5xl font-black uppercase tracking-tighter">Registered <span className="text-neon-yellow">Users</span></h1>
                        <p className="font-bold text-gray-500 uppercase">Access Management Center</p>
                    </div>

                    <div className="mb-10">

                        <input
                            type="text"
                            placeholder="Search users by name or email..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full px-6 py-5 bg-black border-4 border-white rounded-4xl font-black uppercase outline-none focus:bg-neon-yellow focus:text-black transition-all shadow-[8px_8px_0px_#fff]"
                        />
                    </div>

                    <div className="grid grid-cols-1 gap-6">
                        {filteredUsers.map((user) => (
                            <div key={user.id} className={`bg-black border-4 ${user.isBlocked ? 'border-red-600 shadow-[8px_8px_0px_#dc2626]' : 'border-white shadow-[8px_8px_0px_#fff]'} rounded-4xl p-8 hover:shadow-[12px_12px_0px_#DFFF00] transition-all group relative overflow-hidden`}>
                                {user.isBlocked && (
                                    <div className="absolute top-0 right-0 bg-red-600 text-white font-black uppercase px-6 py-2 rounded-bl-3xl border-b-4 border-l-4 border-black text-xs animate-bounce">
                                        Blocked Account
                                    </div>
                                )}

                                <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
                                    <div className="flex-1">
                                        <h3 className="text-3xl font-black uppercase text-white mb-2 tracking-tighter">
                                            <span className="text-neon-yellow">Name: </span>{user.name}
                                        </h3>
                                        <div className="space-y-1">
                                            <p className="font-bold uppercase text-gray-400 text-sm flex items-center gap-2">
                                                <span className="text-neon-yellow">Email: </span>{user.email}
                                            </p>
                                            <p className="font-bold uppercase text-gray-400 text-sm">
                                                <span className="text-neon-yellow">Phone: </span>{user.phoneNumber}
                                            </p>
                                            <p className="text-xs font-black uppercase text-gray-600 pt-4">
                                                Joined Arena: {new Date(user.createdAt).toLocaleDateString()}
                                            </p>
                                            {user.isBlocked && (
                                                <div className="mt-4 p-3 bg-red-600/10 border-2 border-red-600 rounded-xl inline-block">
                                                    <p className="text-red-600 text-[10px] font-black uppercase">
                                                        ⚠️ RESTRICTION ACTIVE UNTIL: {user.blockedUntil ? new Date(user.blockedUntil).toLocaleString() : 'PERMANENT'}
                                                    </p>
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    <div className="flex gap-4 w-full lg:w-auto">
                                        {user.isBlocked ? (
                                            <button
                                                onClick={() => handleBlockAction(user.id, 'unblock')}
                                                disabled={processing}
                                                className="flex-1 lg:flex-none px-8 py-4 bg-green-600 text-black font-black uppercase rounded-2xl border-4 border-black shadow-[4px_4px_0px_#000] hover:bg-green-400 active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all disabled:opacity-50"
                                            >
                                                Unblock Account
                                            </button>
                                        ) : (
                                            <button
                                                onClick={() => {
                                                    setSelectedUser(user);
                                                    setShowBlockModal(true);
                                                }}
                                                className="flex-1 lg:flex-none px-8 py-4 bg-red-600 text-white font-black uppercase rounded-2xl border-4 border-black shadow-[4px_4px_0px_#000] hover:bg-red-500 active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all"
                                            >
                                                Block Account
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}

                        {filteredUsers.length === 0 && (
                            <div className="text-center py-20 border-4 border-dashed border-gray-700 rounded-[3rem]">
                                <h3 className="text-3xl font-black text-gray-700 uppercase">No Users Found Matching Your Intel</h3>
                            </div>
                        )}
                    </div>
                </main>
            </div>

            { }
            {showBlockModal && (
                <div className="fixed inset-0 z-100 flex items-center justify-center p-4 bg-black/90 backdrop-blur-xl">
                    <div className="bg-white text-black border-4 border-black rounded-[3rem] p-8 max-w-md w-full shadow-[20px_20px_0px_#DFFF00]">
                        <h2 className="text-4xl font-black uppercase tracking-tighter mb-2">Restrict <span className="text-red-600">Access</span></h2>
                        <p className="font-bold text-gray-500 uppercase text-xs mb-8">Target: {selectedUser?.name}</p>

                        <div className="space-y-6">
                            <div>
                                <label className="block text-xs font-black cursor-pointer uppercase mb-3 text-gray-400">Lockdown Duration</label>
                                <div className="grid grid-cols-2 gap-3 ">
                                    {[
                                        { label: '24 Hours', val: '1' },
                                        { label: '3 Days', val: '3' },
                                        { label: '7 Days', val: '7' },
                                        { label: '30 Days', val: '30' },
                                        { label: 'Permanent', val: 'perm' }
                                    ].map((opt) => (
                                        <button
                                            key={opt.val}
                                            onClick={() => setBlockDuration(opt.val)}
                                            className={`py-3 px-4 rounded-xl cursor-pointer border-4 border-black font-black uppercase text-[10px] transition-all ${blockDuration === opt.val ? 'bg-black text-neon-yellow shadow-none' : 'bg-gray-100 hover:bg-neon-yellow shadow-[4px_4px_0px_#000]'}`}
                                        >
                                            {opt.label}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="flex gap-4 pt-4">
                                <button
                                    onClick={() => setShowBlockModal(false)}
                                    disabled={processing}
                                    className="flex-1 cursor-pointer py-4 font-black uppercase border-4 border-black rounded-2xl hover:bg-gray-100 transition-colors disabled:opacity-50"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={() => handleBlockAction(selectedUser.id, 'block', blockDuration)}
                                    disabled={processing}
                                    className="flex-1 py-4 bg-red-600 text-white font-black cursor-pointer uppercase border-4 border-black rounded-2xl shadow-[4px_4px_0px_#000] hover:bg-black hover:text-red-600 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {processing ? (
                                        <>
                                            <AiOutlineLoading3Quarters className="animate-spin text-lg" />
                                            Processing...
                                        </>
                                    ) : (
                                        'Confirm Block'
                                    )}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            <Footer />
        </div>
    );
}
