import { useEffect, useState } from 'react';
import { useToast } from '@/context/ToastContext';
import Head from 'next/head';
import { useRouter } from 'next/router';
import AdminHeader from '@/components/AdminHeader';
import AdminSidebar from '@/components/AdminSidebar';
import { formatDate, formatTime } from '@/utils/dateFormatter';
import { RiMenuSearchLine } from 'react-icons/ri';

export default function AdminEnrollments() {
    const router = useRouter();
    const { showToast } = useToast();
    const [enrollments, setEnrollments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [updatingId, setUpdatingId] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');

    const fetchEnrollments = async () => {
        const token = localStorage.getItem('adminToken');
        if (!token) {
            router.push('/auth/login');
            return;
        }
        try {
            const res = await fetch('/api/admin/enrollments', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await res.json();
            if (data.success) {
                setEnrollments(data.enrollments);
            }
        } catch (err) {

        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchEnrollments();
    }, [router]);

    const handleStatusChange = async (id, newStatus) => {
        if (newStatus === 'Scheduled' || newStatus === 'Reported') {
            router.push('/admin/registrations');
            return;
        }

        setUpdatingId(id);
        try {
            const token = localStorage.getItem('adminToken');
            const res = await fetch('/api/admin/enrollments', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ id, status: newStatus })
            });

            if (res.ok) {
                showToast('Status updated successfully', 'success');
                fetchEnrollments();
            } else {
                showToast('Failed to update status', 'error');
            }
        } catch (err) {

            showToast('Error updating status', 'error');
        } finally {
            setUpdatingId(null);
        }
    };

    return (
        <>
            <Head>
                <title>Events Enrolled - Admin</title>
            </Head>
            <div className="flex flex-col min-h-screen bg-dark font-sans text-white relativ">
                <AdminHeader />
                <div className="flex flex-1">
                    <AdminSidebar />
                    <main className="flex-1 p-6 md:p-10 relative overflow-hidden bg-dark h-screen overflow-y-auto w-full">
                        <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
                            <div>
                                <h1 className="text-5xl font-black uppercase tracking-tighter text-white">Enrollments</h1>
                                <p className="font-bold text-gray-400 uppercase">Management of specific participant bookings</p>
                            </div>
                            <div className="relative group max-w-md w-full text-black">
                                <span className="text-black absolute left-4 top-1/2 -translate-y-1/2 text-xl group-focus-within:text-neon-yellow transition-colors"><RiMenuSearchLine className='text-gray-500' /></span>
                                <input
                                    type="text"
                                    placeholder="Search events or users..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="w-full pl-12 pr-4 py-4 bg-white border-4 border-black rounded-2xl font-black uppercase tracking-tight focus:outline-none focus:shadow-[4px_4px_0px_#DFFF00] transition-all placeholder:text-gray-400"
                                />
                            </div>
                        </div>

                        {loading ? (
                            <div className="font-black text-xl uppercase">Loading enrollments...</div>
                        ) : (
                            <div className="bg-white border-4 border-black rounded-2xl shadow-[8px_8px_0px_#000] overflow-hidden">
                                <div className="overflow-x-auto w-full">
                                    <table className="w-full text-left font-bold uppercase text-sm whitespace-nowrap">
                                        <thead className="bg-neon-yellow border-b-4 border-black text-black">
                                            <tr>
                                                <th className="p-4 border-r-4 border-black text-center">User ID</th>
                                                <th className="p-4 border-r-4 border-black">Event / User</th>
                                                <th className="p-4 border-r-4 border-black">Team Details</th>
                                                <th className="p-4 border-r-4 border-black">Payment & Date</th>
                                                <th className="p-4 border-r-4 border-black text-center">Current Status</th>
                                                <th className="p-4">Action Status</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {enrollments
                                                .filter(enrollment =>
                                                    enrollment.eventName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                                                    enrollment.userName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                                                    enrollment.userId.toString().includes(searchQuery)
                                                )
                                                .map((enrollment) => {
                                                    let displayStatus = enrollment.status;
                                                    if (enrollment.scheduledDate) {
                                                        const eventDay = new Date(enrollment.scheduledDate);
                                                        eventDay.setHours(23, 59, 59, 999);
                                                        const preservedStatuses = ['1st Winner', '2nd Winner', '3rd Winner', 'Runner Up', 'Cancelled'];
                                                        if (new Date() > eventDay && !preservedStatuses.includes(enrollment.status)) {
                                                            displayStatus = 'Completed';
                                                        }
                                                    }
                                                    return (
                                                        <tr key={enrollment.id} className="text-black border-b-4 border-black hover:bg-gray-100 transition-colors">
                                                            <td className="p-4 border-r-4 border-black font-mono text-[10px] text-center">{enrollment.userId}</td>
                                                            <td className="p-4 border-r-4 border-black">
                                                                <div className="font-black text-xs">{enrollment.eventName}</div>
                                                                <div className="text-[10px] text-gray-500">{enrollment.userName} ({enrollment.participationType})</div>
                                                            </td>
                                                            <td className="p-4 border-r-4 border-black">
                                                                <div className="space-y-2">
                                                                    {enrollment.participants.map((p, idx) => (
                                                                        <div key={idx} className="text-[10px] bg-gray-100 p-2 border-2 border-black rounded relative group">
                                                                            <p><span className="font-black">Name:</span> {p.name}</p>
                                                                            <p><span className="font-black">Age:</span> {p.age}</p>
                                                                            <p><span className="font-black">Phone:</span> {p.phoneNumber}</p>
                                                                            {p.idProof && (
                                                                                <a href={p.idProof} target="_blank" rel="noopener noreferrer" className="inline-block mt-1 text-blue-600 underline font-black">View ID Proof →</a>
                                                                            )}
                                                                        </div>
                                                                    ))}
                                                                </div>
                                                            </td>
                                                            <td className="p-4 border-r-4 border-black">
                                                                <div className="flex flex-col gap-2">
                                                                    <span className={`px-2 py-1 border-2 border-black rounded-md text-[10px] w-fit ${enrollment.paymentStatus === 'Completed' ? 'bg-green-500 text-white' : enrollment.paymentStatus === 'Free' ? 'bg-gray-200' : 'bg-red-500 text-white'}`}>
                                                                        {enrollment.paymentStatus || 'Pending'}
                                                                    </span>
                                                                    <div className="text-[10px] font-black">{new Date(enrollment.createdAt).toLocaleDateString()}</div>
                                                                    {enrollment.paymentId && (
                                                                        <div className="text-[9px] text-blue-600">
                                                                            TxID: {enrollment.paymentId.razorpayPaymentId?.slice(0, 10)}
                                                                        </div>
                                                                    )}
                                                                </div>
                                                            </td>
                                                            <td className="p-4 border-r-4 border-black text-center">
                                                                <div className="flex flex-col items-center gap-2">
                                                                    <span className={`px-2 py-1 border-2 border-black rounded text-[10px] font-black ${displayStatus === 'Deleted' ? 'bg-red-500 text-white' : 'bg-black text-neon-yellow border-neon-yellow'}`}>
                                                                        {displayStatus}
                                                                    </span>
                                                                    {(enrollment.status === 'Scheduled' || enrollment.scheduledDate) && (
                                                                        <div className="text-[9px] font-bold text-gray-600 bg-gray-100 p-2 border-2 border-black rounded leading-tight w-full whitespace-normal">
                                                                            <div className="uppercase border-b border-black mb-1 pb-1">Schedule</div>
                                                                            <div className="truncate">📍 {enrollment.venue || 'TBA'}</div>
                                                                            <div>📅 {formatDate(enrollment.scheduledDate)}</div>
                                                                            <div>🕒 R: {formatTime(enrollment.reportingTime)}</div>
                                                                            <div>🕒 P: {formatTime(enrollment.scheduledTime)}</div>
                                                                        </div>
                                                                    )}
                                                                </div>
                                                            </td>
                                                            <td className="p-4">
                                                                <select
                                                                    value={displayStatus}
                                                                    onChange={(e) => handleStatusChange(enrollment.id, e.target.value)}
                                                                    disabled={displayStatus === 'Deleted' || updatingId === enrollment.id}
                                                                    className={`p-1 border-2 border-black rounded text-[10px] font-black w-full ${displayStatus === 'Deleted' || updatingId === enrollment.id ? 'opacity-50 cursor-not-allowed bg-gray-100' : ''}`}
                                                                >
                                                                    <option value="Pending">Pending</option>
                                                                    <option value="Approved">Approved</option>
                                                                    <option value="Scheduled">Scheduled</option>
                                                                    <option value="Reported">Reported</option>
                                                                    <option value="1st Winner">1st Winner</option>
                                                                    <option value="2nd Winner">2nd Winner</option>
                                                                    <option value="3rd Winner">3rd Winner</option>
                                                                    <option value="Runner Up">Runner Up</option>
                                                                    <option value="Cancelled">Cancelled</option>
                                                                    <option value="Completed">Completed</option>
                                                                    <option value="Deleted">Deleted</option>
                                                                </select>
                                                            </td>
                                                        </tr>
                                                    )
                                                })}
                                            {enrollments.length === 0 && (
                                                <tr>
                                                    <td colSpan="6" className="p-8 text-center text-xl font-black">No enrollments found.</td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}
                    </main>
                </div>
            </div>
        </>
    );
}
