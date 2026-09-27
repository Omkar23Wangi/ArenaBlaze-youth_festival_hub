
import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Sidebar from '@/components/Sidebar';
import { formatDate, formatTime } from '@/utils/dateFormatter';
import Head from 'next/head';
import { BiSolidBellRing } from "react-icons/bi";
import { FaBook, FaCalendarAlt, FaFileAlt } from "react-icons/fa";
import { FaRegIdBadge } from "react-icons/fa";
import { FaHourglassHalf } from "react-icons/fa";
export default function UpcomingEvents() {
  const router = useRouter();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/auth/college-login');
      return;
    }
    fetchUpcomingEvents();
  }, [router]);

  const fetchUpcomingEvents = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/events/my-events', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();

        const now = new Date();
        now.setHours(0, 0, 0, 0);

        const scheduled = (data.registrations || []).filter(reg => {
          if (['Cancelled', 'Deleted'].includes(reg.status)) return false;
          if (!reg.scheduledDate) return false;

          const evtDate = new Date(reg.scheduledDate);
          evtDate.setHours(23, 59, 59, 999);

          return evtDate >= now || ['Scheduled', 'Reported', 'Approved'].includes(reg.status);
        });
        setEvents(scheduled);
      }
    } catch (err) {

    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="text-center">
          <div className="w-16 h-16 border-8 border-black border-t-neon-yellow rounded-full animate-spin mx-auto mb-4"></div>
          <p className="font-black uppercase tracking-widest text-black">Syncing Timelines...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-[#f8f9fa] font-sans text-black overflow-hidden relative">
      <Head>
        <title>Upcoming Events - Arena Blaze</title>
      </Head>
      <Header />

      <div className="flex flex-1 relative z-10 w-full overflow-y-auto">
        <Sidebar className="hidden lg:block" />

        <main className="flex-1 p-6 lg:p-10 relative">
          <div className="absolute top-1/4 -right-20 w-80 h-80 bg-black rounded-full opacity-5 pointer-events-none -z-10 blur-[80px]"></div>

          <div className="mb-10 border-b-8 border-black pb-6 inline-block">
            <h1 className="text-5xl md:text-7xl font-black uppercase tracking-tighter mb-2">Upcoming</h1>
            <p className="font-bold text-gray-500 uppercase tracking-widest">Chronological Operations Tracker</p>
          </div>

          {events.length === 0 ? (
            <div className="bg-white border-4 border-black rounded-4xl shadow-[8px_8px_0px_#000] p-12 text-center max-w-2xl mx-auto mt-10">
              <div className="w-24 h-24 bg-neon-yellow text-black border-4 border-black rounded-full flex items-center justify-center text-5xl font-black shadow-[4px_4px_0px_#000] mx-auto mb-6 transform rotate-12 "><FaHourglassHalf /></div>
              <h3 className="text-3xl font-black uppercase mb-4">No Timeline Entries</h3>
              <p className="font-bold text-gray-500 uppercase mb-8 leading-relaxed">
                You don't have scheduled blocks active.<br />
                Registered events will render when scheduled.
              </p>
              <button
                onClick={() => router.push('/dashboard')}
                className="bg-black text-white hover:bg-neon-yellow hover:text-black transition-colors font-black uppercase px-8 py-4 rounded-xl border-4 border-black shadow-[4px_4px_0px_#000]"
              >
                Register Events →
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
              {events.map((event) => (
                <div
                  key={event.id}
                  className="bg-white rounded-4xl border-4 border-black shadow-[8px_8px_0px_#000] overflow-hidden group hover:shadow-[12px_12px_0px_#000] transition-all flex flex-col md:flex-row"
                >
                  <div className="bg-black text-neon-yellow p-8 md:w-1/3 flex flex-col justify-center items-center text-center border-b-4 md:border-b-0 md:border-r-4 border-black relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-white opacity-10 rounded-full blur-2xl pointer-events-none"></div>
                    <div className="text-5xl font-black mb-4 z-10 group-hover:scale-110 transition-transform"><FaCalendarAlt /></div>
                    <h3 className="text-2xl font-black uppercase tracking-tighter leading-tight z-10 mb-2">{event.eventName}</h3>
                    <p className="font-bold text-xs uppercase tracking-widest text-white px-3 py-1 border-2 border-neon-yellow rounded-full z-10">
                      {event.eventType} Tier
                    </p>
                  </div>

                  <div className="p-8 md:w-2/3 flex flex-col justify-between">
                    {/* Date and Time */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6 text-sm font-bold uppercase">
                      <div className="border-b-4 border-black pb-4">
                        <span className="text-gray-500 block mb-1">Date</span>
                        <span className="text-base font-black">
                          {formatDate(event.scheduledDate)}
                        </span>
                      </div>

                      {event.reportingTime && (
                        <div className="border-b-4 border-black pb-4">
                          <span className="text-gray-500 block mb-1">Reporting Time</span>
                          <span className="text-base font-black">{formatTime(event.reportingTime)}</span>
                        </div>
                      )}

                      {event.scheduledTime && (
                        <div className="border-b-4 border-black pb-4">
                          <span className="text-gray-500 block mb-1">Performance Time</span>
                          <span className="text-base font-black">{formatTime(event.scheduledTime)}</span>
                        </div>
                      )}

                      {event.venue && (
                        <div className="border-b-4 border-black pb-4 md:col-span-2">
                          <span className="text-gray-500 block mb-1">Coordinates</span>
                          <span className="text-base font-black">{event.venue}</span>
                        </div>
                      )}
                    </div>

                    {/* Meta */}
                    <div className="flex flex-col gap-4">
                      <div className="bg-gray-100 border-2 border-black border-dashed rounded-xl p-4">
                        <p className="font-black uppercase text-xs mb-2">Agents Selected ({event.participants.length})</p>
                        <div className="text-xs font-bold text-gray-500 flex flex-wrap gap-2">
                          {event.participants.map((p, idx) => (
                            <span key={idx} className="bg-white border-2 border-black px-2 py-1 uppercase rounded-md text-black">
                              {p.name}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="bg-neon-yellow border-4 border-black rounded-xl px-4 py-3 font-black uppercase text-black text-center shadow-[4px_4px_0px_#000]">
                        {(() => {
                          const daysUntil = Math.ceil((new Date(event.scheduledDate) - new Date()) / (1000 * 60 * 60 * 24));
                          if (daysUntil < 0) return 'Event Passed';
                          if (daysUntil === 0) return 'TODAY';
                          if (daysUntil === 1) return 'TOMORROW';
                          return `  ${daysUntil} DAYS left`;
                        })()}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="mt-12 bg-white rounded-4xl border-4 border-black shadow-[8px_8px_0px_#000] p-8 md:p-12">
            <h3 className="text-2xl font-black uppercase mb-6 flex items-center gap-4">
              <span className="text-3xl bg-black text-neon-yellow border-2 border-black rounded-lg p-2 shadow-[2px_2px_0px_#000]"><BiSolidBellRing /></span>
              Deployment Briefing
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-gray-50 border-4 border-black p-4 rounded-xl flex flex-col items-center text-center group">
                <div className="text-3xl font-black mb-3 group-hover:-translate-y-1 transition-transform"><FaFileAlt /></div>
                <p className="text-xs font-bold uppercase">Export receipts & sync.</p>
              </div>
              <div className="bg-gray-50 border-4 border-black p-4 rounded-xl flex flex-col items-center text-center group">
                <div className="text-3xl font-black mb-3 group-hover:-translate-y-1 transition-transform"><FaRegIdBadge /></div>
                <p className="text-xs font-bold uppercase">All agents require IDs.</p>
              </div>
              <div className="bg-gray-50 border-4 border-black p-4 rounded-xl flex flex-col items-center text-center group">
                <div className="text-3xl font-black mb-3 group-hover:-translate-y-1 transition-transform"><FaHourglassHalf /></div>
                <p className="text-xs font-bold uppercase">-30min deploy buffer.</p>
              </div>
              <div className="bg-gray-50 border-4 border-black p-4 rounded-xl flex flex-col items-center text-center group">
                <div className="text-3xl font-black mb-3 group-hover:-translate-y-1 transition-transform"><FaBook /></div>
                <p className="text-xs font-bold uppercase">Parse system rules.</p>
              </div>
            </div>
          </div>
        </main>
      </div>

      <Footer />
    </div>
  );
}
