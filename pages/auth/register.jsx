
import { useState, useRef } from 'react';
import { useToast } from '@/context/ToastContext';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { FiEye, FiEyeOff, FiX } from 'react-icons/fi';
import { AiOutlineLoading3Quarters } from 'react-icons/ai';
import Head from 'next/head';
import { FaUser } from "react-icons/fa";
import { FaLocationDot } from "react-icons/fa6";
import { IoIosMail } from "react-icons/io";
import { FaLock } from "react-icons/fa";

export default function Register() {
  const router = useRouter();
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpVerified, setOtpVerified] = useState(false);
  const [otp, setOtp] = useState('');
  const [generatedOtp, setGeneratedOtp] = useState('');
  const [profileImageFile, setProfileImageFile] = useState(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [sendingOtp, setSendingOtp] = useState(false);
  const [previewUrl, setPreviewUrl] = useState(null);
  const fileInputRef = useRef(null);

  const removeImage = () => {
    setProfileImageFile(null);
    setPreviewUrl(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phoneNumber: '',
    address: '',
    city: '',
    state: '',
    pincode: '',
    dob: '',
    gender: '',
    profileImage: '',
    password: '',
    confirmPassword: ''
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isPasswordValid, setIsPasswordValid] = useState(false);

  const validatePassword = (password) => {
    const pattern = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^\w\s]).{8,}$/;
    return pattern.test(password);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    const updated = { ...formData, [name]: value };
    setFormData(updated);

    if (name === 'password') {
      const valid = validatePassword(value);
      setIsPasswordValid(valid);
    }
  };

  const handleOtpChange = (e) => {
    setOtp(e.target.value);
  };

  const uploadToCloudinary = async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET || 'arenablaze'); // Ensure this is an unsigned preset in Cloudinary
    formData.append('folder', 'arenablaze');

    try {
      const response = await fetch(`https://api.cloudinary.com/v1_1/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || 'dgkinq01v'}/image/upload`, {
        method: 'POST',
        body: formData
      });

      if (!response.ok) {
        const errorData = await response.json();

        throw new Error(errorData.error?.message || 'Image upload failed');
      }
      const data = await response.json();
      return data.secure_url;
    } catch (err) {

      throw err;
    }
  };

  const generateOTP = () => {
    return Math.floor(100000 + Math.random() * 900000).toString();
  };

  const sendOtp = async () => {
    if (!formData.name || !formData.email || !formData.phoneNumber) {
      setError('Please fill name, email and phone number to send OTP');
      return;
    }

    setSendingOtp(true);
    setError('');

    try {
      const newOtp = generateOTP();
      setGeneratedOtp(newOtp);

      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...formData,
          action: 'sendOtp',
          otp: newOtp
        })
      });

      const data = await response.json();

      if (response.ok) {
        setOtpSent(true);
        setError('');
      } else {
        if (data.message && data.message.includes('Email service')) {
          setError('Email service is not configured properly. Please contact the administrator.');
        } else {
          setError(data.message || 'Failed to send OTP. Please try again.');
        }
      }
    } catch (err) {

      setError(`Failed to send OTP: ${err.message}. Please check your internet and try again.`);
    } finally {
      setSendingOtp(false);
    }
  };

  const verifyOtp = () => {
    if (otp === generatedOtp) {
      setOtpVerified(true);
      setError('');
    } else {
      setError('Invalid OTP. Please try again.');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!otpVerified) {
      setError('Please verify OTP first');
      return;
    }

    if (!isPasswordValid) {
      setError('Password must be at least 8 characters with uppercase, lowercase, number, and special character.');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);

    try {
      let finalProfileImage = formData.profileImage;

      if (profileImageFile) {
        setUploadingImage(true);
        try {
          finalProfileImage = await uploadToCloudinary(profileImageFile);
        } catch (uploadErr) {
          setError('Failed to upload profile image. Please try again.');
          setLoading(false);
          setUploadingImage(false);
          return;
        }
        setUploadingImage(false);
      }

      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...formData,
          profileImage: finalProfileImage,
          action: 'register'
        })
      });

      const data = await response.json();

      if (response.ok) {
        showToast('Registration successful! Redirecting to login...', 'success');
        router.push('/auth/login');
      } else {
        setError(data.message || data.error || 'Registration failed');
      }
    } catch (err) {

      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Head>
        <title>New Player Registration - Arena Blaze Youth Festival</title>
        <meta name="description" content="Register as a player for Arena Blaze Youth Festival" />
        <link rel="icon" href="/logo1.png" />
      </Head>
      <div className="min-h-screen bg-[#0a0a0a] py-8 sm:py-12 px-4 sm:px-6 lg:px-8 font-sans overflow-hidden relative">
        <div className="absolute top-0 right-0 w-[120vw] md:w-[70vw] h-[100vh] md:h-[120vh] bg-neon-yellow rounded-l-[100rem] z-0 transform translate-x-1/2 -translate-y-1/4 shadow-[0_0_100px_rgba(223,255,0,0.5)] overflow-hidden opacity-40 sm:opacity-100">
          <img src="/dance.png" alt="Dance" className="w-[450px] sm:w-[650px] h-auto mt-20 sm:mt-40 ml-10" />
        </div>
        <div className="absolute bottom-0 left-0 w-[120vw] md:w-[70vw] h-[100vh] md:h-[120vh] bg-neon-yellow rounded-r-[100rem] z-0 transform -translate-x-1/2 translate-y-1/4 shadow-[0_0_100px_rgba(223,255,0,0.5)] overflow-hidden opacity-40 sm:opacity-100">
          <img src="/game.png" alt="Game" className="w-[300px] sm:w-[400px] h-auto mt-20 sm:mt-40 ml-40 sm:ml-115 rotate-60 " />
        </div>

        <div className="hidden lg:block absolute bottom-0 right-0 w-[40rem] h-[40rem] bg-black rounded-tl-[100rem] z-[1]"></div>
        <div className="absolute top-1/4 -left-32 w-64 h-64 bg-black rounded-full z-0 opacity-5 blur-[100px]"></div>

        <div className="max-w-4xl mx-auto relative z-10">
          {/* Header */}
          <div className="text-center mb-6 sm:mb-12">
            <div className="w-32 sm:w-48 mx-auto">
              <img src="/logo.png" alt="Logo" className="w-full h-auto object-contain" />
            </div>
            <h1 className="text-3xl sm:text-5xl md:text-6xl font-black uppercase tracking-tighter text-white leading-[0.9] mt-4">
              New Player<br />Registration
            </h1>
            <p className="text-sm sm:text-lg font-bold uppercase mt-2 sm:mt-4 text-gray-400">Join Arena Blaze Tournaments</p>
          </div>

          {/* Registration Form */}
          <div className="bg-white text-black border-4 border-black rounded-[1.5rem] sm:rounded-[2rem] shadow-[8px_8px_0px_#000] sm:shadow-[16px_16px_0px_#000] p-5 sm:p-10">
            {error && (
              <div className="bg-white border-4 border-red-500 text-black px-4 py-4 mb-8 shadow-[4px_4px_0px_#ef4444] font-bold">
                <div className="flex items-center gap-2">
                  <span className="text-2xl">⚠️</span>
                  <span>{error}</span>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-8">
              {/* Personal Information */}
              <div className="bg-white rounded-2xl p-6 border-4 border-black shadow-[4px_4px_0px_#000]">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-2xl font-black uppercase flex items-center gap-3">
                    <span className="text-3xl bg-neon-yellow w-12 h-12 flex items-center justify-center rounded-xl border-2 border-black"><FaUser /></span>
                    Player Info
                  </h3>
                  {previewUrl && (
                    <div className="relative">
                      <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full border-4 border-black overflow-hidden shadow-[4px_4px_0px_#000] bg-gray-100 flex-shrink-0 ml-4">
                        <img src={previewUrl} alt="Preview" className="w-full h-full object-cover" />
                      </div>
                      <button
                        type="button"
                        onClick={removeImage}
                        className="absolute -top-2 -right-1 bg-red-500 text-white w-6 h-6 rounded-full border-2 border-black flex items-center justify-center text-xs font-black shadow-[2px_2px_0px_#000] hover:bg-black transition-colors"
                        title="Remove Image"
                      >
                        <FiX />
                      </button>
                    </div>
                  )}
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="lg:col-span-1">
                    <label className="block text-black text-xs font-black uppercase mb-2">Full Name <span className="text-red-600">*</span></label>
                    <input type="text" name="name" required value={formData.name} onChange={handleChange} disabled={otpSent}
                      className="w-full px-4 py-3 bg-white border-4 border-black rounded-xl font-bold placeholder-gray-400 focus:outline-none focus:bg-neon-yellow transition-colors shadow-[4px_4px_0px_#000]" placeholder="Enter full name" />
                  </div>
                  <div className="lg:col-span-1">
                    <label className="block text-black text-xs font-black uppercase mb-2">Email Address <span className="text-red-600">*</span></label>
                    <input type="email" name="email" required value={formData.email} onChange={handleChange} disabled={otpSent}
                      className="w-full px-4 py-3 bg-white border-4 border-black rounded-xl font-bold placeholder-gray-400 focus:outline-none focus:bg-neon-yellow transition-colors shadow-[4px_4px_0px_#000]" placeholder="user@example.com" />
                  </div>
                  <div className="lg:col-span-1">
                    <label className="block text-black text-xs font-black uppercase mb-2">Phone Number <span className="text-red-600">*</span></label>
                    <input type="tel" name="phoneNumber" maxLength={10} required value={formData.phoneNumber} onChange={handleChange} disabled={otpSent}
                      className="w-full px-4 py-3 bg-white border-4 border-black rounded-xl font-bold placeholder-gray-400 focus:outline-none focus:bg-neon-yellow transition-colors shadow-[4px_4px_0px_#000]" placeholder="10-digit number" />
                  </div>
                  <div className="lg:col-span-1">
                    <label className="block text-black text-xs font-black uppercase mb-2">Date of Birth <span className="text-red-600">*</span></label>
                    <input type="date" name="dob" required value={formData.dob} onChange={handleChange} disabled={otpSent}
                      className="w-full px-4 py-3 bg-white border-4 border-black rounded-xl font-bold focus:outline-none focus:bg-neon-yellow transition-colors shadow-[4px_4px_0px_#000]" />
                  </div>
                  <div className="lg:col-span-1">
                    <label className="block text-black text-xs font-black uppercase mb-2">Gender <span className="text-red-600">*</span></label>
                    <select name="gender" required value={formData.gender} onChange={handleChange} disabled={otpSent}
                      className="w-full px-4 py-3 bg-white border-4 border-black rounded-xl font-bold focus:outline-none focus:bg-neon-yellow transition-colors shadow-[4px_4px_0px_#000]">
                      <option value="">Select Gender</option>
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  <div className="lg:col-span-1">
                    <label className="block text-black text-xs font-black uppercase mb-2">Profile Image <span className="text-gray-400">(Optional)</span></label>
                    <input type="file" accept="image/*" ref={fileInputRef} onChange={(e) => {
                      const file = e.target.files[0];
                      if (file) {
                        setProfileImageFile(file);
                        setPreviewUrl(URL.createObjectURL(file));
                      }
                    }} disabled={otpSent}
                      className="w-full px-4 py-3 bg-white border-4 border-black rounded-xl font-bold text-xs focus:outline-none focus:bg-neon-yellow transition-colors shadow-[4px_4px_0px_#000]" />
                  </div>
                </div>
              </div>

              {/* Address Information */}
              <div className="bg-white rounded-2xl p-6 border-4 border-black shadow-[4px_4px_0px_#000]">
                <h3 className="text-2xl font-black uppercase mb-6 flex items-center gap-3">
                  <span className="text-3xl bg-neon-yellow w-12 h-12 flex items-center justify-center rounded-xl border-2 border-black"><FaLocationDot /></span>
                  Address Details
                </h3>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="lg:col-span-2">
                    <label className="block text-black text-xs font-black uppercase mb-2">Address <span className="text-red-600">*</span></label>
                    <textarea name="address" required value={formData.address} onChange={handleChange} rows="2" disabled={otpSent}
                      className="w-full px-4 py-3 bg-white border-4 border-black rounded-xl font-bold placeholder-gray-400 focus:outline-none focus:bg-neon-yellow transition-colors shadow-[4px_4px_0px_#000]" placeholder="Full address" />
                  </div>
                  <div className="lg:col-span-1">
                    <label className="block text-black text-xs font-black uppercase mb-2">City <span className="text-red-600">*</span></label>
                    <input type="text" name="city" required value={formData.city} onChange={handleChange} disabled={otpSent}
                      className="w-full px-4 py-3 bg-white border-4 border-black rounded-xl font-bold placeholder-gray-400 focus:outline-none focus:bg-neon-yellow transition-colors shadow-[4px_4px_0px_#000]" placeholder="City" />
                  </div>
                  <div className="lg:col-span-1 flex gap-4">
                    <div className="flex-1">
                      <label className="block text-black text-xs font-black uppercase mb-2">State <span className="text-red-600">*</span></label>
                      <input type="text" name="state" required value={formData.state} onChange={handleChange} disabled={otpSent}
                        className="w-full px-4 py-3 bg-white border-4 border-black rounded-xl font-bold placeholder-gray-400 focus:outline-none focus:bg-neon-yellow transition-colors shadow-[4px_4px_0px_#000]" placeholder="State" />
                    </div>
                    <div className="flex-1">
                      <label className="block text-black text-xs font-black uppercase mb-2">Pincode <span className="text-red-600">*</span></label>
                      <input type="text" name="pincode" maxLength={6} required value={formData.pincode} onChange={handleChange} disabled={otpSent}
                        className="w-full px-4 py-3 bg-white border-4 border-black rounded-xl font-bold placeholder-gray-400 focus:outline-none focus:bg-neon-yellow transition-colors shadow-[4px_4px_0px_#000]" placeholder="6-digit" />
                    </div>
                  </div>
                </div>
              </div>

              {/* OTP Verification */}
              {!otpSent ? (
                <div className="bg-white rounded-2xl p-6 border-4 border-black shadow-[4px_4px_0px_#000]">
                  <h3 className="text-2xl font-black uppercase mb-6 flex items-center gap-3">
                    <span className="text-3xl bg-black text-white w-12 h-12 flex items-center justify-center rounded-xl border-2 border-neon-yellow"><IoIosMail /></span>
                    Verification
                  </h3>
                  <button
                    type="button"
                    onClick={sendOtp}
                    disabled={sendingOtp || otpSent}
                    className="bg-black text-neon-yellow border-4 border-black font-black uppercase px-8 py-4 rounded-xl shadow-[6px_6px_0px_#DFFF00] hover:-translate-y-1 hover:shadow-[8px_8px_0px_#DFFF00] active:translate-y-1 active:shadow-[2px_2px_0px_#DFFF00] transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-3"
                  >
                    {sendingOtp ? (
                      <>
                        <AiOutlineLoading3Quarters className="animate-spin text-2xl" />
                        Sending...
                      </>
                    ) : 'Send OTP to Email'}
                  </button>
                </div>
              ) : !otpVerified ? (
                <div className="bg-white rounded-2xl p-6 border-4 border-black shadow-[4px_4px_0px_#000]">
                  <h3 className="text-2xl font-black uppercase mb-6 flex items-center gap-3">
                    <span className="text-3xl bg-neon-yellow w-12 h-12 flex items-center justify-center rounded-xl border-2 border-black"><IoIosMail /></span>
                    Verify OTP
                  </h3>
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="lg:col-span-1">
                      <input type="text" value={otp} onChange={handleOtpChange} maxLength="6"
                        className="w-full px-4 py-4 bg-white border-4 border-black rounded-xl text-center text-3xl tracking-widest font-black placeholder-gray-300 focus:outline-none focus:bg-neon-yellow transition-colors shadow-[4px_4px_0px_#000]" placeholder="000000" />
                    </div>
                    <div className="lg:col-span-1 flex items-stretch">
                      <button type="button" onClick={verifyOtp}
                        className="w-full bg-neon-yellow text-black border-4 border-black font-black uppercase px-6 py-4 rounded-xl shadow-[4px_4px_0px_#000] hover:-translate-y-1 hover:shadow-[6px_6px_0px_#000] active:translate-y-1 active:shadow-[2px_2px_0px_#000] transition-all"
                      >
                        Verify Code
                      </button>
                    </div>
                  </div>
                  <button type="button" onClick={() => setOtpSent(false)} className="mt-6 text-black font-bold uppercase underline decoration-2 hover:text-gray-600 transition-colors">
                    Resend OTP
                  </button>
                </div>
              ) : null}

              {/* Password */}
              <div className="bg-white rounded-2xl p-6 border-4 border-black shadow-[4px_4px_0px_#000]">
                <h3 className="text-2xl font-black uppercase mb-6 flex items-center gap-3">
                  <span className="text-3xl bg-neon-yellow w-12 h-12 flex items-center justify-center rounded-xl border-2 border-black"><FaLock /></span>
                  Account Security
                </h3>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="lg:col-span-1">
                    <label className="block text-black text-xs font-black uppercase mb-2">Password <span className="text-red-600">*</span></label>
                    <div className="relative">
                      <input type={showPassword ? 'text' : 'password'} name="password" required value={formData.password} onChange={handleChange} disabled={!otpVerified}
                        className="w-full pr-12 px-4 py-3 bg-white border-4 border-black rounded-xl font-bold placeholder-gray-400 focus:outline-none focus:bg-neon-yellow transition-colors shadow-[4px_4px_0px_#000]" placeholder="Create password" />
                      <button type="button" onClick={() => setShowPassword((v) => !v)} className="absolute inset-y-0 right-4 flex items-center text-black text-2xl" disabled={!otpVerified}>
                        {showPassword ? <FiEyeOff /> : <FiEye />}
                      </button>
                    </div>
                    <p className="mt-2 text-[10px] font-bold uppercase text-gray-500">8+ chars, uppercase, lowercase, number, special</p>
                  </div>
                  <div className="lg:col-span-1">
                    <label className="block text-black text-xs font-black uppercase mb-2">Confirm Password <span className="text-red-600">*</span></label>
                    <div className="relative">
                      <input type={showConfirmPassword ? 'text' : 'password'} name="confirmPassword" required disabled={!isPasswordValid || !otpVerified} value={formData.confirmPassword} onChange={handleChange}
                        className={`w-full pr-12 px-4 py-3 bg-white border-4 rounded-xl font-bold placeholder-gray-400 focus:outline-none focus:bg-neon-yellow transition-colors shadow-[4px_4px_0px_#000] ${!isPasswordValid ? 'border-gray-200 opacity-60' : 'border-black'}`} placeholder="Confirm password" />
                      <button type="button" onClick={() => setShowConfirmPassword((v) => !v)} className="absolute inset-y-0 right-4 flex items-center text-black text-2xl" disabled={!isPasswordValid || !otpVerified}>
                        {showConfirmPassword ? <FiEyeOff /> : <FiEye />}
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Submit Button */}
              <div className="flex flex-col items-center gap-6 mt-8">
                <button type="submit" disabled={loading || !otpVerified || uploadingImage}
                  className="w-full md:w-auto bg-neon-yellow text-black border-4 border-black font-black uppercase text-2xl px-12 py-6 rounded-xl shadow-[8px_8px_0px_#000] hover:-translate-y-1 hover:shadow-[12px_12px_0px_#000] active:translate-y-1 active:shadow-[4px_4px_0px_#000] transition-all disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center gap-4"
                >
                  {loading ? (
                    <>
                      <AiOutlineLoading3Quarters className="animate-spin text-2xl" />
                      Registering...
                    </>
                  ) : 'Complete Registration'}
                </button>

                <p className="text-black font-bold mt-4">
                  Already registered?{' '}
                  <Link href="/auth/login" className="bg-black text-white px-2 py-1 mx-2 border-2 border-black hover:bg-neon-yellow hover:text-black transition-colors underline decoration-2">
                    Login here
                  </Link>
                </p>

                <Link href="/" className="inline-block text-gray-500 font-bold uppercase underline decoration-2 hover:text-black mt-2">
                  ← Back Home
                </Link>
              </div>
            </form>
          </div>
        </div>
      </div>
    </>
  );
}
