import Link from 'next/link';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { useNav } from '@/context/NavContext';
import { SiElasticstack } from "react-icons/si";
export default function AdminHeader() {
    const router = useRouter();
    const { toggleSidebar } = useNav();
    const [isAdmin, setIsAdmin] = useState(false);

    useEffect(() => {
        const adminToken = localStorage.getItem('adminToken');
        if (adminToken) {
            setIsAdmin(true);
        } else {
            setIsAdmin(false);
        }
    }, []);

    const adminMenuItems = [
        { name: 'Dashboard', path: '/admin/dashboard' },
        { name: 'Enrollments', path: '/admin/enrollments' },
        { name: 'Payments', path: '/admin/payments' },
        { name: 'Registrations', path: '/admin/registrations' },
        { name: 'Users', path: '/admin/users' },
        { name: 'Settings', path: '/admin/events' },
    ];

    return (
        <header className="bg-black text-white border-b-2 border-neon-yellow sticky top-0 z-50 backdrop-blur-md bg-black/95">
            <div className="max-w-[1400px] mx-auto px-4 sm:px-8 py-3 sm:py-5 flex justify-between items-center">
                {/* Left Section: Toggle + Logo */}
                <div className="flex items-center gap-4 sm:gap-6">
                    <button
                        onClick={toggleSidebar}
                        className="p-2 hover:bg-gray-900 rounded-lg transition-colors border-2 border-transparent hover:border-neon-yellow group"
                        aria-label="Toggle Admin Sidebar"
                    >
                        <SiElasticstack className="text-2xl sm:text-3xl text-neon-yellow group-hover:scale-110 transition-transform" />
                    </button>

                    <div className='flex items-center cursor-pointer group transition-all duration-300 transform' onClick={() => router.push('/admin/dashboard')}>
                        <div className="flex-shrink-0 w-40 sm:w-56 h-10 sm:h-12 flex items-center justify-center ">
                            <img src="/logo2.png" alt="Logo" className="w-full h-full object-contain" />
                        </div>
                    </div>
                </div>

                <div className="flex items-center space-x-3 sm:space-x-6">
                    {isAdmin && (
                        <div className="flex items-center space-x-2 border-2 border-neon-yellow rounded-full px-4 py-1.5 bg-black text-neon-yellow shadow-[2px_2px_0px_#000]">
                            <div className="w-2 h-2 rounded-full bg-neon-yellow animate-pulse"></div>
                            <span className="text-[10px] sm:text-xs font-black uppercase tracking-widest">Master</span>
                        </div>
                    )}
                </div>
            </div>
        </header>
    );
}
