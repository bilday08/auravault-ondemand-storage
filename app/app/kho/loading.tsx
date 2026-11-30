const SHIMMER = "block rounded-lg bg-[linear-gradient(90deg,#F3EEE6_0%,#EFE7DA_50%,#F3EEE6_100%)] animate-pulse";

/** Trạng thái đang tải (design App-KhoTai-Mobile). */
export default function Loading() {
  return (
    <div className="flex flex-col gap-4" aria-busy="true">
      <div className="flex items-end justify-between gap-3">
        <div>
          <span className={`${SHIMMER} mb-2 h-4 w-28 md:hidden`} aria-hidden />
          <h1 className="text-[26px] leading-[34px] font-extrabold md:text-[32px] md:leading-10">Kho của tôi</h1>
        </div>
        <span className="size-12 rounded-full bg-primary-100 md:hidden" aria-hidden />
      </div>
      <p role="status" aria-live="polite" className="flex items-center gap-2.5 text-base font-bold text-primary-700">
        <span aria-hidden className="size-5 animate-spin rounded-full border-[3px] border-primary-200 border-t-primary-700" />
        Đang tải kho của bạn…
      </p>
      <div className="grid grid-cols-2 gap-2.5 rounded-[22px] bg-primary-100 p-4 lg:grid-cols-4" aria-hidden>
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="flex flex-col gap-2 rounded-[14px] bg-white/60 p-3">
            <span className={`${SHIMMER} h-3 w-3/5`} />
            <span className={`${SHIMMER} h-5 w-4/5`} />
          </div>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-2.5 md:hidden" aria-hidden>
        <span className={`${SHIMMER} h-14 rounded-md`} />
        <span className={`${SHIMMER} h-14 rounded-md`} />
      </div>
      <div className="flex flex-col gap-3 rounded-[20px] border border-neutral-200 bg-white p-4" aria-hidden>
        <span className={`${SHIMMER} h-5 w-2/5`} />
        <div className="grid grid-cols-2 gap-2.5">
          <span className={`${SHIMMER} h-16 rounded-[14px]`} />
          <span className={`${SHIMMER} h-16 rounded-[14px]`} />
        </div>
        <span className={`${SHIMMER} h-28 rounded-[14px]`} />
      </div>
      <div className="grid gap-2.5 xl:grid-cols-2" aria-hidden>
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="flex items-center gap-3 rounded-lg border border-neutral-200 bg-white p-2.5">
            <span className={`${SHIMMER} size-[76px] shrink-0 rounded-md`} />
            <span className="flex flex-1 flex-col gap-2">
              <span className={`${SHIMMER} h-3 w-2/5`} />
              <span className={`${SHIMMER} h-4 w-3/4`} />
              <span className={`${SHIMMER} h-3 w-1/2`} />
            </span>
            <span className={`${SHIMMER} size-11 shrink-0 rounded-sm`} />
          </div>
        ))}
      </div>
    </div>
  );
}
