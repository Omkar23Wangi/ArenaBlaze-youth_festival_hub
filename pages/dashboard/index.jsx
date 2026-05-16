
import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import Head from 'next/head';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Sidebar from '@/components/Sidebar';
import { GiDramaMasks, GiPalette, GiTrophyCup, GiWhiteBook } from 'react-icons/gi';
import { PiGameControllerFill } from "react-icons/pi";
import { getEventById } from '@/data/events';
import { formatDate } from '@/utils/dateFormatter';

export default function Dashboard() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [activeEvents, setActiveEvents] = useState([]);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');

    if (!token || !userData) {
      router.push('/auth/login');
      return;
    }

    setUser(JSON.parse(userData));
    fetchActiveEvents();
  }, [router]);

  const fetchActiveEvents = async () => {
    try {
      const res = await fetch('/api/events/active');
      const data = await res.json();
      if (data.success) {
        setActiveEvents(data.activeEvents);
      }
    } catch (e) {

    }
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="text-center">
          <div className="w-16 h-16 border-8 border-black border-t-neon-yellow rounded-full animate-spin mx-auto mb-4"></div>
          <p className="font-black uppercase tracking-widest text-black">Initializing...</p>
        </div>
      </div>
    );
  }

  const categories = [
    { name: 'Cultural', icon: <GiDramaMasks />, color: 'bg-white', textColor: 'text-black' },
    { name: 'Sports', icon: <GiTrophyCup />, color: 'bg-neon-yellow', textColor: 'text-black' },
    { name: 'Art', icon: <GiPalette />, color: 'bg-black', textColor: 'text-white' },
    { name: 'Literary', icon: <GiWhiteBook />, color: 'bg-white', textColor: 'text-black' },
    { name: 'Video Games', icon: <PiGameControllerFill />, color: 'bg-neon-yellow', textColor: 'text-black' }
  ];

  return (
    <>
      <Head>
        <title>Dashboard - Arena Blaze Youth Festival</title>
        <meta name="description" content="Manage your events and registrations" />
        <link rel="icon" href="/logo1.png" />
      </Head>
      <div className="flex flex-col min-h-screen bg-[#f8f9fa] text-black font-sans">
        <Header />

        <div className="flex flex-1 relative z-10">
          <Sidebar />

          <main className="flex-1 p-4 sm:p-6 md:p-10 relative overflow-hidden">
            {/* Geometric Background Shapes for Main Content - Scaled down for mobile */}
            <div className="absolute top-0 right-0 w-[100vw] md:w-[70vw] h-[100vh] md:h-[120vh] bg-neon-yellow rounded-l-[100rem] z-0 transform translate-x-1/2 -translate-y-1/4 shadow-[0_0_100px_rgba(223,255,0,0.5)] overflow-hidden pointer-events-none opacity-50 sm:opacity-100">
              <img src="/circle.png" alt="Circle" className="w-[300px] sm:w-[600px] h-auto mt-20 sm:mt-40 ml-5 sm:ml-10 " />
            </div>
            <div className="absolute bottom-0 left-0 w-[100vw] md:w-[70vw] h-[100vh] md:h-[120vh] bg-neon-yellow rounded-r-[100rem] z-0 transform -translate-x-1/2 translate-y-1/4 shadow-[0_0_100px_rgba(223,255,0,0.5)] overflow-hidden pointer-events-none opacity-50 sm:opacity-100"></div>
            <div className="hidden lg:block absolute bottom-0 right-0 w-[40rem] h-[40rem] bg-black rounded-tl-[100rem] z-0 pointer-events-none"></div>

            {/* Welcome Section */}
            <div className="relative z-10 bg-black text-white rounded-[1.5rem] sm:rounded-[2rem] p-6 sm:p-8 md:p-12 mb-8 sm:mb-10 shadow-[6px_6px_0px_#DFFF00] sm:shadow-[8px_8px_0px_#DFFF00] border-4 border-black overflow-hidden group">
              <div className="absolute inset-0 bg-[url('/grid.svg')] bg-center opacity-10 pointer-events-none"></div>

              <div className="flex flex-col sm:flex-row items-center gap-6 sm:gap-8 relative z-10">
                <div className="w-32 sm:w-48 md:w-56">
                  <img src="/logo1.png" alt="Logo" className="w-full h-auto object-contain" />
                </div>
                <div className="text-center sm:text-left flex-1">
                  <h1 className="text-3xl sm:text-4xl md:text-5xl font-black uppercase tracking-tighter mb-1">
                    Welcome Back,
                  </h1>
                  <p className="text-xl sm:text-2xl md:text-3xl text-neon-yellow font-black uppercase mb-3 leading-tight">
                    {user.name}
                  </p>
                  <p className="inline-block bg-white text-black font-bold uppercase rounded-full px-3 py-0.5 sm:px-4 sm:py-1 text-[10px] sm:text-sm shadow-[2px_2px_0px_#DFFF00] border-2 border-black">
                    Let's dominate the arena!
                  </p>
                </div>
                <div>
                  <img src="/shiv.png" alt="Logo" className='w-40 sm:w-50 hidden lg:block drop-shadow-[0_0_15px_rgba(255,255,255,0.3)]' />
                  <p className='hidden lg:block text-2xl font-black uppercase tracking-tighter mb-1 ml-4'>Glory Award</p>
                  <p className='hidden lg:block  tracking-tighter mb-1 ml-4 text-[#dfff00]'>Bronze Natraj sculpture</p>
                </div> </div>
            </div>

            {/* Opening Events Section */}
            {activeEvents && activeEvents.length > 0 && (
              <>
                <h2 className="relative z-10 text-3xl font-black uppercase mb-8 border-l-8 border-neon-yellow pl-4">
                  Opening Events
                </h2>
                <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
                  {activeEvents.map((setting) => {
                    const eventData = getEventById(setting.eventId);
                    if (!eventData) return null;
                    return (
                      <div key={setting.eventId} className="bg-white rounded-[2rem] border-4 border-black shadow-[8px_8px_0px_#000] overflow-hidden flex flex-col hover:-translate-y-2 hover:shadow-[12px_12px_0px_#DFFF00] transition-all">
                        {eventData.image ? (
                          <img src={eventData.image} alt={eventData.name} className="w-full h-72 object-cover border-b-4 border-black" />
                        ) : (
                          <div className="w-full h-48 bg-neon-yellow border-b-4 border-black flex items-center justify-center text-6xl">🏆</div>
                        )}
                        <div className="p-6 flex-1 flex flex-col">
                          <h3 className="text-2xl font-black uppercase mb-2">{eventData.name}</h3>
                          <div className="font-bold text-sm uppercase mb-4 space-y-1">
                            <p>Sector: <span className="text-gray-500">{eventData.category}</span></p>
                            <p>Event Date: <span className="text-gray-500">{setting.eventDate ? formatDate(setting.eventDate) : 'TBA'}</span></p>
                            <p>Fee: <span className="text-gray-500">
                              {setting.registrationFee ? '₹' + setting.registrationFee :
                                (setting.soloFee && setting.groupFee ? `S:₹${setting.soloFee} | G:₹${setting.groupFee}` :
                                  (setting.soloFee ? `Solo: ₹${setting.soloFee}` :
                                    (setting.groupFee ? `Group: ₹${setting.groupFee}` : 'Free')))}
                            </span></p>
                            <div className="flex flex-col gap-1">
                              <span className="text-black">Prizes:</span>
                              <div className="text-gray-500 pl-4 border-l-2 border-neon-yellow">
                                {setting.winningPrizes?.length > 0 ? (
                                  setting.winningPrizes.map((prize, i) => <div key={i}>{prize}</div>)
                                ) : (
                                  setting.winningPrize ? (
                                    setting.winningPrize.split('|').map((p, i) => <div key={i}>{p.trim()}</div>)
                                  ) : 'TBA'
                                )}
                              </div>
                            </div>
                            <p className="text-red-500 mt-2">deadline: {setting.lastDateForRegistration ? formatDate(setting.lastDateForRegistration) : 'TBA'}</p>
                          </div>
                          <Link href={`/events/${setting.eventId}`} className="mt-auto block w-full text-center bg-black text-neon-yellow font-black uppercase py-3 border-2 border-black rounded-xl hover:bg-neon-yellow hover:text-black transition-colors">
                            View Details →
                          </Link>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            )}

            {/* Direct Sections (Categories) */}
            <h2 className="relative z-10 text-3xl font-black uppercase mb-8 border-l-8 border-black pl-4">
              Explore Sectors
            </h2>
            <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-10 text-black">
              {categories.map((cat, idx) => (
                <Link key={idx} href={`/events?category=${cat.name}`}>
                  <div className={`${cat.color} ${cat.textColor} rounded-[2rem] border-4 border-black shadow-[8px_8px_0px_#000] p-8 hover:-translate-y-2 hover:shadow-[12px_12px_0px_#DFFF00] transition-all cursor-pointer flex flex-col items-center sm:items-start group h-full`}>
                    <div className={`w-16 h-16 ${cat.color === 'bg-black' ? 'bg-white text-black' : 'bg-black text-white'} rounded-2xl flex items-center justify-center text-4xl border-4 border-transparent group-hover:border-neon-yellow transition-colors shadow-[4px_4px_0px_#DFFF00] mb-6`}>
                      {cat.icon}
                    </div>
                    <h3 className="text-2xl font-black uppercase mb-2">
                      {cat.name}
                    </h3>
                    <p className={`font-bold ${cat.textColor === 'text-white' ? 'text-gray-300' : 'text-gray-500'} uppercase mb-6 text-xs`}>
                      Explore all {cat.name} events and register.
                    </p>
                    <button className={`mt-auto w-full ${cat.color === 'bg-black' ? 'bg-white text-black' : 'bg-black text-neon-yellow'} font-black uppercase text-sm py-3 rounded-xl border-2 border-black shadow-[4px_4px_0px_#000] transition-all flex items-center justify-center gap-2 group-hover:bg-neon-yellow group-hover:text-black`}>
                      Enter Sector →
                    </button>
                  </div>
                </Link>
              ))}
            </div>

            {/* Quick Stats */}
            <div className="relative z-10 grid grid-cols-1 sm:grid-cols-3 gap-6 mb-10">
              <div className="bg-white rounded-2xl border-4 border-black shadow-[4px_4px_0px_#000] p-8 text-center flex flex-col items-center">
                <div className="text-6xl font-black mb-2 decoration-neon-yellow underline decoration-8 underline-offset-8">30+</div>
                <p className="font-black uppercase text-gray-500 mt-2 tracking-wide">Available Events</p>
              </div>
              <div className="bg-black text-white rounded-2xl border-4 border-black shadow-[4px_4px_0px_#DFFF00] p-8 text-center flex flex-col items-center">
                <div className="text-6xl font-black mb-2 hover:scale-110 transition-transform">05</div>
                <p className="font-black uppercase text-neon-yellow mt-2 tracking-wide">Event Sectors</p>
              </div>
              <div className="bg-white rounded-2xl border-4 border-black shadow-[4px_4px_0px_#000] p-8 text-center flex flex-col items-center">
                <div className="text-6xl font-black mb-2 animate-pulse">∞</div>
                <p className="font-black uppercase text-gray-500 mt-2 tracking-wide">Opportunities</p>
              </div>
            </div>

            {/* Instructions */}
            <div className="relative z-10 bg-gray-100 border-4 border-black p-8 rounded-3xl shadow-[8px_8px_0px_#000]">
              <div className="flex items-start gap-4">
                <div className="text-4xl">📎</div>
                <div className="flex-1">
                  <h3 className="text-2xl font-black uppercase mb-4">Operations Manual</h3>
                  <ul className="text-sm font-bold uppercase space-y-3 text-gray-700">
                    <li className="flex items-start gap-3">
                      <span className="w-6 h-6 flex-shrink-0 bg-neon-yellow border-2 border-black rounded flex items-center justify-center">1</span>
                      <span>Select a sector (Sports, Cultural, etc.) to begin.</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <span className="w-6 h-6 flex-shrink-0 bg-white border-2 border-black rounded flex items-center justify-center">2</span>
                      <span>Browse core events and register yourself.</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <span className="w-6 h-6 flex-shrink-0 bg-black text-white border-2 border-black rounded flex items-center justify-center">3</span>
                      <span>Manage your registered events in "My Events".</span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </main>
        </div>

        <Footer />
      </div>
    </>
  );
}
