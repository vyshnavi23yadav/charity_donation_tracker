import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Clock } from 'lucide-react';

const CampaignCard = ({ campaign }) => {
  const { id, title, description, amountRaisedETH, goalAmountETH, deadlineTimestamp } = campaign;
  
  // Calculate Progress
  const progressPercent = Math.min((parseFloat(amountRaisedETH) / parseFloat(goalAmountETH)) * 100, 100);
  
  // Calculate Time Remaining
  const isExpired = Date.now() / 1000 > deadlineTimestamp;
  const daysLeft = isExpired ? 0 : Math.ceil((deadlineTimestamp - (Date.now() / 1000)) / 86400);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      whileHover={{ y: -5 }}
      transition={{ duration: 0.3 }}
      className="glass-card rounded-2xl overflow-hidden flex flex-col h-full bg-white hover:shadow-2xl transition-all duration-300 border border-slate-100"
    >
      <div className="p-6 flex flex-col flex-grow">
        <div className="flex justify-between items-start mb-4">
          <div className="px-3 py-1 bg-blue-50 text-blue-600 rounded-full text-xs font-bold tracking-wide uppercase">
            Campaign #{id}
          </div>
          <div className={`flex items-center space-x-1 text-xs font-semibold px-3 py-1 rounded-full ${isExpired ? 'bg-red-50 text-red-600' : 'bg-emerald-50 text-emerald-600'}`}>
            <Clock className="w-3 h-3" />
            <span>{isExpired ? 'Ended' : `${daysLeft} days left`}</span>
          </div>
        </div>

        <h3 className="text-xl font-bold text-slate-800 mb-2 line-clamp-1">{title}</h3>
        <p className="text-slate-500 text-sm mb-6 flex-grow line-clamp-2">{description || "No description provided."}</p>

        {/* Progress Bar */}
        <div className="w-full bg-slate-100 rounded-full h-2.5 mb-3 overflow-hidden">
          <motion.div 
            initial={{ width: 0 }}
            whileInView={{ width: `${progressPercent}%` }}
            transition={{ duration: 1, ease: 'easeOut' }}
            className={`h-2.5 rounded-full ${progressPercent >= 100 ? 'bg-emerald-500' : 'bg-blue-500'}`}
          />
        </div>

        <div className="flex justify-between items-end mb-6">
          <div>
            <span className="text-2xl font-bold text-slate-900">{Number(amountRaisedETH).toFixed(2)}</span>
            <span className="text-sm text-slate-500 font-medium ml-1">ETH raised</span>
          </div>
          <div className="text-right">
            <span className="text-sm font-semibold text-slate-700">{progressPercent.toFixed(0)}%</span>
            <div className="text-xs text-slate-400">of {goalAmountETH} ETH</div>
          </div>
        </div>

        <Link 
          to={`/campaign/${id}`}
          className="w-full text-center bg-slate-900 hover:bg-blue-600 text-white font-semibold py-3 px-4 rounded-xl transition-colors duration-300"
        >
          {isExpired ? 'View Results' : 'Donate Now'}
        </Link>
      </div>
    </motion.div>
  );
};

export default CampaignCard;
