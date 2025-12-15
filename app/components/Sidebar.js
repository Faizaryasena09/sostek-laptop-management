'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';

// --- ICONS (Tetap sama, styling class diatur di parent) ---
const HomeIcon = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
  </svg>
);

const LaptopIcon = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
  </svg>
);

const UsersIcon = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
  </svg>
);

const SettingsIcon = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
  </svg>
);

const KelasIcon = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 6.25278C12 6.25278 10.8333 4 8.5 4C5.5 4 3 6.5 3 9.5C3 12.5 8.5 18 12 20C15.5 18 21 12.5 21 9.5C21 6.5 18.5 4 15.5 4C13.1667 4 12 6.25278 12 6.25278Z" />
  </svg>
);

const LogoutIcon = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
  </svg>
);

const PendataanIcon = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
    </svg>
);

const ChartBarIcon = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>
);

const menuItems = [
  { href: '/dashboard', label: 'Overview', icon: HomeIcon },
  { href: '/dashboard/laptops', label: 'Laptops', icon: LaptopIcon },
  { href: '/dashboard/kelas', label: 'Kelas', icon: KelasIcon },
  { href: '/dashboard/pendataan', label: 'Pendataan', icon: PendataanIcon },
  { href: '/dashboard/laporan', label: 'Laporan', icon: ChartBarIcon },
  { href: '/dashboard/users', label: 'Users', icon: UsersIcon },
];

export default function Sidebar({ userName, userRole, setSidebarOpen }) {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    const res = await fetch('/api/logout');
    if (res.ok) {
      router.push('/');
    } else {
      alert('Logout failed.');
    }
  };

  const handleLinkClick = () => {
    if (window.innerWidth < 1024) { // lg breakpoint
      setSidebarOpen(false);
    }
  };

  const CloseIcon = ({ className }) => (
    <svg className={className} stroke="currentColor" fill="none" strokeWidth="2" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" xmlns="http://www.w3.org/2000/svg">
        <line x1="18" y1="6" x2="6" y2="18"></line>
        <line x1="6" y1="6" x2="18" y2="18"></line>
    </svg>
  );

  const filteredMenuItems = menuItems.filter(item => {
    const role = userRole ? userRole.toLowerCase() : '';
    if (role === 'admin') {
      return true;
    }
    if (role === 'petugas') {
      return item.href.includes('pendataan') || item.href.includes('laporan');
    }
    if (role === 'supervisor') {
      return item.href.includes('laporan');
    }
    return false;
  });

  return (
    // Ubah width ke w-64 atau w-60 agar ramping. Gunakan border-r yang sangat tipis.
    <aside className="h-screen w-60 bg-zinc-950 text-zinc-400 flex flex-col border-r border-zinc-800/60 font-sans">
      
      {/* HEADER: Minimalis, dengan tombol close di mobile */}
      <div className="h-16 flex items-center justify-between px-5 border-b border-zinc-800/60">
        <div className="flex items-center gap-3">
          {/* Logo lebih kecil dan elegan */}
          <div className="w-6 h-6 bg-white rounded flex items-center justify-center shadow-[0_0_10px_rgba(255,255,255,0.2)]">
            <span className="text-zinc-950 font-bold text-xs">LM</span>
          </div>
          <h2 className="text-sm font-semibold text-zinc-100 tracking-wide">Laptop Management</h2>
        </div>
        <button 
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-2 rounded-md text-zinc-400 hover:text-white hover:bg-zinc-800"
            aria-label="Close sidebar"
        >
            <CloseIcon className="w-6 h-6" />
        </button>
      </div>

      {/* MENU: Fokus pada typography dan spacing yang pas */}
      <nav className="flex-1 px-3 py-6 space-y-1 overflow-y-auto">
        <p className="px-3 text-[10px] font-bold text-zinc-600 uppercase tracking-widest mb-3">
          Main Menu
        </p>
        
        {filteredMenuItems.map((item) => {
          const isActive = item.href === '/dashboard' ? pathname === item.href : pathname.startsWith(item.href);
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={handleLinkClick}
              className={`group flex items-center gap-3 px-3 py-2 rounded-md text-[13px] font-medium transition-all duration-200 ease-in-out relative
                ${
                  isActive
                    ? 'text-white bg-zinc-900' // Aktif: Background gelap subtle + Text putih
                    : 'hover:text-zinc-200 hover:bg-zinc-900/50' // Inactive: Hover effect halus
                }`}
            >
              {/* Indikator Garis Kecil (Accent) saat Aktif - Opsional tapi elegan */}
              {isActive && (
                <span className="absolute left-0 top-1/2 -translate-y-1/2 h-4 w-0.5 bg-blue-500 rounded-r-full" />
              )}

              <Icon className={`w-4 h-4 transition-colors ${isActive ? 'text-white' : 'text-zinc-500 group-hover:text-zinc-300'}`} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* FOOTER: Profile & Logout yang compact */}
      <div className="p-3 border-t border-zinc-800/60">
        <div className="flex items-center justify-between p-2 rounded-lg bg-zinc-900/40 border border-zinc-800/50">
           <div className="flex items-center gap-2.5 overflow-hidden">
                <div className="w-8 h-8 rounded-full bg-zinc-800 flex items-center justify-center border border-zinc-700 text-zinc-300 text-xs font-medium">
                    {userName ? userName.charAt(0).toUpperCase() : 'U'}
                </div>
                <div className="flex flex-col truncate">
                    <span className="text-xs font-medium text-zinc-200 truncate max-w-[80px]">{userName || 'User'}</span>
                    <span className="text-[10px] text-zinc-500">{userRole}</span>
                </div>
           </div>
           
           <button 
             onClick={handleLogout}
             className="p-1.5 rounded-md text-zinc-500 hover:text-red-400 hover:bg-red-400/10 transition-colors"
             title="Logout"
           >
             <LogoutIcon className="w-4 h-4" />
           </button>
        </div>
      </div>

    </aside>
  );
}