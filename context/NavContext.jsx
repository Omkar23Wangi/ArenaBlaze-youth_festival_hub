import { createContext, useContext, useState, useEffect } from 'react';
import { useRouter } from 'next/router';

const NavContext = createContext();

export const NavProvider = ({ children }) => {
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const router = useRouter();

    const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);
    const closeSidebar = () => setIsSidebarOpen(false);
    useEffect(() => {
        closeSidebar();
    }, [router.pathname]);

    return (
        <NavContext.Provider value={{ isSidebarOpen, toggleSidebar, closeSidebar }}>
            {children}
        </NavContext.Provider>
    );
};

export const useNav = () => useContext(NavContext);
