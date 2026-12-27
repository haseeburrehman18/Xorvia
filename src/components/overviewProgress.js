import React from "react";

function OverviewProgress({ name, per, active, onHover, onClick }) {
  const value = Math.min(100, Math.max(0, per));
  const fill =
    value <= 33 ? "from-rose-500 to-orange-400"
    : value <= 66 ? "from-amber-500 to-yellow-400"
    : "from-[#4a6cf7] to-[#9d6cff]";

  return (
    <button
      type="button"
      onClick={onClick}
      onMouseEnter={() => onHover?.(true)}
      onMouseLeave={() => onHover?.(false)}
      onFocus={() => onHover?.(true)}
      onBlur={() => onHover?.(false)}
      className={`block w-full rounded-lg px-2 py-2 text-left transition ${active ? "bg-indigo-50" : ""} ${onClick ? "cursor-pointer" : "cursor-default"}`}
    >
      <span className="flex justify-between text-sm">
        <span className="text-slate-600">{name}</span>
        <span className="font-semibold text-slate-900">{value}%</span>
      </span>
      <span className="mt-2 block h-2 overflow-hidden rounded-full bg-slate-100">
        <span
          className={`block h-full rounded-full bg-linear-to-r transition-all duration-1000 ${fill}`}
          style={{ width: `${value}%` }}
        />
      </span>
    </button>
  );
}

export default OverviewProgress;