import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { Mail, Lock, Film, Eye, EyeOff, User, CheckCircle, AlertTriangle, Send } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useNavigate } from 'react-router-dom'

const Login: React.FC = () => {
  const [view, setView] = useState<'login' | 'signup' | 'forgot'>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fullName, setFullName] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [signupSuccess, setSignupSuccess] = useState(false)
  const [resetEmailSent, setResetEmailSent] = useState(false)
  const { login, signUp, sendPasswordReset } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    if (view === 'signup') {
      const { data, error: authError } = await signUp(email, password, fullName)
      if (authError) {
        setError(authError.message)
      } else if (data.user) {
        if (!data.session) {
          setSignupSuccess(true)
        } else {
          navigate('/')
        }
      }
    } else if (view === 'login') {
      const { error: authError } = await login(email, password)
      if (authError) {
        setError(authError.message)
      } else {
        navigate('/')
      }
    } else if (view === 'forgot') {
      const { error: resetError } = await sendPasswordReset(email)
      if (resetError) {
        setError(resetError.message)
      } else {
        setResetEmailSent(true)
      }
    }
    setLoading(false)
  }

  const switchView = (newView: 'login' | 'signup' | 'forgot') => {
    setView(newView);
    setError('');
    setPassword('');
  }

  if (signupSuccess) {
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
          <h2 className="text-2xl font-bold text-white mb-4">Account Created!</h2>
          <p className="text-cinema-300 mb-6">
            Thank you for signing up! We've sent a confirmation link to <b>{email}</b>.
            Please check your inbox (and spam folder) to complete your registration.
          </p>
          <div className="bg-yellow-500/10 border border-yellow-500/20 text-yellow-300/80 px-4 py-3 rounded-xl text-sm text-left space-y-2">
            <p className="font-semibold">Not receiving the email?</p>
            <p>This can happen with Supabase's default email service. To log in immediately, you can disable email confirmations in your Supabase project under <code className="bg-yellow-900/50 px-1 py-0.5 rounded">Authentication → Settings</code>.</p>
          </div>
          <motion.button 
            whileHover={{ scale: 1.05 }} 
            whileTap={{ scale: 0.95 }} 
            onClick={() => { setSignupSuccess(false); setView('login'); }}
            className="mt-8 w-full bg-white/10 backdrop-blur-sm border border-white/20 text-white font-semibold py-3 px-4 rounded-xl hover:bg-white/20 transition-colors duration-300"
          >
            Back to Login
          </motion.button>
        </motion.div>
      </div>
    )
  }

  if (resetEmailSent) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-cinema-950 via-cinema-900 to-slate-900">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full max-w-md text-center bg-cinema-800/30 backdrop-blur-sm border border-cinema-700/50 rounded-2xl p-8"
        >
          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.2, type: 'spring', stiffness: 200 }} className="w-20 h-20 bg-blue-500 rounded-full flex items-center justify-center mx-auto mb-6">
            <Send className="w-10 h-10 text-white" />
          </motion.div>
          <h2 className="text-2xl font-bold text-white mb-4">Check Your Email</h2>
          <p className="text-cinema-300 mb-6">
            We've sent password reset instructions to <b>{email}</b>. Please follow the link in the email to reset your password.
          </p>
          <motion.button 
            whileHover={{ scale: 1.05 }} 
            whileTap={{ scale: 0.95 }} 
            onClick={() => { setResetEmailSent(false); setView('login'); }}
            className="mt-8 w-full bg-white/10 backdrop-blur-sm border border-white/20 text-white font-semibold py-3 px-4 rounded-xl hover:bg-white/20 transition-colors duration-300"
          >
            Back to Login
          </motion.button>
        </motion.div>
      </div>
    )
  }

  const getTitle = () => {
    if (view === 'login') return 'Sign In';
    if (view === 'signup') return 'Create Account';
    return 'Forgot Password';
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-cinema-950 via-cinema-900 to-slate-900">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md"
      >
        <motion.div
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          className="text-center mb-8"
        >
          <div className="w-20 h-20 bg-gradient-to-br from-accent-500 to-accent-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Film className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">FamilyReel</h1>
          <p className="text-cinema-400">Your cinematic family memories</p>
        </motion.div>

        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.5 }}
          className="bg-cinema-800/30 backdrop-blur-sm border border-cinema-700/50 rounded-2xl p-8"
        >
          <h2 className="text-2xl font-bold text-white text-center mb-6">{getTitle()}</h2>
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-red-500/20 border border-red-500/30 text-red-300 px-4 py-3 rounded-xl text-sm"
              >
                {(() => {
                  if (error.includes('Email logins are disabled')) {
                    return (
                      <div className="space-y-1">
                        <p className="font-semibold flex items-center space-x-2"><AlertTriangle className="w-4 h-4" /><span>Email Logins Disabled</span></p>
                        <p>Please enable the Email provider in your Supabase project under <code className="bg-red-900/50 px-1 py-0.5 rounded">Authentication → Providers</code>.</p>
                      </div>
                    );
                  }
                  if (error.includes('Invalid login credentials')) {
                    return (
                      <div className="space-y-1">
                        <p className="font-semibold">Invalid login credentials</p>
                        <p className="text-xs mt-1 text-red-300/80">
                          Note: If you recently signed up, your account may be awaiting email confirmation. Please check your inbox (and spam folder) for a verification link.
                        </p>
                      </div>
                    );
                  }
                  return error;
                })()}
              </motion.div>
            )}

            {view === 'signup' && (
              <div>
                <label className="block text-cinema-300 text-sm font-medium mb-2">Full Name</label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-cinema-400 w-5 h-5" />
                  <input type="text" value={fullName} onChange={(e) => setFullName(e.target.value)} required placeholder="Enter your full name"
                    className="w-full pl-10 pr-4 py-3 bg-cinema-900/50 border border-cinema-700/50 rounded-xl text-white placeholder-cinema-400 focus:outline-none focus:ring-2 focus:ring-accent-500/50 focus:border-accent-500/50 transition-all duration-200" />
                </div>
              </div>
            )}

            {(view === 'login' || view === 'signup' || view === 'forgot') && (
              <div>
                <label className="block text-cinema-300 text-sm font-medium mb-2">Email Address</label>
                {view === 'forgot' && <p className="text-sm text-cinema-400 mb-4">Enter your email and we'll send you a link to reset your password.</p>}
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-cinema-400 w-5 h-5" />
                  <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="Enter your email"
                    className="w-full pl-10 pr-4 py-3 bg-cinema-900/50 border border-cinema-700/50 rounded-xl text-white placeholder-cinema-400 focus:outline-none focus:ring-2 focus:ring-accent-500/50 focus:border-accent-500/50 transition-all duration-200" />
                </div>
              </div>
            )}

            {(view === 'login' || view === 'signup') && (
              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="block text-cinema-300 text-sm font-medium">Password</label>
                  {view === 'login' && <button type="button" onClick={() => switchView('forgot')} className="text-xs font-medium text-accent-400 hover:text-accent-300">Forgot Password?</button>}
                </div>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-cinema-400 w-5 h-5" />
                  <input type={showPassword ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} required placeholder="Enter your password"
                    className="w-full pl-10 pr-12 py-3 bg-cinema-900/50 border border-cinema-700/50 rounded-xl text-white placeholder-cinema-400 focus:outline-none focus:ring-2 focus:ring-accent-500/50 focus:border-accent-500/50 transition-all duration-200" />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 transform -translate-y-1/2 text-cinema-400 hover:text-white transition-colors">
                    {showPassword ? <Eye className="w-5 h-5" /> : <EyeOff className="w-5 h-5" />}
                  </button>
                </div>
              </div>
            )}

            <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} type="submit" disabled={loading}
              className="w-full bg-gradient-to-r from-accent-500 to-accent-600 text-white font-semibold py-3 px-4 rounded-xl hover:from-accent-600 hover:to-accent-700 focus:outline-none focus:ring-2 focus:ring-accent-500/50 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed">
              {loading ? <div className="flex items-center justify-center space-x-2"><div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div><span>Processing...</span></div> : (view === 'login' ? 'Sign In' : view === 'signup' ? 'Sign Up' : 'Send Reset Link')}
            </motion.button>
          </form>

          <div className="mt-6 pt-6 border-t border-cinema-700/50">
            <p className="text-cinema-400 text-sm text-center">
              {view === 'login' || view === 'forgot' ? "Don't have an account?" : "Already have an account?"}
              <button onClick={() => switchView(view === 'login' || view === 'forgot' ? 'signup' : 'login')} className="font-semibold text-accent-400 hover:text-accent-300 ml-2">
                {view === 'login' || view === 'forgot' ? 'Sign Up' : 'Sign In'}
              </button>
            </p>
          </div>
        </motion.div>
      </motion.div>
    </div>
  )
}

export default Login
