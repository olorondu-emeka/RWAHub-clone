import React, { useEffect, useCallback, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Wallet } from 'lucide-react';
import { Button } from './ui/Button';
import { Input } from './ui/input';
import { useAuthStore } from '@/store/authStore';
import { AnimatedLogo } from './AnimatedLogo';
import { useNavigate } from 'react-router-dom';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose }) => {
  const { login, connectWallet, loading, error, clearError, isAuthenticated } = useAuthStore();
  const [method, setMethod] = useState<'wallet' | 'email'>('wallet');
  const navigate = useNavigate();

  const goToDashboard = useCallback(() => {
    onClose();
    useAuthStore.getState().closeAuthModal();
    navigate('/dashboard', { replace: true });
  }, [navigate, onClose]);

  useEffect(() => {
    if (isOpen && isAuthenticated) {
      goToDashboard();
    }
  }, [isOpen, isAuthenticated, goToDashboard]);

  // Handle escape key press
  const handleEscapeKey = useCallback(
    (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    },
    [onClose]
  );

  // Add/remove event listeners
  useEffect(() => {
    if (isOpen) {
      document.addEventListener('keydown', handleEscapeKey);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.removeEventListener('keydown', handleEscapeKey);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, handleEscapeKey]);

  // Handle Web3 wallet connection
  const handleWeb3Connect = async () => {
    setMethod('wallet');
    clearError();
    const ok = await connectWallet();
    if (ok || useAuthStore.getState().isAuthenticated) {
      goToDashboard();
    }
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    setMethod('email');
    void login(String(fields.get('email') ?? ''), String(fields.get('password') ?? ''));
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50"
          aria-labelledby="modal-title"
          role="dialog"
          aria-modal="true"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/30 backdrop-blur-[2px]"
            onClick={onClose}
            aria-hidden="true"
          />

          {/* Modal Container */}
          <div className="fixed inset-0 z-50 overflow-y-auto">
            <div className="flex min-h-full items-center justify-center p-4 text-center">
              {/* Modal Content */}
              <motion.div
                initial={{ opacity: 0, y: 20, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 20, scale: 0.95 }}
                transition={{ duration: 0.2, ease: 'easeOut' }}
                className="relative w-full max-w-[456px] transform overflow-hidden rounded-2xl bg-white text-left align-middle shadow-xl"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="p-6">
                  {/* Close button */}
                  <button
                    onClick={onClose}
                    className="absolute top-4 right-4 p-2 text-neutral-400 hover:text-neutral-600 transition-colors rounded-full hover:bg-neutral-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    aria-label="Close modal"
                  >
                    <X size={20} />
                  </button>

                  {/* Header */}
                  <div className="flex flex-col items-center space-y-4">
                    <div className="w-[180px]" aria-hidden="true">
                      <AnimatedLogo />
                    </div>
                    <h2
                      id="modal-title"
                      className="text-[28px] font-bold text-blue-700"
                    >
                      Sign In
                    </h2>
                    <p className="text-base text-neutral-600">
                      Connect your wallet or sign in with email.
                    </p>
                  </div>

                  {/* Form Content */}
                  <div className="mt-8">
                    <Button
                      fullWidth
                      disabled={loading}
                      icon={<Wallet size={16} />}
                      iconPosition="left"
                      onClick={handleWeb3Connect}
                      className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white"
                    >
                      {loading && method === 'wallet' ? 'Connecting...' : 'Continue with Wallet'}
                    </Button>
                  </div>
                  <form className="mt-5 space-y-5 border-t border-neutral-200 pt-5" onSubmit={handleSubmit}>
                    <div className="space-y-2">
                      <label htmlFor="auth-email" className="block text-sm font-medium">Email</label>
                      <Input
                        id="auth-email"
                        name="email"
                        type="email"
                        autoComplete="username"
                        required
                        disabled={loading}
                      />
                    </div>
                    <div className="space-y-2">
                      <label htmlFor="auth-password" className="block text-sm font-medium">Password</label>
                      <Input
                        id="auth-password"
                        name="password"
                        type="password"
                        autoComplete="current-password"
                        required
                        disabled={loading}
                      />
                    </div>
                    <Button
                      type="submit"
                      fullWidth
                      disabled={loading}
                      className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white"
                    >
                      {loading && method === 'email' ? 'Signing in...' : 'Sign In'}
                    </Button>
                  </form>
                  {error && (
                    <div
                      className="mt-4 flex items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600"
                      role="alert"
                    >
                      <span>{error}</span>
                      {method === 'wallet' && (
                        <button
                          type="button"
                          disabled={loading}
                          onClick={handleWeb3Connect}
                          className="font-medium text-red-600 hover:text-red-800"
                        >
                          Retry
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      )}
    </AnimatePresence>
  );
};