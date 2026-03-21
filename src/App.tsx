import { useState, useEffect } from 'react';
import HeroLanding from './pages/HeroLanding';
import ChatPage from './pages/ChatPage';
import { Moon, Sun } from 'lucide-react';
import type { AuthUser } from './types/chat';

function App() {
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem('darkMode');
    return saved ? JSON.parse(saved) : false;
  });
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
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('darkMode', JSON.stringify(darkMode));
  }, [darkMode]);

  const handleLogin = (authenticatedUser: AuthUser) => {
    setUser(authenticatedUser);
    localStorage.setItem('formaUser', JSON.stringify(authenticatedUser));
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('formaUser');
  };

  const handleSignIn = () => {
    // TODO: Navigate to sign in flow
    console.log('Sign In clicked');
  };

  const handleFreeTrial = () => {
    // TODO: Navigate to free trial/signup flow
    console.log('Free Trial clicked');
  };

  if (!user) {
    return (
      <HeroLanding
        onSignIn={handleSignIn}
        onFreeTrial={handleFreeTrial}
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode(!darkMode)}
      />
    );
  }

  return (
    <div className="h-screen flex flex-col">
      {/* Top Bar for Chat Page */}
      <div className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 px-6 py-3 flex items-center justify-end gap-3">
        <button
          onClick={() => setDarkMode(!darkMode)}
          className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
          title={darkMode ? 'Light mode' : 'Dark mode'}
        >
          {darkMode ? (
            <Sun className="w-5 h-5 text-gray-600 dark:text-gray-400" />
          ) : (
            <Moon className="w-5 h-5 text-gray-600 dark:text-gray-400" />
          )}
        </button>
        <button
          onClick={handleLogout}
          className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
        >
          Logout
        </button>
      </div>
      <div className="flex-1 overflow-hidden">
        <ChatPage darkMode={darkMode} user={user} />
      </div>
    </div>
  );
}

export default App;
