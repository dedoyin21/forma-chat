import AuthExperience from '../components/auth/AuthExperience';

interface SignInPageProps {
  darkMode: boolean;
  onNavigateHome: () => void;
  onNavigateSignUp: () => void;
  onToggleDarkMode: () => void;
  onSubmit: (email: string, password: string) => string | null;
}

export default function SignInPage({
  darkMode,
  onNavigateHome,
  onNavigateSignUp,
  onToggleDarkMode,
  onSubmit,
}: SignInPageProps) {
  return (
    <AuthExperience
      darkMode={darkMode}
      mode="signin"
      onNavigateHome={onNavigateHome}
      onNavigateSignIn={() => undefined}
      onNavigateSignUp={onNavigateSignUp}
      onSubmitSignIn={onSubmit}
      onSubmitSignUp={() => null}
      onToggleDarkMode={onToggleDarkMode}
    />
  );
}
