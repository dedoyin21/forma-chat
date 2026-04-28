const testimonials = [
	{
		quote: '"Incredible Experience"',
		body:
			'We had an incredible experience working with Mixland and were impressed they made such a big difference in only three weeks. Our team is so grateful for the wonderful improvements they made and their ability to get familiar with the concept so quickly.',
		name: 'Wade Warren',
		role: 'CEO, ABC Corporation',
		avatar: '/clientgirl.png',
	},
	{
		quote: '"Dependable, Responsive, Professional"',
		body:
			'Fermin Apps has collaborated with Mixland team for several projects such as Photo Sharing Apps and Custom Social Networking Apps. The experience has been pleasant, professional and exceeding our expectations. The team is always thinking beyond.',
		name: 'Esther Howard',
		role: 'CEO, ABC Corporation',
		avatar: '/clientwoman.png',
	},
];

export default function Client() {
	return (
		<section className="relative overflow-hidden bg-[#f58a07] py-16 sm:py-20 lg:py-20">
			<div className="pointer-events-none absolute -left-24 -top-20 h-80 w-80 rounded-full border border-white/25 sm:-left-20 sm:h-96 sm:w-96" />
			<div className="pointer-events-none absolute -left-12 -top-8 h-56 w-56 rounded-full border border-white/20 sm:h-72 sm:w-72" />

			<div className="relative mx-auto w-full max-w-295 px-4 sm:px-6 lg:px-10">
				<h2 className="mx-auto max-w-100 text-center text-[34px] font-bold leading-[1.12] tracking-[-0.02em] text-white sm:text-[44px] lg:text-[40px]">
					Our blessed client said about us
					<span className="ml-2 inline-block align-middle">😍</span>
				</h2>

				<div className="mt-10 grid grid-cols-1 gap-8 lg:mt-14 lg:grid-cols-2 lg:gap-12">
					{testimonials.map((item) => (
						<article key={item.name} className="mx-auto w-full max-w-140">
							<div className="relative rounded-xl bg-white px-6 py-8 text-center shadow-[0_18px_35px_rgba(15,23,42,0.16)] sm:px-8 sm:py-10">
								<p className="text-[18px] font-semibold text-[#FB8E0B]">{item.quote}</p>
								<p className="mt-5 text-[14px] leading-7 text-[#383A47] sm:text-[15px]">{item.body}</p>
								<span className="absolute left-1/2 top-full h-4 w-4 -translate-x-1/2 -translate-y-1/2 rotate-45 bg-white" />
							</div>

							<div className="mt-6 flex items-center justify-center gap-3 text-white">
								<img
									src={item.avatar}
									alt={`${item.name} avatar`}
									className="h-12 w-12 rounded-full border-2 border-white/90 object-cover"
								/>
								<div>
									<p className="text-sm font-semibold sm:text-[15px]">{item.name}</p>
									<p className="text-xs text-white/80">{item.role}</p>
								</div>
							</div>
						</article>
					))}
				</div>
			</div>
		</section>
	);
}
