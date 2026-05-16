import { useRouter } from "next/router";
import { FaArrowAltCircleUp } from "react-icons/fa";

export default function Footer() {
  const router = useRouter();
  return (
    <footer className="bg-black text-white py-16 mt-auto border-t-4 border-black dark:border-white relative overflow-hidden">
      <div className="absolute top-0 right-0 w-96 h-96 bg-neon-yellow rounded-full mix-blend-difference opacity-20 -translate-y-1/2 translate-x-1/2 pointer-events-none"></div>
      <div className="absolute bottom-0 left-0 w-64 h-64 border-[1rem] border-white rounded-full opacity-10 translate-y-1/2 -translate-x-1/4 pointer-events-none"></div>

      <div className="container mx-auto px-6 grid md:grid-cols-2 gap-12 items-center relative z-10">
        <div className="flex flex-col items-start">
          <h2 className="text-5xl font-black uppercase mb-4 tracking-tighter">Arena Blaze</h2>
          <p className="text-sm text-gray-300 font-bold uppercase tracking-widest max-w-sm mb-6">Empowering Youth Through Culture, Sports & Arts</p>

          <div className="inline-block border-2 border-white rounded-full px-4 py-2 opacity-50">
            <p className="text-xs font-bold font-mono">© 2025 ALL RIGHTS RESERVED.</p>
          </div>
        </div>

        <div className="md:text-right flex flex-col md:items-end gap-6 border-t-2 md:border-t-0 md:border-l-2 border-white/20 pt-8 md:pt-0 pl-0 md:pl-8">
          <div className="flex flex-col gap-2 w-full md:w-auto">
            <p className="text-3xl font-black uppercase mb-2">Engage.</p>
            <a href="" className="font-bold uppercase tracking-wide hover:text-black hover:bg-neon-yellow px-4 py-3 rounded-full transition-all inline-flex border-2 border-transparent hover:border-black w-full md:w-auto justify-between group" onClick={() => router.push('/dashboard/contact')}>
              info@arenablaze.com
              <span className="transform group-hover:translate-x-2 transition-transform ml-4 rotate-45"><FaArrowAltCircleUp /></span>
            </a>
            <a href="" className="font-bold uppercase tracking-wide hover:text-black hover:bg-neon-yellow px-4 py-3 rounded-full transition-all inline-flex border-2 border-transparent hover:border-black w-full md:w-auto justify-between group" onClick={() => router.push('/dashboard/contact')}>
              +91-1234567890
              <span className="transform group-hover:translate-x-2 transition-transform ml-4 rotate-45"><FaArrowAltCircleUp /></span>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
