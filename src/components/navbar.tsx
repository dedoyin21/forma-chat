import { useState } from 'react';
import { Moon, Sun } from 'lucide-react';

const navLinks = ['Demos', 'About', 'Blog', 'Pages', 'Contact'];

interface NavbarProps {
	onLogin: () => void;
	onGetStarted: () => void;
	darkMode: boolean;
	onToggleDarkMode: () => void;
}

export default function Navbar({ onLogin, onGetStarted, darkMode, onToggleDarkMode }: NavbarProps) {
	const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

	return (
		<header className={`fixed top-0 left-0 right-0 z-50 w-full border-b ${darkMode ? 'border-gray-700 bg-gray-800' : 'border-zinc-200 bg-[#f3f3f3]'}`}>
			<div className={`mx-auto flex min-h-16 w-full max-w-295 items-center px-3 sm:min-h-20.5 sm:px-6 lg:px-10`}>
				<a href="#" className={`text-[16px] font-bold leading-none tracking-[-0.02em] sm:text-[38px]`} aria-label="Forma home">
					<span className="text-[#f58a07]">F</span>
					<span className={darkMode ? 'text-white' : 'text-[#f27106]'}>orma</span>
				</a>

				<button
					type="button"
					className={`ml-auto inline-flex h-8 w-8 items-center justify-center md:hidden ${darkMode ? 'text-gray-300' : 'text-zinc-700'}`}
					onClick={() => setMobileMenuOpen((prev) => !prev)}
					aria-expanded={mobileMenuOpen}
					aria-label="Toggle navigation"
				>
					<div className="flex flex-col items-center gap-1.25">
						<span className={`h-0.5 w-4 rounded-full ${darkMode ? 'bg-gray-300' : 'bg-zinc-700'}`} />
						<span className={`h-0.5 w-4 rounded-full ${darkMode ? 'bg-gray-300' : 'bg-zinc-700'}`} />
						<span className={`h-0.5 w-4 rounded-full ${darkMode ? 'bg-gray-300' : 'bg-zinc-700'}`} />
					</div>
				</button>

				<nav
					className={`absolute left-0 right-0 top-20.5 z-20 border-b md:border-b-0 px-4 py-5 sm:px-6 md:static md:ml-auto md:flex md:w-full md:max-w-225 md:items-center md:justify-between md:border-b-0 md:px-0 md:py-0 md:bg-transparent ${
						darkMode ? 'border-gray-700 bg-gray-800' : 'border-zinc-200 bg-[#f3f3f3]'
					} ${
						mobileMenuOpen ? 'block' : 'hidden md:flex'
					}`}
				>
					<ul className="flex flex-col gap-4 md:flex-row md:items-center md:gap-10">
						{navLinks.map((item) => (
							<li key={item}>
								<a
									href="#"
									onClick={() => setMobileMenuOpen(false)}
									className={`text-[14px] font-medium transition-colors ${darkMode ? 'text-gray-300 hover:text-[#FB8E0B]' : 'text-zinc-800 hover:text-[#f58a07]'}`}
								>
									{item}
								</a>
							</li>
						))}
					</ul>

					<div className="mt-5 flex items-center justify-between gap-5 md:mt-0 md:justify-end md:gap-7">
						<button
							type="button"
							onClick={onToggleDarkMode}
							className={`inline-flex h-8 w-8 items-center justify-center rounded-lg transition-colors ${darkMode ? 'text-gray-300 hover:bg-gray-700' : 'text-zinc-700 hover:bg-gray-100'}`}
							title={darkMode ? 'Light mode' : 'Dark mode'}
						>
							{darkMode ? (
								<Sun size={18} />
							) : (
								<Moon size={18} />
							)}
						</button>
						<button
							type="button"
							onClick={() => {
								setMobileMenuOpen(false);
								onLogin();
							}}
							className={`text-[14px] font-medium transition-colors ${darkMode ? 'text-gray-300 hover:text-[#FB8E0B]' : 'text-zinc-900 hover:text-[#f58a07]'}`}
						>
							Login
						</button>
						<button
							type="button"
							onClick={() => {
								setMobileMenuOpen(false);
								onGetStarted();
							}}
							className="rounded-lg bg-[#FB8E0B] px-4 py-2.5 text-[13px] font-semibold text-white transition-colors hover:bg-[#e47e06] sm:px-5"
						>
							Get Started Free
						</button>
					</div>
				</nav>
			</div>
		</header>
	);
}
