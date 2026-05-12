import './globals.css';
import { AuthProvider } from '@/context/authContext';

export const metadata = {
  title: 'RealEstate Hub - Find Your Dream Home',
  description: 'Discover properties in Bangalore with advanced filters',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="bg-gray-50">
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
