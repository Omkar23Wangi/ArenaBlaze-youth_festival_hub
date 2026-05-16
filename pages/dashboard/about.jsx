import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Sidebar from '@/components/Sidebar';
import { RiGroupLine, RiLightbulbLine, RiTrophyLine, RiCompassDiscoverLine, RiFocus3Line, RiZhihuLine, RiFlashlightLine } from 'react-icons/ri';
import { MdOutlineSportsKabaddi, MdOutlineMusicNote, MdOutlinePalette, MdOutlineHistoryEdu } from 'react-icons/md';
import { useRouter } from 'next/router';
import Head from 'next/head';

export default function About() {
  const router = useRouter();
  const pillars = [
    {
      title: "Cultural Excellence",
      icon: <MdOutlineMusicNote className="text-4xl text-neon-yellow" />,
      desc: "Celebrating traditional and contemporary arts through dance, drama, and vocal performances.",
      color: "border-neon-yellow"
    },
    {
      title: "Sports & Athletics",
      icon: <MdOutlineSportsKabaddi className="text-4xl text-neon-yellow" />,
      desc: "Promoting physical fitness and mental grit with Kabaddi, Kho-Kho, Chess, and Athletics.",
      color: "border-white"
    },
    {
      title: "Creative Arts",
      icon: <MdOutlinePalette className="text-4xl text-neon-yellow" />,
      desc: "Showcasing raw creativity with Rangoli, Painting, and Craft competitions.",
      color: "border-neon-yellow"
    },
    {
      title: "Literary Intellect",
      icon: <MdOutlineHistoryEdu className="text-4xl text-neon-yellow" />,
      desc: "Fostering critical thinking through debates, elocution, and intellectual discourse.",
      color: "border-white"
    }
  ];

  return (
    <div className="flex flex-col min-h-screen bg-black font-sans text-white overflow-hidden relative">
      <Head>
        <title>About Us - Arena Blaze</title>
      </Head>
      {/* Background Decor */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none opacity-10 overflow-hidden z-0">
        <div className="absolute top-[-10%] right-[-10%] w-[500px] h-[500px] bg-neon-yellow rounded-full blur-[120px]"></div>
        <div className="absolute bottom-[20%] left-[-5%] w-[300px] h-[300px] bg-white rounded-full blur-[100px]"></div>
      </div>

      <Header />

      <div className="flex flex-1 relative z-10 w-full overflow-y-auto">
        <Sidebar className="hidden lg:block" />

        <main className="flex-1 p-6 lg:p-16 relative">
          <div className="max-w-6xl mx-auto">

            {/* Hero Section */}
            <section className="mb-20 text-center lg:text-left flex flex-col lg:flex-row items-center gap-12">
              <div className="flex-1">
                <div className="inline-block px-4 py-1 border border-neon-yellow rounded-full text-[10px] font-black uppercase tracking-[0.3em] text-neon-yellow mb-6 animate-pulse">
                  The Pulse of Youth
                </div>
                <h1 className="text-6xl md:text-8xl font-black uppercase tracking-tighter leading-none mb-6">
                  Igniting <span className="text-neon-yellow italic">Talent</span> Since Day One
                </h1>
                <p className="text-lg text-gray-400 font-medium max-w-xl leading-relaxed">
                  ArenaBlaze is not just a festival; it's a movement. We provide the stage where passion meets purpose, and discipline transforms into excellence.
                </p>
              </div>
              <div className="flex-shrink-0 w-64 h-64 border-4 border-white rounded-[2.5rem] rotate-3 p-4 bg-black relative overflow-hidden group hover:rotate-0 transition-transform duration-500 shadow-[20px_20px_0px_#DFFF00]">
                <img src="/logo1.png" alt="ArenaBlaze Branding" className="w-full h-full object-contain grayscale group-hover:grayscale-0 transition-all duration-300" />
              </div>
            </section>

            {/* Vision & Mission Cards */}
            <section className="grid md:grid-cols-2 gap-8 mb-20">
              <div className="bg-white/5 border-2 border-white/10 backdrop-blur-xl rounded-[2.5rem] p-10 relative overflow-hidden group hover:border-neon-yellow/50 transition-colors">
                <div className="absolute top-0 right-0 p-8 opacity-20 group-hover:opacity-100 transition-opacity">
                  <RiLightbulbLine className="text-6xl text-neon-yellow" />
                </div>
                <h2 className="text-4xl font-black uppercase mb-6 tracking-tight flex items-center gap-3">
                  <span className="w-10 h-1 text-neon-yellow bg-neon-yellow block"></span>
                  Our Vision
                </h2>
                <p className="text-gray-300 font-bold leading-relaxed text-lg">
                  To be the catalyst for the next generation of leaders, athletes, and artists by creating an ecosystem that rewards bravery, creativity, and hard work across every discipline.
                </p>
              </div>

              <div className="bg-black border-4 border-neon-yellow rounded-[2.5rem] p-10 relative overflow-hidden shadow-[12px_12px_0px_rgba(223,255,0,0.1)] group hover:shadow-[12px_12px_0px_#DFFF00] transition-all">
                <div className="absolute top-0 right-0 p-8 opacity-20 group-hover:opacity-100 transition-opacity">
                  <RiFocus3Line className="text-6xl text-white" />
                </div>
                <h2 className="text-4xl font-black uppercase mb-6 tracking-tight flex items-center gap-3">
                  <span className="w-10 h-1 text-white bg-white block"></span>
                  Our Mission
                </h2>
                <p className="text-gray-200 font-bold leading-relaxed text-lg">
                  We bridge the gap between amateur passion and professional recognition, providing state-of-the-art facilities, fair judging, and a statewide community for youth to shine.
                </p>
              </div>
            </section>

            {/* The Pillars - Interactive Grid */}
            <section className="mb-20">
              <div className="mb-12">
                <h2 className="text-3xl font-black uppercase tracking-widest border-b-4 border-neon-yellow inline-block pb-2">Core Pillars</h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {pillars.map((pillar, idx) => (
                  <div key={idx} className={`bg-black border-2 ${pillar.color} rounded-[2rem] p-8 hover:-translate-y-3 transition-all duration-300 group`}>
                    <div className="mb-6 bg-black w-16 h-16 rounded-2xl flex items-center justify-center group-hover:bg-gray-700 transition-colors group-hover:rotate-12">
                      {pillar.icon}
                    </div>
                    <h3 className="text-xl font-black uppercase mb-4 tracking-tighter group-hover:text-neon-yellow transition-colors">{pillar.title}</h3>
                    <p className="text-gray-500 font-bold text-xs leading-relaxed group-hover:text-gray-300 transition-colors uppercase tracking-wider">
                      {pillar.desc}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* States & Impact */}
            <section className="bg-neon-yellow rounded-[3rem] p-12 mb-20 flex flex-wrap justify-between gap-12 items-center border-4 border-black shadow-[15px_15px_0px_rgba(255,255,255,0.1)]">
              <div className="text-black">
                <h2 className="text-6xl font-black leading-none tracking-tighter">50+</h2>
                <p className="font-black uppercase text-sm tracking-widest opacity-60">Categories</p>
              </div>
              <div className="w-px h-16 bg-black/20 hidden lg:block"></div>
              <div className="text-black">
                <h2 className="text-6xl font-black leading-none tracking-tighter">1000+</h2>
                <p className="font-black uppercase text-sm tracking-widest opacity-60">Participants</p>
              </div>
              <div className="w-px h-16 bg-black/20 hidden lg:block"></div>
              <div className="text-black">
                <h2 className="text-6xl font-black leading-none tracking-tighter">30+</h2>
                <p className="font-black uppercase text-sm tracking-widest opacity-60">Expert Judges</p>
              </div>
              <div className="w-px h-16 bg-black/20 hidden lg:block"></div>
              <div className="text-black">
                <h2 className="text-6xl font-black leading-none tracking-tighter">LIVE</h2>
                <p className="font-black uppercase text-sm tracking-widest opacity-60">Tracking</p>
              </div>
            </section>

            {/* Bottom Call to Action */}
            <section className="bg-white text-black rounded-[3rem] p-12 flex flex-col md:flex-row items-center justify-between gap-8 border-4 border-black hover:shadow-[15px_15px_0px_#DFFF00] transition-all">
              <div className="text-center md:text-left">
                <h2 className="text-4xl md:text-5xl font-black uppercase mb-2 tracking-tighter">Ready to make your <span className="text-white bg-black px-4 py-1 rotate-2 inline-block">Mark?</span></h2>
                <p className="font-black opacity-60 tracking-widest uppercase text-xs">Join ArenaBlaze 2025 and be part of history.</p>
              </div>
              <button className="bg-black text-neon-yellow px-10 py-5 rounded-full font-black uppercase tracking-[0.2em] transform hover:scale-105 active:scale-95 transition-all shadow-xl" onClick={() => router.push('/dashboard')}>
                Register Now
              </button>
            </section>
          </div>
        </main>
      </div>

      <Footer />
    </div>
  );
}

