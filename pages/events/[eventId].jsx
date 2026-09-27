
import { useRouter } from 'next/router';
import { useState, useEffect } from 'react';
import { useToast } from '@/context/ToastContext';
import Head from 'next/head';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Sidebar from '@/components/Sidebar';
import { generateEventPDF } from '@/utils/pdfGenerator';
import { formatDate } from '@/utils/dateFormatter';
import { AiOutlineLoading3Quarters } from 'react-icons/ai';

export default function EventDetails() {
    const router = useRouter();
    const { showToast } = useToast();
    const { eventId } = router.query;
    const [event, setEvent] = useState(null);
    const [user, setUser] = useState(null);
    const [settings, setSettings] = useState(null);
    const [showRegistration, setShowRegistration] = useState(false);
    const [participationType, setParticipationType] = useState('');
    const [participants, setParticipants] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        const token = localStorage.getItem('token');
        const userData = localStorage.getItem('user');
        if (!token || !userData) {
            router.push('/auth/login');
            return;
        }
        setUser(JSON.parse(userData));

        if (eventId) {
            fetchDynamicEvent(eventId);
        }
    }, [eventId, router]);

    const fetchDynamicEvent = async (id) => {
        try {
            const res = await fetch(`/api/events/details?id=${id}`);
            const data = await res.json();
            if (data.success) {
                setEvent(data.event);
                fetchSettings(id);
            } else {
                showToast('Event not found', 'error');
                router.push('/events');
            }
        } catch (error) {
            console.error('Error fetching dynamic event:', error);
        }
    };

    const fetchSettings = (id) => {
        fetch(`/api/events/settings/${id}`)
            .then(res => res.json())
            .then(data => {
                if (data.success) {
                    setSettings(data.settings);
                }
            });
    };

    const isRegistrationClosed = () => {
        if (!settings) return true; 
        if (!settings.isActive) return true;
        if (settings.availableSeats !== null && settings.availableSeats !== undefined && Number(settings.availableSeats) <= 0) return true;
        if (settings.lastDateForRegistration) {
            const lastDate = new Date(settings.lastDateForRegistration);
            const today = new Date();
            lastDate.setHours(23, 59, 59, 999);
            return today > lastDate;
        }
        return false;
    };

    const closed = isRegistrationClosed();

    const handleRegisterClick = (type) => {
        setParticipationType(type);
        setShowRegistration(true);

        const count = type === 'Solo' ? 1 : event.minParticipants;
        const initialParticipants = Array(count).fill(null).map(() => ({
            name: user.name || '',
            age: '',
            phoneNumber: user.phoneNumber || '',
            gender: '',
            idProof: null,
            idProofUrl: ''
        }));
        setParticipants(initialParticipants);
    };

    const handleParticipantChange = (index, field, value) => {
        const updated = [...participants];
        updated[index][field] = value;
        setParticipants(updated);
    };

    const handleAddParticipant = () => {
        if (participants.length < (event.maxParticipants || 8)) {
            setParticipants([...participants, { name: '', age: '', phoneNumber: '', gender: '', idProof: null, idProofUrl: '' }]);
        }
    };

    const handleRemoveParticipant = (index) => {
        const minP = participationType === 'Solo' ? 1 : (event.minParticipants || 1);
        if (participants.length > minP) {
            const updated = participants.filter((_, i) => i !== index);
            setParticipants(updated);
        }
    };

    const uploadToCloudinary = async (file) => {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('upload_preset', process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET || 'arenablaze');
        formData.append('folder', 'arenablaze');

        const response = await fetch(`https://api.cloudinary.com/v1_1/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || 'dgkinq01v'}/image/upload`, {
            method: 'POST',
            body: formData
        });

        if (!response.ok) throw new Error('Image upload failed');
        const data = await response.json();
        return data.secure_url;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const token = localStorage.getItem('token');

            const updatedParticipants = [...participants];
            for (let i = 0; i < updatedParticipants.length; i++) {
                if (updatedParticipants[i].idProof && !updatedParticipants[i].idProofUrl) {
                    const url = await uploadToCloudinary(updatedParticipants[i].idProof);
                    updatedParticipants[i].idProofUrl = url;
                    setParticipants([...updatedParticipants]);
                }
            }

            const orderRes = await fetch('/api/payments/create-order', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    eventId: event.id,
                    participationType
                })
            });
            const orderData = await orderRes.json();

            if (!orderData.success) {
                setError(orderData.message || 'Payment initialization failed');
                setLoading(false);
                return;
            }

            const completeRegistration = async (paymentData = null) => {
                const response = await fetch('/api/events/register', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        eventId: event.id,
                        eventName: event.name,
                        eventType: event.category,
                        participationType,
                        participants: updatedParticipants.map(p => ({
                            name: p.name,
                            age: parseInt(p.age),
                            phoneNumber: p.phoneNumber,
                            gender: p.gender,
                            idProof: p.idProofUrl
                        })),
                        paymentData
                    })
                });

                const data = await response.json();
                if (response.ok) {
                    showToast('Registration successful!', 'success');
                    await generateEventPDF(data.registration);
                    router.push('/dashboard/my-events');
                } else {
                    setError(data.message || 'Submission failed.');
                    setLoading(false);
                }
            };

            if (orderData.isFree) {
                await completeRegistration();
            } else {
                const options = {
                    key: 'rzp_test_SbpLyLPqJtWacX', 
                    amount: orderData.order.amount,
                    currency: orderData.order.currency || "INR",
                    name: "Arena Blaze",
                    description: `Registration for ${event.name}`,
                    order_id: orderData.order.id,
                    handler: async function (response) {
                        try {
                            await completeRegistration({
                                razorpayOrderId: response.razorpay_order_id,
                                razorpayPaymentId: response.razorpay_payment_id,
                                razorpaySignature: response.razorpay_signature,
                                amount: orderData.fee
                            });
                        } catch (err) {
                            setError('Payment verified but registration failed.');
                            setLoading(false);
                        }
                    },
                    prefill: {
                        name: user.name,
                        email: user.email,
                        contact: user.phoneNumber || ''
                    },
                    theme: {
                        color: "#DFFF00" 
                    }
                };
                const rzp = new window.Razorpay(options);
                rzp.on('payment.failed', function (response) {
                    setError('Payment failed: ' + response.error.description);
                    setLoading(false);
                });
                rzp.open();
            }
        } catch (err) {
            setError('Connection error: ' + err.message);
            setLoading(false);
        }
    };

    if (!event) return null;

    return (
        <>
            <Head>
                <title>{event.name} - Arena Blaze</title>
                <link rel="icon" href="/logo1.png" />
                <script src="https://checkout.razorpay.com/v1/checkout.js" async></script>
            </Head>
            <div className="flex flex-col min-h-screen bg-[#f8f9fa] font-sans text-black relative">
                <Header />
                <div className="flex flex-1 relative z-10 w-full overflow-y-auto">
                    <Sidebar className="hidden lg:block" />
                    <main className="flex-1 p-6 lg:p-10 relative overflow-hidden">
                        {}
                        <div className="absolute top-0 right-0 w-[150vw] md:w-[70vw] h-[150vh] bg-neon-yellow rounded-l-[100rem] z-0 transform translate-x-1/2 -translate-y-1/4 opacity-20 pointer-events-none"></div>

                        <button onClick={() => router.back()} className="relative z-10 bg-black text-white px-4 py-2 rounded-lg mb-8 shadow-[4px_4px_0px_#000]">← Return</button>

                        {!showRegistration ? (
                            <div className="relative z-10 max-w-5xl mx-auto">
                                <div className="bg-white rounded-4xl border-4 border-black shadow-[12px_12px_0px_#000] overflow-hidden">
                                    <div className="bg-black p-10 text-white  flex flex-col justify-end">
                                        <h1 className="text-5xl md:text-7xl font-black uppercase tracking-tighter">{event.name}</h1>
                                        <p className="text-neon-yellow font-black uppercase tracking-widest mt-4">Sector: {event.category}</p>
                                    </div>

                                    <div className="p-8 md:p-12 grid grid-cols-1 lg:grid-cols-3 gap-12 text-black">
                                        <div className="lg:col-span-2 space-y-8">
                                            {event.image && <img src={event.image} className="w-full border-4 border-black shadow-[8px_8px_0px_#000]" />}
                                            <section>
                                                <h2 className="text-3xl font-black uppercase mb-4 border-b-4 border-black inline-block">About</h2>
                                                <p className="text-lg font-bold text-gray-700">{event.description}</p>
                                            </section>
                                            <section>
                                                <h2 className="text-3xl font-black uppercase mb-4 border-b-4 border-black inline-block">Rules</h2>
                                                <ul className="space-y-2 font-bold uppercase text-sm list-disc pl-5">
                                                    {event.rules.map((rule, i) => <li key={i}>{rule}</li>)}
                                                </ul>
                                            </section>
                                        </div>

                                        <div className="space-y-6">
                                            {settings && (
                                                <div className="bg-white border-4 border-black p-6 shadow-[6px_6px_0px_#000] rounded-2xl">
                                                    <h3 className="font-black uppercase text-center border-b-2 border-black pb-2 mb-4">Details & Fees</h3>
                                                    <div className="space-y-2 text-sm font-bold uppercase">
                                                        <p>Date: <span className="text-gray-500">{settings.eventDate ? formatDate(settings.eventDate) : 'TBA'}</span></p>
                                                        <p>Fee: <span className="text-gray-500">₹{event.participationType === 'Both' && (!settings.allowedParticipationType || settings.allowedParticipationType === 'Both') ? `Solo: ${settings.soloFee || 'Free'} | Group: ${settings.groupFee || 'Free'}` : (settings.allowedParticipationType === 'Solo' ? `Solo: ${settings.soloFee || 'Free'}` : (settings.allowedParticipationType === 'Group' ? `Group: ${settings.groupFee || 'Free'}` : (settings.registrationFee || 'Free')))}</span></p>
                                                        <p>Available Seats: <span className={settings.availableSeats !== null && settings.availableSeats !== undefined && Number(settings.availableSeats) <= 5 ? "text-red-600 font-extrabold" : "text-gray-500"}>{settings.availableSeats !== null && settings.availableSeats !== undefined ? (Number(settings.availableSeats) > 0 ? settings.availableSeats : '0 (Seats Full)') : 'Unlimited'}</span></p>
                                                        <div className="flex flex-col gap-1">
                                                            <span className="text-black ">Prizes:</span>
                                                            <div className="text-gray-500 pl-4 border-l-2 border-neon-yellow mt-1">
                                                                {settings.winningPrizes?.length > 0 ? (
                                                                    settings.winningPrizes.map((prize, i) => <div key={i}>{prize}</div>)
                                                                ) : (
                                                                    settings.winningPrize ? (
                                                                        settings.winningPrize.split('|').map((p, i) => <div key={i}>{p.trim()}</div>)
                                                                    ) : 'TBA'
                                                                )}
                                                            </div>
                                                        </div>
                                                        {settings.place && <p>Venue: <span className="text-gray-500">{settings.place}</span></p>}
                                                        <p>Deadline: <span className="text-red-500">{settings.lastDateForRegistration ? formatDate(settings.lastDateForRegistration) : 'TBA'}</span></p>
                                                    </div>
                                                </div>
                                            )}

                                            <div className="bg-gray-100 border-4 border-black p-6 shadow-[6px_6px_0px_#000] rounded-2xl">
                                                <h3 className="font-black uppercase text-center border-b-2 border-black pb-2 mb-4">Requirements</h3>
                                                <p className="text-sm font-bold uppercase">Format: <span className="text-neon-yellow bg-black px-2">{settings?.allowedParticipationType && settings.allowedParticipationType !== 'Both' && event.participationType === 'Both' ? settings.allowedParticipationType : event.participationType}</span></p>
                                                {event.minParticipants && <p className="text-sm font-bold uppercase mt-2">Team Size: {event.minParticipants}-{event.maxParticipants}</p>}
                                            </div>

                                            <div className="bg-neon-yellow border-4 border-black p-6 shadow-[6px_6px_0px_#000] rounded-2xl">
                                                {closed ? (
                                                    <div className="text-center font-black uppercase text-xl text-black">
                                                        Registration Closed
                                                    </div>
                                                ) : event.participationType === 'Both' && (!settings?.allowedParticipationType || settings?.allowedParticipationType === 'Both') ? (
                                                    <div className="space-y-4">
                                                        <button onClick={() => handleRegisterClick('Solo')} className="w-full bg-black text-neon-yellow font-black uppercase py-4 border-4 border-black shadow-[4px_4px_0px_#000] hover:-translate-y-1 hover:shadow-[6px_6px_0px_#000] transition-all">
                                                            Register Solo
                                                        </button>
                                                        <button onClick={() => handleRegisterClick('Group')} className="w-full bg-white text-black font-black uppercase py-4 border-4 border-black shadow-[4px_4px_0px_#000] hover:-translate-y-1 hover:shadow-[6px_6px_0px_#000] transition-all">
                                                            Register Team
                                                        </button>
                                                    </div>
                                                ) : (
                                                    <button onClick={() => handleRegisterClick(settings?.allowedParticipationType && event.participationType === 'Both' ? (settings.allowedParticipationType === 'Group' ? 'Group' : (settings.allowedParticipationType === 'Solo' ? 'Solo' : event.participationType)) : event.participationType)} className="w-full bg-black text-neon-yellow font-black uppercase py-4 border-4 border-black shadow-[4px_4px_0px_#000] hover:-translate-y-1 hover:shadow-[6px_6px_0px_#000] transition-all">
                                                        Register Now
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="relative z-10 max-w-4xl mx-auto text-black">
                                <div className="bg-white rounded-4xl border-4 border-black shadow-[12px_12px_0px_#000] p-8">
                                    <h2 className="text-3xl font-black uppercase mb-8 underline decoration-neon-yellow decoration-8">Registration</h2>
                                    {error && <div className="bg-red-100 border-2 border-red-500 p-4 mb-6 font-bold">{error}</div>}

                                    <form onSubmit={handleSubmit} className="space-y-8">
                                        {participants.map((p, i) => (
                                            <div key={i} className="border-4 border-black p-6 rounded-2xl bg-gray-50 relative">
                                                <div className="flex justify-between items-center mb-4 pb-2 border-b-2 border-black">
                                                    <h3 className="text-xl font-black uppercase">Participant {i + 1}</h3>
                                                    {participationType !== 'Solo' && participants.length > (event.minParticipants || 1) && (
                                                        <button type="button" onClick={() => handleRemoveParticipant(i)} className="bg-red-500 text-white font-black uppercase px-3 py-1 border-2 border-black rounded shadow-[2px_2px_0px_#000] text-sm hover:-translate-y-0.5 transition-all">Remove</button>
                                                    )}
                                                </div>
                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                    <input type="text" placeholder="Name" value={p.name} onChange={e => handleParticipantChange(i, 'name', e.target.value)} className="p-3 border-2 border-black rounded font-bold uppercase" required />
                                                    <input type="number" placeholder="Age" value={p.age} onChange={e => handleParticipantChange(i, 'age', e.target.value)} className="p-3 border-2 border-black rounded font-bold uppercase" required />
                                                    <select value={p.gender} onChange={e => handleParticipantChange(i, 'gender', e.target.value)} className="p-3 border-2 border-black rounded font-bold uppercase" required>
                                                        <option value="">Select Gender</option>
                                                        <option value="Male">Male</option>
                                                        <option value="Female">Female</option>
                                                        <option value="Other">Other</option>
                                                    </select>
                                                    <input type="tel" placeholder="Phone" maxLength={10} value={p.phoneNumber} onChange={e => handleParticipantChange(i, 'phoneNumber', e.target.value)} className="p-3 border-2 border-black rounded font-bold uppercase" required />
                                                    <input type="file" accept="image/*" onChange={e => handleParticipantChange(i, 'idProof', e.target.files[0])} className="p-3 border-2 border-black rounded font-bold uppercase text-xs col-span-1 md:col-span-2" required={!p.idProofUrl} />
                                                </div>
                                            </div>
                                        ))}

                                        {participationType !== 'Solo' && participants.length < (event.maxParticipants || 8) && (
                                            <button type="button" onClick={handleAddParticipant} className="w-full flex items-center justify-center gap-2 bg-white border-4 border-black border-dashed font-black uppercase py-4 rounded-xl hover:bg-gray-100 transition-colors">
                                                + Add Member
                                            </button>
                                        )}

                                        <div className="flex gap-4">
                                            <button type="button" disabled={loading} onClick={() => setShowRegistration(false)} className="flex-1 bg-white border-4 cursor-pointer border-black font-black uppercase py-4 rounded-xl shadow-[4px_4px_0px_#000] disabled:opacity-50">Cancel</button>
                                            <button type="submit" disabled={loading} className="flex-2 bg-neon-yellow border-4 cursor-pointer border-black font-black uppercase py-4 rounded-xl shadow-[4px_4px_0px_#000] flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed">
                                                {loading ? (
                                                    <>
                                                        <AiOutlineLoading3Quarters className="animate-spin text-lg" />
                                                        Processing...
                                                    </>
                                                ) : (
                                                    'Complete Registration'
                                                )}
                                            </button>
                                        </div>
                                        <p className='text-xs font-bold uppercase tracking-wider text-red-500'>*Please check your email for the payment details. Once the payment is completed, it will not be refunded or reclaimed, even if the event registration is deleted by you.
                                        </p>
                                    </form>
                                </div>
                            </div>
                        )}
                    </main>
                </div>
                <Footer />
            </div>
        </>
    );
}
