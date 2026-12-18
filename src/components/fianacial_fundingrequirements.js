import React from "react";
import { barWidth, money } from "../lib/format";
import { useCurrency } from "../lib/useCurrency";

function Fianacial_fundingrequirements({ items = [] }) {
  const currency = useCurrency();
  const max = Math.max(...items.map((item) => Number(item.amount) || 0), 1);
  const total = items.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);

  return (
    <div className="p-5 rounded-xl bg-white mt-4 border" data-currency={currency}>
      <div className="font-bold">Funding Requirements</div>
      <div className="mt-4">
        {items.length === 0 && (
          <p className="text-sm text-gray-500">No funding breakdown yet.</p>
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
        <hr className="text-gray-300 mt-3 w-full" />
        <div className="flex justify-between items-center mt-2">
          <h1 className="font-bold">Total Required</h1>
          <p className="font-bold text-lg text-[#4a6cf7]">{money(total, currency)}</p>
        </div>
      </div>
    </div>
  );
}

export default Fianacial_fundingrequirements;
