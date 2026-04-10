import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import WalletConnect from './WalletConnect';

const Navbar = () => {
  return (
    <nav className="glass-card sticky top-0 z-50 px-4 py-3 sm:px-6 lg:px-8 border-b border-slate-200/50">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        
        {/* Logo Section */}
        <Link to="/" className="flex items-center space-x-2 flex-shrink-0 group">
          <div className="bg-gradient-to-tr from-blue-600 to-emerald-400 p-2 rounded-xl group-hover:shadow-lg transition-all duration-300">
            <Heart className="h-6 w-6 text-white" strokeWidth={2.5} />
          </div>
          <span className="text-xl font-extrabold tracking-tight text-slate-800">
            Block<span className="text-blue-600">Charity</span>
          </span>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden md:flex flex-grow justify-center space-x-8">
          <Link to="/" className="text-slate-600 hover:text-blue-600 font-medium transition-colors">Campaigns</Link>
          <Link to="/dashboard" className="text-slate-600 hover:text-blue-600 font-medium transition-colors">My Donations</Link>
          <Link to="/admin" className="text-slate-600 hover:text-emerald-600 font-medium transition-colors">Start Campaign</Link>
        </div>

        {/* Wallet Connection */}
        <div className="flex-shrink-0">
          <WalletConnect />
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
