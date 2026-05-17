import { useState, useRef, useEffect } from 'react';
import Header from '@/components/Header';
import Sidebar from '@/components/Sidebar';
import { useToast } from '@/context/ToastContext';
import { useRouter } from 'next/router';
import Head from 'next/head';
import { FiEye, FiEyeOff, FiX } from 'react-icons/fi';
import { AiOutlineLoading3Quarters } from 'react-icons/ai';
import { FaUser } from "react-icons/fa";
import { FaLocationDot } from "react-icons/fa6";
import { validatePassword } from '@/utils/validation';

export default function Profile() {
    const router = useRouter();
    const { showToast } = useToast();
    const [loading, setLoading] = useState(true);
    const [updating, setUpdating] = useState(false);
    const [error, setError] = useState('');

    const [profileImageFile, setProfileImageFile] = useState(null);
    const [uploadingImage, setUploadingImage] = useState(false);
    const [previewUrl, setPreviewUrl] = useState(null);
    const fileInputRef = useRef(null);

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
        profileImage: ''
    });

    // Change Password State
    const [isChangePasswordOpen, setIsChangePasswordOpen] = useState(false);
    const [changeStep, setChangeStep] = useState('send'); // 'send', 'verify'
    const [changeLoading, setChangeLoading] = useState(false);
    const [changeError, setChangeError] = useState('');
    const [changeFormData, setChangeFormData] = useState({
        otp: '',
        newPassword: '',
        confirmPassword: ''
    });
    const [showChangePassword, setShowChangePassword] = useState(false);
    const [showConfirmChangePassword, setShowConfirmChangePassword] = useState(false);

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token) {
            router.push('/auth/login');
            return;
        }
        fetchProfile();
    }, []);

    const fetchProfile = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch('/api/auth/profile', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            const data = await response.json();

            if (response.ok) {
                const user = data.user;
                const formattedDob = user.dob ? new Date(user.dob).toISOString().split('T')[0] : '';

                setFormData({
                    ...user,
                    dob: formattedDob
                });
                setPreviewUrl(user.profileImage);
            } else {
                showToast(data.message || 'Failed to fetch profile', 'error');
            }
        } catch (err) {
            showToast('Error connecting to server', 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleSendChangeOtp = async () => {
        setChangeLoading(true);
        setChangeError('');
        try {
            const token = localStorage.getItem('token');
            const response = await fetch('/api/auth/profile', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ action: 'sendOtp' })
            });
            const data = await response.json();
            if (response.ok) {
                setChangeStep('otp');
                showToast('OTP sent to your email', 'success');
            } else {
                setChangeError(data.message);
            }
        } catch (err) {
            setChangeError('Failed to send OTP. Please try again.');
        } finally {
            setChangeLoading(false);
        }
    };

    const handleVerifyChangeOtp = async () => {
        setChangeLoading(true);
        setChangeError('');
        try {
            const token = localStorage.getItem('token');
            const response = await fetch('/api/auth/profile', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ action: 'verifyOtp', otp: changeFormData.otp })
            });
            const data = await response.json();
            if (response.ok) {
                setChangeStep('password');
                showToast('OTP verified successfully', 'success');
            } else {
                setChangeError(data.message);
            }
        } catch (err) {
            setChangeError('Failed to verify OTP. Please try again.');
        } finally {
            setChangeLoading(false);
        }
    };

    const handleChangePassword = async (e) => {
        e.preventDefault();

        const passwordValidation = validatePassword(changeFormData.newPassword);
        if (!passwordValidation.isValid) {
            setChangeError(passwordValidation.message);
            return;
        }

        if (changeFormData.newPassword !== changeFormData.confirmPassword) {
            setChangeError('Passwords do not match');
            return;
        }

        setChangeLoading(true);
        setChangeError('');
        try {
            const token = localStorage.getItem('token');
            const response = await fetch('/api/auth/profile', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    action: 'changePassword',
                    otp: changeFormData.otp,
                    newPassword: changeFormData.newPassword
                })
            });
            const data = await response.json();
            if (response.ok) {
                showToast('Password updated successfully!', 'success');
                setIsChangePasswordOpen(false);
                setChangeStep('send');
                setChangeFormData({ otp: '', newPassword: '', confirmPassword: '' });
            } else {
                setChangeError(data.message);
            }
        } catch (err) {
            setChangeError('Failed to update password. Please try again.');
        } finally {
            setChangeLoading(false);
        }
    };

    const removeImage = () => {
        setProfileImageFile(null);
        setPreviewUrl(null);
        setFormData(prev => ({ ...prev, profileImage: '' }));
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const uploadToCloudinary = async (file) => {
        const data = new FormData();
        data.append('file', file);
        data.append('upload_preset', process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET || 'arenablaze');
        data.append('folder', 'arenablaze');

        try {
            const response = await fetch(`https://api.cloudinary.com/v1_1/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || 'dgkinq01v'}/image/upload`, {
                method: 'POST',
                body: data
            });

            if (!response.ok) throw new Error('Image upload failed');
            const result = await response.json();
            return result.secure_url;
        } catch (err) {
            throw err;
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setUpdating(true);
        setError('');

        try {
            let finalProfileImage = formData.profileImage;

            if (profileImageFile) {
                setUploadingImage(true);
                try {
                    finalProfileImage = await uploadToCloudinary(profileImageFile);
                } catch (uploadErr) {
                    showToast('Failed to upload profile image', 'error');
                    setUpdating(false);
                    setUploadingImage(false);
                    return;
                }
                setUploadingImage(false);
            }

            const token = localStorage.getItem('token');
            const response = await fetch('/api/auth/profile', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    ...formData,
                    profileImage: finalProfileImage
                })
            });

            const data = await response.json();

            if (response.ok) {
                showToast('Profile updated successfully!', 'success');

                const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
                localStorage.setItem('user', JSON.stringify({
                    ...currentUser,
                    name: data.user.name,
                    phoneNumber: data.user.phoneNumber,
                    profileImage: data.user.profileImage
                }));

                router.reload();
            } else {
                setError(data.message || 'Update failed');
                showToast(data.message || 'Update failed', 'error');
            }
        } catch (err) {
            setError('Network error. Please try again.');
        } finally {
            setUpdating(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-dark flex items-center justify-center text-white">
                <AiOutlineLoading3Quarters className="animate-spin text-5xl text-neon-yellow" />
            </div>
        );
    }

    return (
        <>
            <Head>
                <title>My Profile - Arena Blaze</title>
                <link rel="icon" href="/logo1.png" />
            </Head>
            <div className="flex flex-col min-h-screen bg-[#f8f9fa] font-sans text-black relative">
                <Header />
                <div className="flex flex-1 relative z-10 w-full overflow-y-auto">
                    <Sidebar className="hidden lg:block" />
                    <main className="flex-1 p-6 md:p-10 relative overflow-hidden bg-[#f8f9fa]">
                        <div className="max-w-4xl mx-auto relative z-10">

                            <div className="mb-10">
                                <h1 className="text-5xl font-black uppercase tracking-tighter text-black leading-none mb-2">
                                    My <span className="text-neon-yellow shadow-black">Profile</span>
                                </h1>
                                <p className="text-gray-500 font-bold uppercase tracking-widest text-xs border-l-4 border-neon-yellow pl-4">
                                    Manage your personal information and preferences
                                </p>
                            </div>

                            <form onSubmit={handleSubmit} className="space-y-8">
                                {/* Personal Information */}
                                <div className="bg-white rounded-3xl p-8 border-4 border-black shadow-[8px_8px_0px_#000]">
                                    <div className="flex justify-between items-center mb-8">
                                        <h3 className="text-2xl font-black uppercase flex items-center gap-3">
                                            <span className="text-3xl bg-neon-yellow w-12 h-12 flex items-center justify-center rounded-xl border-2 border-black">
                                                <FaUser />
                                            </span>
                                            Identity
                                        </h3>

                                        <div className="relative group">
                                            <div className="w-24 h-24 rounded-full border-4 border-black overflow-hidden shadow-[4px_4px_0px_#000] bg-gray-100 mb-2">
                                                {previewUrl ? (
                                                    <img src={previewUrl} alt="Profile" className="w-full h-full object-cover" />
                                                ) : (
                                                    <div className="w-full h-full flex items-center justify-center text-3xl font-black bg-neon-yellow">
                                                        {formData.name.charAt(0).toUpperCase()}
                                                    </div>
                                                )}
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => fileInputRef.current?.click()}
                                                className="bg-black text-white px-3 py-1 rounded-full text-[10px] font-black uppercase border-2 border-black hover:bg-neon-yellow hover:text-black transition-colors w-full"
                                            >
                                                Change Image
                                            </button>
                                            <input
                                                type="file"
                                                ref={fileInputRef}
                                                onChange={(e) => {
                                                    const file = e.target.files[0];
                                                    if (file) {
                                                        setProfileImageFile(file);
                                                        setPreviewUrl(URL.createObjectURL(file));
                                                    }
                                                }}
                                                className="hidden"
                                                accept="image/*"
                                            />
                                            {previewUrl && formData.profileImage && (
                                                <button
                                                    type="button"
                                                    onClick={removeImage}
                                                    className="absolute -top-2 -right-1 bg-red-500 text-white w-6 h-6 rounded-full border-2 border-black flex items-center justify-center text-xs font-black shadow-[2px_2px_0px_#000]"
                                                >
                                                    <FiX />
                                                </button>
                                            )}
                                        </div>
                                    </div>

                                    <div className="flex justify-end mb-6">
                                        <button
                                            type="button"
                                            onClick={() => setIsChangePasswordOpen(true)}
                                            className="text-[10px] font-black uppercase text-gray-500 hover:text-black underline decoration-2 transition-colors"
                                        >
                                            Reset/Change Password?
                                        </button>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div>
                                            <label className="block text-black text-[10px] font-black uppercase mb-2 ml-1">Full Name</label>
                                            <input
                                                type="text"
                                                name="name"
                                                required
                                                value={formData.name}
                                                onChange={handleChange}
                                                className="w-full px-5 py-4 bg-gray-50 border-4 border-black rounded-2xl font-bold focus:outline-none focus:bg-neon-yellow transition-all shadow-[4px_4px_0px_#000]"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-black text-[10px] font-black uppercase mb-2 ml-1">Email </label>
                                            <input
                                                type="email"
                                                value={formData.email}
                                                readOnly
                                                className="w-full px-5 py-4 bg-gray-200 border-4 border-gray-300 rounded-2xl font-bold text-gray-500 cursor-not-allowed"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-black text-[10px] font-black uppercase mb-2 ml-1">Phone Number</label>
                                            <input
                                                type="tel"
                                                name="phoneNumber"
                                                required
                                                value={formData.phoneNumber}
                                                onChange={handleChange}
                                                className="w-full px-5 py-4 bg-gray-50 border-4 border-black rounded-2xl font-bold focus:outline-none focus:bg-neon-yellow transition-all shadow-[4px_4px_0px_#000]"
                                            />
                                        </div>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div>
                                                <label className="block text-black text-[10px] font-black uppercase mb-2 ml-1">D.O.B</label>
                                                <input
                                                    type="date"
                                                    name="dob"
                                                    required
                                                    value={formData.dob}
                                                    onChange={handleChange}
                                                    className="w-full px-4 py-4 bg-gray-50 border-4 border-black rounded-2xl font-bold focus:outline-none focus:bg-neon-yellow transition-all shadow-[4px_4px_0px_#000] text-sm"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-black text-[10px] font-black uppercase mb-2 ml-1">Gender</label>
                                                <select
                                                    name="gender"
                                                    required
                                                    value={formData.gender}
                                                    onChange={handleChange}
                                                    className="w-full px-4 py-4 bg-gray-50 border-4 border-black rounded-2xl font-bold focus:outline-none focus:bg-neon-yellow transition-all shadow-[4px_4px_0px_#000] text-sm"
                                                >
                                                    <option value="Male">Male</option>
                                                    <option value="Female">Female</option>
                                                    <option value="Other">Other</option>
                                                </select>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Address */}
                                <div className="bg-white rounded-3xl p-8 border-4 border-black shadow-[8px_8px_0px_#000]">
                                    <h3 className="text-2xl font-black uppercase mb-8 flex items-center gap-3">
                                        <span className="text-3xl bg-neon-yellow w-12 h-12 flex items-center justify-center rounded-xl border-2 border-black">
                                            <FaLocationDot />
                                        </span>
                                        Location
                                    </h3>
                                    <div className="grid gap-6">
                                        <div>
                                            <label className="block text-black text-[10px] font-black uppercase mb-2 ml-1">Residential Address</label>
                                            <textarea
                                                name="address"
                                                rows="3"
                                                required
                                                value={formData.address}
                                                onChange={handleChange}
                                                className="w-full px-5 py-4 bg-gray-50 border-4 border-black rounded-2xl font-bold focus:outline-none focus:bg-neon-yellow transition-all shadow-[4px_4px_0px_#000] resize-none"
                                            />
                                        </div>
                                        <div className="grid grid-cols-2 lg:grid-cols-3 gap-6">
                                            <div>
                                                <label className="block text-black text-[10px] font-black uppercase mb-2 ml-1">City</label>
                                                <input
                                                    type="text"
                                                    name="city"
                                                    required
                                                    value={formData.city}
                                                    onChange={handleChange}
                                                    className="w-full px-5 py-4 bg-gray-50 border-4 border-black rounded-2xl font-bold focus:outline-none focus:bg-neon-yellow transition-all shadow-[4px_4px_0px_#000]"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-black text-[10px] font-black uppercase mb-2 ml-1">State</label>
                                                <input
                                                    type="text"
                                                    name="state"
                                                    required
                                                    value={formData.state}
                                                    onChange={handleChange}
                                                    className="w-full px-5 py-4 bg-gray-50 border-4 border-black rounded-2xl font-bold focus:outline-none focus:bg-neon-yellow transition-all shadow-[4px_4px_0px_#000]"
                                                />
                                            </div>
                                            <div className="col-span-2 lg:col-span-1">
                                                <label className="block text-black text-[10px] font-black uppercase mb-2 ml-1">Pincode</label>
                                                <input
                                                    type="text"
                                                    name="pincode"
                                                    required
                                                    value={formData.pincode}
                                                    onChange={handleChange}
                                                    className="w-full px-5 py-4 bg-gray-50 border-4 border-black rounded-2xl font-bold focus:outline-none focus:bg-neon-yellow transition-all shadow-[4px_4px_0px_#000]"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex flex-col justify-center md:flex-row items-center gap-6 pt-4">
                                    <button
                                        type="submit"
                                        disabled={updating || uploadingImage}
                                        className="w-full md:w-auto bg-black text-neon-yellow border-4 border-black font-black uppercase text-2xl px-12 py-6 rounded-2xl shadow-[8px_8px_0px_#DFFF00] hover:-translate-y-1 hover:shadow-[12px_12px_0px_#DFFF00] active:translate-y-1 active:shadow-[4px_4px_0px_#DFFF00] transition-all disabled:opacity-50 flex items-center justify-center gap-4 group"
                                    >
                                        {updating ? (
                                            <>
                                                <AiOutlineLoading3Quarters className="animate-spin" />
                                                Updating...
                                            </>
                                        ) : (
                                            <>
                                                Save Changes
                                            </>
                                        )}
                                    </button>
                                    <button
                                        type="button"
                                        className="w-full md:w-auto bg-white text-black border-4 border-black font-black uppercase text-2xl px-12 py-6 rounded-2xl shadow-[8px_8px_0px_#DFFF00] hover:-translate-y-1 hover:shadow-[12px_12px_0px_#DFFF00] active:translate-y-1 active:shadow-[4px_4px_0px_#DFFF00] transition-all disabled:opacity-50 flex items-center justify-center gap-4 group"
                                        onClick={() => router.push('/dashboard')}
                                    >
                                        cancel
                                    </button>
                                </div>
                            </form>
                        </div>
                    </main>
                </div>
            </div>

            {/* Change Password Modal */}
            {isChangePasswordOpen && (
                <div className="fixed inset-0 z-100 flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setIsChangePasswordOpen(false)}></div>
                    <div className="bg-white border-4 border-black rounded-4xl w-full max-w-lg p-8 sm:p-10 shadow-[16px_16px_0px_#000] relative z-10 animate-in fade-in zoom-in duration-300">
                        <button
                            onClick={() => setIsChangePasswordOpen(false)}
                            className="absolute top-6 right-6 text-2xl hover:rotate-90 transition-transform text-black"
                        >
                            <FiX />
                        </button>

                        <div className="text-center mb-8">
                            <h2 className="text-3xl font-black uppercase tracking-tighter text-black">Change Password</h2>
                            <p className="text-gray-500 font-bold uppercase text-xs mt-1">Direct Security Update</p>
                        </div>

                        {changeError && (
                            <div className="bg-white border-2 border-red-500 text-black px-4 py-3 mb-6 shadow-[4px_4px_0px_#ef4444] font-bold text-sm">
                                ⚠️ {changeError}
                            </div>
                        )}

                        {changeStep === 'send' && (
                            <div className="space-y-6">
                                <div className="bg-gray-100 p-6 border-2 border-black rounded-2xl">
                                    <p className="text-xs font-black uppercase mb-1 text-black">A verification OTP will be sent to:</p>
                                    <p className="text-xl font-black text-black break-all">{formData.email}</p>
                                </div>
                                <button
                                    onClick={handleSendChangeOtp}
                                    disabled={changeLoading}
                                    className="w-full bg-black text-neon-yellow border-2 border-black font-black uppercase py-4 rounded-xl shadow-[6px_6px_0px_#DFFF00] hover:-translate-y-1 transition-all disabled:opacity-50 flex justify-center items-center gap-3"
                                >
                                    {changeLoading ? <AiOutlineLoading3Quarters className="animate-spin text-neon-yellow" /> : 'Send OTP to Email'}
                                </button>
                            </div>
                        )}

                        {changeStep === 'otp' && (
                            <div className="space-y-6">
                                <div>
                                    <label className="block text-[10px] font-black uppercase mb-1 ml-1 text-black">6-Digit OTP</label>
                                    <input
                                        type="text"
                                        name="otp"
                                        required
                                        maxLength="6"
                                        value={changeFormData.otp}
                                        onChange={(e) => setChangeFormData({ ...changeFormData, otp: e.target.value })}
                                        className="w-full px-5 py-4 bg-gray-50 border-4 border-black rounded-2xl font-black text-center text-3xl tracking-[10px] text-black focus:outline-none focus:bg-neon-yellow shadow-[4px_4px_0px_#000]"
                                        placeholder="000000"
                                    />
                                </div>
                                <button
                                    onClick={handleVerifyChangeOtp}
                                    disabled={changeLoading}
                                    className="w-full bg-black text-neon-yellow border-2 border-black font-black uppercase py-4 rounded-xl shadow-[6px_6px_0px_#DFFF00] hover:-translate-y-1 transition-all disabled:opacity-50 flex justify-center items-center gap-3"
                                >
                                    {changeLoading ? <AiOutlineLoading3Quarters className="animate-spin text-neon-yellow" /> : 'Verify OTP →'}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setChangeStep('send')}
                                    className="w-full text-center text-[10px] font-black uppercase underline decoration-2 hover:text-gray-500 text-black"
                                >
                                    Resend OTP
                                </button>
                            </div>
                        )}

                        {changeStep === 'password' && (
                            <form onSubmit={handleChangePassword} className="space-y-5">
                                <div>
                                    <label className="block text-[10px] font-black uppercase mb-1 ml-1 text-black">New Password</label>
                                    <div className="relative">
                                        <input
                                            type={showChangePassword ? 'text' : 'password'}
                                            name="newPassword"
                                            required
                                            value={changeFormData.newPassword}
                                            onChange={(e) => setChangeFormData({ ...changeFormData, newPassword: e.target.value })}
                                            className="w-full px-5 py-4 bg-gray-50 border-4 border-black rounded-2xl font-bold text-black focus:outline-none focus:bg-neon-yellow shadow-[4px_4px_0px_#000]"
                                            placeholder="••••••••"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowChangePassword(!showChangePassword)}
                                            className="absolute right-5 top-1/2 -translate-y-1/2 text-xl text-black"
                                        >
                                            {showChangePassword ? <FiEyeOff /> : <FiEye />}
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
                                            type={showConfirmChangePassword ? 'text' : 'password'}
                                            name="confirmPassword"
                                            required
                                            value={changeFormData.confirmPassword}
                                            onChange={(e) => setChangeFormData({ ...changeFormData, confirmPassword: e.target.value })}
                                            className="w-full px-5 py-4 bg-gray-50 border-4 border-black rounded-2xl font-bold text-black focus:outline-none focus:bg-neon-yellow shadow-[4px_4px_0px_#000]"
                                            placeholder="••••••••"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowConfirmChangePassword(!showConfirmChangePassword)}
                                            className="absolute right-5 top-1/2 -translate-y-1/2 text-xl text-black"
                                        >
                                            {showConfirmChangePassword ? <FiEyeOff /> : <FiEye />}
                                        </button>
                                    </div>
                                </div>
                                <button
                                    type="submit"
                                    disabled={changeLoading}
                                    className="w-full bg-neon-yellow text-black border-4 border-black font-black uppercase py-5 rounded-2xl shadow-[6px_6px_0px_#000] hover:-translate-y-1 transition-all disabled:opacity-50 flex justify-center items-center gap-3 mt-4"
                                >
                                    {changeLoading ? <AiOutlineLoading3Quarters className="animate-spin" /> : 'Confirm Update →'}
                                </button>
                            </form>
                        )}
                    </div>
                </div>
            )}
        </>
    );
}
