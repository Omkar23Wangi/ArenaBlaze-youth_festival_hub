import React from 'react';
import { FaTrashAlt, FaExclamationTriangle } from 'react-icons/fa';

const ConfirmModal = ({ isOpen, title, message, onConfirm, onCancel, confirmText = "Delete", cancelText = "Cancel" }) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-[10000] p-4 backdrop-blur-sm animate-fade-in">
            <div className="bg-white rounded-[2rem] border-4 border-black p-8 max-w-md w-full relative shadow-[16px_16px_0px_#000] animate-pop-in">
                <div className="flex flex-col items-center text-center">
                    <div className="w-20 h-20 bg-red-100 text-red-500 rounded-full flex items-center justify-center text-4xl mb-6 border-4 border-black shadow-[4px_4px_0px_#000]">
                        <FaExclamationTriangle />
                    </div>

                    <h3 className="text-3xl font-black uppercase tracking-tighter mb-2">{title || "Are you sure?"}</h3>
                    <p className="font-bold text-gray-500 uppercase text-sm mb-8 leading-relaxed">
                        {message || "This action cannot be undone. Please confirm to proceed."}
                    </p>

                    <div className="flex gap-4 w-full">
                        <button
                            onClick={onCancel}
                            className="flex-1 bg-white hover:bg-gray-100 text-black font-black uppercase py-4 border-4 border-black rounded-xl shadow-[4px_4px_0px_#000] transition-all active:translate-y-1 active:shadow-none"
                        >
                            {cancelText}
                        </button>
                        <button
                            onClick={onConfirm}
                            className="flex-1 bg-red-500 hover:bg-red-600 text-white font-black uppercase py-4 border-4 border-black rounded-xl shadow-[4px_4px_0px_#000] transition-all active:translate-y-1 active:shadow-none flex items-center justify-center gap-2"
                        >
                            <FaTrashAlt className="text-sm" />
                            {confirmText}
                        </button>
                    </div>
                </div>
            </div>
            <style jsx>{`
                @keyframes fade-in {
                    from { opacity: 0; }
                    to { opacity: 1; }
                }
                @keyframes pop-in {
                    from { transform: scale(0.9); opacity: 0; }
                    to { transform: scale(1); opacity: 1; }
                }
                .animate-fade-in {
                    animation: fade-in 0.2s ease-out;
                }
                .animate-pop-in {
                    animation: pop-in 0.3s cubic-bezier(0.16, 1, 0.3, 1);
                }
            `}</style>
        </div>
    );
};

export default ConfirmModal;
