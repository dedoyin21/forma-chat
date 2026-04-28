import { Facebook, Github, Instagram, Twitter } from 'lucide-react';

const navLinks = ['About', 'Features', 'Works', 'Support'];

export default function Footer() {
	return (
		<footer className="bg-[#f4f4f6] pt-16 sm:pt-20 lg:pt-24">
			<div className="mx-auto w-full max-w-295 px-4 sm:px-6 lg:px-10">
				<div className="mx-auto max-w-2xl text-center">
					<h2 className="text-balance text-[34px] font-bold leading-[1.15] tracking-[-0.03em] text-[#1B1C20] sm:text-[44px] lg:text-[30px]">
						Ready to grow your business? <br /> Start with Apex, become faster <br /> every second
					</h2>
					<button
						type="button"
						className="mt-7 inline-flex items-center rounded-md bg-[#FB8E0B] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#e47e06]"
					>
						Start Chatting Now
					</button>
				</div>

				<div className="mt-16 flex flex-col items-center gap-6 pb-7 sm:mt-20 lg:mt-24 lg:flex-row lg:items-center lg:justify-between lg:gap-8">
					<p className="text-[34px] font-bold leading-none tracking-[-0.03em] text-[#FB8E0B]">Apex</p>

					<nav aria-label="Footer" className="order-3 lg:order-0">
						<ul className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-[13px] text-[#1B1C20]">
							{navLinks.map((item) => (
								<li key={item}>
									<a href="#" className="transition-colors hover:text-[#FB8E0B]">
										{item}
									</a>
								</li>
							))}
						</ul>
					</nav>

					<div className="flex items-center gap-4 text-[#FB8E0B]">
						<a
							href="#"
							aria-label="Twitter"
							className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#FB8E0B] text-white transition-opacity hover:opacity-80"
						>
							<Twitter size={14} fill="currentColor" strokeWidth={1.8} />
						</a>
						<a
							href="#"
							aria-label="Facebook"
							className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#FB8E0B] text-white transition-opacity hover:opacity-80"
						>
							<Facebook size={14} fill="currentColor" strokeWidth={1.8} />
						</a>
						<a
							href="#"
							aria-label="Instagram"
							className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#FB8E0B] text-white transition-opacity hover:opacity-80"
						>
							<Instagram size={14} fill="currentColor" strokeWidth={1.8} />
						</a>
						<a
							href="#"
							aria-label="Github"
							className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#FB8E0B] text-white transition-opacity hover:opacity-80"
						>
							<Github size={14} fill="currentColor" strokeWidth={1.8} />
						</a>
					</div>
				</div>
			</div>

			<div className="border-t border-zinc-200/80">
				<div className="mx-auto flex w-full max-w-295 flex-col items-center justify-between gap-4 px-4 py-5 text-[11px] text-zinc-500 sm:flex-row sm:px-6 lg:px-10">
					<p>© Copyright {new Date().getFullYear()}, All Rights Reserved</p>
					<div className="flex items-center gap-6">
						<a href="#" className="transition-colors hover:text-zinc-700">
							Privacy Policy
						</a>
						<a href="#" className="transition-colors hover:text-zinc-700">
							Terms &amp; Conditions
						</a>
					</div>
				</div>
			</div>
		</footer>
	);
}
