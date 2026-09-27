import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { useToast } from '@/context/ToastContext';
import Head from 'next/head';
import AdminHeader from '@/components/AdminHeader';
import AdminSidebar from '@/components/AdminSidebar';
import { IoCalendarSharp } from 'react-icons/io5';
import { RiMenuSearchLine } from 'react-icons/ri';
import { FiTrash2 } from 'react-icons/fi';
import { AiOutlineLoading3Quarters } from 'react-icons/ai';

export default function AdminEventsSettings() {
    const router = useRouter();
    const { showToast } = useToast();
    const [admin, setAdmin] = useState(null);
    const [settingsData, setSettingsData] = useState([]);
    const [displayEvents, setDisplayEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedEvent, setSelectedEvent] = useState(null);
    const [modalOpen, setModalOpen] = useState(false);
    const [deleting, setDeleting] = useState(false);

    const [isActive, setIsActive] = useState(false);
    const [eventDate, setEventDate] = useState('');
    const [lastDate, setLastDate] = useState('');
    const [place, setPlace] = useState('');
    const [fee, setFee] = useState('');
    const [allowedParticipationType, setAllowedParticipationType] = useState('');
    const [soloFee, setSoloFee] = useState('');
    const [groupFee, setGroupFee] = useState('');
    const [availableSeats, setAvailableSeats] = useState('');
    const [prizes, setPrizes] = useState(['']);
    const [saving, setSaving] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [eventToDelete, setEventToDelete] = useState(null);

    useEffect(() => {
        const token = localStorage.getItem('adminToken');
        const adminData = localStorage.getItem('admin');

        if (!token || !adminData) {
            router.push('/auth/admin-login');
            return;
        }

        setAdmin(JSON.parse(adminData));
        fetchData(token);
    }, [router]);

    const fetchData = async (token) => {
        try {

            const resSettings = await fetch('/api/admin/events/settings', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const dataSettings = await resSettings.json();
            if (dataSettings.success) {
                setSettingsData(dataSettings.settings);
            }


            const resDyn = await fetch('/api/events/dynamic');
            const dataDyn = await resDyn.json();
            if (dataDyn.success) {
                setDisplayEvents(dataDyn.events);
            }
        } catch (error) {
            console.error('Error fetching data:', error);
        } finally {
            setLoading(false);
        }
    };

    const getSettingsForEvent = (eventId) => {
        return settingsData.find(s => s.eventId === eventId) || {
            isActive: false, eventDate: null, lastDateForRegistration: null, place: '', registrationFee: '', allowedParticipationType: '', soloFee: '', groupFee: '', winningPrizes: [], availableSeats: null
        };
    };

    const getTomorrowString = () => {
        const d = new Date();
        d.setDate(d.getDate() + 1);
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    };

    const getMaxLastDate = (eDate) => {
        if (!eDate) return undefined;
        const parts = eDate.split('-');
        if (parts.length !== 3) return undefined;
        const d = new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2]));
        d.setDate(d.getDate() - 1);
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    };

    const handleEventDateChange = (newDate) => {
        setEventDate(newDate);
        if (newDate) {
            const maxAllowed = getMaxLastDate(newDate);
            if (lastDate && maxAllowed && lastDate > maxAllowed) {
                setLastDate(maxAllowed);
            }
        }
    };

    const handleEdit = (event) => {
        const s = getSettingsForEvent(event.id);
        setSelectedEvent(event);
        setIsActive(s.isActive);
        const eDate = s.eventDate ? s.eventDate.split('T')[0] : '';
        let lDate = s.lastDateForRegistration ? s.lastDateForRegistration.split('T')[0] : '';
        if (eDate && lDate) {
            const maxAllowed = getMaxLastDate(eDate);
            if (maxAllowed && lDate > maxAllowed) {
                lDate = maxAllowed;
            }
        }
        setEventDate(eDate);
        setLastDate(lDate);
        setPlace(s.place || '');
        setFee(s.registrationFee || '');
        setAllowedParticipationType(s.allowedParticipationType || '');
        setSoloFee(s.soloFee || '');
        setGroupFee(s.groupFee || '');
        setPrizes(s.winningPrizes && s.winningPrizes.length > 0 ? s.winningPrizes : ['']);
        setAvailableSeats(s.availableSeats !== undefined && s.availableSeats !== null ? s.availableSeats : '');
        setModalOpen(true);
    };

    const handleSave = async (e) => {
        e.preventDefault();

        if (!eventDate) { showToast('Event Date is required.', 'error'); return; }
        if (!lastDate) { showToast('Last Date For Registration is required.', 'error'); return; }
        if (!place.trim()) { showToast('Event Place / Venue is required.', 'error'); return; }
        if (allowedParticipationType === 'Both' || allowedParticipationType === 'Solo' || !allowedParticipationType) {
            if (!soloFee.trim()) { showToast('Solo Fee is required.', 'error'); return; }
        }
        if (allowedParticipationType === 'Both' || allowedParticipationType === 'Group' || !allowedParticipationType) {
            if (!groupFee.trim()) { showToast('Group Fee is required.', 'error'); return; }
        }
        if (allowedParticipationType === 'Solo' && !soloFee.trim()) { showToast('Solo Fee is required.', 'error'); return; }
        if (allowedParticipationType === 'Group' && !groupFee.trim()) { showToast('Group Fee is required.', 'error'); return; }
        if (!prizes[0] || !prizes[0].trim()) { showToast('At least one Winning Prize is required.', 'error'); return; }

        setSaving(true);
        const token = localStorage.getItem('adminToken');

        try {
            const res = await fetch('/api/admin/events/settings', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    eventId: selectedEvent.id,
                    isActive,
                    eventDate: eventDate ? new Date(eventDate).toISOString() : null,
                    lastDateForRegistration: lastDate ? new Date(lastDate).toISOString() : null,
                    place,
                    registrationFee: fee,
                    allowedParticipationType: allowedParticipationType || 'Both',
                    soloFee,
                    groupFee,
                    winningPrizes: prizes.filter(p => p.trim() !== ''),
                    availableSeats: availableSeats !== '' ? parseInt(availableSeats) : null
                })
            });

            const data = await res.json();
            if (res.ok) {
                showToast('Event settings updated successfully', 'success');
                setModalOpen(false);
                fetchData(token);
            } else {
                const errMsg = data.detail ? `${data.message}: ${data.detail}` : (data.message || 'Error updating settings');
                showToast(errMsg, 'error');
            }
        } catch (error) {

            showToast('Failed to save settings.', 'error');
        } finally {
            setSaving(false);
        }
    };

    const openDeleteModal = (eventId) => {
        setEventToDelete(eventId);
        setDeleteModalOpen(true);
    };

    const confirmDelete = async () => {
        if (!eventToDelete) return;

        setDeleting(true);
        const token = localStorage.getItem('adminToken');
        try {
            const res = await fetch(`/api/admin/events/delete?id=${eventToDelete}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });

            const data = await res.json();
            if (res.ok) {
                showToast('Event deleted successfully', 'success');
                fetchData(token);
            } else {
                showToast(data.message || 'Error deleting event', 'error');
            }
        } catch (error) {
            showToast('Failed to delete event', 'error');
        } finally {
            setDeleting(false);
            setDeleteModalOpen(false);
            setEventToDelete(null);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen flex flex-col bg-white">
                <AdminHeader />
                <div className="flex flex-1">
                    <AdminSidebar />
                    <main className="flex-1 p-6 flex items-center justify-center">
                        <div className="text-xl font-bold">Loading...</div>
                    </main>
                </div>
            </div>
        );
    }

    return (
        <>
            <Head>
                <title>Event Settings - Admin</title>
            </Head>
            <div className="min-h-screen flex flex-col bg-dark text-white font-sans">
                <AdminHeader />
                <div className="flex flex-1">
                    <AdminSidebar />
                    <main className="flex-1 p-6 md:p-10 bg-dark h-screen overflow-y-auto w-full">
                        <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
                            <div>
                                <h1 className="text-4xl font-black uppercase tracking-tighter text-white">Event Settings</h1>
                                <p className="text-gray-400 font-bold uppercase mt-2">Manage Registration Deadlines and Settings</p>
                            </div>
                            <div className='flex flex-col justify-center items-center gap-4'>
                                <div className="relative group max-w-md w-full">
                                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-xl group-focus-within:text-neon-yellow transition-colors"><RiMenuSearchLine className='text-gray-500' /></span>
                                    <input
                                        type="text"
                                        placeholder="Search events..."
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        className="w-full pl-12 pr-4 py-4 bg-white border-4 border-black rounded-2xl font-black uppercase tracking-tight focus:outline-none focus:shadow-[4px_4px_0px_#DFFF00] transition-all placeholder:text-gray-400"
                                    />

                                </div>
                                <button className='p-4 border-2 border-white bg-neon-yellow text-black shadow-white font-black hover:shadow-[6px_6px_0px_#000]  hover:scale-105 rounded-xl  flex justify-center items-center mt-5 transition-all duration-300 ease-in-out cursor-pointer'
                                    onClick={() => { router.push('/admin/newEvent') }}
                                >
                                    +Add New Event
                                </button>
                            </div>
                        </div>


                        <div className="bg-white border-4 border-black rounded-2xl shadow-[8px_8px_0px_#000] overflow-hidden">
                            <div className="overflow-x-auto w-full">
                                <table className="w-full text-left font-bold uppercase text-sm">
                                    <thead className="bg-neon-yellow border-b-4 border-black text-black">
                                        <tr>
                                            <th className="p-4 border-r-4 border-black">Event Name</th>
                                            <th className="p-4 border-r-4 border-black">Category</th>
                                            <th className="p-4 border-r-4 border-black">Status</th>
                                            <th className="p-4 border-r-4 border-black">Deadline</th>
                                            <th className="p-4 border-r-4 border-black">Fee / Prize</th>
                                            <th className="p-4">Action</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {displayEvents
                                            .filter(event => event.name.toLowerCase().includes(searchQuery.toLowerCase()))
                                            .sort((a, b) => {
                                                const sA = getSettingsForEvent(a.id).isActive;
                                                const sB = getSettingsForEvent(b.id).isActive;
                                                if (sA === sB) return 0;
                                                return sA ? -1 : 1;
                                            })
                                            .map((event) => {
                                                const s = getSettingsForEvent(event.id);
                                                return (
                                                    <tr key={event.id} className="border-b-4 border-black text-black hover:bg-gray-100 transition-colors">
                                                        <td className="p-4 border-r-4 border-black">{event.name}</td>
                                                        <td className="p-4 border-r-4 border-black">{event.category}</td>
                                                        <td className="p-4 border-r-4 border-black">
                                                            {s.isActive ? (
                                                                <span className="bg-green-500 text-white px-2 py-1 rounded border-2 border-black">Active</span>
                                                            ) : (
                                                                <span className="bg-red-500 text-white px-2 py-1 rounded border-2 border-black">Disabled</span>
                                                            )}
                                                        </td>
                                                        <td className="p-4 border-r-4 border-black">
                                                            {s.lastDateForRegistration ? new Date(s.lastDateForRegistration).toLocaleDateString() : 'Not Set'}
                                                        </td>
                                                        <td className="p-4 border-r-4 border-black">
                                                            Fee: {s.allowedParticipationType === 'Both' || (s.soloFee || s.groupFee) ? `Solo: ${s.soloFee || 'Free'}, Group: ${s.groupFee || 'Free'}` : (s.allowedParticipationType === 'Solo' ? `Solo: ${s.soloFee || 'Free'}` : (s.allowedParticipationType === 'Group' ? `Group: ${s.groupFee || 'Free'}` : (s.registrationFee || 'Free')))}<br />
                                                            Prizes: {s.winningPrizes && s.winningPrizes.length > 0 ? s.winningPrizes.join(', ') : 'TBA'}<br />
                                                            Seats: {s.availableSeats !== null && s.availableSeats !== undefined ? s.availableSeats : 'Unlimited'}
                                                        </td>
                                                        <td className="p-4 flex gap-2">
                                                            <button
                                                                onClick={() => handleEdit(event)}
                                                                className="bg-black cursor-pointer text-white px-4 py-2 border-2 border-black shadow-[2px_2px_0px_#DFFF00] hover:-translate-y-1 transition-transform"
                                                            >
                                                                Edit
                                                            </button>
                                                            <button
                                                                onClick={() => openDeleteModal(event.id)}
                                                                className="bg-red-500 cursor-pointer text-black px-4 py-2 border-2 border-black shadow-[2px_2px_0px_#000] hover:-translate-y-1 transition-transform font-black"
                                                            >
                                                                Delete
                                                            </button>
                                                        </td>
                                                    </tr>
                                                );
                                            })}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        { }
                        {modalOpen && (
                            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-70 p-4">
                                <div className="bg-white border-4 border-black rounded-4xl shadow-[12px_12px_0px_#DFFF00] w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                                    <div className="bg-black text-white p-6 border-b-4 border-black flex justify-between items-center">
                                        <h2 className="text-2xl font-black uppercase">Edit Settings: {selectedEvent?.name}</h2>
                                        <button onClick={() => setModalOpen(false)} className="text-neon-yellow font-black hover:text-white text-xl">✕</button>
                                    </div>
                                    <form onSubmit={handleSave} className="p-6 md:p-8 space-y-6">
                                        <div className="flex items-center space-x-4 border-4 border-black font-black p-4 rounded-xl bg-gray-50">
                                            <input
                                                type="checkbox"
                                                id="isActive"
                                                checked={isActive}
                                                onChange={(e) => setIsActive(e.target.checked)}
                                                className="w-6 h-6 border-2 border-black accent-black font-black "
                                            />
                                            <label htmlFor="isActive" className="font-black uppercase text-xl text-black cursor-pointer">Enable Event (Active)</label>
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                            <div className="md:col-span-2">
                                                <label className="block font-black uppercase text-black mb-2 ml-1 text-sm">Event Date (When event occurs)</label>
                                                <div className="relative group cursor-pointer" onClick={(e) => e.currentTarget.querySelector('input').showPicker()}>
                                                    <input
                                                        type="date"
                                                        required
                                                        min={getTomorrowString()}
                                                        value={eventDate}
                                                        onChange={(e) => handleEventDateChange(e.target.value)}
                                                        className="date-picker-input w-full p-4 border-4 border-black bg-white text-black rounded-xl font-bold uppercase font-sans focus:outline-none focus:ring-4 focus:ring-neon-yellow/30 transition-all cursor-pointer"
                                                    />
                                                    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-2xl text-black pointer-events-none group-hover:scale-110 transition-transform">
                                                        <IoCalendarSharp />
                                                    </span>
                                                </div>
                                            </div>
                                            <div>
                                                <label className={`block font-black uppercase mb-2 ml-1 text-sm ${!eventDate ? 'text-gray-400' : 'text-black'}`}>
                                                    Last Date For Registration
                                                    {!eventDate && <span className="ml-2 text-[10px] font-bold normal-case tracking-normal opacity-70">(Set Event Date first)</span>}
                                                </label>
                                                <div
                                                    className={`relative group ${!eventDate ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}`}
                                                    onClick={(e) => { if (eventDate) e.currentTarget.querySelector('input').showPicker(); }}
                                                >
                                                    <input
                                                        type="date"
                                                        required
                                                        disabled={!eventDate}
                                                        min={getTomorrowString()}
                                                        max={getMaxLastDate(eventDate)}
                                                        value={lastDate}
                                                        onChange={(e) => setLastDate(e.target.value)}
                                                        className={`date-picker-input w-full p-4 border-4 rounded-xl font-bold uppercase font-sans focus:outline-none transition-all ${!eventDate ? 'border-gray-300 bg-gray-100 text-gray-400 cursor-not-allowed' : 'border-black bg-white text-black cursor-pointer focus:ring-4 focus:ring-neon-yellow/30'}`}
                                                    />
                                                    <span className={`absolute right-4 top-1/2 -translate-y-1/2 text-2xl pointer-events-none transition-transform ${!eventDate ? 'text-gray-300' : 'text-black group-hover:scale-110'}`}>
                                                        <IoCalendarSharp />
                                                    </span>
                                                </div>
                                            </div>
                                            <div>
                                                <label className="block font-black text-black uppercase mb-2">Event Place / Venue <span className="text-red-500">*</span></label>
                                                <input
                                                    type="text"
                                                    required
                                                    value={place}
                                                    onChange={(e) => setPlace(e.target.value)}
                                                    placeholder="e.g. Main Hall"
                                                    className="w-full p-3 border-4 border-black rounded-xl font-bold text-black uppercase"
                                                />
                                            </div>
                                            <div>
                                                <label className="block font-black text-black uppercase ">Available Seats</label>
                                                <p className='text-black text-sm mb-2'>Leave empty for Unlimited seats</p>
                                                <input
                                                    type="number"
                                                    min="0"
                                                    value={availableSeats}
                                                    onChange={(e) => setAvailableSeats(e.target.value)}
                                                    placeholder="e.g. 50 "
                                                    className="w-full p-3 border-4 border-black rounded-xl font-bold text-black uppercase"
                                                />
                                            </div>
                                            <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 bg-gray-100 p-4 rounded-xl border-4 border-black">
                                                <div className="flex flex-col">
                                                    <label className="font-black uppercase mb-1 text-[10px] tracking-tight text-black">Conduct Event As</label>
                                                    <select
                                                        value={allowedParticipationType}
                                                        onChange={(e) => setAllowedParticipationType(e.target.value)}
                                                        className="w-full p-2 border-2 border-black rounded-lg font-bold text-black uppercase text-xs"
                                                    >
                                                        <option value="Both">Both Solo & Group</option>
                                                        <option value="Solo">Solo Only</option>
                                                        <option value="Group">Group Only</option>
                                                    </select>
                                                </div>
                                                {(allowedParticipationType === 'Both' || allowedParticipationType === 'Solo' || !allowedParticipationType) && (
                                                    <div className="flex flex-col">
                                                        <label className="font-black uppercase mb-1 text-[10px] tracking-tight text-black">Solo Fee <span className="text-red-500">*</span></label>
                                                        <input
                                                            type="text"
                                                            required
                                                            value={soloFee}
                                                            onChange={(e) => setSoloFee(e.target.value)}
                                                            placeholder="e.g. ₹100 or Free"
                                                            className="w-full p-2 border-2 border-black rounded-lg font-bold text-black uppercase text-xs"
                                                        />
                                                    </div>
                                                )}
                                                {(allowedParticipationType === 'Both' || allowedParticipationType === 'Group' || !allowedParticipationType) && (
                                                    <div className="flex flex-col">
                                                        <label className="font-black uppercase mb-1 text-[10px] tracking-tight text-black">Group Fee <span className="text-red-500">*</span></label>
                                                        <input
                                                            type="text"
                                                            required
                                                            value={groupFee}
                                                            onChange={(e) => setGroupFee(e.target.value)}
                                                            placeholder="e.g. ₹500 or Free"
                                                            className="w-full p-2 border-2 border-black rounded-lg font-bold text-black uppercase text-xs"
                                                        />
                                                    </div>
                                                )}
                                            </div>

                                            <div className="md:col-span-2">
                                                <label className="block font-black uppercase mb-2 text-black">Winning Prizes</label>
                                                {prizes.map((pz, idx) => (
                                                    <div key={idx} className="flex gap-2 mb-2 text-black">
                                                        <input
                                                            type="text"
                                                            required={idx === 0}
                                                            value={pz}
                                                            onChange={(e) => {
                                                                const newPrizes = [...prizes];
                                                                newPrizes[idx] = e.target.value;
                                                                setPrizes(newPrizes);
                                                            }}
                                                            placeholder={`e.g. ${idx + 1}${idx === 0 ? 'st' : idx === 1 ? 'nd' : idx === 2 ? 'rd' : 'th'} Prize: ₹1000`}
                                                            className="flex-1 p-3 border-4 border-black text-black rounded-xl font-bold uppercase"
                                                        />
                                                        {prizes.length > 1 && (
                                                            <button
                                                                type="button"
                                                                onClick={() => setPrizes(prizes.filter((_, i) => i !== idx))}
                                                                className="px-4 bg-red-500  font-black text-black border-4 border-black rounded-xl hover:bg-black"
                                                            >
                                                                ✕
                                                            </button>
                                                        )}
                                                    </div>
                                                ))}
                                                <button
                                                    type="button"
                                                    onClick={() => setPrizes([...prizes, ''])}
                                                    className="mt-2 text-sm font-black uppercase text-neon-yellow bg-black px-4 py-2 rounded-xl border-2 border-black"
                                                >
                                                    + Add Another Prize
                                                </button>
                                            </div>
                                        </div>

                                        <div className="flex gap-4 pt-4 border-t-4 border-black text-black">
                                            <button
                                                type="button"
                                                disabled={saving}
                                                onClick={() => setModalOpen(false)}
                                                className="flex-1 bg-white border-4 border-black font-black text-black uppercase py-4 rounded-xl shadow-[4px_4px_0px_#000] hover:bg-gray-100 disabled:opacity-50"
                                            >
                                                Cancel
                                            </button>
                                            <button
                                                type="submit"
                                                disabled={saving}
                                                className="flex-2 bg-neon-yellow border-4 border-black font-black uppercase py-4 rounded-xl shadow-[4px_4px_0px_#000] hover:bg-black hover:text-neon-yellow transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                                            >
                                                {saving ? (
                                                    <>
                                                        <AiOutlineLoading3Quarters className="animate-spin text-lg" />
                                                        Saving...
                                                    </>
                                                ) : (
                                                    'Save Settings'
                                                )}
                                            </button>
                                        </div>
                                    </form>
                                </div>
                            </div>
                        )}

                        {/* Delete Event Modal */}
                        {deleteModalOpen && (
                            <div className="fixed inset-0 z-100 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm transition-all duration-300">
                                <div className="bg-white border-4 border-black rounded-[2.5rem] shadow-[15px_15px_0px_#ff4444] w-full max-w-md overflow-hidden transform animate-in fade-in zoom-in duration-200">
                                    <div className="bg-red-500 p-8 text-black border-b-4 border-black flex flex-col items-center gap-4">
                                        <FiTrash2 className="text-6xl " />
                                        <h2 className="text-3xl font-black uppercase tracking-tighter text-center leading-none">
                                            Permanent<br />Deletion
                                        </h2>
                                    </div>

                                    <div className="p-8 space-y-6 text-center">
                                        <p className="text-xl font-bold uppercase text-gray-800 tracking-tight leading-snug">
                                            ARE YOU ABSOLUTELY SURE YOU WANT TO <span className="text-red-500 underline decoration-4 underline-offset-4">DELETE</span> THIS EVENT?
                                        </p>
                                        <p className="text-xs font-black uppercase text-gray-500 bg-gray-100 p-3 rounded-xl border-2 border-dashed border-black">
                                            This action is permanent and cannot be undone.
                                        </p>

                                        <div className="flex flex-col gap-3">
                                            <button
                                                onClick={confirmDelete}
                                                disabled={deleting}
                                                className="w-full bg-red-500 text-black cursor-pointer border-4 border-black font-black uppercase py-4 rounded-2xl shadow-[6px_6px_0px_#000] hover:-translate-y-1 hover:shadow-[10px_10px_0px_#000] flex items-center justify-center gap-3 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                                            >
                                                {deleting ? (
                                                    <>
                                                        <AiOutlineLoading3Quarters className="animate-spin text-lg" /> DELETING...
                                                    </>
                                                ) : (
                                                    <>
                                                        <FiTrash2 /> YES, DELETE FOREVER
                                                    </>
                                                )}
                                            </button>
                                            <button
                                                disabled={deleting}
                                                onClick={() => {
                                                    setDeleteModalOpen(false);
                                                    setEventToDelete(null);
                                                }}
                                                className="w-full cursor-pointer bg-white text-black border-4 border-black font-black uppercase py-4 rounded-2xl shadow-[6px_6px_0px_#000] hover:-translate-y-1 hover:shadow-[10px_10px_0px_#000] transition-all disabled:opacity-50"
                                            >
                                                NEVERMIND, CANCEL
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </main>
                </div>
            </div>
            <style jsx>{`
                .date-picker-input::-webkit-calendar-picker-indicator {
                    opacity: 0 !important;
                    width: 100% !important;
                    height: 100% !important;
                    position: absolute !important;
                    left: 0 !important;
                    top: 0 !important;
                    cursor: pointer !important;
                }
                .date-picker-input {
                    appearance: none;
                    -webkit-appearance: none;
                }
            `}</style>
        </>
    );
}
