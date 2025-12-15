'use client';

import { useState, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import Sidebar from '@/app/components/Sidebar';

const HamburgerIcon = ({ className }) => (
    <svg className={className} stroke="currentColor" fill="none" strokeWidth="2" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" xmlns="http://www.w3.org/2000/svg">
        <line x1="3" y1="12" x2="21" y2="12"></line>
        <line x1="3" y1="6" x2="21" y2="6"></line>
        <line x1="3" y1="18" x2="21" y2="18"></line>
    </svg>
);

export default function DashboardClientLayout({ userName, userRole, children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const role = userRole.toLowerCase();
    if (role === 'petugas') {
      if (pathname !== '/dashboard/pendataan' && pathname !== '/dashboard/laporan') {
        router.push('/dashboard/pendataan');
      }
    } else if (role === 'supervisor') {
      if (pathname !== '/dashboard/laporan') {
        router.push('/dashboard/laporan');
      }
    }
  }, [pathname, userRole, router]);

  return (
    <div className="relative flex h-screen bg-zinc-900/95">
      <div className={`fixed inset-y-0 left-0 z-30 transition-transform duration-300 ease-in-out transform ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:relative lg:translate-x-0`}>
        <Sidebar userName={userName} userRole={userRole} setSidebarOpen={setSidebarOpen} />
      </div>
      
      <main className="flex-1 flex flex-col overflow-auto">
        <div className="lg:hidden flex items-center justify-between p-4 border-b border-zinc-800/60">
            <button 
                onClick={() => setSidebarOpen(true)}
                className="p-2 rounded-md text-zinc-400 hover:text-white hover:bg-zinc-800"
                aria-label="Open sidebar"
            >
                <HamburgerIcon className="w-6 h-6" />
            </button>
            <div className="text-sm font-semibold text-zinc-100">
                Admin Panel
            </div>
        </div>
        <div className="flex-1">
            {children}
        </div>
      </main>

      {/* Overlay for mobile */}
      {sidebarOpen && (
        <div 
          className="lg:hidden fixed inset-0 bg-black/60 z-20"
          onClick={() => setSidebarOpen(false)}
        ></div>
      )}
    </div>
  );
}
