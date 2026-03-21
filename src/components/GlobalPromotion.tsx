import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import './GlobalPromotion.css';

gsap.registerPlugin(ScrollTrigger);

interface GlobalPromotionProps {
  darkMode: boolean;
}

export default function GlobalPromotion({ darkMode }: GlobalPromotionProps) {
  const sectionRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const avatarsRef = useRef<HTMLDivElement[]>([]);

  // Mock avatar data
  const avatars = [
    { id: 1, top: '15%', left: '10%', color: 'bg-blue-500' },
    { id: 2, top: '25%', left: '75%', color: 'bg-purple-500' },
    { id: 3, top: '60%', left: '85%', color: 'bg-pink-500' },
    { id: 4, top: '75%', left: '15%', color: 'bg-yellow-500' },
    { id: 5, top: '70%', left: '50%', color: 'bg-green-500' },
  ];

  useEffect(() => {
    if (!sectionRef.current || !svgRef.current) return;

    // Timeline for staggered animations
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: sectionRef.current,
        start: 'top center',
        once: true,
      },
    });

    // Animate SVG paths (curves)
    const paths = svgRef.current.querySelectorAll('path');
    paths.forEach((path: SVGPathElement) => {
      const length = path.getTotalLength();
      gsap.set(path, {
        strokeDasharray: length,
        strokeDashoffset: length,
        opacity: 0,
      });

      tl.to(
        path,
        {
          strokeDashoffset: 0,
          opacity: 1,
          duration: 1.5,
          ease: 'power2.inOut',
        },
        0.2
      );
    });

    // Animate arrows/circles along paths
    const circles = svgRef.current.querySelectorAll('circle');
    circles.forEach((circle: SVGCircleElement, index: number) => {
      gsap.set(circle, { opacity: 0 });
      tl.to(
        circle,
        {
          opacity: 1,
          duration: 0.6,
          ease: 'back.out',
        },
        1 + index * 0.15
      );
    });

    // Animate center icon (pulse effect)
    const centerIcon = svgRef.current.querySelector('.center-icon');
    if (centerIcon) {
      gsap.set(centerIcon, { opacity: 0, scale: 0.5 });
      tl.to(
        centerIcon,
        {
          opacity: 1,
          scale: 1,
          duration: 0.7,
          ease: 'back.out',
        },
        0
      );

      // Continuous pulse after animation
      gsap.to(centerIcon, {
        scale: 1.15,
        duration: 0.6,
        yoyo: true,
        repeat: -1,
        ease: 'sine.inOut',
        delay: 1.5,
      });
    }

    // Animate avatars
    avatarsRef.current.forEach((avatar, index) => {
      gsap.set(avatar, { opacity: 0, scale: 0 });
      tl.to(
        avatar,
        {
          opacity: 1,
          scale: 1,
          duration: 0.5,
          ease: 'back.out',
        },
        1.2 + index * 0.15
      );

      // Floating animation
      gsap.to(avatar, {
        y: 10,
        duration: 2 + index * 0.2,
        yoyo: true,
        repeat: -1,
        ease: 'sine.inOut',
        delay: 2 + index * 0.15,
      });
    });

    // Animate heading and text
    const heading = sectionRef.current.querySelector('h2');
    const description = sectionRef.current.querySelector('p');

    if (heading) {
      gsap.set(heading, { opacity: 0, y: 20 });
      tl.to(
        heading,
        {
          opacity: 1,
          y: 0,
          duration: 0.7,
          ease: 'power2.out',
        },
        0
      );
    }

    if (description) {
      gsap.set(description, { opacity: 0, y: 10 });
      tl.to(
        description,
        {
          opacity: 1,
          y: 0,
          duration: 0.7,
          ease: 'power2.out',
        },
        0.2
      );
    }
  }, []);

  return (
    <section ref={sectionRef} className={`global-promotion ${darkMode ? 'dark-mode' : ''}`}>
      <div className="promotion-content">
        {/* Text Content */}
        <div className="promotion-text">
          <h2>Global promotion</h2>
          <p>
            Businesses generally promote their brand, products, and services by identifying
            audience. No promotion strategy is one of the most important processes in marketing.
          </p>
        </div>

        {/* Map Visualization */}
        <div className="map-container">
          {/* World Map SVG Background */}
          <svg
            ref={svgRef}
            className="world-map"
            viewBox="0 0 1000 600"
            preserveAspectRatio="xMidYMid slice"
          >
            {/* Faded world map background - represented by grid */}
            <defs>
              <pattern
                id="grid"
                width="50"
                height="50"
                patternUnits="userSpaceOnUse"
              >
                <path
                  d="M 50 0 L 0 0 0 50"
                  fill="none"
                  stroke="#e0e0e0"
                  strokeWidth="0.5"
                />
              </pattern>
            </defs>
            <rect width="1000" height="600" fill="url(#grid)" opacity="0.3" />

            {/* Curved paths connecting center to avatars */}
            {/* Path 1 - Top Left */}
            <path
              d="M 500 300 Q 300 200 150 100"
              fill="none"
              stroke="#00d4ff"
              strokeWidth="2"
              strokeLinecap="round"
            />
            {/* Arrow/Circle on Path 1 */}
            <circle cx="300" cy="220" r="4" fill="#00d4ff" className="path-dot" />

            {/* Path 2 - Top Right */}
            <path
              d="M 500 300 Q 700 150 800 80"
              fill="none"
              stroke="#00d4ff"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <circle cx="700" cy="180" r="4" fill="#00d4ff" className="path-dot" />

            {/* Path 3 - Right */}
            <path
              d="M 500 300 Q 750 250 850 280"
              fill="none"
              stroke="#00d4ff"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <circle cx="750" cy="260" r="4" fill="#00d4ff" className="path-dot" />

            {/* Path 4 - Bottom Right */}
            <path
              d="M 500 300 Q 700 400 800 480"
              fill="none"
              stroke="#00d4ff"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <circle cx="700" cy="400" r="4" fill="#00d4ff" className="path-dot" />

            {/* Path 5 - Bottom Left */}
            <path
              d="M 500 300 Q 300 420 200 500"
              fill="none"
              stroke="#00d4ff"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <circle cx="300" cy="390" r="4" fill="#00d4ff" className="path-dot" />

            {/* Center Icon */}
            <g className="center-icon">
              <rect x="475" y="275" width="50" height="50" rx="4" fill="#00d4ff" />
              <path
                d="M 487 295 L 500 310 L 513 295 M 500 310 L 500 320"
                stroke="white"
                strokeWidth="2"
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </g>
          </svg>

          {/* Avatars positioned around the map */}
          <div className="avatars-container">
            {avatars.map((avatar, index) => (
              <div
                key={avatar.id}
                ref={(el) => {
                  if (el) avatarsRef.current[index] = el;
                }}
                className={`avatar ${avatar.color}`}
                style={{
                  top: avatar.top,
                  left: avatar.left,
                }}
              >
                👤
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
