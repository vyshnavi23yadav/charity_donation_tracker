import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import CampaignPage from './pages/CampaignPage';
import DonorDashboard from './pages/DonorDashboard';
import AdminPage from './pages/AdminPage';
import { Toaster } from 'react-hot-toast';

function App() {
  return (
    <div className="flex flex-col min-h-screen bg-slate-50">
      <Navbar />
      
      <main className="flex-grow">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/campaign/:id" element={<CampaignPage />} />
          <Route path="/dashboard" element={<DonorDashboard />} />
          <Route path="/admin" element={<AdminPage />} />
        </Routes>
      </main>

      <Footer />
      
      <Toaster 
        position="bottom-right"
        toastOptions={{
          style: {
            background: '#1e293b', // slate-800
            color: '#fff',
            borderRadius: '8px',
          },
          success: {
            duration: 4000,
            iconTheme: {
              primary: '#10b981',
              secondary: '#1e293b',
            },
          },
          error: {
            duration: 6000,
            iconTheme: {
              primary: '#ef4444',
              secondary: '#1e293b',
            },
          },
          loading: {
            iconTheme: {
              primary: '#3b82f6',
              secondary: '#1e293b',
            },
          }
        }}
      />
    </div>
  );
}

export default App;
