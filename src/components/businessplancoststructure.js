import React from "react";
import { FaCalculator } from "react-icons/fa";
import { barWidth, money } from "../lib/format";
import { useCurrency } from "../lib/useCurrency";

function Businessplancoststructure({ items = [] }) {
  const currency = useCurrency();
  const max = Math.max(...items.map((item) => Number(item.amount) || 0), 1);

  return (
    <div className="p-5 rounded-xl bg-white mt-4" data-currency={currency}>
      <div className="flex gap-2">
        <div className="p-3 text-white rounded-xl bg-linear-to-br from-[#ff0707] to-[#ffac2f]">
          <FaCalculator />
        </div>
        <div className="text-2xl font-bold">Cost Structure</div>
      </div>
      <div className="mt-4">
        {items.length === 0 && (
          <p className="text-sm text-gray-500">No cost structure yet.</p>
        )}
        {items.map((item) => (
          <div key={item.category}>
            <div className="flex justify-between pt-2">
              <h1 className="text-gray-900 font-semibold text-sm mt-2.5">
                {item.category}
              </h1>
              <h1 className="text-gray-500 text-sm font-semibold mt-2.5">
                {money(item.amount, currency)}
              </h1>
            </div>
            <div className="w-full mt-2">
              <div className="w-full h-2 bg-gray-200 rounded-2xl">
                <div
                  className="h-2 rounded-2xl bg-[#4a6cf7]"
                  style={{ width: barWidth(item.amount, max) }}
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Businessplancoststructure;
