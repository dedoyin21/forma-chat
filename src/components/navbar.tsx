import { useState } from 'react';
import './navbar.css';

const navLinks = ['Demos', 'About', 'Blog', 'Pages', 'Contact'];

export default function Navbar() {
	const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

	return (
		<header className="apex-navbar">
			<div className="apex-navbar__container">
				<a href="#" className="apex-navbar__logo" aria-label="Apex home">
					<span className="apex-navbar__logo-mark">A</span>
					<span className="apex-navbar__logo-text">pex</span>
				</a>

				<button
					type="button"
					className="apex-navbar__menu-button"
					onClick={() => setMobileMenuOpen((prev) => !prev)}
					aria-expanded={mobileMenuOpen}
					aria-label="Toggle navigation"
				>
					<span />
					<span />
					<span />
				</button>

				<nav className={`apex-navbar__nav ${mobileMenuOpen ? 'is-open' : ''}`}>
					<ul className="apex-navbar__links">
						{navLinks.map((item) => (
							<li key={item}>
								<a href="#" className="apex-navbar__link">
									{item}
								</a>
							</li>
						))}
					</ul>

					<div className="apex-navbar__actions">
						<a href="#" className="apex-navbar__login">
							Login
						</a>
						<button type="button" className="apex-navbar__cta">
							Get Started Free
						</button>
					</div>
				</nav>
			</div>
		</header>
	);
}
