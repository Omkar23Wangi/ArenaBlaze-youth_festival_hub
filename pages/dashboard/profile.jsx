import { useState, useRef, useEffect } from 'react';
import Header from '@/components/Header';
import Sidebar from '@/components/Sidebar';
import { useToast } from '@/context/ToastContext';
import { useRouter } from 'next/router';
import Head from 'next/head';
import { FiX } from 'react-icons/fi';
import { AiOutlineLoading3Quarters } from 'react-icons/ai';
import { FaUser } from "react-icons/fa";
import { FaLocationDot } from "react-icons/fa6";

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
            <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center text-white">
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
        </>
    );
}
