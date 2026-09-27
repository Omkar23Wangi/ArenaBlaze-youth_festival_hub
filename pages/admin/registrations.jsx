
import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { useToast } from '@/context/ToastContext';
import AdminHeader from '@/components/AdminHeader';
import Footer from '@/components/Footer';
import AdminSidebar from '@/components/AdminSidebar';
import { IoTimeSharp, IoQrCode } from 'react-icons/io5';
import Head from 'next/head';
import { RiMenuSearchLine } from 'react-icons/ri';
import { AiOutlineLoading3Quarters } from 'react-icons/ai';
import dynamic from 'next/dynamic';

const QRScannerModal = dynamic(() => import('@/components/QRScannerModal'), { ssr: false });

export default function AdminRegistrations() {
  const router = useRouter();
  const { showToast } = useToast();
  const [registrations, setRegistrations] = useState([]);
  const [eventsListState, setEventsListState] = useState([]);
  const [loading, setLoading] = useState(true);
  const [scheduling, setScheduling] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);
  const [filter, setFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRegistration, setSelectedRegistration] = useState(null);
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [showQRScanner, setShowQRScanner] = useState(false);
  const [allSettings, setAllSettings] = useState([]);
  const [scheduleData, setScheduleData] = useState({
    scheduledDate: '',
    reportingTime: '',
    scheduledTime: '',
    venue: ''
  });

  useEffect(() => {
    const token = localStorage.getItem('adminToken');
    if (!token) {
      router.push('/auth/login');
      return;
    }
    fetchRegistrations();
    fetchSettings(token);
    fetchEvents();
  }, [router]);

  const fetchEvents = async () => {
    try {
      const res = await fetch('/api/events/dynamic');
      const data = await res.json();
      if (data.success) {
        setEventsListState(data.events);
      }
    } catch (e) {}
  };

  const fetchSettings = async (token) => {
    try {
      const response = await fetch('/api/admin/events/settings', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setAllSettings(data.settings);
      }
    } catch (err) {

    }
  };

  const fetchRegistrations = async () => {
    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch('/api/admin/registrations', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setRegistrations(data.registrations);
      }
    } catch (err) {

    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (id, status) => {
    setUpdatingId(id);
    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch('/api/admin/registrations', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ id, status })
      });

      if (response.ok) {
        showToast(`Registration ${status.toLowerCase()} successfully`, 'success');
        fetchRegistrations();
      }
    } catch (err) {
      showToast('Failed to update status', 'error');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleSchedule = (registration) => {
    setSelectedRegistration(registration);

    let defaultDate = '';
    let defaultVenue = '';

    const eventDef = eventsListState.find(e => e.name === registration.eventName);
    if (eventDef) {
      const setting = allSettings.find(s => s.eventId === eventDef.id);
      if (setting) {
        if (setting.eventDate) {
          defaultDate = new Date(setting.eventDate).toISOString().split('T')[0];
        }
        if (setting.place) {
          defaultVenue = setting.place;
        }
      }
    }

    setScheduleData({
      scheduledDate: registration.scheduledDate ? new Date(registration.scheduledDate).toISOString().split('T')[0] : defaultDate,
      venue: registration.venue || defaultVenue,
      reportingTime: registration.reportingTime || '',
      scheduledTime: registration.scheduledTime || ''
    });

    setShowScheduleModal(true);
  };

  const submitSchedule = async (e) => {
    e.preventDefault();
    setScheduling(true);
    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch('/api/admin/registrations', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          id: selectedRegistration.id,
          status: 'Scheduled',
          ...scheduleData
        })
      });

      if (response.ok) {
        showToast('Event scheduled successfully', 'success');
        setShowScheduleModal(false);
        setScheduleData({ scheduledDate: '', reportingTime: '', scheduledTime: '', venue: '' });
        fetchRegistrations();
      }
    } catch (err) {
      showToast('Failed to schedule event', 'error');
    } finally {
      setScheduling(false);
    }
  };

  const filteredRegistrations = registrations.filter(reg => {
    if (filter === 'all') return true;
    if (filter === 'pending') return reg.status === 'Pending';
    if (filter === 'scheduled') return reg.status === 'Scheduled';
    return true;
  });

  const getStatusColor = (status) => {
    const colors = {
      'Pending': 'bg-white border-black text-black',
      'Approved': 'bg-neon-yellow border-black text-black',
      'Scheduled': 'bg-black border-neon-yellow text-neon-yellow',
      'Reported': 'bg-green-500 border-green-700 text-white',
      'Cancelled': 'bg-red-500 border-black text-white',
      'Completed': 'bg-gray-300 border-black text-black',
      'Deleted': 'bg-red-600 border-black text-white',
      '1st Winner': 'bg-yellow-400 border-yellow-600 text-black',
      '2nd Winner': 'bg-gray-200 border-gray-400 text-black',
      '3rd Winner': 'bg-orange-400 border-orange-600 text-white',
    };
    return colors[status] || 'bg-white border-black text-black';
  };

  if (loading) return null;

  return (
    <div className="flex flex-col min-h-screen bg-dark font-sans text-white relative">
      <Head>
        <title>Registrations - Admin</title>
      </Head>
      <AdminHeader />
      <div className="flex flex-1 relative z-10 w-full overflow-y-auto">
        <AdminSidebar className="hidden lg:block" />
        <main className="flex-1 p-6 md:p-10 relative overflow-hidden bg-dark">
          <div className="mb-10">
            <h1 className="text-5xl font-black uppercase tracking-tighter">Registrations</h1>
            <p className="font-bold text-gray-500 uppercase">Management of all event bookings</p>
          </div>

          <div className="text-black mb-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="flex flex-wrap gap-4">
              <button onClick={() => setFilter('all')} className={`px-5 py-3 rounded-xl border-4 border-black font-black uppercase shadow-[4px_4px_0px_#000] ${filter === 'all' ? 'bg-black text-neon-yellow' : 'bg-white text-black'}`}>All [{registrations.length}]</button>
              <button onClick={() => setFilter('pending')} className={`px-5 py-3 rounded-xl border-4 border-black font-black uppercase shadow-[4px_4px_0px_#000] ${filter === 'pending' ? 'bg-black text-neon-yellow' : 'bg-white text-black'}`}>Pending</button>
              <button onClick={() => setFilter('scheduled')} className={`px-5 py-3 rounded-xl border-4 border-black font-black uppercase shadow-[4px_4px_0px_#000] ${filter === 'scheduled' ? 'bg-black text-neon-yellow' : 'bg-white text-black'}`}>Scheduled</button>
              <button
                onClick={() => setShowQRScanner(true)}
                className="px-5 py-3 rounded-xl border-4 border-neon-yellow bg-neon-yellow text-black font-black uppercase shadow-[4px_4px_0px_#dfff00] flex items-center gap-2 hover:scale-105 transition-transform"
              >
                <IoQrCode size={18} />
                Scan QR Code
              </button>
            </div>

            <div className="relative group max-w-md w-full">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-xl group-focus-within:text-neon-yellow transition-colors"><RiMenuSearchLine className='text-gray-500' /></span>
              <input
                type="text"
                placeholder="Search events or users..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full text-black pl-12 pr-4 py-4 bg-white border-4 border-black rounded-2xl font-black uppercase tracking-tight focus:outline-none focus:shadow-[4px_4px_0px_#DFFF00] transition-all placeholder:text-gray-400"
              />
            </div>
          </div>

          <div className="space-y-8">
            {filteredRegistrations
              .filter(reg =>
                reg.eventName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                reg.userName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                (reg.userId && String(reg.userId).includes(searchQuery))
              )
              .map((reg) => (
                <div key={reg.id} className="bg-white text-black rounded-4xl border-4 border-black shadow-[8px_8px_0px_#000] p-8">
                  <div className="flex justify-between items-start mb-6 pb-6 border-b-4 border-black">
                    <div>
                      <h3 className="text-3xl font-black uppercase text-black">{reg.eventName}</h3>
                      <p className="font-black uppercase text-neon-yellow bg-black inline-block px-2 mt-1">{reg.userName}</p>
                      <p className="text-xs font-bold text-gray-500 mt-2 uppercase">Participants: {reg.participants.length}</p>
                    </div>
                    <span className={`px-4 py-2 border-2 uppercase font-black tracking-widest text-xs rounded-lg ${getStatusColor(reg.status)}`}>{reg.status}</span>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    <div className="bg-gray-100 border-4 border-black rounded-xl p-6">
                      <p className="font-black uppercase mb-4 text-xs">Participants Squad</p>
                      <div className="space-y-2">
                        {reg.participants.map((p, idx) => (
                          <div key={idx} className="bg-white border-2 border-black p-2 font-bold uppercase text-xs flex justify-between">
                            <span>{idx + 1}. {p.name}</span>
                            <span>{p.age}Y</span>
                          </div>
                        ))}
                        <p
                          onClick={() => router.push(`/admin/enrollments`)}
                          className="text-xs font-bold text-gray-500 mt-2 uppercase hover:text-blue-500 cursor-pointer">before shudule the event check the participants →</p>
                      </div>
                    </div>

                    <div className="flex flex-col justify-between gap-4">
                      <div className="flex flex-wrap gap-3">
                        {reg.status === 'Deleted' ? (
                          <p className="text-red-600 font-black uppercase text-xs">This registration was deleted by the user</p>
                        ) : (
                          <>
                            {reg.status === 'Pending' && (
                              <>
                                <button onClick={() => handleUpdateStatus(reg.id, 'Approved')} className="bg-black text-white font-black uppercase text-xs px-4 py-3 border-4 border-black rounded-xl shadow-[4px_4px_0px_#000] flex-1">Approve</button>
                                <button onClick={() => handleUpdateStatus(reg.id, 'Cancelled')} className="bg-red-500 text-black font-black uppercase text-xs px-4 py-3 border-4 border-black rounded-xl shadow-[4px_4px_0px_#000] flex-1">Reject</button>
                              </>
                            )}
                            {(reg.status === 'Approved' || reg.status === 'Scheduled') && (
                              <button onClick={() => handleSchedule(reg)} className="bg-white text-black font-black uppercase text-xs px-4 py-3 border-4 border-black rounded-xl shadow-[4px_4px_0px_#000] flex-1">{reg.status === 'Scheduled' ? 'Reschedule' : 'Set Timer'}</button>
                            )}
                          </>
                        )}
                      </div>

                      {/* Action Status Dropdown */}
                      {reg.status !== 'Deleted' && (
                        <div>
                          <p className="font-black uppercase text-xs mb-1 text-gray-600">Action Status</p>
                          <select
                            value={reg.status}
                            onChange={(e) => handleUpdateStatus(reg.id, e.target.value)}
                            className="w-full p-3 border-4 border-black rounded-xl font-black uppercase text-sm bg-white text-black focus:outline-none focus:ring-2 focus:ring-neon-yellow cursor-pointer"
                          >
                            <option value="Pending">Pending</option>
                            <option value="Approved">Approved</option>
                            <option value="Scheduled">Scheduled</option>
                            <option value="Reported">Reported</option>
                            <option value="1st Winner">1st Winner</option>
                            <option value="2nd Winner">2nd Winner</option>
                            <option value="3rd Winner">3rd Winner</option>
                            <option value="Runner Up">Runner Up</option>
                            <option value="Cancelled">Cancelled</option>
                            <option value="Completed">Completed</option>
                            <option value="Deleted">Deleted</option>
                          </select>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
          </div>
        </main>
      </div>

      {/* QR Scanner Modal */}
      {showQRScanner && (
        <QRScannerModal
          onClose={() => setShowQRScanner(false)}
          onReported={(regId) => {
            showToast('Player marked as Reported! ✅', 'success');
            setShowQRScanner(false);
            fetchRegistrations();
            router.push('/admin/registrations');
          }}
        />
      )}

      {showScheduleModal && (
        <div className="fixed text-black inset-0 bg-black/80 flex items-center justify-center z-100 p-4 backdrop-blur-sm">
          <div className="bg-white rounded-4xl border-4 border-black p-8 max-w-md w-full relative">
            <button onClick={() => setShowScheduleModal(false)} className="absolute top-4 right-4 font-black text-xl hover:text-red-500 transition-colors">✕</button>
            <h3 className="text-2xl font-black uppercase mb-6">Schedule Event</h3>

            <form onSubmit={submitSchedule} className="space-y-4">
              <div className="bg-gray-100 p-4 border-4 border-black rounded-xl space-y-2 font-bold uppercase text-sm mb-4">
                <div className="flex justify-between items-center border-b-2 border-black/10 pb-1 mb-1">
                  <span className="text-gray-500">Event</span>
                  <span className="text-black">{selectedRegistration?.eventName}</span>
                </div>
                <div className="flex justify-between items-center border-b-2 border-black/10 pb-1 mb-1">
                  <span className="text-gray-500">Date</span>
                  <span className="text-black">{scheduleData.scheduledDate ? new Date(scheduleData.scheduledDate).toLocaleDateString() : 'Not Set'}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-500">Venue</span>
                  <span className="text-black truncate max-w-[150px]">{scheduleData.venue || 'Not Set'}</span>
                </div>
              </div>

              <div>
                <label className="font-bold uppercase text-xs mb-1 block">Reporting Time (Gate Timing)</label>
                <div className="relative group cursor-pointer" onClick={(e) => {
                  const input = e.currentTarget.querySelector('input');
                  if (input && typeof input.showPicker === 'function') input.showPicker();
                }}>
                  <input
                    type="time"
                    required
                    value={scheduleData.reportingTime}
                    onChange={e => setScheduleData({ ...scheduleData, reportingTime: e.target.value })}
                    className="time-picker-input w-full p-4 border-4 border-black rounded-xl focus:ring-4 focus:ring-neon-yellow transition-all cursor-pointer"
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-2xl text-black pointer-events-none group-hover:scale-110 transition-transform">
                    <IoTimeSharp />
                  </span>
                </div>
              </div>

              <div>
                <label className="font-bold uppercase text-xs mb-1 block">Performance Time</label>
                <div className="relative group cursor-pointer" onClick={(e) => {
                  const input = e.currentTarget.querySelector('input');
                  if (input && typeof input.showPicker === 'function') input.showPicker();
                }}>
                  <input
                    type="time"
                    required
                    value={scheduleData.scheduledTime}
                    onChange={e => setScheduleData({ ...scheduleData, scheduledTime: e.target.value })}
                    className="time-picker-input w-full p-4 border-4 border-black rounded-xl focus:ring-4 focus:ring-neon-yellow transition-all cursor-pointer"
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-2xl text-black pointer-events-none group-hover:scale-110 transition-transform">
                    <IoTimeSharp />
                  </span>
                </div>
              </div>

              { }
              {(() => {
                if (!scheduleData.scheduledTime || !scheduleData.scheduledDate || !scheduleData.venue) return null;

                const conflictingReg = registrations.find(reg =>
                  reg.id !== selectedRegistration?.id &&
                  reg.status === 'Scheduled' &&
                  reg.eventName === selectedRegistration?.eventName &&
                  reg.venue === scheduleData.venue &&
                  new Date(reg.scheduledDate).toDateString() === new Date(scheduleData.scheduledDate).toDateString() &&
                  reg.scheduledTime === scheduleData.scheduledTime
                );

                if (conflictingReg) {
                  return (
                    <div className="bg-red-50 border-4 border-red-500 p-4 rounded-xl animate-pulse">
                      <p className="text-red-600 font-black uppercase text-[10px] flex items-center gap-2">
                        <span>⚠️</span> This time is already booked for {conflictingReg.userName}
                      </p>
                    </div>
                  );
                }

                const bookedTimes = registrations.filter(reg =>
                  reg.id !== selectedRegistration?.id &&
                  reg.status === 'Scheduled' &&
                  reg.eventName === selectedRegistration?.eventName &&
                  reg.venue === scheduleData.venue &&
                  new Date(reg.scheduledDate).toDateString() === new Date(scheduleData.scheduledDate).toDateString()
                ).map(r => r.scheduledTime);

                if (bookedTimes.length > 0) {
                  return (
                    <div className="bg-blue-50 border-4 border-blue-500 p-3 rounded-xl">
                      <p className="text-blue-600 font-black uppercase text-[9px] mb-1">Booked Times for this slot:</p>
                      <div className="flex flex-wrap gap-2">
                        {bookedTimes.map((t, i) => (
                          <span key={i} className="bg-white border-2 border-blue-500 px-2 py-0.5 rounded text-[10px] font-bold">{t}</span>
                        ))}
                      </div>
                    </div>
                  );
                }
                return null;
              })()}

              <button
                type="submit"
                disabled={scheduling || (() => {
                  if (!scheduleData.scheduledTime || !scheduleData.scheduledDate || !scheduleData.venue) return false;
                  return registrations.some(reg =>
                    reg.id !== selectedRegistration?.id &&
                    reg.status === 'Scheduled' &&
                    reg.eventName === selectedRegistration?.eventName &&
                    reg.venue === scheduleData.venue &&
                    new Date(reg.scheduledDate).toDateString() === new Date(scheduleData.scheduledDate).toDateString() &&
                    reg.scheduledTime === scheduleData.scheduledTime
                  );
                })()}
                className="w-full bg-black text-white font-black uppercase py-4 mt-2 border-4 border-black rounded-xl shadow-[4px_4px_0px_#000] disabled:bg-gray-400 disabled:shadow-none disabled:cursor-not-allowed transition-all active:translate-x-0.5 active:translate-y-0.5 disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {scheduling ? (
                  <>
                    <AiOutlineLoading3Quarters className="animate-spin text-lg" />
                    Saving Schedule...
                  </>
                ) : (
                  'Save Schedule'
                )}
              </button>
            </form>
          </div>
        </div>
      )}
      <style jsx>{`
        .time-picker-input::-webkit-calendar-picker-indicator {
          opacity: 0 !important;
          width: 100% !important;
          height: 100% !important;
          position: absolute !important;
          left: 0 !important;
          top: 0 !important;
          cursor: pointer !important;
        }
      `}</style>
    </div>
  );
}
