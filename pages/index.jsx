import { useRouter } from 'next/router';
import { useState } from 'react';
import Head from 'next/head';
import { GiDramaMasks, GiPalette, GiTrophyCup } from "react-icons/gi";

export default function Home() {
  const router = useRouter();

  const navigateToCollegeLogin = () => router.push('/auth/login');
  const navigateToAdminLogin = () => router.push('/auth/register');

  return (
    <>
      <Head>
        <title>Arena Blaze Youth Festival | Premium</title>
        <meta name="description" content="Celebrating Talent, Culture, and Excellence Across the Nation" />
        <link rel="icon" href="/logo.png" />
      </Head>

      <div className="min-h-screen bg-[#0a0a0a] text-white relative overflow-hidden font-sans selection:bg-neon-yellow selection:text-black">

        {/* Futuristic Background Shapes */}
        {/* Futuristic Background Shapes - Scaled for mobile */}
        <div className="absolute top-0 right-0 w-[100vw] md:w-[70vw] h-[100vh] md:h-[120vh] bg-neon-yellow rounded-l-[100rem] z-0 transform translate-x-1/2 -translate-y-1/4 shadow-[0_0_100px_rgba(223,255,0,0.5)] opacity-60 sm:opacity-100">
          <img src="/glitch.png" alt="Dance" className="w-[300px] sm:w-[500px] h-auto mt-20 sm:mt-40 ml-10 sm:ml-60" />
        </div>
        <div className="hidden lg:block absolute bottom-0 right-0 w-[40rem] h-[40rem] bg-black rounded-tl-[100rem] z-[1]">
          <img src="/bg.png" alt="Dance" className="w-[500px] h-[500px] mt-100 ml-40 animate-pulse " />
        </div>
        <div className="absolute top-1/4 -left-32 w-64 h-64 bg-black rounded-full z-0 opacity-5 blur-[100px]"></div>

        {/* Navigation Bar */}
        <nav className="relative z-20 w-full px-4 sm:px-6 pt-6 md:pt-8 md:px-16 flex justify-between items-center">
          <div className="flex items-start gap-5">
            <div className="w-32 sm:w-40 md:w-56">
              <img src="/logo.png" alt="Logo" className="w-full h-auto object-contain" />
            </div>
          </div>
          <div className="flex items-center gap-4 md:gap-10 font-bold text-xs sm:text-sm uppercase tracking-wider">
            <button onClick={navigateToCollegeLogin} className="transition-colors mr-40 hidden sm:block text-black cursor-pointer border-b-2 border-transparent hover:border-black ">Login</button>
            <button
              onClick={navigateToAdminLogin}
              className="bg-black text-neon-yellow sm:text-white hover:bg-neon-yellow hover:text-black transition-all px-4 sm:px-8 py-2 md:py-3 rounded-full border-4 border-black whitespace-nowrap shadow-[4px_4px_0px_#000] sm:shadow-[6px_6px_0px_#000] hover:-translate-y-1 hover:shadow-[8px_8px_0px_#000] active:translate-y-1 active:shadow-[2px_2px_0px_#000]"
            >
              Start Journey
            </button>
          </div>
        </nav>

        {/* Hero Section */}
        <main className="relative z-10 w-full px-4 sm:px-6 md:px-16 pt-6 pb-20 sm:pb-32 md:pt-16 min-h-[85vh] flex flex-col justify-center gap-10 sm:gap-16 lg:flex-row lg:items-center lg:justify-between">

          {/* Left Column (Typography) */}
          <div className="flex-1 max-w-4xl flex flex-col items-start gap-4 sm:gap-8 z-20">
            <div className="inline-flex items-center gap-3 border-4 border-black rounded-full px-4 py-2 sm:px-6 sm:py-3 uppercase font-black text-[10px] sm:text-sm bg-white shadow-[4px_4px_0px_#000] -rotate-2 hover:rotate-0 transition-transform">
              <span className="w-2 h-2 sm:w-3 sm:h-3 bg-neon-yellow rounded-full animate-pulse border border-black"></span>
              <h2 className='text-black'> Level up your aesthetic experiments!</h2>
            </div>
            <h1 className="text-5xl sm:text-7xl md:text-8xl lg:text-9xl xl:text-[10rem] font-black uppercase tracking-tighter leading-[0.95] mix-blend-difference text-white drop-shadow-2xl">
              YOUTH<br />
              <span className="text-black bg-white px-4 rounded-xl shadow-[6px_6px_0px_#DFFF00] sm:shadow-[8px_8px_0px_#DFFF00]">FESTIVAL</span> <br />
            </h1>
            <p className="text-lg sm:text-2xl md:text-3xl font-bold max-w-2xl mt-2 sm:mt-4 leading-tight p-2 sm:p-4 rounded-xl text-neon-yellow bg-black/20 backdrop-blur-sm sm:bg-transparent">
              Celebrating Talent, Culture, and Excellence Across the Nation in a bold new way.
            </p>

            <button
              onClick={navigateToAdminLogin}
              className="mt-4 sm:mt-8 bg-neon-yellow text-black border-4 border-black text-xl sm:text-2xl md:text-4xl font-black uppercase px-8 py-4 sm:px-12 sm:py-6 rounded-full hover:bg-black hover:text-neon-yellow transition-all duration-300 transform hover:-translate-y-2 shadow-[8px_8px_0px_#000] sm:shadow-[12px_12px_0px_#000] active:translate-y-2 active:shadow-[0px_0px_0px_#000] flex group gap-3 sm:gap-4 items-center"
            >
              Press to Start
              <span className="bg-black text-neon-yellow rounded-full w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center group-hover:bg-neon-yellow group-hover:text-black border-2 border-transparent group-hover:border-neon-yellow transition-colors">
                →
              </span>
            </button>
          </div>

          {/* Right Column (Cards/Grid) */}
          <div className="flex-1 lg:pl-16 relative z-20 mt-10 sm:mt-16 lg:mt-0">
            <div className="relative w-full max-w-2xl aspect-square mx-auto lg:mx-0">
              <div className="absolute inset-0 grid grid-cols-2 grid-rows-2 gap-4 sm:gap-6 -rotate-2 p-2 sm:p-4">
                <div className="bg-black text-white hover:bg-neon-yellow hover:text-black transition-colors rounded-[2rem] sm:rounded-[3rem] p-5 sm:p-8 flex flex-col justify-between border-4 border-black shadow-[6px_6px_0px_rgba(0,0,0,0.2)] sm:shadow-[8px_8px_0px_rgba(0,0,0,0.2)] group cursor-pointer h-full">
                  <div className="text-5xl sm:text-7xl group-hover:scale-110 transition-transform origin-left"><GiDramaMasks /></div>
                  <div>
                    <h3 className="text-2xl sm:text-4xl font-black uppercase">Culture</h3>
                    <p className="font-bold text-[8px] sm:text-sm mt-1 sm:mt-3 opacity-90 tracking-wide uppercase">Dance, Drama, Mime</p>
                  </div>
                </div>
                <div className="bg-white text-black hover:bg-neon-yellow transition-colors rounded-[2rem] sm:rounded-[3rem] p-5 sm:p-8 flex flex-col justify-between border-4 border-black shadow-[6px_6px_0px_#000] sm:shadow-[8px_8px_0px_#000] group cursor-pointer mt-4 sm:mt-8 mb-[-1rem] sm:mb-[-2rem] h-full">
                  <div className="text-5xl sm:text-7xl group-hover:scale-110 transition-transform origin-left"><GiTrophyCup /></div>
                  <div>
                    <h3 className="text-2xl sm:text-4xl font-black uppercase">Sports</h3>
                    <p className="font-bold text-[8px] sm:text-sm mt-1 sm:mt-3 tracking-wide uppercase">Kabaddi, Kho-Kho</p>
                  </div>
                </div>
                <div className="col-span-2 bg-neon-yellow text-black hover:bg-white transition-colors rounded-[2rem] sm:rounded-[3rem] p-6 sm:p-12 flex flex-col justify-between border-4 border-black shadow-[8px_8px_0px_#000] group overflow-hidden relative cursor-pointer">
                  <div className="absolute top-0 right-0 w-[50vw] sm:w-[30vw] h-[50vw] sm:h-[30vw] bg-white rounded-full opacity-50 blur-3xl mix-blend-overlay"></div>
                  <div className="relative z-10 w-full flex justify-between items-end">
                    <div className="max-w-[70%] sm:max-w-[60%]">
                      <div className="text-5xl sm:text-7xl group-hover:scale-110 transition-transform origin-left mb-4 sm:mb-6"><GiPalette /></div>
                      <h3 className="text-2xl sm:text-5xl font-black uppercase leading-none">Literary & Art</h3>
                      <p className="font-bold text-[8px] sm:text-sm mt-2 sm:mt-4 tracking-wide uppercase">Debate, Singing, Rangoli</p>
                    </div>
                    <div className="text-6xl sm:text-[10rem] font-black opacity-20 transform rotate-12 -mb-8 sm:-mb-16 -mr-4 sm:-mr-8">60+</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

        </main>
      </div>
    </>
  );
}
