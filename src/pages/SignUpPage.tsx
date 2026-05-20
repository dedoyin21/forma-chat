import AuthExperience from '../components/auth/AuthExperience';

interface SignUpPageProps {
  darkMode: boolean;
  onNavigateHome: () => void;
  onNavigateSignIn: () => void;
  onToggleDarkMode: () => void;
  onSubmit: (name: string, email: string, password: string) => string | null;
}

export default function SignUpPage({
  darkMode,
  onNavigateHome,
  onNavigateSignIn,
  onToggleDarkMode,
  onSubmit,
}: SignUpPageProps) {
  return (
    <AuthExperience
      darkMode={darkMode}
      mode="signup"
      onNavigateHome={onNavigateHome}
      onNavigateSignIn={onNavigateSignIn}
      onNavigateSignUp={() => undefined}
      onSubmitSignIn={() => null}
      onSubmitSignUp={onSubmit}
      onToggleDarkMode={onToggleDarkMode}
    />
  );
}
