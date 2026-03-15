import { useState, useEffect, useRef } from 'react';
import { Eye, EyeOff, MessageCircle, Users, Share2, Bell, Moon, Sun, Sparkles, Zap, Shield, ArrowRight, Check } from 'lucide-react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { loginWithSheetDb, signupWithSheetDb } from '../services/auth';
import type { AuthUser } from '../types/chat';

gsap.registerPlugin(ScrollTrigger);

interface AnimatedLandingPageProps {
  onLogin: (user: AuthUser) => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
}

export default function AnimatedLandingPage({ onLogin, darkMode, onToggleDarkMode }: AnimatedLandingPageProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [mounted, setMounted] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: '',
  });
  const [errors, setErrors] = useState({
    email: '',
    password: '',
    name: '',
  });

  useEffect(() => {
    setMounted(true);

    // Text highlight animation on scroll
    if (headingRef.current) {
      gsap.fromTo(
        headingRef.current,
        {
          backgroundSize: '0% 100%',
          backgroundPosition: 'left center',
        },
        {
          backgroundSize: '100% 100%',
          ease: 'none',
          scrollTrigger: {
            trigger: headingRef.current,
            start: 'top 80%',
            end: 'top 30%',
            scrub: 1,
          },
        }
      );
    }

    return () => {
      ScrollTrigger.getAll().forEach(trigger => trigger.kill());
    };
  }, []);

  const validateEmail = (email: string) => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');
    const newErrors = { email: '', password: '', name: '' };

    if (!formData.email) {
      newErrors.email = 'Email is required';
    } else if (!validateEmail(formData.email)) {
      newErrors.email = 'Please enter a valid email';
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    if (!isLogin && !formData.name) {
      newErrors.name = 'Name is required';
    }

    setErrors(newErrors);

    if (!newErrors.email && !newErrors.password && (isLogin || !newErrors.name)) {
      try {
        setIsLoading(true);
        const authenticatedUser = isLogin
          ? await loginWithSheetDb(formData.email.trim(), formData.password)
          : await signupWithSheetDb(
              formData.name.trim(),
              formData.email.trim(),
              formData.password,
            );

        onLogin(authenticatedUser);
      } catch (error) {
        const message =
          error instanceof Error ? error.message : 'Something went wrong. Please try again.';
        setSubmitError(message);
      } finally {
        setIsLoading(false);
      }
    }
  };

  const handleSocialLogin = (provider: string) => {
    const fallbackUser: AuthUser = {
      id: crypto.randomUUID(),
      name: `${provider} User`,
      email: `${provider.toLowerCase()}@demo.local`,
    };

    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      onLogin(fallbackUser);
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-linear-to-br from-blue-50 via-white to-purple-50 dark:from-gray-950 dark:via-gray-900 dark:to-blue-950 overflow-hidden">
      {/* Animated background elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-blue-400/20 dark:bg-blue-500/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-purple-400/20 dark:bg-purple-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
        <div className="absolute top-1/2 left-1/2 w-64 h-64 bg-pink-400/20 dark:bg-pink-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }}></div>
      </div>

      {/* Header */}
      <header className="relative z-10 p-6">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-linear-to-br from-blue-500 via-purple-500 to-pink-500 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-500/50 transform hover:scale-110 transition-transform">
              <MessageCircle className="w-7 h-7 text-white" />
            </div>
            <span className="text-3xl font-bold bg-linear-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
              FormaChat
            </span>
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={onToggleDarkMode}
              className="p-3 hover:bg-gray-200 dark:hover:bg-gray-800 rounded-xl transition-all transform hover:scale-110"
            >
              {darkMode ? (
                <Sun className="w-6 h-6 text-yellow-500" />
              ) : (
                <Moon className="w-6 h-6 text-blue-600" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 md:px-8 py-12 md:py-20">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left Side - Hero Content */}
          <div className="space-y-8">
            <div className="space-y-6">
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-blue-100 dark:bg-blue-900/30 rounded-full border border-blue-200 dark:border-blue-800 animate-fade-in">
                <Sparkles className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                <span className="text-sm font-medium text-blue-600 dark:text-blue-400">
                  New: AI-Powered Chat Features
                </span>
              </div>

              <h1 className="text-5xl md:text-6xl lg:text-7xl font-extrabold leading-tight animate-slide-up">
                <span className="text-blue-600 dark:text-blue-400">
                  Connect
                </span>
                <br />
                <span className="text-gray-900 dark:text-white">Your Team</span>
                <br />
                <span className="text-gray-900 dark:text-white">Instantly</span>
              </h1>

              <p className="text-xl md:text-2xl text-gray-600 dark:text-gray-400 leading-relaxed max-w-xl animate-slide-up" style={{ animationDelay: '0.2s' }}>
                Experience seamless collaboration with real-time messaging, powerful integrations, and intelligent features designed for modern teams.
              </p>

              <div className="flex flex-wrap gap-4 animate-slide-up" style={{ animationDelay: '0.4s' }}>
                <button className="group px-8 py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl font-semibold shadow-xl shadow-blue-500/50 hover:scale-105 transition-all flex items-center gap-2">
                  Get Started Free
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </button>
                <button className="px-8 py-4 bg-white dark:bg-gray-800 text-gray-900 dark:text-white rounded-2xl font-semibold border-2 border-gray-200 dark:border-gray-700 hover:border-blue-500 dark:hover:border-blue-500 hover:scale-105 transition-all">
                  Watch Demo
                </button>
              </div>

              <div className="flex items-center gap-8 pt-4 animate-fade-in" style={{ animationDelay: '0.6s' }}>
                <div className="flex -space-x-3">
                  {['😊', '🚀', '💼', '🎨', '💻'].map((emoji, i) => (
                    <div
                      key={i}
                      className="w-12 h-12 rounded-full bg-blue-500 flex items-center justify-center text-xl border-4 border-white dark:border-gray-900 shadow-lg hover:scale-110 transition-transform"
                    >
                      {emoji}
                    </div>
                  ))}
                </div>
                <div>
                  <div className="text-2xl font-bold text-gray-900 dark:text-white">50K+</div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">Teams using FormaChat</div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Side - Auth Card */}
          <div className={`relative ${mounted ? 'animate-slide-up-delay' : 'opacity-0'}`}>
            {/* Floating decorative cards */}
            <div className="absolute -top-8 -left-8 w-32 h-32 bg-blue-400/30 rounded-3xl shadow-2xl animate-float"></div>
            <div className="absolute -bottom-8 -right-8 w-40 h-40 bg-purple-400/30 rounded-3xl shadow-2xl animate-float-delay"></div>

            <div className="relative bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl rounded-3xl shadow-2xl p-8 border border-gray-200/50 dark:border-gray-800/50">
              <div className="space-y-6">
                <div className="text-center">
                  <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                    {isLogin ? 'Welcome back' : 'Create account'}
                  </h2>
                  <p className="text-gray-600 dark:text-gray-400">
                    {isLogin
                      ? 'Sign in to continue'
                      : 'Start your free trial today'}
                  </p>
                </div>

                {/* Social Login */}
                <div className="space-y-3">
                  <button
                    onClick={() => handleSocialLogin('Google')}
                    disabled={isLoading}
                    className="w-full flex items-center justify-center gap-3 px-4 py-3 bg-white dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-700 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 hover:border-blue-500 dark:hover:border-blue-500 transition-all font-medium text-gray-700 dark:text-gray-300 disabled:opacity-50 group"
                  >
                    <svg className="w-5 h-5" viewBox="0 0 24 24">
                      <path
                        fill="currentColor"
                        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                      />
                      <path
                        fill="currentColor"
                        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                      />
                      <path
                        fill="currentColor"
                        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                      />
                      <path
                        fill="currentColor"
                        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                      />
                    </svg>
                    <span>Continue with Google</span>
                  </button>
                  
                  <button
                    onClick={() => handleSocialLogin('GitHub')}
                    disabled={isLoading}
                    className="w-full flex items-center justify-center gap-3 px-4 py-3 bg-gray-900 dark:bg-gray-800 border-2 border-gray-800 dark:border-gray-700 rounded-xl hover:bg-gray-800 dark:hover:bg-gray-700 transition-all font-medium text-white disabled:opacity-50"
                  >
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
                    </svg>
                    <span>Continue with GitHub</span>
                  </button>
                </div>

                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-gray-300 dark:border-gray-700"></div>
                  </div>
                  <div className="relative flex justify-center text-sm">
                    <span className="px-4 bg-white dark:bg-gray-900 text-gray-500 dark:text-gray-400">
                      Or with email
                    </span>
                  </div>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="space-y-4">
                  {!isLogin && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Full Name
                      </label>
                      <input
                        type="text"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        className={`w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border ${
                          errors.name ? 'border-red-500' : 'border-gray-200 dark:border-gray-700'
                        } rounded-xl text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all`}
                        placeholder="John Doe"
                      />
                      {errors.name && (
                        <p className="mt-1 text-sm text-red-500">{errors.name}</p>
                      )}
                    </div>
                  )}

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Email Address
                    </label>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className={`w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border ${
                        errors.email ? 'border-red-500' : 'border-gray-200 dark:border-gray-700'
                      } rounded-xl text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all`}
                      placeholder="you@example.com"
                    />
                    {errors.email && (
                      <p className="mt-1 text-sm text-red-500">{errors.email}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Password
                    </label>
                    <div className="relative">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={formData.password}
                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                        className={`w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border ${
                          errors.password
                            ? 'border-red-500'
                            : 'border-gray-200 dark:border-gray-700'
                        } rounded-xl text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all`}
                        placeholder="••••••••"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                      >
                        {showPassword ? (
                          <EyeOff className="w-5 h-5" />
                        ) : (
                          <Eye className="w-5 h-5" />
                        )}
                      </button>
                    </div>
                    {errors.password && (
                      <p className="mt-1 text-sm text-red-500">{errors.password}</p>
                    )}
                  </div>

                  {isLogin && (
                    <div className="flex items-center justify-between">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={rememberMe}
                          onChange={(e) => setRememberMe(e.target.checked)}
                          className="w-4 h-4 text-blue-500 border-gray-300 dark:border-gray-600 rounded focus:ring-blue-500"
                        />
                        <span className="text-sm text-gray-600 dark:text-gray-400">
                          Remember me
                        </span>
                      </label>
                      <button
                        type="button"
                        className="text-sm text-blue-500 hover:text-blue-600 dark:text-blue-400 dark:hover:text-blue-300 font-medium"
                      >
                        Forgot password?
                      </button>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full px-4 py-4 bg-linear-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white rounded-xl font-semibold transition-all shadow-lg shadow-blue-500/50 disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-[1.02]"
                  >
                    {isLoading ? (
                      <div className="flex items-center justify-center gap-2">
                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        <span>{isLogin ? 'Signing in...' : 'Creating account...'}</span>
                      </div>
                    ) : (
                      <span>{isLogin ? 'Sign In' : 'Create Account'}</span>
                    )}
                  </button>

                  {submitError && (
                    <p className="text-sm text-red-500 text-center">{submitError}</p>
                  )}
                </form>

                <div className="text-center">
                  <button
                    onClick={() => {
                      setIsLogin(!isLogin);
                      setErrors({ email: '', password: '', name: '' });
                    }}
                    className="text-sm text-gray-600 dark:text-gray-400"
                  >
                    {isLogin ? "Don't have an account? " : 'Already have an account? '}
                    <span className="text-blue-500 hover:text-blue-600 dark:text-blue-400 dark:hover:text-blue-300 font-semibold">
                      {isLogin ? 'Sign up free' : 'Sign in'}
                    </span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 md:px-8 py-20">
        <div className="text-center mb-16">
          <h2 
            ref={headingRef}
            className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-4"
            style={{
              backgroundImage: 'linear-gradient(90deg, #3b82f6 0%, #8b5cf6 50%, #ec4899 100%)',
              backgroundRepeat: 'no-repeat',
              backgroundSize: '0% 100%',
              backgroundPosition: 'left center',
              WebkitBackgroundClip: 'text',
              backgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              transition: 'none',
            }}
          >
            Everything your team needs
          </h2>
          <p className="text-xl text-gray-600 dark:text-gray-400">
            Powerful features to supercharge your team collaboration
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {[
            {
              icon: <MessageCircle className="w-8 h-8" />,
              title: 'Real-time Chat',
              description: 'Instant messaging with typing indicators and read receipts',
              gradient: 'from-blue-500 to-cyan-500',
            },
            {
              icon: <Users className="w-8 h-8" />,
              title: 'Team Channels',
              description: 'Organized spaces for every project and department',
              gradient: 'from-purple-500 to-pink-500',
            },
            {
              icon: <Share2 className="w-8 h-8" />,
              title: 'File Sharing',
              description: 'Share documents, images, and files instantly',
              gradient: 'from-green-500 to-emerald-500',
            },
            {
              icon: <Bell className="w-8 h-8" />,
              title: 'Smart Notifications',
              description: 'Stay informed without getting overwhelmed',
              gradient: 'from-orange-500 to-red-500',
            },
            {
              icon: <Zap className="w-8 h-8" />,
              title: 'Lightning Fast',
              description: 'Optimized performance for seamless experience',
              gradient: 'from-yellow-500 to-orange-500',
            },
            {
              icon: <Shield className="w-8 h-8" />,
              title: 'Enterprise Security',
              description: 'Bank-level encryption to keep your data safe',
              gradient: 'from-indigo-500 to-purple-500',
            },
            {
              icon: <Sparkles className="w-8 h-8" />,
              title: 'AI Assistant',
              description: 'Smart suggestions and automated workflows',
              gradient: 'from-pink-500 to-rose-500',
            },
            {
              icon: <Check className="w-8 h-8" />,
              title: 'Task Management',
              description: 'Turn conversations into actionable tasks',
              gradient: 'from-teal-500 to-cyan-500',
            },
          ].map((feature, index) => (
            <div
              key={index}
              className="feature-card group bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl rounded-2xl p-6 border border-gray-200/50 dark:border-gray-800/50 hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2"
            >
              <div
                className={`w-16 h-16 bg-linear-to-br ${feature.gradient} rounded-2xl flex items-center justify-center text-white mb-4 group-hover:scale-110 transition-transform shadow-lg`}
              >
                {feature.icon}
              </div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                {feature.title}
              </h3>
              <p className="text-gray-600 dark:text-gray-400">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Social Proof Section */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 md:px-8 py-20">
        <div className="bg-linear-to-r from-blue-600 to-purple-600 rounded-3xl p-12 text-center text-white">
          <h2 className="text-4xl md:text-5xl font-bold mb-6">
            Trusted by 50,000+ teams worldwide
          </h2>
          <p className="text-xl mb-8 opacity-90">
            Join thousands of companies using FormaChat to collaborate better
          </p>
          <div className="flex flex-wrap justify-center gap-12 opacity-70">
            {['Company A', 'Company B', 'Company C', 'Company D', 'Company E'].map((company, i) => (
              <div key={i} className="text-2xl font-bold">{company}</div>
            ))}
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="relative z-10 max-w-7xl mx-auto px-4 md:px-8 py-12 text-center text-gray-600 dark:text-gray-400">
        <p className="text-sm">© 2026 FormaChat. All rights reserved.</p>
      </footer>
    </div>
  );
}
