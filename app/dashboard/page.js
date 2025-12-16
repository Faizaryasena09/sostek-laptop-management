'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

// --- ICONS ---
const LaptopIcon = () => (
  <svg className="h-6 w-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
);
const UsersIcon = () => (
  <svg className="h-6 w-6 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
);
const ClassIcon = () => (
  <svg className="h-6 w-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M12 14l9-5-9-5-9 5 9 5z" /><path d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l9-5-9-5-9 5 9 5zm0 0l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14zm-4 6v-7.5l4-2.222" /></svg>
);
const ArrowRightIcon = () => (
    <svg className="w-4 h-4 ml-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
);

// --- COMPONENTS ---

// Kartu Statistik Sederhana
const StatCard = ({ title, value, icon, colorClass }) => (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
        <div className="flex items-center justify-between">
            <div>
                <p className="text-sm font-medium text-gray-500">{title}</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
            </div>
            <div className={`p-3 rounded-lg ${colorClass} bg-opacity-10`}>
                {icon}
            </div>
        </div>
    </div>
);

export default function DashboardPage() {
  const [user, setUser] = useState(null);
  const [stats, setStats] = useState({ totalLaptops: 0, totalClasses: 0, activeUsers: 0 });
  const router = useRouter();
  const [greeting, setGreeting] = useState('Good Day');

  // Logic untuk sapaan waktu
  useEffect(() => {
    const hour = new Date().getHours();
    if (hour < 12) setGreeting('Good Morning');
    else if (hour < 18) setGreeting('Good Afternoon');
    else setGreeting('Good Evening');
  }, []);

  useEffect(() => {
    async function fetchData() {
      try {
        const [userRes, statsRes] = await Promise.all([
          fetch('/api/user'),
          fetch('/api/dashboard-stats')
        ]);

        if (userRes.ok) {
          const userData = await userRes.json();
          if (userData.isLoggedIn) {
            setUser(userData.user);
          } else {
            router.push('/');
          }
        } else {
          router.push('/');
        }
        
        if (statsRes.ok) {
            const statsData = await statsRes.json();
            setStats(statsData);
        }

      } catch (e) {
        router.push('/');
      }
    }
    fetchData();
  }, [router]);

  if (!user) {
    return (
        <div className="flex items-center justify-center h-screen bg-gray-50">
            <div className="flex flex-col items-center gap-4">
                <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
                <p className="text-gray-500 text-sm animate-pulse">Loading dashboard...</p>
            </div>
        </div>
    );
  }

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      
      {/* 1. Header Section */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">
            {greeting}, <span className="text-blue-600">{user.username}</span>! 👋
        </h1>
        <p className="text-gray-500 mt-2">Sistem Manajemen Laptop ABBBSKP</p>
      </div>

      {/* 2. Stats Grid (Data Dummy untuk Visual) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <StatCard 
            title="Total Siswa" 
            value={stats.totalLaptops} 
            icon={<LaptopIcon />} 
            colorClass="bg-blue-500" // Background untuk icon wrapper
        />
        <StatCard 
            title="Jumlah Kelas" 
            value={stats.totalClasses} 
            icon={<ClassIcon />} 
            colorClass="bg-green-500" 
        />
        <StatCard 
            title="Active Users" 
            value={stats.activeUsers} 
            icon={<UsersIcon />} 
            colorClass="bg-purple-500" 
        />
      </div>

      {/* 3. Main Content Split */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Kolom Kiri: Quick Actions */}
        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-bold text-gray-800 mb-4">Aksi Cepat</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Link href="/dashboard/laptops" className="group flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-all cursor-pointer">
                    <div className="flex items-center gap-3">
                        <div className="bg-blue-100 p-2 rounded-md group-hover:bg-blue-200 transition-colors">
                            <LaptopIcon />
                        </div>
                        <div>
                            <p className="font-semibold text-gray-700 group-hover:text-blue-700">Manajemen Laptop Siswa</p>
                            <p className="text-xs text-gray-500">Tambah, edit atau pantau laptop siswa</p>
                        </div>
                    </div>
                    <ArrowRightIcon />
                </Link>
                
                 <Link href="/dashboard/users" className="group flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:border-purple-500 hover:bg-purple-50 transition-all cursor-pointer">
                    <div className="flex items-center gap-3">
                        <div className="bg-purple-100 p-2 rounded-md group-hover:bg-purple-200 transition-colors">
                            <UsersIcon />
                        </div>
                        <div>
                            <p className="font-semibold text-gray-700 group-hover:text-purple-700">Manajemen Pengguna</p>
                            <p className="text-xs text-gray-500">Sistem kontrol akses pengguna</p>
                        </div>
                    </div>
                    <ArrowRightIcon />
                </Link>
            </div>

            <div className="mt-8">
                <h3 className="text-lg font-bold text-gray-800 mb-4">System Status</h3>
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                    <div className="flex items-center gap-3">
                        <span className="relative flex h-3 w-3">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                          <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
                        </span>
                        <p className="text-green-800 text-sm font-medium">All systems operational. Database connected.</p>
                    </div>
                </div>
            </div>
        </div>

        {/* Kolom Kanan: Recent Activity (Placeholder) */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-bold text-gray-800 mb-4">Recent Activity</h3>
            <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                    <div key={i} className="flex items-start gap-3 pb-3 border-b border-gray-100 last:border-0 last:pb-0">
                        <div className="w-2 h-2 mt-2 rounded-full bg-gray-300"></div>
                        <div>
                            <p className="text-sm text-gray-700">New laptop assigned to <span className="font-semibold">User {i}</span></p>
                            <p className="text-xs text-gray-400">2 hours ago</p>
                        </div>
                    </div>
                ))}
                <div className="pt-2 text-center">
                    <button className="text-sm text-blue-600 hover:text-blue-800 font-medium">View All History</button>
                </div>
            </div>
        </div>

      </div>
    </div>
  );
}