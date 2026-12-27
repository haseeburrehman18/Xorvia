import React from "react";

function Overviewcard({ icon, status, percentage, description, bgcolor, color, onClick }) {
  const Tag = onClick ? "button" : "div";
  return (
    <Tag
      type={onClick ? "button" : undefined}
      onClick={onClick}
      className="group w-full rounded-2xl border border-slate-100 bg-white p-4 text-left transition hover:border-indigo-300 hover:shadow-lg motion-safe:hover:-translate-y-1"
    >
      <div className="flex items-center justify-between gap-2">
        <div className={`rounded-xl bg-linear-to-br p-3 text-white ${bgcolor || "from-[#4a6cf7] to-[#9d6cff]"}`}>
          {icon}
        </div>
        <div className={`rounded-full bg-slate-50 px-2.5 py-1 text-xs font-semibold ${color || "text-[#0E8F90]"}`}>
          {status}
        </div>
      </div>
      <p className="pt-4 text-2xl font-bold text-slate-900">{percentage}</p>
      <p className="pt-1 text-sm text-slate-500">{description}</p>
    </Tag>
  );
}

export default Overviewcard;