import { ArrowRight } from 'lucide-react';
import ConversationSections from './ConversationSections';
import Navbar from './navbar';

interface HeroProps {
	onSignIn: () => void;
	onSignUp: () => void;
}

export default function Hero({ onSignIn, onSignUp }: HeroProps) {
	return (
		<div className="min-h-screen bg-[#f3f3f3] text-zinc-900">
			<Navbar onLogin={onSignIn} onGetStarted={onSignUp} />

			<section className="mx-auto grid w-full max-w-295 grid-cols-1 items-center gap-10 px-4 pb-12 pt-8 sm:px-6 sm:pt-12 lg:grid-cols-2 lg:gap-8 lg:px-10 lg:pb-8 lg:pt-0">
				<div className="order-2 lg:order-1">
					<h1 className="max-w-140 text-[38px] font-bold leading-[1.12] tracking-[-0.03em] text-zinc-900 sm:text-[50px] lg:text-[48px]">
						Start chatting with customers, anytime, anywhere with Apex
					</h1>

					<p className="mt-5 text-[14px] leading-8 text-zinc-500 sm:text-[17px]">
						Great software that allows you to chat from any place at any time without any interruption.
					</p>

					<button
						type="button"
						onClick={onSignUp}
						className="mt-8 inline-flex items-center gap-2 rounded-lg bg-[#f58a07] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#e47e06]"
					>
						Start Chatting Now
						<ArrowRight size={14} />
					</button>

					<div className="mt-12 flex flex-wrap items-center gap-x-8 gap-y-5 sm:mt-14">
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
								<p className="text-[40px] font-semibold leading-none tracking-[-0.03em] text-zinc-900">2,291</p>
								<p className="mt-1 text-sm text-zinc-400">Happy Customers</p>
							</div>
						</div>

						<div className="h-12 w-px bg-zinc-300" />

						<div>
							<p className="text-[38px] font-semibold leading-none tracking-[-0.03em] text-zinc-900">4.8/5</p>
							<div className="mt-2 flex items-center gap-2">
								<p className="text-[15px] text-amber-400">★★★★★</p>
								<span className="text-sm text-zinc-400">Rating</span>
							</div>
						</div>
					</div>
				</div>

				<div className="relative order-1 mx-auto w-full max-w-140 lg:order-2 lg:max-w-none">
					<div className="pointer-events-none absolute right-4 top-16 hidden h-72.5 w-72.5 rounded-full border-4 border-zinc-900/70 lg:block" />

					<img
						src="/femalesmiling.png"
						alt="Smiling customer using mobile"
						className="relative z-10 ml-auto w-full max-w-140 object-contain"
					/>

					<div className="absolute bottom-16 left-0 z-20 w-60 rounded-xl p-3 sm:w-68.75">
						<div className="flex items-start gap-3">
							<img
								src="/reviewtwo.png"
								alt="Ronald Richards avatar"
								className="object-cover"
							/>
						</div>
					</div>

					<div className="absolute right-0 top-70 z-20 w-58.75 p-3 sm:w-66.25">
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

			<ConversationSections />
		</div>
	);
}
