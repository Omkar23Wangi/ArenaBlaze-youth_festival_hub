import React, { useEffect, useState } from 'react';
import { FaCheckCircle, FaExclamationCircle, FaInfoCircle, FaTimes } from 'react-icons/fa';

const Toast = ({ message, type = 'success', onClose }) => {
    const [isExiting, setIsExiting] = useState(false);

    useEffect(() => {
        const timer = setTimeout(() => {
            handleClose();
        }, 3500);
        return () => clearTimeout(timer);
    }, []);

    const handleClose = () => {
        setIsExiting(true);
        setTimeout(onClose, 300);
    };

    const icons = {
        success: <FaCheckCircle className="text-neon-yellow" />,
        error: <FaExclamationCircle className="text-red-500" />,
        info: <FaInfoCircle className="text-blue-400" />
    };

    const colors = {
        success: 'border-neon-yellow',
        error: 'border-red-500',
        info: 'border-blue-400'
    };

    return (
        <div className={`
            pointer-events-auto
            flex items-center gap-4 px-6 py-4 bg-black text-white 
            border-l-8 ${colors[type]} rounded-xl shadow-[8px_8px_0px_#000]
            animate-slide-in transition-all duration-300
            min-w-[300px] max-w-md
            ${isExiting ? 'opacity-0 translate-x-12' : 'opacity-100 translate-x-0'}
        `}>
            <div className="text-2xl">
                {icons[type]}
            </div>
            <div className="flex-1">
                <p className="font-black uppercase tracking-tighter text-sm">
                    {type === 'success' ? 'Success' : type === 'error' ? 'Alert' : 'Notice'}
                </p>
                <p className="font-bold text-xs text-gray-300 uppercase leading-snug">
                    {message}
                </p>
            </div>
            <button
                onClick={handleClose}
                className="hover:text-neon-yellow transition-colors p-1"
            >
                <FaTimes />
            </button>
            <style jsx>{`
                @keyframes slide-in {
                    from { transform: translateX(100%); opacity: 0; }
                    to { transform: translateX(0); opacity: 1; }
                }
                .animate-slide-in {
                    animation: slide-in 0.3s cubic-bezier(0.16, 1, 0.3, 1);
                }
            `}</style>
        </div>
    );
};

export default Toast;
