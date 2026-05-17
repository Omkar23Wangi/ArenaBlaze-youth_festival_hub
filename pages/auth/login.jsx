import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { FiEye, FiEyeOff, FiX } from 'react-icons/fi';
import { AiOutlineLoading3Quarters } from 'react-icons/ai';
import { useToast } from '@/context/ToastContext';
import { validatePassword } from '@/utils/validation';
import Head from 'next/head';

export default function Login() {
  const router = useRouter();
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [showPassword, setShowPassword] = useState(false);

  // Forgot Password State
  const [isForgotPasswordOpen, setIsForgotPasswordOpen] = useState(false);
  const [resetStep, setResetStep] = useState('email'); // 'email', 'otp'
  const [resetLoading, setResetLoading] = useState(false);
  const [resetError, setResetError] = useState('');
  const [resetFormData, setResetFormData] = useState({
    otp: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [showResetPassword, setShowResetPassword] = useState(false);
  const [showConfirmResetPassword, setShowConfirmResetPassword] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleResetChange = (e) => {
    setResetFormData({
      ...resetFormData,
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

  const handleSendResetOtp = async () => {
    setResetLoading(true);
    setResetError('');
    try {
      const response = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: formData.email, action: 'sendOtp' })
      });
      const data = await response.json();
      if (response.ok) {
        setResetStep('otp');
        showToast('OTP sent to your email', 'success');
      } else {
        setResetError(data.message);
      }
    } catch (err) {
      setResetError('Failed to send OTP. Please try again.');
    } finally {
      setResetLoading(false);
    }
  };

  const handleVerifyResetOtp = async () => {
    setResetLoading(true);
    setResetError('');
    try {
      const response = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: formData.email,
          action: 'verifyOtp',
          otp: resetFormData.otp
        })
      });
      const data = await response.json();
      if (response.ok) {
        setResetStep('password');
        showToast('OTP verified successfully', 'success');
      } else {
        setResetError(data.message);
      }
    } catch (err) {
      setResetError('Failed to verify OTP. Please try again.');
    } finally {
      setResetLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();

    const passwordValidation = validatePassword(resetFormData.newPassword);
    if (!passwordValidation.isValid) {
      setResetError(passwordValidation.message);
      return;
    }

    if (resetFormData.newPassword !== resetFormData.confirmPassword) {
      setResetError('Passwords do not match');
      return;
    }

    setResetLoading(true);
    setResetError('');
    try {
      const response = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: formData.email,
          action: 'resetPassword',
          otp: resetFormData.otp,
          newPassword: resetFormData.newPassword
        })
      });
      const data = await response.json();
      if (response.ok) {
        showToast('Password reset successful. Please login.', 'success');
        setIsForgotPasswordOpen(false);
        setResetStep('email');
        setResetFormData({ otp: '', newPassword: '', confirmPassword: '' });
      } else {
        setResetError(data.message);
      }
    } catch (err) {
      setResetError('Failed to reset password. Please try again.');
    } finally {
      setResetLoading(false);
    }
  };

  return (
    <div>
      <Head>
        <title>Login - Arena Blaze Youth Festival</title>
        <meta name="description" content="Login to access your Arena Blaze dashboard" />
        <link rel="icon" href="/logo1.png" />
      </Head>
      <div className="min-h-screen bg-dark flex items-center justify-center px-4 sm:px-6 lg:px-8 py-10 sm:py-12 font-sans overflow-hidden relative">
        <div className="absolute top-0 right-0 w-[80vw] md:w-[40vw] h-[60vh] md:h-[80vh] bg-neon-yellow rounded-l-[100rem] z-0 transform translate-x-1/2 -translate-y-1/4 shadow-[0_0_100px_rgba(223,255,0,0.5)] overflow-hidden opacity-50 sm:opacity-100">
          <img src="/cricket.png" alt="Cricket" className="w-[300px] sm:w-[400px] h-auto mt-20 sm:mt-35 ml-10" />
        </div>
        <div className="absolute bottom-0 left-0 w-[80vw] md:w-[40vw] h-[60vh] md:h-[80vh] bg-neon-yellow rounded-r-[100rem] z-0 transform -translate-x-1/2 translate-y-1/4 shadow-[0_0_100px_rgba(223,255,0,0.5)] overflow-hidden opacity-50 sm:opacity-100">
          <img src="/football.png" alt="Football" className="w-[250px] sm:w-[350px] h-auto mt-10 sm:mt-15 ml-32 sm:ml-60" />
        </div>

        <div className="absolute top-0 right-0 w-[50vw] h-screen bg-neon-yellow rounded-l-full mix-blend-multiply opacity-20 dark:opacity-5 pointer-events-none -z-10 translate-x-1/3"></div>

        <div className="max-w-md w-full relative z-10">
          <div className="text-center mb-6 sm:mb-10">
            <div className="w-32 sm:w-48 mx-auto">
              <img src="/logo.png" alt="Logo" className="w-full h-auto object-contain" />
            </div>

            <h1 className="text-4xl sm:text-5xl mt-4 font-black uppercase tracking-tighter text-white leading-[0.9]">
              Player<br />Login
            </h1>
          </div>

          <div className="bg-white text-black border-4 border-black rounded-4xl p-8 sm:p-10 shadow-[12px_12px_0px_#000] relative">
            {error && (
              <div className="bg-white border-4 border-red-500 text-black px-4 py-3 mb-6 shadow-[4px_4px_0px_#ef4444] font-bold">
                <div className="flex items-center gap-2">
                  <span className="text-xl">⚠️</span>
                  <span>{error}</span>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6 text-black">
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
              <p className='flex flex-col'>
                <button
                  type="button"
                  onClick={() => {
                    setResetStep('email');
                    setIsForgotPasswordOpen(true);
                  }}
                  disabled={!formData.email}
                  className={`inline-block font-bold uppercase underline decoration-2 mt-2 transition-colors ${formData.email ? 'text-gray-500 hover:text-black' : 'text-gray-300 cursor-not-allowed'}`}
                >
                  forgot password→
                </button>

                <Link href="/" className="inline-block text-gray-500 font-bold uppercase underline decoration-2 hover:text-black mt-2">
                  ← Back Home
                </Link> </p>
            </div>
          </div>
        </div>
      </div>

      {/* Forgot Password Modal */}
      {isForgotPasswordOpen && (
        <div className="fixed inset-0 z-100 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setIsForgotPasswordOpen(false)}></div>
          <div className="bg-white border-4 border-black rounded-4xl w-full max-w-lg p-8 sm:p-10 shadow-[16px_16px_0px_#000] relative z-10 animate-in fade-in zoom-in duration-300">
            <button
              onClick={() => setIsForgotPasswordOpen(false)}
              className="absolute top-6 right-6 text-2xl hover:rotate-90 transition-transform text-black"
            >
              <FiX />
            </button>

            <div className="text-center mb-8 text-black">
              <h2 className="text-3xl font-black uppercase tracking-tighter">Reset Password</h2>
              <p className="text-gray-500 font-bold uppercase text-xs mt-1">Arena Blaze Recovery System</p>
            </div>

            {resetError && (
              <div className="bg-white border-2 border-red-500 text-black px-4 py-3 mb-6 shadow-[4px_4px_0px_#ef4444] font-bold text-sm">
                ⚠️ {resetError}
              </div>
            )}

            {resetStep === 'email' && (
              <div className="space-y-6">
                <div className="bg-gray-100 p-6 border-2 border-black rounded-2xl">
                  <p className="text-xs font-black uppercase mb-1 text-black">Confirm Email:</p>
                  <p className="text-xl font-black text-black break-all">{formData.email}</p>
                </div>
                <button
                  onClick={handleSendResetOtp}
                  disabled={resetLoading}
                  className="w-full bg-black text-neon-yellow border-2 border-black font-black uppercase py-4 rounded-xl shadow-[6px_6px_0px_#DFFF00] hover:-translate-y-1 transition-all disabled:opacity-50 flex justify-center items-center gap-3"
                >
                  {resetLoading ? <AiOutlineLoading3Quarters className="animate-spin text-neon-yellow" /> : 'Send OTP →'}
                </button>
              </div>
            )}

            {resetStep === 'otp' && (
              <div className="space-y-6">
                <div>
                  <label className="block text-[10px] font-black uppercase mb-1 ml-1 text-black">6-Digit OTP</label>
                  <input
                    type="text"
                    name="otp"
                    required
                    maxLength="6"
                    value={resetFormData.otp}
                    onChange={handleResetChange}
                    className="w-full px-5 py-4 bg-gray-50 border-4 border-black rounded-2xl font-black text-center text-3xl tracking-[10px] text-black focus:outline-none focus:bg-neon-yellow shadow-[4px_4px_0px_#000]"
                    placeholder="000000"
                  />
                </div>
                <button
                  onClick={handleVerifyResetOtp}
                  disabled={resetLoading}
                  className="w-full bg-black text-neon-yellow border-2 border-black font-black uppercase py-4 rounded-xl shadow-[6px_6px_0px_#DFFF00] hover:-translate-y-1 transition-all disabled:opacity-50 flex justify-center items-center gap-3"
                >
                  {resetLoading ? <AiOutlineLoading3Quarters className="animate-spin" /> : 'Verify OTP →'}
                </button>
                <button
                  type="button"
                  onClick={() => setResetStep('email')}
                  className="w-full text-center text-[10px] font-black uppercase underline decoration-2 hover:text-gray-500 text-black"
                >
                  Change Email
                </button>
              </div>
            )}

            {resetStep === 'password' && (
              <form onSubmit={handleResetPassword} className="space-y-5 text-black">
                <div>
                  <label className="block text-[10px] font-black uppercase mb-1 ml-1 text-black">New Password</label>
                  <div className="relative">
                    <input
                      type={showResetPassword ? 'text' : 'password'}
                      name="newPassword"
                      required
                      value={resetFormData.newPassword}
                      onChange={handleResetChange}
                      className="w-full px-5 py-4 bg-gray-50 border-4 border-black rounded-2xl font-bold text-black focus:outline-none focus:bg-neon-yellow shadow-[4px_4px_0px_#000]"
                      placeholder="••••••••"
                    />
                    <button
                      type="button"
                      onClick={() => setShowResetPassword(!showResetPassword)}
                      className="absolute right-5 top-1/2 -translate-y-1/2 text-xl text-black"
                    >
                      {showResetPassword ? <FiEyeOff /> : <FiEye />}
                    </button>
                  </div>
                  <p className="text-[9px] font-bold text-gray-500 mt-1 ml-1 leading-tight italic">
                    Note: 8+ characters, must include uppercase, lowercase, number, and special character.
                  </p>
                </div>
                <div>
                  <label className="block text-[10px] font-black uppercase mb-1 ml-1 text-black">Confirm New Password</label>
                  <div className="relative">
                    <input
                      type={showConfirmResetPassword ? 'text' : 'password'}
                      name="confirmPassword"
                      required
                      value={resetFormData.confirmPassword}
                      onChange={handleResetChange}
                      className="w-full px-5 py-4 bg-gray-50 border-4 border-black rounded-2xl font-bold text-black focus:outline-none focus:bg-neon-yellow shadow-[4px_4px_0px_#000]"
                      placeholder="••••••••"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmResetPassword(!showConfirmResetPassword)}
                      className="absolute right-5 top-1/2 -translate-y-1/2 text-xl text-black"
                    >
                      {showConfirmResetPassword ? <FiEyeOff /> : <FiEye />}
                    </button>
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={resetLoading}
                  className="w-full bg-neon-yellow text-black border-4 border-black font-black uppercase py-5 rounded-2xl shadow-[6px_6px_0px_#000] hover:-translate-y-1 transition-all disabled:opacity-50 flex justify-center items-center gap-3 mt-4"
                >
                  {resetLoading ? <AiOutlineLoading3Quarters className="animate-spin" /> : 'Update Password →'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
