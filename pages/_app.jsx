import Head from "next/head";
import "@/styles/globals.css";
import { ToastProvider } from "@/context/ToastContext";
import { NavProvider, useNav } from "@/context/NavContext";
import { LoadingProvider } from "@/context/LoadingContext";
import TopLoader from "@/components/TopLoader";

function AppContent({ Component, pageProps }) {
  const { isSidebarOpen } = useNav();

  return (
    <div className={`transition-all duration-300 ease-in-out min-h-screen flex flex-col ${isSidebarOpen ? 'lg:pl-[20vw] pl-[80vw]' : 'pl-0'}`}>
      <Head>
        <title>ArenaBlaze</title>
        <meta name="description" content="ArenaBlaze - The Ultimate Youth Festival Platform" />
        <meta name="color-scheme" content="dark" />
        <link rel="icon" href="/favicon.ico" />
      </Head>
      <TopLoader />
      <Component {...pageProps} />
    </div>
  );
}

export default function App({ Component, pageProps }) {
  return (
    <nav className="font-sans">
      <LoadingProvider>
        <NavProvider>
          <ToastProvider>
            <AppContent Component={Component} pageProps={pageProps} />
          </ToastProvider>
        </NavProvider>
      </LoadingProvider>
    </nav>
  );
}

