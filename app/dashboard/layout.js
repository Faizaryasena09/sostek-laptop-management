import { getSession } from '@/lib/session';
import DashboardClientLayout from './DashboardClientLayout';

export const metadata = {
  title: 'Dashboard - Sostek Laptop Management',
  description: 'Manage laptops, users, and classes.',
};

export default async function DashboardLayout({ children }) {
  const session = await getSession();
  const userName = session.user?.username || 'Guest';
  const userRole = session.user?.role || 'User';

  return (
    <DashboardClientLayout userName={userName} userRole={userRole}>
      {children}
    </DashboardClientLayout>
  );
}
