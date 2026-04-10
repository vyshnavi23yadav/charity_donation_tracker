import { Heart } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-slate-900 border-t border-slate-800 py-8 text-center mt-12">
      <div className="max-w-7xl mx-auto px-4 flex flex-col items-center justify-center space-y-4">
        <div className="flex items-center space-x-2 text-slate-400">
          <span>Built with</span>
          <Heart className="h-4 w-4 text-emerald-400 fill-current" />
          <span>on the Ethereum Blockchain</span>
        </div>
        <p className="text-slate-500 text-sm">
          &copy; {new Date().getFullYear()} BlockCharity Donation Tracker. Fully Transparent & Decentralized.
        </p>
      </div>
    </footer>
  );
};

export default Footer;
