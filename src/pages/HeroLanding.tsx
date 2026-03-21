import { useState, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import GlobalPromotion from '../components/GlobalPromotion';
import { Moon, Sun } from 'lucide-react';
import './HeroLanding.css';

interface HeroLandingProps {
  onSignIn: () => void;
  onFreeTrial: () => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
}

const features = [
  'Group call',
  'Individual call',
  'Direct chat',
  'Group chat',
  'Scheduling & calendar (book meetings, set availability)',
  'File and document sharing',
  'Authentication',
];

const downPath = 'M0-0.3C0-0.3,464,156,1139,156S2278-0.3,2278-0.3V683H0V-0.3z';
const centerPath = 'M0-0.3C0-0.3,464,0,1139,0s1139-0.3,1139-0.3V683H0V-0.3z';

gsap.registerPlugin(ScrollTrigger);

export default function HeroLanding({
  onSignIn,
  onFreeTrial,
  darkMode,
  onToggleDarkMode,
}: HeroLandingProps) {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const footerRef = useRef<HTMLElement>(null);
  const footerPathRef = useRef<SVGPathElement>(null);

  // Placeholder images - you'll replace with actual images
  const images = [
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=500&fit=crop',
    'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&h=500&fit=crop',
    'https://images.unsplash.com/photo-1506277886041-6692a6f3fbb4?w=400&h=500&fit=crop',
  ];

  // Auto-scroll images vertically
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentImageIndex((prev) => (prev + 1) % images.length);
    }, 4000);
    return () => clearInterval(timer);
  }, [images.length]);

  useEffect(() => {
    if (!footerRef.current || !footerPathRef.current) {
      return;
    }

    const trigger = ScrollTrigger.create({
      trigger: footerRef.current,
      start: 'top bottom',
      toggleActions: 'play pause resume reverse',
      onEnter: (self) => {
        const velocity = self.getVelocity();
        const variation = Math.min(Math.abs(velocity / 10000), 0.85);

        gsap.fromTo(
          footerPathRef.current,
          {
            attr: { d: downPath },
          },
          {
            duration: 2,
            attr: { d: centerPath },
            ease: `elastic.out(${1 + variation}, ${1 - variation})`,
            overwrite: true,
          },
        );
      },
    });

    return () => {
      trigger.kill();
    };
  }, []);

  return (
    <div className={`hero-landing ${darkMode ? 'dark-mode' : ''}`}>
      {/* Header */}
      <header className="hero-header">
        <div className="header-content">
          {/* Logo */}
          <div className="logo">
            <span className="logo-text">Bizpro</span>
          </div>

          {/* Navigation */}
          <nav className="nav-menu">
            <a href="#" className="nav-link active">
              Home
            </a>
            <a href="#" className="nav-link">
              About
            </a>
            <a href="#" className="nav-link">
              Services
            </a>
            <a href="#" className="nav-link">
              Reviews
            </a>
            <a href="#" className="nav-link">
              Support
            </a>
          </nav>

          {/* Right side buttons */}
          <div className="header-actions">
            <button
              className="mode-toggle-btn"
              onClick={onToggleDarkMode}
              title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {darkMode ? <Sun size={16} /> : <Moon size={16} />}
            </button>
            <button className="sign-in-btn" onClick={onSignIn}>
              Sign In
            </button>
            <button className="free-trial-btn" onClick={onFreeTrial}>
              Free Trial
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="hero-section">
        {/* Left Side */}
        <div className="hero-left">
          <div className="hero-content">
            {/* Main Heading */}
            <h1 className="hero-heading">
              Perfect place for your business promotion
              <span className="emoji"> 🤝</span>
            </h1>

            {/* Description */}
            <p className="hero-description">
              Businesses generally promote their brand, products, and services by identifying audience.
            </p>

            {/* Get Started Button */}
            <button className="get-started-btn">Get Started</button>

            {/* Quote Section */}
            <div className="quote-section">
              <div className="quote-icon">❝</div>
              <p className="quote-text">
                There's no shortage of ideas, what's missing is the will to execute them.
              </p>
              <p className="quote-author">– Seth Godin</p>
              <div className="rating">⭐ 4.9</div>
            </div>
          </div>
        </div>

        {/* Right Side - Vertical Image Carousel */}
        <div className="hero-right">
          <div className="image-carousel">
            {images.map((img, index) => (
              <div
                key={index}
                className={`carousel-image ${index === currentImageIndex ? 'active' : ''}`}
              >
                <img src={img} alt={`Slide ${index + 1}`} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Global Promotion Section */}
      <GlobalPromotion darkMode={darkMode} />

      <section className="features-section">
        <div className="features-inner">
          <h2 className="features-title">Forma Chat Features</h2>
          <div className="features-grid">
            {features.map((feature) => (
              <article key={feature} className="feature-card">
                <span className="feature-dot" />
                <p>{feature}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <p className={`scroll-down-hint ${darkMode ? 'dark' : ''}`}>scroll down</p>

      <footer ref={footerRef} className="wave-footer">
        <svg
          preserveAspectRatio="none"
          id="footer-img"
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 2278 683"
        >
          <defs>
            <linearGradient id="grad-1" x1="0" y1="0" x2="2278" y2="683" gradientUnits="userSpaceOnUse">
              <stop offset="0.2" stopColor="#fec5fb" />
              <stop offset="0.8" stopColor="#00bae2" />
            </linearGradient>
          </defs>
          <path
            ref={footerPathRef}
            className="footer-svg"
            id="bouncy-path"
            fill="url(#grad-1)"
            d={downPath}
          />
        </svg>
      </footer>
    </div>
  );
}
