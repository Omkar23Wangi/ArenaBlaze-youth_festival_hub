import React, { useEffect, useState } from 'react';
import { useLoading } from '@/context/LoadingContext';

export default function TopLoader() {
    const { isLoading } = useLoading();
    const [width, setWidth] = useState(0);
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        let interval;
        if (isLoading) {
            setVisible(true);
            setWidth(20);
            interval = setInterval(() => {
                setWidth((prev) => {
                    if (prev >= 90) {
                        clearInterval(interval);
                        return 90;
                    }
                    return prev + 5;
                });
            }, 100);
        } else {
            setWidth(100);
            if (interval) clearInterval(interval);
            setTimeout(() => {
                setVisible(false);
                setTimeout(() => setWidth(0), 200);
            }, 300);
        }

        return () => {
            if (interval) clearInterval(interval);
        };
    }, [isLoading]);

    if (!visible && width === 0) return null;

    return (
        <div className="fixed top-0 left-0 z-[10000] w-full h-1 pointer-events-none bg-transparent">
            <div
                className="h-full bg-neon-yellow transition-all duration-300 ease-out shadow-[0px_0px_10px_#DFFF00]"
                style={{ width: `${width}%` }}
            />
        </div>
    );
}
