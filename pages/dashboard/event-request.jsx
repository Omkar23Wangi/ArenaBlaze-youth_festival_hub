import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Sidebar from '@/components/Sidebar';
import { eventsList } from '@/data/events';
import { useToast } from '@/context/ToastContext';
import { useLoading } from '@/context/LoadingContext';
import { IoCalendarSharp, IoLocationSharp, IoClose, IoStatsChart, IoInformationCircle, IoSearch } from "react-icons/io5";
import { GiConsoleController } from 'react-icons/gi';
import { RiMenuSearchLine } from 'react-icons/ri';
const DonutChart = ({ data, size = 80, strokeWidth = 8, onClick }) => {
    const totalVotes = data.reduce((acc, curr) => acc + (curr.count || 0), 0);
    const progressPercent = Math.min(100, totalVotes);
    let cumulativePercent = 0;

    const colors = ['#DFFF00', '#000000', '#4ade80', '#60a5fa', '#f87171', '#fbbf24'];

    const getCoordinatesForPercent = (percent) => {
        const x = Math.cos(2 * Math.PI * percent);
        const y = Math.sin(2 * Math.PI * percent);
        return [x, y];
    };

    return (
        <div className="relative cursor-pointer group" style={{ width: size, height: size }} onClick={onClick}>
            <svg viewBox="-1 -1 2 2" className="-rotate-90">
                <circle cx="0" cy="0" r="1" fill="#f3f4f6" />
                {data.map((slice, i) => {
                    const slicePercent = totalVotes > 100
                        ? (parseFloat(slice.count) / totalVotes)
                        : (parseFloat(slice.count) / 100);

                    const startPercent = cumulativePercent;
                    cumulativePercent += slicePercent;

                    const [startX, startY] = getCoordinatesForPercent(startPercent);
                    const [endX, endY] = getCoordinatesForPercent(Math.min(1, cumulativePercent));

                    const largeArcFlag = slicePercent > 0.5 ? 1 : 0;

                    const pathData = [
                        `M ${startX} ${startY}`,
                        `A 1 1 0 ${largeArcFlag} 1 ${endX} ${endY}`,
                        `L 0 0`,
                    ].join(' ');

                    return <path key={i} d={pathData} fill={colors[i % colors.length]} stroke="#fff" strokeWidth="0.01" className="hover:opacity-80 transition-opacity" />;
                })}
                <circle cx="0" cy="0" r={1 - (strokeWidth / (size / 2))} fill="white" />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center flex-col pointer-events-none">
                <span className="text-[10px] font-black leading-none">{Math.round(progressPercent)}{totalVotes > 100 ? '+' : ''}%</span>
            </div>
            <div className="absolute -top-2 -right-2 bg-black text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity scale-75">
                <IoInformationCircle />
            </div>
        </div>
    );
};

