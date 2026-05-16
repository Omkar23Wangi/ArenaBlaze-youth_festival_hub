import Link from 'next/link';
import { useRouter } from 'next/router';
import { useNav } from '@/context/NavContext';
import { MdDashboard, MdMessage } from "react-icons/md";
import { IoCalendarSharp, IoHomeSharp } from "react-icons/io5";

export default function Sidebar() {
  const router = useRouter();
  const { isSidebarOpen, closeSidebar } = useNav();

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    router.push('/');
  };

  const menuItems = [
    { name: 'Home', icon: <IoHomeSharp />, path: '/dashboard' },
    { name: 'Event Request', icon: <IoCalendarSharp />, path: '/dashboard/event-request' },
    { name: 'My Events', icon: <MdDashboard />, path: '/dashboard/my-events' },
    { name: 'Upcoming', icon: <IoCalendarSharp />, path: '/dashboard/upcoming-events' },
    { name: 'About Us', icon: <img src="/logo1.png" alt="Logo" className="w-6 h-5" />, path: '/dashboard/about' },
    { name: 'Contact', icon: <MdMessage />, path: '/dashboard/contact' },
  ];

  return (
    <>
      {/* Sidebar */}
      <aside
        className={`${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
          } fixed top-0 left-0 z-[60] lg:w-[20vw] w-[80vw] h-screen bg-black text-white border-r-4 border-neon-yellow transition-transform duration-300 ease-in-out flex flex-col shadow-2xl overflow-hidden`}
      >
        <div className="flex flex-col h-full overflow-hidden ">
          <div className='flex items-center justify-center mt-5'>
            <div className=" w-25 justify-center items-center ">
              <img src="/logo1.png" alt="Logo" className="w-full h-full object-contain" />
            </div>
          </div>

          {/* Menu Items */}
          <nav className="flex-1 px-6 space-y-2 overflow-y-auto mt-10">
            {menuItems.map((item) => (
              <Link
                key={item.path}
                href={item.path}
                onClick={closeSidebar}
                className={`flex items-center gap-4 px-4 py-3 rounded-xl transition-all duration-300 border-2 uppercase font-black tracking-tight text-sm whitespace-nowrap group ${router.pathname === item.path
                  ? 'bg-white text-black border-black shadow-[4px_4px_0px_#DFFF00]'
                  : 'border-transparent text-gray-400 hover:text-white hover:bg-gray-900'
                  }`}
              >
                <div className={`text-xl w-10 h-10 flex items-center justify-center rounded-xl transition-colors ${router.pathname === item.path
                  ? 'bg-black text-neon-yellow'
                  : 'bg-gray-900 group-hover:bg-black text-gray-400 group-hover:text-white'
                  }`}>
                  {item.icon}
                </div>
                <span>{item.name}</span>
              </Link>
            ))}
          </nav>

          {/* Logout Button */}
          <div className="p-6 mt-auto border-t-2 border-gray-900 bg-black">
            <button
              onClick={handleLogout}
              className="flex items-center w-full gap-4 px-4 py-4 rounded-xl bg-red-600 text-white border-4 border-black font-black uppercase shadow-[4px_4px_0px_#000] hover:translate-x-1 hover:-translate-y-1 hover:shadow-[6px_6px_0px_#000] transition-all duration-300 text-sm active:translate-y-0 active:shadow-none"
            >
              <span className="text-xl font-bold">⏻</span>
              <span>Logout</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Overlay - visible only on mobile when sidebar is open */}
      {isSidebarOpen && (
        <div
          onClick={closeSidebar}
          className="lg:hidden fixed inset-0 bg-black/60 backdrop-blur-sm z-[55] transition-opacity duration-300"
        />
      )}
    </>
  );
}
