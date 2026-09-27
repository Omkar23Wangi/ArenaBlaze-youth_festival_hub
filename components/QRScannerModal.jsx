import { useEffect, useRef, useState } from 'react';
import { IoClose, IoCheckmarkCircle, IoPersonCircle, IoQrCode } from 'react-icons/io5';
import { FiCameraOff } from 'react-icons/fi';
import jsQR from 'jsqr';

export default function QRScannerModal({ onClose, onReported }) {
    const videoRef = useRef(null);
    const canvasRef = useRef(null);
    const streamRef = useRef(null);
    const animationFrameRef = useRef(null);

    const [scanState, setScanState] = useState('scanning'); // scanning | found | reporting | reported | error
    const [scannedData, setScannedData] = useState(null);
    const [errorMsg, setErrorMsg] = useState('');
    const [reporting, setReporting] = useState(false);

    const stopCamera = () => {
        if (animationFrameRef.current) {
            cancelAnimationFrame(animationFrameRef.current);
            animationFrameRef.current = null;
        }
        if (streamRef.current) {
            streamRef.current.getTracks().forEach(track => track.stop());
            streamRef.current = null;
        }
        if (videoRef.current) {
            videoRef.current.srcObject = null;
        }
    };

    const startCamera = async () => {
        stopCamera();
        setScanState('scanning');
        setErrorMsg('');

        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } }
            });

            streamRef.current = stream;

            if (videoRef.current) {
                videoRef.current.srcObject = stream;
                videoRef.current.setAttribute('playsinline', 'true');
                await videoRef.current.play().catch(() => { });
                animationFrameRef.current = requestAnimationFrame(tick);
            }
        } catch (err) {
            console.error('Camera access error:', err);
            setScanState('error');
            setErrorMsg('Camera access denied or unavailable. Please check permissions and try again.');
        }
    };

    const tick = () => {
        if (videoRef.current && videoRef.current.readyState === videoRef.current.HAVE_ENOUGH_DATA) {
            const canvas = canvasRef.current || document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            canvas.width = videoRef.current.videoWidth;
            canvas.height = videoRef.current.videoHeight;
            ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);

            const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
            const code = jsQR(imageData.data, imageData.width, imageData.height, {
                inversionAttempts: 'dontInvert'
            });

            if (code && code.data) {
                stopCamera();
                handleScanSuccess(code.data);
                return;
            }
        }
        animationFrameRef.current = requestAnimationFrame(tick);
    };

    useEffect(() => {
        startCamera();

        return () => {
            stopCamera();
        };
    }, []);

    const handleScanSuccess = (text) => {
        let parsed;
        try {
            parsed = JSON.parse(text);
        } catch {
            parsed = { regId: text };
        }

        setScanState('found');
        setScannedData(parsed);
    };

    const handleMarkReported = async () => {
        if (!scannedData?.regId) return;
        setReporting(true);
        setScanState('reporting');

        try {
            const token = localStorage.getItem('adminToken');
            const res = await fetch('/api/admin/registrations', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ id: scannedData.regId, status: 'Reported' })
            });

            if (res.ok) {
                stopCamera();
                if (onReported) onReported(scannedData.regId);
                onClose();
            } else {
                const data = await res.json();
                setScanState('error');
                setErrorMsg(data.message || 'Failed to update status.');
            }
        } catch (err) {
            setScanState('error');
            setErrorMsg('Network error. Please try again.');
        } finally {
            setReporting(false);
        }
    };

    const handleScanAgain = () => {
        setScannedData(null);
        startCamera();
    };

    const handleClose = () => {
        stopCamera();
        onClose();
    };

    const statusColor = (status) => {
        const map = {
            'VERIFIED': 'text-green-600 bg-green-50 border-green-400',
            'PENDING': 'text-yellow-700 bg-yellow-50 border-yellow-400'
        };
        return map[status] || 'text-gray-600 bg-gray-50 border-gray-400';
    };

    return (
        <div className="fixed inset-0 z-200 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-[#111] border-4 border-[#dfff00] rounded-4xl w-full max-w-lg shadow-[0_0_60px_#dfff0033] relative overflow-hidden">

                {/* Header */}
                <div className="bg-[#dfff00] px-6 py-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <IoQrCode className="text-black text-2xl" />
                        <div>
                            <h2 className="text-black font-black uppercase text-lg tracking-tighter leading-none">QR Scanner</h2>
                            <p className="text-black/70 font-bold uppercase text-xs">Arena Blaze Player Verification</p>
                        </div>
                    </div>
                    <button
                        onClick={handleClose}
                        className="w-9 h-9 bg-black rounded-xl flex items-center justify-center text-[#dfff00] hover:scale-110 transition-transform"
                    >
                        <IoClose size={20} />
                    </button>
                </div>

                <div className="p-6">

                    {/* Single React Video Viewport */}
                    {scanState === 'scanning' && (
                        <div className="space-y-4">
                            <p className="text-white/70 font-bold uppercase text-xs text-center mb-3">
                                Point camera at the QR code on player's receipt
                            </p>
                            <div className="relative rounded-2xl overflow-hidden border-4 border-[#dfff00]/40 bg-black aspect-square max-h-[340px] flex items-center justify-center mx-auto">
                                <video
                                    ref={videoRef}
                                    autoPlay
                                    playsInline
                                    muted
                                    className="w-full h-full object-cover"
                                />
                                <canvas ref={canvasRef} className="hidden" />

                                {/* Corner Accents */}
                                <div className="absolute top-3 left-3 w-8 h-8 border-t-4 border-l-4 border-[#dfff00] rounded-tl-md pointer-events-none z-10" />
                                <div className="absolute top-3 right-3 w-8 h-8 border-t-4 border-r-4 border-[#dfff00] rounded-tr-md pointer-events-none z-10" />
                                <div className="absolute bottom-3 left-3 w-8 h-8 border-b-4 border-l-4 border-[#dfff00] rounded-bl-md pointer-events-none z-10" />
                                <div className="absolute bottom-3 right-3 w-8 h-8 border-b-4 border-r-4 border-[#dfff00] rounded-br-md pointer-events-none z-10" />
                            </div>
                            <div className="flex items-center justify-center gap-2">
                                <span className="w-2 h-2 bg-[#dfff00] rounded-full animate-pulse" />
                                <span className="text-[#dfff00] font-black uppercase text-xs">Scanning live...</span>
                            </div>
                        </div>
                    )}

                    {/* FOUND STATE */}
                    {scanState === 'found' && scannedData && (
                        <div className="space-y-4">
                            <div className="flex items-center gap-3 mb-2">
                                <div className="w-12 h-12 bg-[#dfff00] rounded-2xl flex items-center justify-center">
                                    <IoPersonCircle className="text-black text-3xl" />
                                </div>
                                <div>
                                    <p className="text-[#dfff00] font-black uppercase text-xs">QR Scanned Successfully</p>
                                    <p className="text-white font-black uppercase text-lg leading-tight">{scannedData.user || scannedData.event || 'Player'}</p>
                                </div>
                            </div>

                            {/* Registration Info */}
                            <div className="bg-white/10 border-2 border-white/20 rounded-2xl p-4 space-y-2">
                                <div className="flex justify-between items-center border-b border-white/10 pb-2">
                                    <span className="text-white/60 font-bold uppercase text-xs">Registration ID</span>
                                    <span className="text-[#dfff00] font-black text-sm">#{scannedData.regId}</span>
                                </div>
                                <div className="flex justify-between items-center border-b border-white/10 pb-2">
                                    <span className="text-white/60 font-bold uppercase text-xs">Event</span>
                                    <span className="text-white font-black text-sm">{scannedData.event}</span>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="text-white/60 font-bold uppercase text-xs">Current Status</span>
                                    <span className="text-white font-black text-sm">{scannedData.status}</span>
                                </div>
                            </div>

                            {/* Participants Table */}
                            {scannedData.participants && scannedData.participants.length > 0 && (
                                <div className="space-y-2">
                                    <p className="text-[#dfff00] font-black uppercase text-xs">Players Squad</p>
                                    <div className="space-y-2">
                                        {scannedData.participants.map((p, i) => (
                                            <div key={i} className="bg-white/5 border border-white/20 rounded-xl p-3 flex items-center justify-between">
                                                <div>
                                                    <p className="text-white font-black uppercase text-sm">{p.name}</p>
                                                    <p className="text-white/60 font-bold uppercase text-xs">
                                                        Age: {p.age} &nbsp;|&nbsp; {p.gender} &nbsp;|&nbsp; 📞 {p.phone}
                                                    </p>
                                                </div>
                                                <span className={`px-2 py-1 rounded-lg border font-black uppercase text-xs ${statusColor(p.idProof)}`}>
                                                    {p.idProof}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Action Buttons */}
                            <div className="flex gap-3 mt-4">
                                <button
                                    onClick={handleScanAgain}
                                    className="flex-1 bg-white/10 border-2 border-white/30 text-white font-black uppercase text-xs py-4 rounded-xl hover:bg-white/20 transition-colors"
                                >
                                    Scan Again
                                </button>
                                <button
                                    onClick={handleMarkReported}
                                    disabled={reporting}
                                    className="flex-2 bg-[#dfff00] border-4 border-[#dfff00] text-black font-black uppercase text-sm py-4 rounded-xl shadow-[0_0_20px_#dfff0066] hover:scale-105 transition-all disabled:opacity-60 disabled:cursor-not-allowed"
                                >
                                    {reporting ? 'Reporting...' : '✅ Mark as Reported'}
                                </button>
                            </div>
                        </div>
                    )}

                    {/* REPORTING STATE */}
                    {scanState === 'reporting' && (
                        <div className="py-16 flex flex-col items-center gap-4">
                            <div className="w-16 h-16 border-8 border-[#dfff00] border-t-transparent rounded-full animate-spin" />
                            <p className="text-white font-black uppercase text-sm">Marking as Reported...</p>
                        </div>
                    )}

                    {/* REPORTED SUCCESS STATE */}
                    {scanState === 'reported' && (
                        <div className="py-10 flex flex-col items-center gap-5 text-center">
                            <div className="w-24 h-24 bg-[#dfff00] rounded-full flex items-center justify-center shadow-[0_0_40px_#dfff0088] animate-bounce">
                                <IoCheckmarkCircle className="text-black text-6xl" />
                            </div>
                            <div>
                                <p className="text-[#dfff00] font-black uppercase text-2xl">Reported!</p>
                                <p className="text-white/70 font-bold uppercase text-xs mt-1">
                                    {scannedData?.user} has been successfully marked as reported at the venue.
                                </p>
                            </div>
                            <div className="bg-white/5 border border-white/20 rounded-2xl p-4 w-full text-left space-y-1">
                                <p className="text-white/60 font-bold uppercase text-xs">Registration #{scannedData?.regId}</p>
                                <p className="text-white font-black uppercase text-sm">{scannedData?.event}</p>
                            </div>
                            <div className="flex gap-3 w-full">
                                <button
                                    onClick={handleScanAgain}
                                    className="flex-1 bg-white/10 border-2 border-white/30 text-white font-black uppercase text-xs py-4 rounded-xl hover:bg-white/20 transition-colors"
                                >
                                    Scan Another
                                </button>
                                <button
                                    onClick={handleClose}
                                    className="flex-1 bg-[#dfff00] text-black font-black uppercase text-xs py-4 rounded-xl"
                                >
                                    Done
                                </button>
                            </div>
                        </div>
                    )}

                    {/* ERROR STATE */}
                    {scanState === 'error' && (
                        <div className="py-10 flex flex-col items-center gap-4 text-center">
                            <div className="w-20 h-20 bg-red-500/20 border-4 border-red-500 rounded-full flex items-center justify-center">
                                <FiCameraOff className="text-red-400 text-4xl" />
                            </div>
                            <div>
                                <p className="text-red-400 font-black uppercase text-lg">Error</p>
                                <p className="text-white/70 font-bold text-xs mt-1 max-w-xs">{errorMsg}</p>
                            </div>
                            <div className="flex gap-3 w-full">
                                <button
                                    onClick={handleScanAgain}
                                    className="flex-1 bg-[#dfff00] text-black font-black uppercase text-sm py-4 rounded-xl hover:scale-105 transition-transform"
                                >
                                    Try Again
                                </button>
                                <button
                                    onClick={handleClose}
                                    className="flex-1 bg-white/10 border-2 border-white/30 text-white font-black uppercase text-xs py-4 rounded-xl"
                                >
                                    Close
                                </button>
                            </div>
                        </div>
                    )}

                </div>
            </div>
        </div>
    );
}