export default function EventRequest() {
    const router = useRouter();
    const { showToast } = useToast();
    const { setIsLoading } = useLoading();
    const [user, setUser] = useState(null);
    const [requestStats, setRequestStats] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
    const [selectedEvent, setSelectedEvent] = useState(null);
    const [formData, setFormData] = useState({
        eventDate: '',
        place: ''
    });
    const [loading, setLoading] = useState(false);
    const [statsLoading, setStatsLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');

    useEffect(() => {
        const token = localStorage.getItem('token');
        const userData = localStorage.getItem('user');

        if (!token || !userData) {
            router.push('/auth/login');
            return;
        }

        setUser(JSON.parse(userData));
        fetchRequestStats();
    }, [router]);

    const fetchRequestStats = async () => {
        try {
            setStatsLoading(true);
            const res = await fetch('/api/events/request-stats');
            const data = await res.json();
            if (data.success) {
                setRequestStats(data.stats);
            }
        } catch (e) {

        } finally {
            setStatsLoading(false);
        }
    };

    const handleOpenModal = (event) => {
        setSelectedEvent(event);
        setIsModalOpen(true);
    };

    const handleOpenDetailsModal = (event) => {
        setSelectedEvent(event);
        setIsDetailsModalOpen(true);
    };

    const handleCloseModal = () => {
        if (isModalOpen) setIsModalOpen(false);
        if (isDetailsModalOpen) setIsDetailsModalOpen(false);
        setSelectedEvent(null);
        setFormData({ eventDate: '', place: '' });
    };

    const handleSubmitRequest = async (e) => {
        e.preventDefault();
        setLoading(true);
        setIsLoading(true);

        try {
            const res = await fetch('/api/events/request', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    userId: user.id || user._id,
                    userName: user.name,
                    eventId: selectedEvent.id,
                    eventName: selectedEvent.name,
                    eventDate: formData.eventDate,
                    place: formData.place
                })
            });

            const data = await res.json();
            if (data.success) {
                showToast('Request submitted successfully!', 'success');
                handleCloseModal();
                fetchRequestStats();
            } else {
                showToast(data.message || 'Failed to submit request', 'error');
            }
        } catch (e) {

            showToast('Something went wrong. Please try again.', 'error');
        } finally {
            setLoading(false);
            setIsLoading(false);
        }
    };

    const getStatsByEvent = (eventId) => {
        return requestStats.filter(stat => stat.eventId === eventId).sort((a, b) => b.count - a.count);
    };

    const filteredEvents = eventsList.filter(event =>
        event.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (event.category && event.category.toLowerCase().includes(searchQuery.toLowerCase()))
    );

    if (!user) return null;

    return (
        <>
            <Head>
                <title>Event Request - Arena Blaze</title>
                <link rel="icon" href="/logo1.png" />
            </Head>
            <div className="flex flex-col min-h-screen bg-[#f8f9fa] text-black font-sans">
                <Header />
                <div className="flex flex-1 relative z-10">
                    <Sidebar />
                    <main className="flex-1 p-4 sm:p-6 md:p-10 relative overflow-hidden bg-[#f8f9fa]">
                        <div className="absolute top-0 right-0 w-[50vw] h-[50vh] bg-neon-yellow/10 rounded-full blur-3xl pointer-events-none"></div>
                        <div className="absolute bottom-0 left-0 w-[50vw] h-[50vh] bg-black/5 rounded-full blur-3xl pointer-events-none"></div>

                        <div className="relative z-10">
                            <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
                                <div>
                                    <h1 className="text-4xl font-black uppercase mb-2 tracking-tighter">Event Voting Center</h1>
                                    <p className="text-gray-600 font-bold uppercase text-xs border-l-4 border-neon-yellow pl-4">
                                        Cast your vote. popular destinations get priority activation. (100+ votes required)
                                    </p>
                                </div>
                                <div className="bg-black text-neon-yellow px-6 py-3 rounded-2xl border-4 border-black shadow-[4px_4px_0px_#DFFF00] flex items-center gap-3">
                                    <div className="w-3 h-3 bg-neon-yellow rounded-full animate-pulse"></div>
                                    <span className="text-xs font-black uppercase tracking-widest leading-none mt-1">Live Arena Analysis</span>
                                </div>
                            </div>

                            {/* Search Bar */}
                            <div className="relative mb-8">
                                <span className="absolute left-5 top-1/2 -translate-y-1/2 text-2xl text-gray-400 pointer-events-none">
                                    <RiMenuSearchLine className='text-gray-500' />
                                </span>
                                <input
                                    type="text"
                                    placeholder="Search events by name or category..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="w-full bg-white border-4 border-black rounded-2xl py-4 pl-14 pr-6 font-bold text-black placeholder-gray-500 focus:outline-none focus:ring-4 focus:ring-neon-yellow/40 shadow-[4px_4px_0px_#000] transition-all"
                                />
                                {searchQuery && (
                                    <button
                                        onClick={() => setSearchQuery('')}
                                        className="absolute right-5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-black transition-colors"
                                    >
                                        <IoClose className="text-2xl" />
                                    </button>
                                )}
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
                                {filteredEvents.length > 0 ? filteredEvents.map((event) => {
                                    const eventStats = getStatsByEvent(event.id);
                                    const topPlace = eventStats.length > 0 ? eventStats[0] : null;

                                    return (
                                        <div key={event.id} className="bg-white rounded-[2rem] border-4 border-black shadow-[10px_10px_0px_#000] overflow-hidden flex flex-col group hover:-translate-y-2 hover:shadow-[14px_14px_0px_#DFFF00] transition-all duration-500">
                                            <div className="relative h-64 overflow-hidden bg-black">
                                                {event.image ? (
                                                    <img src={event.image} alt={event.name} className="w-full h-full object-cover opacity-80 group-hover:opacity-100 group-hover:scale-110 transition-all duration-700" />
                                                ) : (
                                                    <div className="w-full h-full flex items-center justify-center text-6xl bg-neon-yellow"><GiConsoleController /></div>
                                                )}
                                                <div className="absolute top-4 right-4 bg-black/80 backdrop-blur-md text-neon-yellow px-4 py-1.5 rounded-full text-[10px] font-black uppercase border-2 border-neon-yellow/50">
                                                    {event.category}
                                                </div>

                                                {/* Donut Chart Overlay */}
                                                {eventStats.length > 0 && (
                                                    <div className="absolute bottom-4 right-4 bg-white/90 backdrop-blur-sm p-3 rounded-2xl border-2 border-black shadow-lg transform group-hover:scale-110 transition-transform duration-300">
                                                        <DonutChart
                                                            data={eventStats}
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                handleOpenDetailsModal(event);
                                                            }}
                                                        />
                                                    </div>
                                                )}
                                            </div>

                                            <div className="p-6 flex-1 flex flex-col">
                                                <h3 className="text-2xl font-black uppercase mb-4 leading-tight tracking-tight">{event.name}</h3>

                                                {/* Top Voted Location Display */}
                                                <div className="bg-gray-50 rounded-2xl p-4 border-2 border-black/5 mb-6">
                                                    {topPlace ? (
                                                        <div className="space-y-4">
                                                            <div className="flex items-center justify-between">
                                                                <span className="text-[10px] font-black uppercase text-gray-400 tracking-widest">Trending Destination</span>
                                                                <span className="bg-green-100 text-green-700 text-[9px] font-black px-2 py-0.5 rounded-full uppercase">Top Choice</span>
                                                            </div>
                                                            <div className="flex items-center gap-3">
                                                                <div className="w-10 h-10 bg-black text-neon-yellow rounded-xl flex items-center justify-center text-xl">
                                                                    <IoLocationSharp />
                                                                </div>
                                                                <div className="flex-1">
                                                                    <div className="text-lg font-black uppercase leading-none mb-1">{topPlace.place}</div>
                                                                    <div className="flex items-center justify-between gap-2">
                                                                        <div className="text-[10px] font-bold text-gray-400 capitalize">{topPlace.count} Enthusiasts Voted</div>
                                                                        <div className="flex items-center gap-1 text-[9px] font-black text-black bg-neon-yellow px-2 py-0.5 rounded uppercase">
                                                                            <IoCalendarSharp /> Target: {new Date(topPlace.eventDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                            <div className="w-full h-3 bg-gray-200 rounded-full overflow-hidden border border-black/5 p-[2px]">
                                                                <div
                                                                    className="h-full bg-black rounded-full transition-all duration-1000"
                                                                    style={{ width: `${topPlace.percentage}%` }}
                                                                ></div>
                                                            </div>
                                                        </div>
                                                    ) : (
                                                        <div className="py-4 text-center">
                                                            <p className="text-[10px] font-black text-gray-300 uppercase tracking-widest italic">No arena requests found yet</p>
                                                        </div>
                                                    )}
                                                </div>

                                                <div className="grid grid-cols-2 gap-3 mt-auto">
                                                    <button
                                                        onClick={() => handleOpenDetailsModal(event)}
                                                        className="bg-gray-100 text-black font-black uppercase text-[10px] py-4 rounded-xl border-2 border-black hover:bg-black hover:text-white transition-all duration-300 flex items-center justify-center gap-2"
                                                    >
                                                        <IoStatsChart className="text-base" /> Analysis
                                                    </button>
                                                    <button
                                                        onClick={() => handleOpenModal(event)}
                                                        className="bg-black text-neon-yellow font-black uppercase text-[10px] py-4 rounded-xl border-2 border-black shadow-[4px_4px_0px_#000] hover:bg-neon-yellow hover:text-black hover:shadow-none transition-all duration-300"
                                                    >
                                                        Request Now
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                }) : (
                                    <div className="col-span-3 py-24 text-center">
                                        <p className="text-4xl font-black text-gray-200 uppercase tracking-widest">No events found</p>
                                        <p className="text-sm font-bold text-gray-400 mt-3">Try a different search term</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </main>
                </div>
                <Footer />
            </div>

            {/* Voting Details Modal */}
            {isDetailsModalOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-black/90 backdrop-blur-xl" onClick={handleCloseModal}></div>
                    <div className="bg-white w-full max-w-2xl rounded-[3rem] border-8 border-black shadow-[20px_20px_0px_#DFFF00] relative z-110 overflow-hidden transform animate-modal-in">
                        <div className="bg-black p-8 text-white flex justify-between items-center">
                            <div className="flex items-center gap-6">
                                <div className="p-4 bg-neon-yellow text-black rounded-3xl text-3xl shrink-0">
                                    <IoStatsChart />
                                </div>
                                <div>
                                    <h2 className="text-3xl font-black uppercase tracking-tighter leading-none">Arena Statistics</h2>
                                    <p className="text-neon-yellow text-[10px] font-black uppercase tracking-widest mt-2">{selectedEvent?.name}</p>
                                </div>
                            </div>
                            <button onClick={handleCloseModal} className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center text-3xl hover:bg-red-500 transition-all">
                                <IoClose />
                            </button>
                        </div>

                        <div className="p-8">
                            <div className="overflow-x-auto">
                                <table className="w-full text-left font-bold uppercase text-xs">
                                    <thead className="bg-gray-50 border-y-2 border-black/5">
                                        <tr>
                                            <th className="p-4 tracking-widest text-gray-400">Target Location</th>
                                            <th className="p-4 tracking-widest text-gray-400 text-center">Interest Load</th>
                                            <th className="p-4 tracking-widest text-gray-400 text-right">Dominance</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y-2 divide-black/5">
                                        {getStatsByEvent(selectedEvent?.id).map((stat, idx) => (
                                            <tr key={idx} className="hover:bg-neon-yellow/5 transition-colors">
                                                <td className="p-4">
                                                    <div className="text-lg font-black text-black">{stat.place}</div>
                                                    <div className="flex items-center gap-1 text-[9px] font-bold text-gray-400 uppercase mt-1">
                                                        <IoCalendarSharp className="text-black" /> Target: {new Date(stat.eventDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                                                    </div>
                                                </td>
                                                <td className="p-4 text-center">
                                                    <div className="text-xl font-black text-black">{stat.count}</div>
                                                    <div className="text-[8px] text-gray-400">Requests Registered</div>
                                                </td>
                                                <td className="p-4 text-right">
                                                    <div className="inline-block px-3 py-1 bg-black text-neon-yellow rounded-lg text-sm font-black">
                                                        {stat.percentage}%
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                        {getStatsByEvent(selectedEvent?.id).length === 0 && (
                                            <tr>
                                                <td colSpan="3" className="p-20 text-center text-gray-300 font-black tracking-widest">
                                                    NO DATA DETECTED IN MONITORING SENSORS
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>

                            <div className="mt-8 bg-gray-50 p-6 rounded-[2rem] border-2 border-dashed border-black/10 flex items-center gap-4">
                                <div className="text-3xl text-neon-yellow bg-black p-3 rounded-2xl"><IoInformationCircle /></div>
                                <p className="text-[10px] font-black text-gray-500 uppercase leading-relaxed">
                                    Our algorithms prioritize activation for cities exceeding 100 verified requests. Share this event with your local community to accelerate deployment in {getStatsByEvent(selectedEvent?.id)[0]?.place || 'your area'}.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Request Modal (Original) */}
            {isModalOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-black/80 backdrop-blur-md" onClick={handleCloseModal}></div>
                    <div className="bg-white w-full max-w-md rounded-[2.5rem] border-8 border-black shadow-[20px_20px_0px_rgba(223,255,0,0.5)] relative z-110 overflow-hidden transform animate-modal-in">
                        <div className="bg-black p-6 text-white flex justify-between items-center">
                            <div>
                                <h2 className="text-2xl font-black uppercase tracking-tighter">Event Request</h2>
                                <p className="text-neon-yellow text-xs font-bold uppercase">{selectedEvent?.name}</p>
                            </div>
                            <button onClick={handleCloseModal} className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-2xl hover:bg-red-500 transition-colors">
                                <IoClose />
                            </button>
                        </div>

                        <form onSubmit={handleSubmitRequest} className="p-8 space-y-6">
                            <div className="space-y-2">
                                <label className="block text-sm font-black uppercase tracking-wider text-gray-700">Preferred Date</label>
                                <div className="relative">
                                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-xl text-gray-400"><IoCalendarSharp /></span>
                                    <input
                                        type="date"
                                        required
                                        min={new Date().toISOString().split('T')[0]}
                                        className="w-full bg-gray-50 text-black border-4 border-black rounded-2xl py-4 pl-12 pr-4 font-bold focus:outline-none focus:ring-4 focus:ring-neon-yellow/30 transition-all font-sans"
                                        value={formData.eventDate}
                                        onChange={(e) => setFormData({ ...formData, eventDate: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="block text-sm font-black uppercase tracking-wider text-gray-700">Target Location / Place</label>
                                <div className="relative">
                                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-xl text-gray-400"><IoLocationSharp /></span>
                                    <input
                                        type="text"
                                        placeholder="Enter your city/place"
                                        required
                                        className="w-full bg-gray-50 text-black border-4 border-black rounded-2xl py-4 pl-12 pr-4 font-bold focus:outline-none focus:ring-4 focus:ring-neon-yellow/30 transition-all"
                                        value={formData.place}
                                        onChange={(e) => setFormData({ ...formData, place: e.target.value })}
                                    />
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full bg-black text-neon-yellow font-black uppercase py-5 rounded-2xl border-4 border-black shadow-[8px_8px_0px_#000] hover:bg-neon-yellow hover:text-black hover:translate-x-1 hover:-translate-y-1 hover:shadow-[12px_12px_0px_#000] active:translate-y-0 active:shadow-none transition-all duration-300 flex items-center justify-center gap-3 disabled:opacity-50"
                            >
                                {loading ? 'Submitting...' : 'Submit Vote '}
                            </button>

                            <p className="text-[10px] text-center font-bold text-gray-400 uppercase leading-tight italic">
                                Note: Your request helps us decide which events to organize next. Encourage your friends to vote too!
                            </p>
                        </form>
                    </div>
                </div>
            )}

            <style jsx>{`
                @keyframes modal-in {
                    from { opacity: 0; transform: scale(0.9) translateY(20px); }
                    to { opacity: 1; transform: scale(1) translateY(0); }
                }
                .animate-modal-in {
                    animation: modal-in 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
                }
            `}</style>
        </>
    );
}
