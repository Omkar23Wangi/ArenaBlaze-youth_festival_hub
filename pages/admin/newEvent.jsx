import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/router';
import { useToast } from '@/context/ToastContext';
import Head from 'next/head';
import AdminHeader from '@/components/AdminHeader';
import AdminSidebar from '@/components/AdminSidebar';
import { FiX, FiUpload, FiPlus, FiTrash2 } from 'react-icons/fi';
import { AiOutlineLoading3Quarters } from 'react-icons/ai';
import { IoSparkles } from 'react-icons/io5';

export default function NewEvent() {
  const router = useRouter();
  const { showToast } = useToast();
  const fileInputRef = useRef(null);

  const [loading, setLoading] = useState(false);
  const [generatingAI, setGeneratingAI] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [imageFile, setImageFile] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
    category: 'Cultural',
    participationType: 'Both',
    maxParticipants: 1,
    minParticipants: 1,
    availableSeats: '',
    description: '',
    history: '',
    rules: [''],
    image: '',
    requiredFields: ['name', 'age', 'phoneNumber', 'rollNumber', 'department']
  });

  const handleGenerateAI = async () => {
    setGeneratingAI(true);
    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch('/api/admin/events/generate-ai', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        if (data.event) {
          const ev = data.event;
          setFormData({
            name: ev.name || '',
            category: ev.category || 'Cultural',
            participationType: ev.participationType || 'Both',
            minParticipants: ev.minParticipants || 1,
            maxParticipants: ev.maxParticipants || 1,
            availableSeats: ev.availableSeats !== undefined ? ev.availableSeats : '',
            description: ev.description || '',
            history: ev.history || '',
            rules: Array.isArray(ev.rules) && ev.rules.length > 0 ? ev.rules : [''],
            image: '',
            requiredFields: ['name', 'age', 'phoneNumber', 'rollNumber', 'department']
          });
          showToast(`✨ AI generated: "${ev.name}"!`, 'success');
        }
      } else {
        const err = await response.json();
        showToast(err.message || 'AI generation failed', 'error');
      }
    } catch (err) {
      console.error('AI event generation error:', err);
      showToast('Failed to generate AI event', 'error');
    } finally {
      setGeneratingAI(false);
    }
  };

  useEffect(() => {
    const token = localStorage.getItem('adminToken');
    if (!token) {
      router.push('/auth/login');
    }
  }, [router]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleRuleChange = (idx, value) => {
    const newRules = [...formData.rules];
    newRules[idx] = value;
    setFormData(prev => ({ ...prev, rules: newRules }));
  };

  const addRule = () => {
    setFormData(prev => ({ ...prev, rules: [...prev.rules, ''] }));
  };

  const removeRule = (idx) => {
    setFormData(prev => ({ ...prev, rules: prev.rules.filter((_, i) => i !== idx) }));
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
      console.warn('Cloudinary upload error:', err);
      // Fallback to base64 data URL
      return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result || '');
        reader.onerror = () => resolve('');
        reader.readAsDataURL(file);
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      let imageUrl = '';
      if (imageFile) {
        setUploadingImage(true);
        imageUrl = await uploadToCloudinary(imageFile);
        setUploadingImage(false);
      }

      const token = localStorage.getItem('adminToken');
      const response = await fetch('/api/admin/events/add', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          ...formData,
          image: imageUrl,
          rules: formData.rules.filter(r => typeof r === 'string' && r.trim() !== '')
        })
      });

      const data = await response.json();

      if (response.ok || response.status === 201) {
        showToast('Event created successfully!', 'success');
        router.push('/admin/events');
      } else {
        showToast(data.message || 'Failed to create event', 'error');
      }
    } catch (err) {
      showToast('Error creating event', 'error');
      console.error(err);
    } finally {
      setLoading(false);
      setUploadingImage(false);
    }
  };

  return (
    <>
      <Head>
        <title>Add New Event - Admin</title>
      </Head>
      <div className="min-h-screen flex flex-col bg-dark text-white font-sans">
        <AdminHeader />
        <div className="flex flex-1">
          <AdminSidebar />
          <main className="flex-1 p-6 md:p-10 bg-dark h-screen overflow-y-auto w-full">
            <div className="max-w-4xl mx-auto">
              <div className="mb-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h1 className="text-5xl font-black uppercase tracking-tighter text-white leading-none mb-2">
                    Add New <span className="text-neon-yellow">Event</span>
                  </h1>
                  <p className="text-gray-400 font-bold uppercase tracking-widest text-xs border-l-4 border-neon-yellow pl-4">
                    Configure a new event for the festival
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={handleGenerateAI}
                    disabled={generatingAI || loading}
                    className="bg-neon-yellow text-black font-black uppercase px-6 py-2.5 border-4 border-black rounded-xl shadow-[4px_4px_0px_#000] hover:-translate-y-1 active:translate-y-0 transition-all flex items-center gap-2 text-xs sm:text-sm disabled:opacity-50"
                  >
                    {generatingAI ? (
                      <>
                        <AiOutlineLoading3Quarters className="animate-spin text-base" />
                        Generating Event...
                      </>
                    ) : (
                      <>
                        <IoSparkles className="text-base text-black" />
                        AI Auto-Fill Event
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => router.back()}
                    className="bg-white text-black font-black uppercase px-6 py-2.5 border-4 border-black rounded-xl shadow-[4px_4px_0px_#000] hover:-translate-y-1 transition-all text-xs sm:text-sm"
                  >
                    Cancel
                  </button>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-8">
                {/* Basic Info */}
                <div className="bg-white rounded-3xl p-8 border-4 border-black shadow-[8px_8px_0px_#000] text-black">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b-4 border-black pb-4 mb-8 gap-4">
                    <h3 className="text-2xl font-black uppercase">Basic Information</h3>
                    <button
                      type="button"
                      onClick={handleGenerateAI}
                      disabled={generatingAI || loading}
                      className="bg-black text-neon-yellow px-4 py-2 rounded-xl border-2 border-black font-black uppercase text-xs flex items-center gap-2 hover:bg-neon-yellow hover:text-black transition-colors self-start sm:self-auto disabled:opacity-50"
                    >
                      {generatingAI ? (
                        <>
                          <AiOutlineLoading3Quarters className="animate-spin" />
                          AI Thinking...
                        </>
                      ) : (
                        <>
                          <IoSparkles />
                          Generate AI Event Idea
                        </>
                      )}
                    </button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="md:col-span-2">
                      <label className="block text-[10px] font-black uppercase mb-2 ml-1">Event Name</label>
                      <input
                        type="text"
                        name="name"
                        required
                        value={formData.name}
                        onChange={handleChange}
                        placeholder="ENTER EVENT NAME"
                        className="w-full px-5 py-4 bg-gray-50 border-4 border-black rounded-2xl font-black uppercase focus:outline-none focus:bg-neon-yellow transition-all shadow-[4px_4px_0px_#000]"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-black uppercase mb-2 ml-1">Category</label>
                      <select
                        name="category"
                        value={formData.category}
                        onChange={handleChange}
                        className="w-full px-5 py-4 bg-gray-50 border-4 border-black rounded-2xl font-black uppercase focus:outline-none focus:bg-neon-yellow transition-all shadow-[4px_4px_0px_#000]"
                      >
                        <option value="Cultural">Cultural</option>
                        <option value="Sports">Sports</option>
                        <option value="Art">Art</option>
                        <option value="Literary">Literary</option>
                        <option value="Video Games">Video Games</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[10px] font-black uppercase mb-2 ml-1">Participation Type</label>
                      <select
                        name="participationType"
                        value={formData.participationType}
                        onChange={handleChange}
                        className="w-full px-5 py-4 bg-gray-50 border-4 border-black rounded-2xl font-black uppercase focus:outline-none focus:bg-neon-yellow transition-all shadow-[4px_4px_0px_#000]"
                      >
                        <option value="Solo">Solo Only</option>
                        <option value="Group">Group Only</option>
                        <option value="Both">Both</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[10px] font-black uppercase mb-2 ml-1">Min Participants</label>
                      <input
                        type="number"
                        name="minParticipants"
                        min="1"
                        required
                        value={formData.minParticipants}
                        onChange={handleChange}
                        className="w-full px-5 py-4 bg-gray-50 border-4 border-black rounded-2xl font-black focus:outline-none focus:bg-neon-yellow transition-all shadow-[4px_4px_0px_#000]"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-black uppercase mb-2 ml-1">Max Participants</label>
                      <input
                        type="number"
                        name="maxParticipants"
                        min="1"
                        required
                        value={formData.maxParticipants}
                        onChange={handleChange}
                        className="w-full px-5 py-4 bg-gray-50 border-4 border-black rounded-2xl font-black focus:outline-none focus:bg-neon-yellow transition-all shadow-[4px_4px_0px_#000]"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-black uppercase mb-2 ml-1">Available Seats (Optional)</label>
                      <input
                        type="number"
                        name="availableSeats"
                        min="0"
                        placeholder="Unlimited if blank"
                        value={formData.availableSeats}
                        onChange={handleChange}
                        className="w-full px-5 py-4 bg-gray-50 border-4 border-black rounded-2xl font-black focus:outline-none focus:bg-neon-yellow transition-all shadow-[4px_4px_0px_#000]"
                      />
                    </div>
                  </div>
                </div>

                {}
                <div className="bg-white rounded-3xl p-8 border-4 border-black shadow-[8px_8px_0px_#000] text-black">
                  <h3 className="text-2xl font-black uppercase mb-8 border-b-4 border-black pb-4">Details & Media</h3>
                  <div className="space-y-8">
                    <div>
                      <label className="block text-[10px] font-black uppercase mb-2 ml-1">Description</label>
                      <textarea
                        name="description"
                        rows="4"
                        required
                        value={formData.description}
                        onChange={handleChange}
                        placeholder="DESCRIBE THE EVENT..."
                        className="w-full px-5 py-4 bg-gray-50 border-4 border-black rounded-2xl font-bold uppercase focus:outline-none focus:bg-neon-yellow transition-all shadow-[4px_4px_0px_#000] resize-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-black uppercase mb-2 ml-1">Event History (Optional)</label>
                      <textarea
                        name="history"
                        rows="3"
                        value={formData.history}
                        onChange={handleChange}
                        placeholder="BRIEF HISTORY OF THE EVENT..."
                        className="w-full px-5 py-4 bg-gray-50 border-4 border-black rounded-2xl font-bold uppercase focus:outline-none focus:bg-neon-yellow transition-all shadow-[4px_4px_0px_#000] resize-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-black uppercase mb-2 ml-1">Event Image</label>
                      <div
                        onClick={() => fileInputRef.current?.click()}
                        className="w-full h-64 border-4 border-dashed border-black rounded-3xl flex flex-col items-center justify-center cursor-pointer hover:bg-neon-yellow/10 transition-all overflow-hidden relative"
                      >
                        {previewUrl ? (
                          <img src={previewUrl} alt="Preview" className="w-full h-full object-cover" />
                        ) : (
                          <div className="flex flex-col items-center gap-4">
                            <FiUpload className="text-4xl" />
                            <span className="font-black uppercase">Click to Upload Image</span>
                          </div>
                        )}
                        {previewUrl && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setPreviewUrl(null);
                              setImageFile(null);
                            }}
                            className="absolute top-4 right-4 bg-red-500 text-white p-2 rounded-full border-2 border-black shadow-[2px_2px_0px_#000] hover:scale-110 transition-transform"
                          >
                            <FiX />
                          </button>
                        )}
                      </div>
                      <input
                        type="file"
                        ref={fileInputRef}
                        onChange={(e) => {
                          const file = e.target.files[0];
                          if (file) {
                            setImageFile(file);
                            setPreviewUrl(URL.createObjectURL(file));
                          }
                        }}
                        className="hidden"
                        accept="image/*"
                      />
                    </div>
                  </div>
                </div>

                {}
                <div className="bg-white rounded-3xl p-8 border-4 border-black shadow-[8px_8px_0px_#000] text-black">
                  <div className="flex justify-between items-center mb-8 border-b-4 border-black pb-4">
                    <h3 className="text-2xl font-black uppercase">Rules & Regulations</h3>
                    <button
                      type="button"
                      onClick={addRule}
                      className="bg-black text-neon-yellow px-4 py-2 rounded-xl border-2 border-black font-black uppercase text-xs flex items-center gap-2 hover:bg-neon-yellow hover:text-black transition-colors"
                    >
                      <FiPlus /> Add Rule
                    </button>
                  </div>
                  <div className="space-y-4">
                    {formData.rules.map((rule, idx) => (
                      <div key={idx} className="flex gap-4">
                        <input
                          type="text"
                          value={rule}
                          onChange={(e) => handleRuleChange(idx, e.target.value)}
                          placeholder={`RULE #${idx + 1}`}
                          className="flex-1 px-5 py-4 bg-gray-50 border-4 border-black rounded-2xl font-bold uppercase focus:outline-none focus:bg-neon-yellow transition-all shadow-[4px_4px_0px_#000]"
                        />
                        {formData.rules.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeRule(idx)}
                            className="bg-red-500 text-black p-4 rounded-2xl border-4 border-black shadow-[4px_4px_0px_#000] hover:-translate-y-1 transition-all"
                          >
                            <FiTrash2 />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex gap-6 pt-10 pb-20">
                  <button
                    type="submit"
                    disabled={loading || uploadingImage}
                    className="flex-1 bg-neon-yellow text-black border-4 border-black font-black uppercase text-3xl py-6 rounded-2xl shadow-[10px_10px_0px_#fff] hover:-translate-y-2 hover:shadow-[15px_15px_0px_#fff] active:translate-y-1 transition-all disabled:opacity-50 flex items-center justify-center gap-4"
                  >
                    {loading || uploadingImage ? (
                      <>
                        <AiOutlineLoading3Quarters className="animate-spin" />
                        {uploadingImage ? 'UPLOADING IMAGE...' : 'CREATING EVENT...'}
                      </>
                    ) : (
                      'CONFIRM'
                    )}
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