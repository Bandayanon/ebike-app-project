import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'E-Bike Admin',
  description: 'Admin panel for E-Bike Navigator',
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-gray-100">
      {children}
    </div>
  );
}
