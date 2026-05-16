
import { useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { FiEye, FiEyeOff } from 'react-icons/fi';
import Head from 'next/head';

export default function Login() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      });

      const data = await response.json();

      if (response.ok) {
        if (data.isAdmin) {
          localStorage.setItem('adminToken', data.token);
          localStorage.setItem('admin', JSON.stringify(data.admin));
          router.push('/admin/dashboard');
        } else {
          localStorage.setItem('token', data.token);
          localStorage.setItem('user', JSON.stringify(data.user));
          router.push('/dashboard');
        }
      } else {
        setError(data.message || 'Login failed');
      }
    } catch (err) {
      setError('An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <Head>
        <title>Login - Arena Blaze Youth Festival</title>
        <meta name="description" content="Login to access your Arena Blaze dashboard" />
        <link rel="icon" href="/logo1.png" />
      </Head>
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center px-4 sm:px-6 lg:px-8 py-10 sm:py-12 font-sans overflow-hidden relative">
        <div className="absolute top-0 right-0 w-[80vw] md:w-[40vw] h-[60vh] md:h-[80vh] bg-neon-yellow rounded-l-[100rem] z-0 transform translate-x-1/2 -translate-y-1/4 shadow-[0_0_100px_rgba(223,255,0,0.5)] overflow-hidden opacity-50 sm:opacity-100">
          <img src="/cricket.png" alt="Cricket" className="w-[300px] sm:w-[400px] h-auto mt-20 sm:mt-35 ml-10" />
        </div>
        <div className="absolute bottom-0 left-0 w-[80vw] md:w-[40vw] h-[60vh] md:h-[80vh] bg-neon-yellow rounded-r-[100rem] z-0 transform -translate-x-1/2 translate-y-1/4 shadow-[0_0_100px_rgba(223,255,0,0.5)] overflow-hidden opacity-50 sm:opacity-100">
          <img src="/football.png" alt="Football" className="w-[250px] sm:w-[350px] h-auto mt-10 sm:mt-15 ml-32 sm:ml-60" />
        </div>

        <div className="absolute top-0 right-0 w-[50vw] h-[100vh] bg-neon-yellow rounded-l-full mix-blend-multiply opacity-20 dark:opacity-5 pointer-events-none -z-10 translate-x-1/3"></div>

        <div className="max-w-md w-full relative z-10">
          <div className="text-center mb-6 sm:mb-10">
            <div className="w-32 sm:w-48 mx-auto">
              <img src="/logo.png" alt="Logo" className="w-full h-auto object-contain" />
            </div>

            <h1 className="text-4xl sm:text-5xl mt-4 font-black uppercase tracking-tighter text-white leading-[0.9]">
              Player<br />Login
            </h1>
          </div>

          <div className="bg-white text-black border-4 border-black rounded-[2rem] p-8 sm:p-10 shadow-[12px_12px_0px_#000] relative">
            {error && (
              <div className="bg-white border-4 border-red-500 text-black px-4 py-3 mb-6 shadow-[4px_4px_0px_#ef4444] font-bold">
                <div className="flex items-center gap-2">
                  <span className="text-xl">⚠️</span>
                  <span>{error}</span>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-black text-sm font-black uppercase mb-2">
                  Email Address
                </label>
                <input
                  type="email"
                  name="email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  className="w-full px-5 py-4 bg-white border-4 border-black rounded-xl text-black font-bold placeholder-gray-400 focus:outline-none focus:bg-neon-yellow transition-colors shadow-[4px_4px_0px_#000]"
                  placeholder="user@example.com"
                />
              </div>

              <div>
                <label className="block text-black text-sm font-black uppercase mb-2">
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    required
                    value={formData.password}
                    onChange={handleChange}
                    className="w-full px-5 py-4 bg-white border-4 border-black rounded-xl text-black font-bold placeholder-gray-400 focus:outline-none focus:bg-neon-yellow transition-colors shadow-[4px_4px_0px_#000]"
                    placeholder="Enter password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute inset-y-0 right-5 flex items-center text-black text-2xl"
                  >
                    {showPassword ? <FiEyeOff /> : <FiEye />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-neon-yellow text-black border-4 border-black font-black uppercase text-xl px-8 py-5 rounded-xl shadow-[6px_6px_0px_#000] hover:-translate-y-1 hover:shadow-[8px_8px_0px_#000] active:translate-y-1 active:shadow-[2px_2px_0px_#000] transition-all disabled:opacity-50 flex justify-center items-center gap-3 mt-4"
              >
                {loading ? 'Logging in...' : 'Enter Dashboard →'}
              </button>
            </form>

            <div className="mt-8 text-center space-y-4">
              <div className="h-1 bg-black w-full opacity-10 rounded"></div>
              <p className="text-black font-bold">
                New user?{' '}
                <Link href="/auth/register" className="text-black bg-neon-yellow px-2 py-1 border-2 border-black hover:bg-black hover:text-neon-yellow transition-colors underline-offset-4">
                  Register here
                </Link>
              </p>
              <Link href="/" className="inline-block text-gray-500 font-bold uppercase underline decoration-2 hover:text-black mt-2">
                ← Back Home
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
