import { useEffect, useRef, useState } from 'react';

const WEBSITE_TARGET = 4300;
const CHATS_TARGET = 7000000;
const COUNT_DURATION_MS = 1400;

function formatCompactCount(value: number): string {
	if (value >= 1000000) {
		const millions = value / 1000000;
		const rounded = millions >= 10 ? Math.round(millions) : Math.round(millions * 10) / 10;
		return `${Number.isInteger(rounded) ? rounded.toFixed(0) : rounded.toFixed(1)}M+`;
	}

	if (value >= 1000) {
		const thousands = Math.round((value / 1000) * 10) / 10;
		return `${thousands.toFixed(1)}K+`;
	}

	return `${value}+`;
}

export default function Direct() {
	const sectionRef = useRef<HTMLElement | null>(null);
	const wasInViewRef = useRef(false);
	const [progress, setProgress] = useState(0);
	const [animationCycle, setAnimationCycle] = useState(0);

	useEffect(() => {
		const observedSection = sectionRef.current;

		if (!observedSection) {
			return;
		}

		const observer = new IntersectionObserver(
			(entries) => {
				const [entry] = entries;

				if (entry.isIntersecting && !wasInViewRef.current) {
					wasInViewRef.current = true;
					setProgress(0);
					setAnimationCycle((currentCycle) => currentCycle + 1);
				}

				if (!entry.isIntersecting) {
					wasInViewRef.current = false;
				}
			},
			{ threshold: 0.45 }
		);

		observer.observe(observedSection);

		return () => observer.disconnect();
	}, []);

	useEffect(() => {
		if (animationCycle === 0) {
			return;
		}

		const animationStart = performance.now();
		let frameId = 0;

		const animate = (now: number) => {
			const elapsed = now - animationStart;
			const nextProgress = Math.min(elapsed / COUNT_DURATION_MS, 1);
			setProgress(nextProgress);

			if (nextProgress < 1) {
				frameId = requestAnimationFrame(animate);
			}
		};

		frameId = requestAnimationFrame(animate);

		return () => cancelAnimationFrame(frameId);
	}, [animationCycle]);

	const websiteCount = Math.round(WEBSITE_TARGET * progress);
	const chatsCount = Math.round(CHATS_TARGET * progress);
	const websiteDisplay = progress >= 1 ? '4.3K+' : formatCompactCount(websiteCount);
	const chatsDisplay = progress >= 1 ? '7M+' : formatCompactCount(chatsCount);

	return (
		<section ref={sectionRef} className="bg-[#f3f3f3] py-16 sm:py-20 lg:py-16">
			<div className="mx-auto grid w-full max-w-295 grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:px-10">
				<div className="flex justify-center lg:justify-start">
					<img src="/direct.png" alt="Customer inbox preview" className="w-full max-w-[440px] object-contain" />
				</div>

				<div className="mx-auto w-full max-w-117.5">
					<h2 className="text-[40px] font-bold leading-[1.08] tracking-[-0.03em] text-[#1B1C20] sm:text-[48px] lg:text-[50px]">
						Get direct orders from your customers
					</h2>
					<p className="mt-6 max-w-115 text-[15px] leading-7 text-[#383A47]">
						Create custom landing pages with Rareblocks that converts more visitors than any website.
						With lots of unique blocks, easily build a page with the exact flow your customers need.
					</p>

					<div className="mt-10 flex flex-wrap items-start gap-x-12 gap-y-6">
						<div className="flex items-start gap-4">
							<p className="whitespace-nowrap text-[44px] font-bold leading-none tracking-[-0.02em] tabular-nums text-[#1B1C20]">{websiteDisplay}</p>
							<p className="pt-1 text-sm leading-5 text-[#383A47]">Website&apos;s<br />Powering</p>
						</div>
						<div className="flex items-start gap-4">
							<p className="whitespace-nowrap text-[44px] font-bold leading-none tracking-[-0.02em] tabular-nums text-[#1B1C20]">{chatsDisplay}</p>
							<p className="pt-1 text-sm leading-5 text-[#383A47]">Chats in<br />Last 2022</p>
						</div>
					</div>
				</div>
			</div>
		</section>
	);
}
