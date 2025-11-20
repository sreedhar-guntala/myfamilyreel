import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Lock, Key, Save, AlertTriangle, CheckCircle, RefreshCw, Link2Off } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const UpdatePassword = () => {
  const { updatePassword, authStatus } = useAuth();
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [formLoading, setFormLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (authStatus !== 'recovering') {
        setError("Invalid or expired password reset link. Please request a new one from the login page.");
        return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }
    setError('');
    setFormLoading(true);
    const { error: updateError } = await updatePassword(password);
    if (updateError) {
      setError(updateError.message);
    } else {
      setSuccess(true);
      setTimeout(() => navigate('/login'), 3000);
    }
    setFormLoading(false);
  };

  if (authStatus === 'initializing') {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-cinema-950 via-cinema-900 to-slate-900">
        <div className="text-center py-12">
          <RefreshCw className="w-12 h-12 text-cinema-400 animate-spin mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-white">Verifying Link...</h3>
          <p className="text-cinema-300 mt-2">Please wait while we validate your password reset link.</p>
        </div>
      </div>
    );
  }

  if (success) {
    return (
        <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-cinema-950 via-cinema-900 to-slate-900">
            <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-md text-center bg-cinema-800/30 backdrop-blur-sm border border-cinema-700/50 rounded-2xl p-8"
            >
            <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.2, type: 'spring', stiffness: 200 }} className="w-20 h-20 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-6">
                <CheckCircle className="w-10 h-10 text-white" />
            </motion.div>
            <h2 className="text-2xl font-bold text-white mb-4">Password Updated!</h2>
            <p className="text-cinema-300 mb-6">
                Your password has been successfully reset. You can now log in with your new password.
            </p>
            <p className="text-cinema-400 text-sm">Redirecting to login page...</p>
            </motion.div>
      </div>
    )
  }

  const renderContent = () => {
    if (authStatus !== 'recovering') {
      return (
        <div className="text-center py-12">
          <Link2Off className="w-12 h-12 text-red-400 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-white">Invalid or Expired Link</h3>
          <p className="text-cinema-300 mt-2 mb-6">This link is not working. This is usually caused by a configuration issue in your Supabase project.</p>
          <div className="text-sm text-cinema-400 bg-cinema-900/50 p-4 rounded-lg text-left space-y-2">
              <p className="font-bold text-base text-yellow-300">Action Required: Fix Your Site URL</p>
              <p>1. Go to your Supabase project dashboard.</p>
              <p>2. Navigate to: <code className="bg-cinema-950 px-1 py-0.5 rounded">Authentication → URL Configuration</code>.</p>
              <p>3. Set the <b>Site URL</b> to your application's preview URL (the URL in your browser's address bar).</p>
              <p>4. Save the changes, then request a <b>new</b> password reset link.</p>
          </div>
          <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={() => navigate('/login')} className="mt-6 w-full bg-accent-500 text-white font-semibold py-3 rounded-xl">
            Back to Login
          </motion.button>
        </div>
      );
    }
    
    return (
      <form onSubmit={handleSubmit} className="space-y-6">
        {error && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="bg-red-500/20 border border-red-500/30 text-red-300 px-4 py-3 rounded-xl text-sm flex items-center space-x-2">
            <AlertTriangle className="w-5 h-5" />
            <span>{error}</span>
          </motion.div>
        )}
        <div>
          <label className="block text-cinema-300 text-sm font-medium mb-2">New Password</label>
          <div className="relative"><Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-cinema-400 w-5 h-5" /><input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required placeholder="Enter your new password" className="w-full pl-10 pr-4 py-3 bg-cinema-900/50 border border-cinema-700/50 rounded-xl text-white placeholder-cinema-400 focus:outline-none focus:ring-2 focus:ring-accent-500/50 transition-all" /></div>
        </div>
        <div>
          <label className="block text-cinema-300 text-sm font-medium mb-2">Confirm New Password</label>
          <div className="relative"><Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-cinema-400 w-5 h-5" /><input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required placeholder="Confirm your new password" className="w-full pl-10 pr-4 py-3 bg-cinema-900/50 border border-cinema-700/50 rounded-xl text-white placeholder-cinema-400 focus:outline-none focus:ring-2 focus:ring-accent-500/50 transition-all" /></div>
        </div>
        <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} type="submit" disabled={formLoading} className="w-full flex items-center justify-center space-x-2 bg-gradient-to-r from-accent-500 to-accent-600 text-white font-semibold py-3 px-4 rounded-xl hover:from-accent-600 hover:to-accent-700 focus:outline-none focus:ring-2 focus:ring-accent-500/50 transition-all disabled:opacity-50">
          {formLoading ? (<><div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div><span>Updating...</span></>) : (<><Save className="w-5 h-5" /><span>Update Password</span></>)}
        </motion.button>
      </form>
    );
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-cinema-950 via-cinema-900 to-slate-900">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.3 }}
        className="bg-cinema-800/80 border border-cinema-700/50 rounded-2xl w-full max-w-md p-8"
      >
        <div className="text-center mb-6">
          <div className="w-20 h-20 bg-gradient-to-br from-accent-500 to-accent-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Key className="w-10 h-10 text-white" />
          </div>
          <h2 className="text-2xl font-bold text-white">Reset Your Password</h2>
        </div>
        {renderContent()}
      </motion.div>
    </div>
  );
};

export default UpdatePassword;
