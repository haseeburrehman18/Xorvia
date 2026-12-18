"use client";
import React from "react";
import { RiEditLine, RiEyeLine, RiFileCopyLine } from "react-icons/ri";

function Websitemaincomponent({
  title = "Website",
  status = "Not generated",
  sections = [],
  onPreview,
  onCopy,
  onEdit,
}) {
  return (
    <div className="rounded-4xl border bg-white">
      <div className="flex gap-2">
        <div className="w-[30%]">
          <img src={"/images/pic.png"} alt="" />
        </div>
        <div className="w-[70%] p-5 ml-2">
          <div className="flex items-center justify-between">
            <h1 className="font-bold text-xl">{title}</h1>
            <div className="flex gap-2">
              <button
                type="button"
                aria-label="Preview page"
                onClick={onPreview}
                className="rounded-lg bg-[#F3F4F6] p-3"
              >
                <RiEyeLine />
              </button>
              <button
                type="button"
                aria-label="Edit page"
                onClick={onEdit}
                className="rounded-lg bg-[#F3F4F6] p-3"
              >
                <RiEditLine />
              </button>
            </div>
          </div>
          <span className="text-[#6AA874] bg-[#F0FDF4] rounded-xl py-1 my-1 mb-3 px-2.5 font-bold">
            {status}
          </span>
          <div className="text-gray-600 font-semibold my-1">Sections:</div>
          <div className="flex sm:flex-row gap-2 items-center my-3 flex-wrap">
            {sections.length === 0 && (
              <div className="text-sm text-gray-500 font-semibold">
                No website sections yet.
              </div>
            )}
            {sections.map((section) => (
              <div
                key={section}
                className="text-[#74dbcc] bg-[#F0FDF4] rounded-xl py-1 mb-1 px-2.5 font-bold"
              >
                {section}
              </div>
            ))}
          </div>
          <div className="flex items-center gap-2 h-auto">
            <button
              type="button"
              onClick={onPreview}
              className="flex items-center gap-1.5 rounded-lg border bg-linear-to-br from-[#4a6cf7] to-[#9d6cff] px-6 py-3 font-semibold text-white"
            >
              <RiEyeLine />
              Preview Page
            </button>
            <button
              type="button"
              onClick={onCopy}
              className="flex items-center gap-1.5 rounded-lg border bg-[#F3F4F6] px-6 py-3 font-semibold"
            >
              <RiFileCopyLine />
              Copy Content
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Websitemaincomponent;
