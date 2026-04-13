import { useState } from 'react';

const navLinks = ['Demos', 'About', 'Blog', 'Pages', 'Contact'];

interface NavbarProps {
	onLogin: () => void;
	onGetStarted: () => void;
}

export default function Navbar({ onLogin, onGetStarted }: NavbarProps) {
	const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

	return (
		<header className="w-full border-zinc-200 bg-[#f3f3f3]">
			<div className="mx-auto flex min-h-20.5 w-full max-w-295 items-center px-4 sm:px-6 lg:px-10">
				<a href="#" className="text-[34px] font-bold leading-none tracking-[-0.03em] sm:text-[38px]" aria-label="Apex home">
					<span className="text-[#f58a07]">F</span>
					<span className="text-[#f27106]">orma</span>
				</a>

				<button
					type="button"
					className="ml-auto inline-flex h-10 w-10 items-center justify-center rounded-lg border border-zinc-300 bg-white text-zinc-700 md:hidden"
					onClick={() => setMobileMenuOpen((prev) => !prev)}
					aria-expanded={mobileMenuOpen}
					aria-label="Toggle navigation"
				>
					<div className="flex flex-col items-center gap-1.5">
						<span className="h-0.5 w-5 rounded-full bg-zinc-700" />
						<span className="h-0.5 w-5 rounded-full bg-zinc-700" />
						<span className="h-0.5 w-5 rounded-full bg-zinc-700" />
					</div>
				</button>

				<nav
					className={`absolute left-0 right-0 top-20.5 z-20 border-b border-zinc-200 bg-[#f3f3f3] px-4 py-5 sm:px-6 md:static md:ml-auto md:flex md:w-full md:max-w-225 md:items-center md:justify-between md:border-b-0 md:bg-transparent md:px-0 md:py-0 ${
						mobileMenuOpen ? 'block' : 'hidden md:flex'
					}`}
				>
					<ul className="flex flex-col gap-4 md:flex-row md:items-center md:gap-10">
						{navLinks.map((item) => (
							<li key={item}>
								<a
									href="#"
									onClick={() => setMobileMenuOpen(false)}
									className="text-[14px] font-medium text-zinc-800 transition-colors hover:text-[#f58a07]"
								>
									{item}
								</a>
							</li>
						))}
					</ul>

					<div className="mt-5 flex items-center justify-between gap-5 md:mt-0 md:justify-end md:gap-7">
						<button
							type="button"
							onClick={() => {
								setMobileMenuOpen(false);
								onLogin();
							}}
							className="text-[14px] font-medium text-zinc-900 transition-colors hover:text-[#f58a07]"
						>
							Login
						</button>
						<button
							type="button"
							onClick={() => {
								setMobileMenuOpen(false);
								onGetStarted();
							}}
							className="rounded-lg bg-[#f58a07] px-4 py-2.5 text-[13px] font-semibold text-white transition-colors hover:bg-[#e47e06] sm:px-5"
						>
							Get Started Free
						</button>
					</div>
				</nav>
			</div>
		</header>
	);
}
