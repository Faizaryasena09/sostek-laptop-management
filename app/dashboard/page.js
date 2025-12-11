'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function DashboardPage() {
  const [user, setUser] = useState(null);
  const router = useRouter();

  useEffect(() => {
    async function fetchUser() {
      const res = await fetch('/api/user');
      if (res.ok) {
        const data = await res.json();
        if (data.isLoggedIn) {
          setUser(data.user);
        } else {
          router.push('/');
        }
      } else {
        router.push('/');
      }
    }
    fetchUser();
  }, [router]);

  const handleLogout = async () => {
    await fetch('/api/logout');
    router.push('/');
  };

  if (!user) {
    return (
        <div className="flex items-center justify-center h-full">
            <p className="text-primary-blue text-xl">Loading...</p>
        </div>
    );
  }

  return (
    <div className="bg-white p-8 rounded-lg shadow-lg">
      <h1 className="text-4xl font-bold mb-4 text-primary-blue">Dashboard</h1>
      <p className="text-xl text-gray-800 mb-6">Welcome, <span className="font-semibold">{user.username}</span>!</p>
      <p>This is the main content area of the dashboard.</p>
       <button
          onClick={handleLogout}
          className="mt-4 bg-red-500 hover:bg-red-700 text-white font-bold py-2 px-6 rounded focus:outline-none focus:shadow-outline transition duration-150 ease-in-out"
        >
          Logout
        </button>
    </div>
  );
}
