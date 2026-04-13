export default function Direct() {
	return (
		<section className="bg-[#f3f3f3] py-14 sm:py-18 lg:py-22">
			<div className="mx-auto grid w-full max-w-295 grid-cols-1 items-center gap-10 px-4 sm:px-6 md:gap-14 lg:grid-cols-2 lg:px-10">
				<div className="relative mx-auto w-full max-w-130">
					<img
						src="/direct.png"
						alt="Customer avatar"
						className="absolute -bottom-7 left-5 border-white object-cover shadow-md"
					/>
				</div>

				<div className="mx-auto w-full max-w-130 lg:max-w-none lg:-translate-y-6">
					<h2 className="text-[34px] font-bold leading-[1.08] tracking-[-0.03em] text-zinc-900 sm:text-[44px] lg:text-[52px]">
						Get direct orders from your customers
					</h2>
					<p className="mt-6 max-w-140 text-[14px] leading-7 text-zinc-600 sm:text-[15px]">
						Create custom landing pages with Rareblocks that converts more visitors than any website.
						With lots of unique blocks, easily build a page with the exact flow your customers need.
					</p>

					<div className="mt-8 flex flex-wrap items-start gap-x-8 gap-y-5 sm:mt-10">
						<div>
							<p className="text-[40px] font-semibold leading-none tracking-[-0.03em] text-zinc-900 sm:text-[48px]">4.3K+</p>
							<p className="mt-1 text-xs text-zinc-500 sm:text-sm">Websites Powering</p>
						</div>
						<div>
							<p className="text-[40px] font-semibold leading-none tracking-[-0.03em] text-zinc-900 sm:text-[48px]">7M+</p>
							<p className="mt-1 text-xs text-zinc-500 sm:text-sm">Chats in Last 2022</p>
						</div>
					</div>
				</div>
			</div>
		</section>
	);
}
