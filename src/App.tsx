import { useEffect, useMemo, useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import HeroLanding from './pages/HeroLanding';
import ChatPage from './pages/ChatPage';
import SignInPage from './pages/SignInPage';
import SignUpPage from './pages/SignUpPage';
import type { AuthUser } from './types/chat';

type AppRoute = '/' | '/signin' | '/signup' | '/chat';

const validRoutes: AppRoute[] = ['/', '/signin', '/signup', '/chat'];

const getInitialRoute = (): AppRoute => {
  const path = window.location.pathname.toLowerCase();
  return validRoutes.includes(path as AppRoute) ? (path as AppRoute) : '/';
};

const navigateTo = (route: AppRoute) => {
  if (window.location.pathname !== route) {
    window.history.pushState({}, '', route);
  }
  window.dispatchEvent(new PopStateEvent('popstate'));
};

const createAuthUser = (name: string, email: string): AuthUser => ({
  id: crypto.randomUUID(),
  name: name.trim(),
  email: email.trim().toLowerCase(),
});

function App() {
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    const saved = localStorage.getItem('darkMode');
    return saved ? JSON.parse(saved) : false;
  });
  const [route, setRoute] = useState<AppRoute>(getInitialRoute);
  const [user, setUser] = useState<AuthUser | null>(() => {
    const storedUser = localStorage.getItem('formaUser');
    if (!storedUser) {
      return null;
    }

    try {
      return JSON.parse(storedUser) as AuthUser;
    } catch {
      localStorage.removeItem('formaUser');
      return null;
    }
  });

  useEffect(() => {
    const onRouteChange = () => {
      setRoute(getInitialRoute());
    };

    window.addEventListener('popstate', onRouteChange);
    return () => {
      window.removeEventListener('popstate', onRouteChange);
    };
  }, []);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('darkMode', JSON.stringify(darkMode));
  }, [darkMode]);

  const handleAuthSuccess = (authenticatedUser: AuthUser) => {
    setUser(authenticatedUser);
    localStorage.setItem('formaUser', JSON.stringify(authenticatedUser));
    navigateTo('/chat');
  };

  const handleSignInSubmit = (email: string, password: string): string | null => {
    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail || !password.trim()) {
      return 'Please provide both email and password.';
    }

    const savedUsers: AuthUser[] = JSON.parse(localStorage.getItem('formaRegisteredUsers') || '[]') as AuthUser[];
    const matchedUser = savedUsers.find((candidate) => candidate.email === normalizedEmail);

    if (!matchedUser) {
      return 'No account found for this email. Please sign up first.';
    }

    handleAuthSuccess(matchedUser);
    return null;
  };

  const handleSignUpSubmit = (name: string, email: string, password: string): string | null => {
    const normalizedEmail = email.trim().toLowerCase();

    if (!name.trim() || !normalizedEmail || !password.trim()) {
      return 'Please complete all fields.';
    }

    const savedUsers: AuthUser[] = JSON.parse(localStorage.getItem('formaRegisteredUsers') || '[]') as AuthUser[];
    const alreadyExists = savedUsers.some((candidate) => candidate.email === normalizedEmail);

    if (alreadyExists) {
      return 'An account with this email already exists. Please sign in.';
    }

    const newUser = createAuthUser(name, normalizedEmail);
    localStorage.setItem('formaRegisteredUsers', JSON.stringify([newUser, ...savedUsers]));
    handleAuthSuccess(newUser);
    return null;
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('formaUser');
    navigateTo('/');
  };

  const protectedRoute = useMemo(() => {
    if (route !== '/chat') {
      return route;
    }

    if (user) {
      return '/chat';
    }

    return '/signin';
  }, [route, user]);

  if (protectedRoute === '/signin') {
    return (
      <SignInPage
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode((prev) => !prev)}
        onNavigateHome={() => navigateTo('/')}
        onNavigateSignUp={() => navigateTo('/signup')}
        onSubmit={handleSignInSubmit}
      />
    );
  }

  if (protectedRoute === '/signup') {
    return (
      <SignUpPage
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode((prev) => !prev)}
        onNavigateHome={() => navigateTo('/')}
        onNavigateSignIn={() => navigateTo('/signin')}
        onSubmit={handleSignUpSubmit}
      />
    );
  }

  if (protectedRoute === '/') {
    return (
      <HeroLanding
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode((prev) => !prev)}
        onSignIn={() => navigateTo('/signin')}
        onSignUp={() => navigateTo('/signup')}
      />
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="h-screen flex flex-col bg-slate-100 dark:bg-slate-950">
      <div className="border-b border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-900/80 backdrop-blur px-6 py-3 flex items-center justify-between">
        <button
          onClick={() => navigateTo('/')}
          className="text-sm font-semibold text-slate-700 dark:text-slate-200"
        >
          Forma Chat
        </button>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setDarkMode((prev) => !prev)}
            className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
            title={darkMode ? 'Light mode' : 'Dark mode'}
          >
            {darkMode ? (
              <Sun className="w-5 h-5 text-slate-600 dark:text-slate-400" />
            ) : (
              <Moon className="w-5 h-5 text-slate-600 dark:text-slate-400" />
            )}
          </button>
          <button
            onClick={handleLogout}
            className="px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
          >
            Logout
          </button>
        </div>
      </div>
      <div className="flex-1 overflow-hidden">
        <ChatPage darkMode={darkMode} user={user} />
      </div>
    </div>
  );
}

export default App;
