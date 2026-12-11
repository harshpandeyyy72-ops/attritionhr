export function SkeletonSlide() {
  return (
    <div
      role="status"
      aria-label="Parsing employee data"
      className="space-y-4 animate-pulse"
    >
      <div className="h-5 w-44 rounded-lg bg-[#EFEAE0] dark:bg-[#262C3D]" />
      <div className="h-9 w-3/4 rounded-xl bg-[#EFEAE0] dark:bg-[#262C3D]" />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
        <div className="md:col-span-2 h-52 rounded-2xl bg-[#EFEAE0] dark:bg-[#262C3D]" />
        <div className="h-52 rounded-2xl bg-[#EFEAE0] dark:bg-[#262C3D]" />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="h-28 rounded-2xl bg-[#EFEAE0] dark:bg-[#262C3D]" />
        <div className="h-28 rounded-2xl bg-[#EFEAE0] dark:bg-[#262C3D]" />
        <div className="h-28 rounded-2xl bg-[#EFEAE0] dark:bg-[#262C3D]" />
      </div>
    </div>
  );
}
