import Hero from '../components/hero';
import ConversationSections from '../components/ConversationSections';
import Footer from '../components/footer';

interface HeroLandingProps {
  onSignIn: () => void;
  onSignUp: () => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
}

export default function HeroLanding({ onSignIn, onSignUp, darkMode, onToggleDarkMode }: HeroLandingProps) {
  return (
    <>
      <Hero onSignIn={onSignIn} onSignUp={onSignUp} darkMode={darkMode} onToggleDarkMode={onToggleDarkMode} />
      <ConversationSections />
      <Footer />
    </>
  );
}
