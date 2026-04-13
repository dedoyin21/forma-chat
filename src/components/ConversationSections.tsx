import Client from './client';
import Direct from './direct';

export default function ConversationSections() {
  return (
    <>
      <section className="bg-[#f3f3f3] pb-16 sm:pb-24">
        <div className="mx-auto w-full max-w-295 px-4 sm:px-6 lg:px-10">
          <div className="grid grid-cols-1 items-center gap-10 py-14 md:grid-cols-2 md:gap-12 lg:py-16">
            <div className="mx-auto w-full max-w-125 md:max-w-none">
              <img
                src="/video.png"
                alt="Customer on live video call"
                className="w-full rounded-md object-cover shadow-[0_20px_45px_rgba(0,0,0,0.1)]"
              />
            </div>

            <div className="mx-auto w-full max-w-117.5 md:mx-0">
              <h2 className="text-[38px] font-bold leading-[1.1] tracking-[-0.03em] text-zinc-900 sm:text-[44px] lg:text-[52px]">
                Meet your customers, with live video chat
              </h2>
              <p className="mt-6 text-[14px] leading-7 text-zinc-600 sm:text-[15px]">
                Proin faucibus nibh et sagittis a. Lacinia purus ac amet pellentesque aliquam enim.
              </p>
              <p className="mt-5 text-[13px] leading-6 text-zinc-500 sm:text-[14px]">
                Get paychecks up to two days early. Get a $20 bonus when you receive qualifying direct deposits.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 items-center gap-10 py-14 md:grid-cols-2 md:gap-12 lg:py-16">
            <div className="order-2 mx-auto w-full max-w-125 md:order-1 md:mx-0 md:max-w-117.5">
              <h2 className="text-[38px] font-bold leading-[1.1] tracking-[-0.03em] text-zinc-900 sm:text-[44px] lg:text-[52px]">
                Start selling directly inside conversations
              </h2>
              <p className="mt-6 text-[14px] leading-7 text-zinc-600 sm:text-[15px]">
                There are many variations of passages of Lorem Ipsum available, but the majority have suffered all injected humour or randomised words which don't look even slightly believable.
              </p>
              <button
                type="button"
                className="mt-8 rounded-md bg-[#f58a07] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#e47e06]"
              >
                Start Chatting Now
              </button>
            </div>

            <div className="order-1 mx-auto w-full max-w-132.5 md:order-2 md:max-w-none">
              <img
                src="/chats.png"
                alt="Conversation UI with integrated selling tools"
                className="w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>
      <Direct />
      <Client />
    </>
  );
}
