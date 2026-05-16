
import { useRouter } from 'next/router';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import Head from 'next/head';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Sidebar from '@/components/Sidebar';
import { eventsList } from '@/data/events';
import { GiDramaMasks, GiPalette, GiTrophyCup, GiWhiteBook } from 'react-icons/gi';
import { PiGameControllerFill } from "react-icons/pi";

import { EventCardSkeleton } from '@/components/Skeleton';
import { RiMenuSearchLine } from 'react-icons/ri';

export default function AllEvents() {
    const router = useRouter();
    const { category: queryCategory } = router.query;
    const [authenticated, setAuthenticated] = useState(false);
    const [selectedCategory, setSelectedCategory] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [displayEvents, setDisplayEvents] = useState(eventsList);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token) {
            router.push('/auth/login');
            return;
        }
        setAuthenticated(true);

        if (queryCategory) {
            setSelectedCategory(queryCategory);
        }

        fetchDynamicEvents();
    }, [queryCategory, router]);

    const fetchDynamicEvents = async () => {
        try {
            const res = await fetch('/api/events/dynamic');
            const data = await res.json();
            if (data.success) {
                // Combine static and dynamic events, avoiding duplicates by ID
                const combined = [...eventsList];
                data.events.forEach(dynEvent => {
                    if (!combined.some(e => e.id === dynEvent.id)) {
                        combined.push(dynEvent);
                    }
                });
                setDisplayEvents(combined);
            }
        } catch (error) {
            console.error('Error fetching events:', error);
        } finally {
            setLoading(false);
        }
    };

    if (!authenticated) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-white text-black font-black uppercase text-2xl tracking-widest">
                Initializing...
            </div>
        );
    }

    const categories = [...new Set(displayEvents.map(event => event.category))];

    const categoryIcons = {
        'Cultural': <GiDramaMasks />,
        'Sports': <GiTrophyCup />,
        'Art': <GiPalette />,
        'Literary': <GiWhiteBook />,
        'Video Games': <PiGameControllerFill />
    };

    const filteredEvents = selectedCategory
        ? displayEvents.filter(event => event.category === selectedCategory)
        : displayEvents;

    return (
        <>
            <Head>
                <title>Events - Arena Blaze Youth Festival</title>
                <meta name="description" content="Browse all events in the Arena Blaze Youth Festival" />
                <link rel="icon" href="/logo1.png" />
            </Head>
            <div className="flex flex-col min-h-screen bg-[#f8f9fa] font-sans text-black overflow-hidden relative">
                <Header />

                <div className="flex flex-1 relative z-10 w-full overflow-y-auto">
                    <Sidebar className="hidden lg:block" />

                    <main className="flex-1 p-6 lg:p-10 relative overflow-hidden">
                        <div className="absolute inset-0 bg-[url('/grid.svg')] bg-center opacity-[0.03] pointer-events-none -z-10"></div>

                        {/* Geometric Background Shapes */}
                        <div className="absolute top-0 right-0 w-[150vw] md:w-[70vw] h-[150vh] md:h-[120vh] bg-neon-yellow rounded-l-[100rem] z-0 transform translate-x-1/2 -translate-y-1/4 shadow-[0_0_100px_rgba(223,255,0,0.5)] overflow-hidden pointer-events-none">
                            <img src="/paint.png" alt="Decorative" className="w-[400px] h-[400px] mt-30 ml-10 " />
                        </div>
                        <div className="absolute bottom-0 left-0 w-[150vw] md:w-[70vw] h-[150vh] md:h-[120vh] bg-neon-yellow rounded-r-[100rem] z-0 transform -translate-x-1/2 translate-y-1/4 shadow-[0_0_100px_rgba(223,255,0,0.5)] overflow-hidden pointer-events-none"></div>

                        {/* Header Section */}
                        <div className="relative z-10 mb-10">
                            <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 mb-8">
                                <div>
                                    <button
                                        onClick={() => router.push('/dashboard')}
                                        className="bg-black text-white hover:bg-neon-yellow hover:text-black font-black uppercase text-xs px-4 py-2 border-2 border-black rounded-lg transition-colors mb-6 shadow-[2px_2px_0px_#000] inline-flex items-center gap-2"
                                    >
                                        ← Return to Hub
                                    </button>
                                    <h1 className="text-5xl md:text-7xl font-black uppercase tracking-tighter mb-2">
                                        Arena <span className="text-neon-yellow drop-shadow-[2px_2px_0px_#000]">{selectedCategory || 'Sectors'}</span>
                                    </h1>
                                    <p className="font-bold text-gray-500 uppercase tracking-widest">
                                        {selectedCategory ? `Browsing all ${selectedCategory} events` : 'Select a sector or browse all events'}
                                    </p>
                                </div>
                                <div className="relative group max-w-sm w-full">
                                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-lg group-focus-within:text-neon-yellow transition-colors text-gray-500"><RiMenuSearchLine /></span>
                                    <input
                                        type="text"
                                        placeholder="Search events..."
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        className="w-full pl-10 pr-4 py-3 bg-white border-2 border-black rounded-xl font-bold uppercase tracking-tight focus:outline-none focus:shadow-[4px_4px_0px_#000] transition-all placeholder:text-gray-400 text-sm"
                                    />
                                </div>
                            </div>

                            {/* Category Filter Pills */}
                            <div className="flex flex-wrap gap-4 mb-10 relative z-10">
                                <button
                                    onClick={() => setSelectedCategory(null)}
                                    className={`px-6 py-2 rounded-full border-2 border-black font-black uppercase text-xs transition-all ${!selectedCategory ? 'bg-black text-white shadow-[4px_4px_0px_#DFFF00]' : 'bg-white text-black hover:bg-gray-100'}`}
                                >
                                    All Sectors
                                </button>
                                {categories.map(cat => (
                                    <button
                                        key={cat}
                                        onClick={() => setSelectedCategory(cat)}
                                        className={`px-6 py-2 rounded-full border-2 border-black font-black uppercase text-xs transition-all ${selectedCategory === cat ? 'bg-neon-yellow text-black shadow-[4px_4px_0px_#000]' : 'bg-white text-black hover:bg-gray-100'}`}
                                    >
                                        {cat}
                                    </button>
                                ))}
                            </div>

                            {/* Events Grid */}
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                                {loading ? (
                                    Array(6).fill(0).map((_, i) => <EventCardSkeleton key={i} />)
                                ) : (
                                    filteredEvents
                                        .filter(event =>
                                            event.name.toLowerCase().includes(searchQuery.toLowerCase())
                                        )
                                        .map((event) => (
                                            <Link
                                                key={event.id}
                                                href={`/events/${event.id}`}
                                                className="group"
                                            >
                                                <div className="bg-white rounded-4xl border-4 border-black shadow-[8px_8px_0px_#000] overflow-hidden hover:shadow-[12px_12px_0px_#DFFF00] hover:-translate-y-2 transition-all flex flex-col h-full">
                                                    <div className="h-72 border-b-4 border-black flex items-center justify-center relative overflow-hidden bg-black group-hover:bg-neon-yellow transition-colors">
                                                        {event.image ? (
                                                            <img
                                                                src={event.image}
                                                                alt={event.name}
                                                                className="w-full h-full object-cover mix-blend-luminosity opacity-50 group-hover:opacity-100 group-hover:mix-blend-normal transition-all"
                                                            />
                                                        ) : (
                                                            <div className="text-7xl transform group-hover:scale-125 transition-transform text-white group-hover:text-black">
                                                                {categoryIcons[event.category] || '🎯'}
                                                            </div>
                                                        )}
                                                    </div>

                                                    <div className="p-6 flex-1 flex flex-col justify-between">
                                                        <div>
                                                            <h3 className="text-2xl font-black uppercase mb-3 leading-tight">
                                                                {event.name}
                                                            </h3>
                                                            <p className="text-sm font-bold text-gray-600 mb-6 line-clamp-2">
                                                                {event.description}
                                                            </p>
                                                        </div>

                                                        <div className="space-y-4 font-bold uppercase text-xs text-black">
                                                            <div className="flex justify-between border-b-2 border-black border-dashed pb-2">
                                                                <span className="text-gray-500">Sector</span>
                                                                <span className="bg-black text-neon-yellow px-2 py-1">
                                                                    {event.category}
                                                                </span>
                                                            </div>
                                                            <div className="flex justify-between border-b-2 border-black border-dashed pb-2">
                                                                <span className="text-gray-500">Format</span>
                                                                <span className="bg-white border-2 border-black px-2 py-1">
                                                                    {event.participationType}
                                                                </span>
                                                            </div>

                                                            <div className="pt-4">
                                                                <button className="w-full bg-white text-black border-4 border-black font-black uppercase py-3 rounded-xl shadow-[4px_4px_0px_#000] group-hover:bg-black group-hover:text-neon-yellow transition-colors flex items-center justify-center gap-2">
                                                                    Explore Event →
                                                                </button>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </Link>
                                        ))
                                )}
                            </div>

                        </div>
                    </main>
                </div>

                <Footer />
            </div>
        </>
    );
}
