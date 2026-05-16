import React from 'react';

export const Skeleton = ({ className, variant = 'rect' }) => {
    const baseClasses = 'animate-shimmer rounded-lg mb-2';
    const variantClasses = variant === 'circle' ? 'rounded-full' : '';

    return (
        <div className={`${baseClasses} ${variantClasses} ${className}`} />
    );
};

export const EventCardSkeleton = () => (
    <div className="bg-white rounded-[2rem] border-4 border-black shadow-[8px_8px_0px_#000] overflow-hidden flex flex-col h-full animate-pulse">
        <div className="h-72 w-full bg-gray-200 border-b-4 border-black" />
        <div className="p-6 flex-1 flex flex-col justify-between">
            <div>
                <Skeleton className="h-8 w-3/4 mb-4" />
                <Skeleton className="h-4 w-full mb-2" />
                <Skeleton className="h-4 w-5/6 mb-6" />
            </div>
            <div className="space-y-4">
                <Skeleton className="h-6 w-full" />
                <Skeleton className="h-6 w-full" />
                <div className="pt-4">
                    <Skeleton className="h-14 w-full rounded-xl" />
                </div>
            </div>
        </div>
    </div>
);

export const StatCardSkeleton = () => (
    <div className="bg-white border-4 border-black rounded-3xl p-6 shadow-[8px_8px_0px_#e0e0e0] relative animate-pulse">
        <div className="absolute -top-4 -right-4 w-12 h-12 bg-gray-200 border-4 border-black rounded-2xl" />
        <Skeleton className="h-3 w-1/2 mb-2" />
        <Skeleton className="h-10 w-3/4 mb-2" />
        <Skeleton className="h-3 w-1/2" />
    </div>
);

export const TableRowSkeleton = () => (
    <tr className="animate-pulse">
        <td className="py-4">
            <Skeleton className="h-4 w-2/3 mb-1" />
            <Skeleton className="h-3 w-1/3" />
        </td>
        <td className="py-4">
            <Skeleton className="h-5 w-20" />
        </td>
        <td className="py-4">
            <Skeleton className="h-3 w-16" />
        </td>
    </tr>
);
