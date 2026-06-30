import React from 'react';
import { Link } from 'react-router-dom';
import Button from '../../components/ui/Button';
import { Home } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#FAF7F2] text-center px-6">
      <p className="font-mono text-8xl font-bold text-[#E8DFD0] mb-4">404</p>
      <h1 className="font-serif text-3xl font-bold text-[#2C2420] mb-3">Page not found</h1>
      <p className="text-[#A08060] mb-8 max-w-sm">
        This page doesn't exist or has been moved. Check the URL or head back home.
      </p>
      <Link to="/">
        <Button variant="primary" icon={<Home size={16} />}>Back to Home</Button>
      </Link>
    </div>
  );
}
