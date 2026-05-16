import Link from 'next/link';
import { useRouter } from 'next/router';
import { useNav } from '@/context/NavContext';
import { AiFillHome } from 'react-icons/ai';
import { FaCreditCard, FaUser } from 'react-icons/fa';
import { FaNoteSticky } from 'react-icons/fa6';
import { GiNotebook } from 'react-icons/gi';
import { IoMdLogOut } from 'react-icons/io';
import { IoSettings } from 'react-icons/io5';

export default function AdminSidebar() {
  const router = useRouter();
  const { isSidebarOpen, closeSidebar } = useNav();

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('admin');
    router.push('/');
  };

  const menuItems = [
    { name: 'Dashboard', icon: <AiFillHome />, path: '/admin/dashboard' },
    { name: 'Events', icon: <IoSettings />, path: '/admin/events' },
    { name: 'Events Enrolled', icon: <FaNoteSticky />, path: '/admin/enrollments' },
    { name: 'Registrations', icon: <GiNotebook />, path: '/admin/registrations' },
    { name: 'Event Requests', icon: <GiNotebook />, path: '/admin/requests' },
    { name: 'Users', icon: <FaUser />, path: '/admin/users' },
    { name: 'Payments', icon: <FaCreditCard />, path: '/admin/payments' },

  ];

  return (
    <>
      {/* Sidebar */}
      <aside
        className={`${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
          } fixed top-0 left-0 z-[60] lg:w-[20vw] w-[80vw] h-screen bg-black text-white border-r-4 border-neon-yellow transition-transform duration-300 ease-in-out flex flex-col shadow-2xl overflow-hidden`}
      >
        <div className="flex flex-col h-full overflow-hidden">
          {/* Menu Items */}
          <nav className="flex-1 px-6 space-y-3 overflow-y-auto mt-20">
            {menuItems.map((item) => (
              <Link
                key={item.path}
                href={item.path}
                onClick={closeSidebar}
                className={`flex items-center gap-4 px-4 py-3 rounded-xl transition-all duration-300 border-2 uppercase font-black tracking-tight text-sm whitespace-nowrap group ${router.pathname === item.path ? 'bg-white text-black border-black shadow-[4px_4px_0px_#DFFF00]' : 'border-transparent text-gray-400 hover:text-black hover:bg-neon-yellow hover:border-black hover:shadow-[2px_2px_0px_#ffffff]'
                  }`}
              >
                <span className="text-xl w-10 h-10 flex items-center justify-center bg-gray-900 rounded-lg group-hover:bg-black text-white transition-colors">
                  {item.icon}
                </span>
                <span>{item.name}</span>
              </Link>
            ))}
          </nav>

          {/* Logout Button */}
          <div className="p-6 mt-auto border-t-2 border-gray-900 bg-black">
            <button
              onClick={handleLogout}
              className="flex items-center w-full gap-4 px-4 py-4 rounded-xl bg-red-600 text-white border-2 border-black font-black uppercase shadow-[4px_4px_0px_#ffffff] hover:bg-black hover:text-red-500 hover:border-red-500 transition-all duration-300 text-sm active:translate-y-0 active:shadow-none"
            >
              <span className="text-xl"><IoMdLogOut /></span>
              <span>Admin Exit</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Overlay - Premium blur effect, mobile only */}
      {isSidebarOpen && (
        <div
          onClick={closeSidebar}
          className="lg:hidden fixed inset-0 bg-black/70 backdrop-blur-md z-[55] transition-opacity duration-300"
        />
      )}
    </>
  );
}
