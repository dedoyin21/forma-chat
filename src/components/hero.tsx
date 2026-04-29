import { ArrowRight } from 'lucide-react';
import Navbar from './navbar';

interface HeroProps {
	onSignIn: () => void;
	onSignUp: () => void;
	darkMode: boolean;
	onToggleDarkMode: () => void;
}

export default function Hero({ onSignIn, onSignUp, darkMode, onToggleDarkMode }: HeroProps) {
	return (
		<div className={`min-h-screen ${darkMode ? 'bg-gray-900 text-white' : 'bg-[#f3f3f3] text-zinc-900'}`}>
			<Navbar onLogin={onSignIn} onGetStarted={onSignUp} darkMode={darkMode} onToggleDarkMode={onToggleDarkMode} />

			<section className={`mx-auto grid w-full max-w-295 grid-cols-1 items-start gap-8 px-3 pb-8 pt-24 sm:px-6 sm:pt-32 lg:grid-cols-2 lg:items-center lg:gap-8 lg:px-10 lg:pb-8 lg:pt-24`}>
				<div className="order-1">
					<h1 className={`max-w-140 text-[48px] font-bold leading-[1.08] tracking-[-0.03em] ${darkMode ? 'text-white' : 'text-zinc-900'} sm:text-[50px] lg:text-[48px]`}>
						Start chatting with customers, anytime, anywhere with Apex
					</h1>

					<p className={`mt-4 max-w-md text-[15px] leading-7 ${darkMode ? 'text-gray-400' : 'text-zinc-500'} sm:mt-5 sm:text-[17px]`}>
						Great software that allows you to chat from any place at any time without any interruption.
					</p>

					<button
						type="button"
						onClick={onSignUp}
						className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#FB8E0B] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#e47e06] sm:mt-8 sm:px-6"
					>
						<span className="sm:hidden">Get started now</span>
						<span className="hidden sm:inline">Start Chatting Now</span>
						<ArrowRight size={14} />
					</button>

					<div className="mt-8 flex flex-col gap-4 sm:mt-14 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-8 sm:gap-y-5">
						<div className="flex items-center gap-4">
							<div className="flex -space-x-3">
								<img
									src="/reviewone.png"
									alt="Customer avatar"
									className="h-11 w-11 rounded-full border-2 border-white object-cover"
								/>
								<img
									src="/reviewtwo.png"
									alt="Customer avatar"
									className="h-11 w-11 rounded-full border-2 border-white object-cover"
								/>
								<img
									src="/reviewone.png"
									alt="Customer avatar"
									className="h-11 w-11 rounded-full border-2 border-white object-cover"
								/>
							</div>
							<div>
								<p className={`text-[39px] font-semibold leading-none tracking-[-0.03em] ${darkMode ? 'text-white' : 'text-zinc-900'}`}>2,291</p>
								<p className={`mt-1 text-sm ${darkMode ? 'text-gray-400' : 'text-zinc-400'}`}>Happy Customers</p>
							</div>
						</div>

						<div className={`hidden h-12 w-px ${darkMode ? 'bg-gray-700' : 'bg-zinc-300'} sm:block`} />

						<div>
							<p className={`text-[42px] font-semibold leading-none tracking-[-0.03em] ${darkMode ? 'text-white' : 'text-zinc-900'} sm:text-[38px]`}>4.8/5</p>
							<div className="mt-2 flex items-center gap-2">
								<p className="text-[15px] text-amber-400">★★★★★</p>
								<span className={`text-sm ${darkMode ? 'text-gray-400' : 'text-zinc-400'}`}>Rating</span>
							</div>
						</div>
					</div>
				</div>

				<div className="relative order-2 mx-auto -mt-1 w-full max-w-140 overflow-hidden lg:order-2 lg:mt-0 lg:max-w-none">
					<div className={`pointer-events-none absolute right-4 top-16 hidden h-72.5 w-72.5 rounded-full border-4 ${darkMode ? 'border-gray-400/70' : 'border-zinc-900/70'} lg:block`} />

					<img
						src="/femalesmiling.png"
						alt="Smiling customer using mobile"
						className="relative z-10 ml-auto w-full max-w-140 object-contain"
					/>

					<div className="absolute bottom-22 left-1 z-20 w-50 rounded-xl p-3 sm:bottom-16 sm:left-0 sm:w-68.75">
						<div className="flex items-start gap-3">
							<img
								src="/reviewtwo.png"
								alt="Ronald Richards avatar"
								className="object-cover"
							/>
						</div>
					</div>

					<div className="absolute right-1 top-56 z-20 w-50 p-3 sm:right-0 sm:top-70 sm:w-66.25">
						<div className="flex items-start gap-3">
							<img
								src="/reviewone.png"
								alt="Jenny Wilson avatar"
								className="object-cover"
							/>
						</div>
					</div>
				</div>
			</section>

			
		</div>
	);
}
