import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { useToast } from '@/context/ToastContext';
import { useLoading } from '@/context/LoadingContext';
import Head from 'next/head';
import AdminHeader from '@/components/AdminHeader';
import AdminSidebar from '@/components/AdminSidebar';
import { IoCheckmarkCircle, IoAlertCircle, IoTrendingUp, IoCalendarSharp, IoSearch, IoClose } from "react-icons/io5";
import { RiMenuSearchLine } from 'react-icons/ri';
import { AiOutlineLoading3Quarters } from 'react-icons/ai';

export default function EventRequestsAdmin() {
    const router = useRouter();
    const { showToast } = useToast();
    const { setIsLoading } = useLoading();
    const [loading, setLoading] = useState(true);
    const [requests, setRequests] = useState([]);
    const [groupedRequests, setGroupedRequests] = useState({});
    const [enablingId, setEnablingId] = useState(null);
    const [adminSearch, setAdminSearch] = useState('');

    useEffect(() => {
        const token = localStorage.getItem('adminToken');
        if (!token) {
            router.push('/auth/admin-login');
            return;
        }
        fetchRequests();
    }, [router]);

    const fetchRequests = async () => {
        try {
            setLoading(true);
            const res = await fetch('/api/admin/event-requests');
            const data = await res.json();
            if (data.success) {
                setRequests(data.requests);
                groupData(data.requests);
            }
        } catch (error) {

            showToast('Failed to fetch requests', 'error');
        } finally {
            setLoading(false);
        }
    };

    const groupData = (data) => {
        const groups = {};
        data.forEach(req => {
            const key = `${req.eventId}-${req.place}`;
            if (!groups[key]) {
                groups[key] = {
                    eventId: req.eventId,
                    eventName: req.eventName,
                    place: req.place,
                    count: 0,
                    dates: [],
                    latestDate: req.eventDate
                };
            }
            groups[key].count += 1;
            groups[key].dates.push(req.eventDate);

            if (new Date(req.eventDate) > new Date(groups[key].latestDate)) {
                groups[key].latestDate = req.eventDate;
            }
        });
        setGroupedRequests(groups);
    };

    const handleEnableEvent = async (group) => {
        setEnablingId(`${group.eventId}-${group.place}`);
        setIsLoading(true);
        try {
            const res = await fetch('/api/admin/enable-event', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    eventId: group.eventId,
                    eventDate: group.latestDate,
                    place: group.place
                })
            });
            const data = await res.json();
            if (data.success) {
                showToast(`Event enabled for ${group.place}!`, 'success');
                router.push(`/admin/events?edit=${group.eventId}`);
            } else {
                showToast(data.message || 'Failed to enable event', 'error');
            }
        } catch (error) {

            showToast('Something went wrong', 'error');
        } finally {
            setEnablingId(null);
            setIsLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen flex flex-col bg-dark">
                <AdminHeader />
                <div className="flex flex-1">
                    <AdminSidebar />
                    <main className="flex-1 p-6 flex items-center justify-center">
                        <div className="w-16 h-16 border-8 border-black border-t-neon-yellow rounded-full animate-spin"></div>
                    </main>
                </div>
            </div>
        );
    }

    return (
        <>
            <Head>
                <title>Event Requests - Admin</title>
            </Head>
            <div className="min-h-screen flex flex-col bg-dark text-white font-sans">
                <AdminHeader />
                <div className="flex flex-1">
                    <AdminSidebar />
                    <main className="flex-1 p-6 md:p-10 bg-dark h-screen overflow-y-auto w-full">
                        <div className="mb-8">
                            <h1 className="text-4xl font-black uppercase tracking-tighter text-white">Voting & Requests</h1>
                            <p className="text-gray-400 font-bold uppercase mt-2 border-l-4 border-neon-yellow pl-4">
                                Review user interest and enable popular events
                            </p>
                        </div>

                        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
                            {}
                            <div className="xl:col-span-3 grid grid-cols-1 sm:grid-cols-3 gap-6 mb-4">
                                <div className="bg-black text-white p-6 rounded-3xl border-4 border-black shadow-[6px_6px_0px_#DFFF00]">
                                    <div className="text-4xl font-black text-neon-yellow">{requests.length}</div>
                                    <div className="text-xs font-black uppercase tracking-widest mt-2">Total Requests Issued</div>
                                </div>
                                <div className="bg-white p-6 rounded-3xl border-4 border-black shadow-[6px_6px_0px_#000]">
                                    <div className="text-4xl font-black text-black">{Object.keys(groupedRequests).length}</div>
                                    <div className="text-xs font-black uppercase tracking-widest mt-2 text-black">Unique Location Targets</div>
                                </div>
                                <div className="bg-neon-yellow p-6 rounded-3xl border-4 border-black shadow-[6px_6px_0px_#000]">
                                    <div className="text-4xl font-black text-black">
                                        {Object.values(groupedRequests).filter(g => g.count >= 100).length}
                                    </div>
                                    <div className="text-xs font-black uppercase tracking-widest mt-2 text-black">Ready to Enable (100+ Votes)</div>
                                </div>
                            </div>

                            {}
                            <div className="xl:col-span-3 relative mb-0">
                                <span className="absolute left-5 top-1/2 -translate-y-1/2 text-2xl text-gray-400 pointer-events-none"><RiMenuSearchLine className='text-gray-500' /></span>
                                <input
                                    type="text"
                                    placeholder="Search by event name or location..."
                                    value={adminSearch}
                                    onChange={(e) => setAdminSearch(e.target.value)}
                                    className="w-full bg-white border-4 border-black rounded-2xl py-4 pl-14 pr-12 font-bold text-black placeholder-gray-500 focus:outline-none focus:ring-4 focus:ring-neon-yellow/40 shadow-[4px_4px_0px_#000] transition-all"
                                />
                                {adminSearch && (
                                    <button onClick={() => setAdminSearch('')} className="absolute right-5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-black transition-colors">
                                        <IoClose className="text-2xl" />
                                    </button>
                                )}
                            </div>

                            {}
                            <div className="xl:col-span-3 bg-white border-4 border-black rounded-[2.5rem] shadow-[12px_12px_0px_#000] overflow-hidden">
                                <div className="bg-black p-6 text-neon-yellow flex items-center gap-3">
                                    <IoTrendingUp className="text-2xl" />
                                    <h2 className="text-xl font-black uppercase tracking-tight">Popularity Breakdown</h2>
                                    {adminSearch && (
                                        <span className="ml-auto text-xs text-neon-yellow/60 font-bold normal-case">
                                            Showing results for "{adminSearch}"
                                        </span>
                                    )}
                                </div>
                                <div className="overflow-x-auto text-black">
                                    <table className="w-full text-left font-bold uppercase text-sm">
                                        <thead className="bg-gray-100 border-b-4 border-black text-black">
                                            <tr>
                                                <th className="p-4 border-r-2 border-black/10">Event</th>
                                                <th className="p-4 border-r-2 border-black/10">Target Place</th>
                                                <th className="p-4 border-r-2 border-black/10">Latest Date</th>
                                                <th className="p-4 border-r-2 border-black/10 text-center">Vote Count</th>
                                                <th className="p-4 border-r-2 border-black/10">Popularity Status</th>
                                                <th className="p-4">Command</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {(() => {
                                                const filteredGroups = Object.values(groupedRequests)
                                                    .filter(g =>
                                                        g.eventName.toLowerCase().includes(adminSearch.toLowerCase()) ||
                                                        g.place.toLowerCase().includes(adminSearch.toLowerCase())
                                                    )
                                                    .sort((a, b) => b.count - a.count);
                                                return filteredGroups.length > 0 ? filteredGroups.map((group, idx) => (
                                                    <tr key={idx} className="border-b-2 border-black/5 hover:bg-neon-yellow/5 transition-colors">
                                                        <td className="p-4 border-r-2 border-black/10">
                                                            <div className="font-black text-lg">{group.eventName}</div>
                                                            <div className="text-[10px] text-gray-400">ID: {group.eventId}</div>
                                                        </td>
                                                        <td className="p-4 border-r-2 border-black/10 text-black">
                                                            <div className="bg-gray-100 inline-block px-3 py-1 rounded-full border border-black/10">
                                                                {group.place}
                                                            </div>
                                                        </td>
                                                        <td className="p-4 border-r-2 border-black/10">
                                                            <div className="flex items-center gap-2 text-[11px] font-black">
                                                                <IoCalendarSharp className="text-base text-neon-yellow bg-black rounded p-0.5" />
                                                                {group.latestDate ? new Date(group.latestDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'}
                                                            </div>
                                                        </td>
                                                        <td className="p-4 border-r-2 border-black/10 text-center">
                                                            <span className={`text-2xl font-black ${group.count >= 100 ? 'text-green-600' : 'text-black'}`}>
                                                                {group.count}
                                                            </span>
                                                            <span className="text-gray-300 ml-1">/ 100</span>
                                                        </td>
                                                        <td className="p-4 border-r-2 border-black/10">
                                                            {group.count >= 100 ? (
                                                                <div className="flex items-center gap-2 text-green-600">
                                                                    <IoCheckmarkCircle className="text-xl" />
                                                                    <span className="text-[10px] tracking-tighter">THRESHOLD MET</span>
                                                                </div>
                                                            ) : (
                                                                <div className="flex items-center gap-2 text-orange-500">
                                                                    <IoAlertCircle className="text-xl" />
                                                                    <span className="text-[10px] tracking-tighter">{100 - group.count} MORE NEEDED</span>
                                                                </div>
                                                            )}
                                                            <div className="w-full h-2 bg-gray-200 rounded-full mt-2 overflow-hidden border border-black/5">
                                                                <div
                                                                    className={`h-full transition-all duration-1000 ${group.count >= 100 ? 'bg-green-500' : 'bg-orange-500'}`}
                                                                    style={{ width: `${Math.min((group.count / 100) * 100, 100)}%` }}
                                                                ></div>
                                                            </div>
                                                        </td>
                                                        <td className="p-4">
                                                            <button
                                                                onClick={() => handleEnableEvent(group)}
                                                                disabled={enablingId === `${group.eventId}-${group.place}`}
                                                                className={`w-full py-2 px-4 font-black uppercase text-xs rounded-lg border-2 border-black transition-all flex items-center justify-center gap-2 ${group.count >= 100
                                                                    ? 'bg-black text-white hover:bg-white hover:text-black shadow-[4px_4px_0px_#DFFF00]'
                                                                    : 'bg-white text-gray-400 border-gray-200 cursor-not-allowed opacity-50'
                                                                    }`}
                                                            >
                                                                {enablingId === `${group.eventId}-${group.place}` ? (
                                                                    <>
                                                                        <AiOutlineLoading3Quarters className="animate-spin text-sm" />
                                                                        Processing...
                                                                    </>
                                                                ) : (
                                                                    'Initialize Event'
                                                                )}
                                                            </button>
                                                        </td>
                                                    </tr>
                                                )) : (
                                                    <tr>
                                                        <td colSpan="6" className="p-20 text-center font-black text-gray-300 uppercase tracking-widest text-2xl">
                                                            {adminSearch ? `No results for "${adminSearch}"` : 'No requests detected in the arena.'}
                                                        </td>
                                                    </tr>
                                                );
                                            })()}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    </main>
                </div>
            </div>
        </>
    );
}
