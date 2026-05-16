import Link from 'next/link';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { useNav } from '@/context/NavContext';
import { HiSquare3Stack3D } from "react-icons/hi2";

export default function Header() {
  const router = useRouter();
  const { toggleSidebar } = useNav();
  const [userName, setUserName] = useState('');
  const [profileImage, setProfileImage] = useState('');
  const [isUser, setIsUser] = useState(false);

  useEffect(() => {
    const userToken = localStorage.getItem('token');
    const user = JSON.parse(localStorage.getItem('user') || '{}');

    if (userToken && user.name) {
      setIsUser(true);
      setUserName(user.name);

      if (user.profileImage) {
        setProfileImage(user.profileImage);
      } else {
        fetch('/api/auth/profile', {
          headers: { 'Authorization': `Bearer ${userToken}` }
        })
          .then(res => res.json())
          .then(data => {
            if (data.success && data.user.profileImage) {
              setProfileImage(data.user.profileImage);
              localStorage.setItem('user', JSON.stringify({
                ...user,
                profileImage: data.user.profileImage
              }));
            }
          })

      }
    } else {
      setIsUser(false);
    }
  }, []);

  return (
    <header className="bg-black text-white border-b-2 border-neon-yellow sticky top-0 z-50 bg-black/95 overflow-hidden">
      <div className="w-full px-3 sm:px-6 py-3 sm:py-4 flex items-center justify-between gap-2 min-w-0">

        {/* Left: Sidebar Toggle + Logo */}
        <div className="flex items-center gap-2 sm:gap-4 min-w-0 shrink-0">
          <button
            onClick={toggleSidebar}
            className="p-2 hover:bg-gray-900 rounded-lg transition-colors border-2 border-transparent hover:border-neon-yellow group shrink-0"
            aria-label="Toggle Sidebar"
          >
            <HiSquare3Stack3D className="text-2xl text-neon-yellow group-hover:scale-110 transition-transform" />
          </button>

          <div
            className="cursor-pointer shrink-0"
            onClick={() => router.push('/dashboard')}
          >
            <img
              src="/logo2.png"
              alt="Arena Blaze"
              className="h-8 sm:h-10 w-auto object-contain"
            />
          </div>
        </div>

        {/* Right: User Pill */}
        <div className="flex items-center shrink-0">
          {isUser && userName && (
            <Link
              href="/dashboard/profile"
              className="flex items-center gap-2 sm:gap-3 border-2 border-neon-yellow rounded-full px-4 py-2 bg-black text-white shadow-[4px_4px_0px_#000] hover:bg-neon-yellow hover:text-black transition-all cursor-pointer group"
            >
              <div className="w-8 h-8 rounded-full bg-neon-yellow flex items-center justify-center text-black font-black text-base shrink-0 overflow-hidden border-2 border-black group-hover:border-black transition-colors">
                {profileImage ? (
                  <img
                    src={profileImage}
                    alt={userName}
                    className="w-full h-full object-cover"
                    onError={(e) => {

                      setProfileImage(''); // Fallback to initials on error
                    }}
                  />
                ) : (
                  userName.charAt(0).toUpperCase()
                )}
              </div>
              <span className="text-sm font-black uppercase tracking-tight truncate max-w-[80px] sm:max-w-none">
                {userName.split(' ')[0]}
              </span>
            </Link>
          )}
        </div>

      </div>
    </header>
  );
}
