import { useState } from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Sidebar from '@/components/Sidebar';
import { useToast } from '@/context/ToastContext';
import { useLoading } from '@/context/LoadingContext';
import { RiMailLine, RiPhoneLine, RiMapPinLine, RiSendPlaneLine, RiInstagramLine, RiTwitterXLine, RiFacebookCircleLine } from 'react-icons/ri';
import { FaFacebook, FaYoutube } from 'react-icons/fa';
import Head from 'next/head';

export default function Contact() {
  const { showToast } = useToast();
  const { setIsLoading } = useLoading();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: ''
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setIsLoading(true);

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      const data = await res.json();

      if (res.ok) {
        showToast('Message sent successfully! We will get back to you soon.', 'success');
        setFormData({ name: '', email: '', message: '' });
      } else {
        showToast(data.message || 'Failed to send message. Please try again.', 'error');
      }
    } catch (error) {
      showToast('An error occurred. Please check your connection.', 'error');
    } finally {
      setLoading(false);
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-black font-sans text-white overflow-hidden relative">
      <Head>
        <title>Contact Us - Arena Blaze</title>
      </Head>
      <Header />

      <div className="flex flex-1 relative z-10 w-full overflow-y-auto">
        <Sidebar className="hidden lg:block" />

        <main className="flex-1 p-6 lg:p-16 relative">
          <div className="max-w-6xl mx-auto">

            {/* Header Section */}
            <div className="mb-16">
              <h1 className="text-5xl md:text-7xl font-black uppercase tracking-tighter leading-none mb-4">
                Get <span className="text-neon-yellow">Connected</span>
              </h1>
              <p className="text-gray-400 font-bold uppercase tracking-widest text-sm max-w-lg">
                Have a query or want to partner with us? Reach out directly to the ArenaBlaze team.
              </p>
            </div>

            <div className="grid lg:grid-cols-12 gap-12 items-start mb-20">

              {/* Contact Sidebar Information */}
              <div className="lg:col-span-5 space-y-8">
                <div className="bg-white/5 border-2 border-white/10 backdrop-blur-xl rounded-[2.5rem] p-10">
                  <h2 className="text-3xl font-black uppercase mb-10 tracking-tight flex items-center gap-3">
                    Contact Info
                  </h2>

                  <div className="space-y-10">
                    <div className="flex items-center gap-6 group">
                      <div className="w-14 h-14 rounded-2xl bg-gray-900 flex items-center justify-center border-2 border-transparent group-hover:border-neon-yellow transition-all group-hover:rotate-12">
                        <RiMailLine className="text-2xl text-neon-yellow" />
                      </div>
                      <div>
                        <p className="text-[10px] font-black uppercase text-neon-yellow tracking-widest mb-1">Email Us</p>
                        <p className="text-lg font-bold">info@arenablaze.com</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-6 group">
                      <div className="w-14 h-14 rounded-2xl bg-gray-900 flex items-center justify-center border-2 border-transparent group-hover:border-neon-yellow transition-all group-hover:-rotate-12">
                        <RiPhoneLine className="text-2xl text-neon-yellow" />
                      </div>
                      <div>
                        <p className="text-[10px] font-black uppercase text-neon-yellow tracking-widest mb-1">Call Us</p>
                        <p className="text-lg font-bold">+91-1234567890</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-6 group">
                      <div className="w-14 h-14 rounded-2xl bg-gray-900 flex items-center justify-center border-2 border-transparent group-hover:border-neon-yellow transition-all group-hover:rotate-12">
                        <RiMapPinLine className="text-2xl text-neon-yellow" />
                      </div>
                      <div>
                        <p className="text-[10px] font-black uppercase text-neon-yellow tracking-widest mb-1">Visit Us</p>
                        <p className="text-lg font-bold">Cultural Center, Karve Naka, Karad</p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-12 pt-10 border-t border-white/10 flex gap-6">
                    <a href="#" className="w-10 h-10 rounded-full border border-white/20 flex items-center justify-center hover:bg-pink-500 hover:text-black hover:border-black transition-all">
                      <RiInstagramLine className="text-xl" />
                    </a>
                    <a href="#" className="w-10 h-10 rounded-full border border-white/20 flex items-center justify-center hover:bg-black hover:text-white hover:border-black transition-all">
                      <RiTwitterXLine className="text-xl" />
                    </a>
                    <a href="#" className="w-10 h-10 rounded-full border border-white/20 flex items-center justify-center hover:bg-blue-500 hover:text-black hover:border-black transition-all">
                      <FaFacebook className="text-xl" />
                    </a>
                    <a href="#" className="w-10 h-10 rounded-full border border-white/20 flex items-center justify-center hover:bg-red-500 hover:text-black hover:border-black transition-all">
                      <FaYoutube className="text-xl" />
                    </a>
                  </div>
                </div>
              </div>

              {/* Enhanced Form Section */}
              <div className="lg:col-span-7">
                <div className="bg-black border-4 border-neon-yellow rounded-[2.5rem] p-10 shadow-[15px_15px_0px_#DFFF0020]">
                  <h2 className="text-3xl font-black uppercase mb-10 tracking-tight">Drop a Message</h2>

                  <form onSubmit={handleSubmit} className="space-y-8">
                    <div className="grid md:grid-cols-2 gap-8">
                      <div>
                        <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 mb-3 block">Your Full Name</label>
                        <input
                          type="text"
                          name="name"
                          value={formData.name}
                          onChange={handleChange}
                          required
                          className="w-full bg-gray-900 border-2 border-gray-800 rounded-2xl px-6 py-4 font-bold focus:border-neon-yellow focus:outline-none transition-all"
                          placeholder="Tony Stark"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 mb-3 block">Email Address</label>
                        <input
                          type="email"
                          name="email"
                          value={formData.email}
                          onChange={handleChange}
                          required
                          className="w-full bg-gray-900 border-2 border-gray-800 rounded-2xl px-6 py-4 font-bold focus:border-neon-yellow focus:outline-none transition-all"
                          placeholder="tony@stark.com"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 mb-3 block">Tell us something</label>
                      <textarea
                        name="message"
                        value={formData.message}
                        onChange={handleChange}
                        required
                        rows={6}
                        className="w-full bg-gray-900 border-2 border-gray-800 rounded-2xl px-6 py-4 font-bold focus:border-neon-yellow focus:outline-none transition-all resize-none"
                        placeholder="Detail your request here..."
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full bg-neon-yellow text-black font-black uppercase tracking-[0.2em] py-5 rounded-2xl flex items-center justify-center gap-3 hover:translate-y-[-4px] hover:shadow-[0px_8px_30px_#DFFF0040] transition-all disabled:opacity-50 disabled:translate-y-0"
                    >
                      {loading ? (
                        <div className="w-6 h-6 border-4 border-black/30 border-t-black rounded-full animate-spin"></div>
                      ) : (
                        <>
                          <RiSendPlaneLine className="text-xl" />
                          Send Message
                        </>
                      )}
                    </button>
                  </form>
                </div>
              </div>

            </div>

            {/* Quick FAQ / Support Blocks */}
            <div className="grid sm:grid-cols-3 gap-6">
              <div className="p-8 border-2 border-white/10 rounded-[2rem] hover:border-white/30 transition-all">
                <h3 className="text-xl font-black uppercase mb-3">Support Hours</h3>
                <p className="text-sm font-bold text-gray-400">MON - FRI: 9AM - 6PM</p>
                <p className="text-sm font-bold text-gray-400">WEEKENDS: CLOSED</p>
              </div>
              <div className="p-8 border-2 border-white/10 rounded-[2rem] hover:border-white/30 transition-all">
                <h3 className="text-xl font-black uppercase mb-3">Response Time</h3>
                <p className="text-sm font-bold text-gray-400">48 WORKING HOURS</p>
              </div>
              <div className="p-8 border-2 border-white/10 rounded-[2rem] hover:border-white/30 transition-all">
                <h3 className="text-xl font-black uppercase mb-3">Live Chat</h3>
                <p className="text-sm font-bold text-gray-400">COMING SOON FOR 2025</p>
              </div>
            </div>

          </div>
        </main>
      </div>

      <Footer />
    </div>
  );
}

