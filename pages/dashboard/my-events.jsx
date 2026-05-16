
import { useEffect, useState } from 'react';
import { useToast } from '@/context/ToastContext';
import { useRouter } from 'next/router';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Sidebar from '@/components/Sidebar';
import ConfirmModal from '@/components/ConfirmModal';
import { generateEventPDF } from '@/utils/pdfGenerator';
import { formatDate } from '@/utils/dateFormatter';
import Head from 'next/head';
import { GiTrophyCup } from 'react-icons/gi';

export default function MyEvents() {
  const router = useRouter();
  const { showToast } = useToast();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [confirmModal, setConfirmModal] = useState({ isOpen: false, eventId: null });

  useEffect(() => {
    fetchMyEvents();
  }, []);

  const fetchMyEvents = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        router.push('/auth/login');
        return;
      }

      const response = await fetch('/api/events/my-events', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      const data = await response.json();

      if (response.ok) {
        setEvents(data.registrations);
      } else {
        setError(data.message);
      }
    } catch (err) {
      setError('Failed to load events');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteClick = (id) => {
    setConfirmModal({ isOpen: true, eventId: id });
  };

  const handleConfirmDelete = async () => {
    const id = confirmModal.eventId;
    setConfirmModal({ isOpen: false, eventId: null });
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/events/delete?id=${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        showToast('Registration deleted successfully', 'success');
        fetchMyEvents();
      } else {
        showToast('Failed to delete registration', 'error');
      }
    } catch (err) {
      showToast('An error occurred', 'error');
    }
  };

  const handleDownloadPDF = async (event) => {
    generateEventPDF(event);
  };

  const getStatusColor = (status) => {
    const colors = {
      'Pending': 'bg-white border-black text-black',
      'Approved': 'bg-neon-yellow border-black text-black',
      'Scheduled': 'bg-black border-neon-yellow text-neon-yellow',
      'Reported': 'bg-blue-500 border-black text-white',
      '1st Winner': 'bg-yellow-500 border-black text-white',
      '2nd Winner': 'bg-gray-400 border-black text-white',
      '3rd Winner': 'bg-orange-600 border-black text-white',
      'Runner Up': 'bg-purple-600 border-black text-white',
      'Cancelled': 'bg-red-500 border-black text-white',
      'Completed': 'bg-gray-300 border-black text-black',
      'Deleted': 'bg-red-600 border-black text-white',
    };
    return colors[status] || 'bg-white border-black text-black';
  };

  const formatTime = (timeStr) => {
    if (!timeStr) return 'TBD';
    const [hours, minutes] = timeStr.split(':');
    const h = parseInt(hours, 10);
    const ampm = h >= 12 ? 'PM' : 'AM';
    const formattedHours = h % 12 || 12;
    return `${formattedHours}:${minutes} ${ampm}`;
  };

  const renderParticipantDetails = (participant) => {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-2 text-xs font-bold uppercase tracking-wider text-black">
        <div className="border-b-2 border-black border-dashed pb-1"><span className="text-gray-500">Name:</span> {participant.name}</div>
        <div className="border-b-2 border-black border-dashed pb-1"><span className="text-gray-500">Age:</span> {participant.age}</div>
        <div className="border-b-2 border-black border-dashed pb-1"><span className="text-gray-500">Phone:</span> {participant.phoneNumber}</div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white text-black font-black uppercase">
        Scanning DB...
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-[#f8f9fa] font-sans text-black overflow-hidden relative">
      <Head>
        <title>My Events - Arena Blaze</title>
      </Head>
      <Header />

      <div className="flex flex-1 relative z-10 w-full overflow-y-auto">
        <Sidebar className="hidden lg:block" />

        <main className="flex-1 p-6 lg:p-10 relative">
          <div className="mb-10">
            <h1 className="text-5xl font-black uppercase tracking-tighter mb-2">My Events</h1>
            <p className="font-bold text-gray-500 uppercase">View and navigate your registered events</p>
          </div>

          {error && <div className="bg-red-100 border-4 border-red-500 p-6 mb-8 font-black uppercase">⚠️ {error}</div>}

          {events.length === 0 ? (
            <div className="bg-neon-yellow rounded-[2rem] border-4 border-black p-12 text-center shadow-[8px_8px_0px_#000]">
              <p className="font-bold text-lg mb-8 uppercase">You haven't initiated any registrations yet.</p>
              <button onClick={() => router.push('/dashboard')} className="bg-black text-white font-black uppercase px-8 py-4 border-4 border-black hover:bg-white hover:text-black transition-all">Browse Events →</button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-8">
              {events.map((event) => (
                <div key={event._id} className="bg-white border-4 border-black rounded-[2rem] overflow-hidden shadow-[8px_8px_0px_#000] p-6">
                  <div className="flex justify-between items-start mb-6">
                    <div className="flex-1">
                      <div className="flex items-center gap-3">
                        <h3 className="text-3xl font-black uppercase">{event.eventName}</h3>
                        {event.status.includes('Winner') || event.status === 'Runner Up' ? (
                          <span className="flex items-center gap-2 bg-neon-yellow text-black px-3 py-1 border-2 border-black rounded-full font-black text-[10px] uppercase animate-pulse shadow-[2px_2px_0px_#000]">
                            <GiTrophyCup />{event.status}
                          </span>
                        ) : null}
                      </div>
                      <p className="font-bold text-gray-600 uppercase text-sm">{event.participationType}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      {(() => {
                        let displayStatus = event.status;
                        if (event.scheduledDate) {
                          const eventDay = new Date(event.scheduledDate);
                          eventDay.setHours(23, 59, 59, 999);
                          const preservedStatuses = ['1st Winner', '2nd Winner', '3rd Winner', 'Runner Up', 'Cancelled'];
                          if (new Date() > eventDay && !preservedStatuses.includes(event.status)) {
                            displayStatus = 'Completed';
                          }
                        }
                        return (
                          <span className={`px-4 py-2 border-2 uppercase font-black tracking-widest text-[10px] rounded-lg ${getStatusColor(displayStatus)}`}>
                            {displayStatus}
                          </span>
                        );
                      })()}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="bg-gray-50 border-4 border-black rounded-xl p-6">
                      <p className="font-black uppercase mb-4 border-b-4 border-black pb-2 text-xl inline-block">Participants</p>
                      <div className="space-y-4">
                        {event.participants.map((p, idx) => (
                          <div key={idx} className="bg-white border-2 border-black p-4 rounded-lg">
                            {renderParticipantDetails(p)}
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="flex flex-col gap-6">
                      {event.scheduledDate ? (
                        <div className="bg-neon-yellow border-4 border-black rounded-xl p-6">
                          <p className="font-black uppercase mb-4 border-b-4 border-black pb-2 text-xl inline-block">Schedule</p>
                          <p className="font-bold uppercase text-sm mb-1">Date: {formatDate(event.scheduledDate)}</p>
                          <p className="font-bold uppercase text-sm mb-1">Reporting Time: {formatTime(event.reportingTime)}</p>
                          <p className="font-bold uppercase text-sm mb-1">Performance Time: {formatTime(event.scheduledTime)}</p>
                          <p className="font-bold uppercase text-sm mt-2">Location: {event.venue || 'TBD'}</p>
                        </div>
                      ) : (
                        <div className="bg-gray-100 border-4 border-dashed border-gray-400 rounded-xl p-6 text-center">
                          <p className="font-black uppercase text-gray-500">Schedule Pending</p>
                        </div>
                      )}

                      <div className="bg-white border-4 border-black rounded-xl p-6 mt-6">
                        <p className="font-black uppercase mb-4 border-b-4 border-black pb-2 text-xl inline-block">Payment details</p>
                        <p className="font-bold uppercase text-sm mb-2">Status: <span className={`px-2 text-white bg-black ${event.paymentStatus === 'Completed' ? 'text-neon-yellow' : ''}`}>{event.paymentStatus || 'Pending'}</span></p>
                        {event.paymentId && event.paymentStatus === 'Completed' && (
                          <div className="text-xs font-bold uppercase tracking-wider text-gray-600 mt-2 space-y-1">
                            <p>Transaction ID: {event.paymentId.razorpayPaymentId}</p>
                            <p>Amount: ₹{event.paymentId.amount}</p>
                          </div>
                        )}
                      </div>

                      <div className="mt-auto flex gap-3 pt-6">
                        <button onClick={() => handleDownloadPDF(event)} className="bg-black text-white px-4 py-3 border-4 border-black font-black uppercase text-xs cursor-pointer rounded-xl shadow-[4px_4px_0px_#000] flex-1">Receipt</button>
                        {event.status === 'Pending' && <button onClick={() => handleDeleteClick(event._id)} className="bg-red-500 text-black px-4 py-3 border-4 border-black font-black uppercase text-xs cursor-pointer rounded-xl shadow-[4px_4px_0px_#000] flex-1">Delete</button>}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>
      <Footer />

      <ConfirmModal
        isOpen={confirmModal.isOpen}
        title="Confirm Deletion"
        message="Are you sure you want to delete this registration? This action cannot be undone. Payment will not be refunded or reclaimed"
        confirmText="Delete"
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirmModal({ isOpen: false, eventId: null })}
      />
    </div>
  );
}
