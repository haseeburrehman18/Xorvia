import React from 'react'
import { GrLocation } from 'react-icons/gr'
import { MdOutlineKeyboardArrowRight } from 'react-icons/md'

const impactStyle = {
    High: "bg-[#f8edea] text-[#f11d1d]",
    Medium: "bg-orange-50 text-orange-600",
    Low: "bg-[#F0FDF4] text-green-700",
};

function Keygrowthlevers({ title, impact = "Medium", description, actionItems = [] }) {
    return (
        <div className='p-4 bg-[#FAFBFC] rounded-2xl border my-2'>
            <div>
                <div className='flex items-center justify-between'>
                    <div className='rounded-xl p-3 text-white font-bold bg-linear-to-br from-[#4a6cf7] to-[#ffffff]'><GrLocation /></div>
                    <div className={`text-[12px] rounded-2xl py-1 px-3 font-bold ${impactStyle[impact] || impactStyle.Medium}`}>{impact} Impact</div>
                </div>
                <div className='font-bold my-3.5'>{title}</div>
                <p className='text-sm text-gray-500 font-semibold mb-2'>{description}</p>
                <div className=''>
                    <h1 className='font-bold text-[15px] text-gray-600'>Action Items:</h1>
                    {actionItems.map((item) => (
                        <div className='flex items-center gap-2 my-2' key={item}>
                            <p className='text-[#4a6cf7]'><MdOutlineKeyboardArrowRight /></p>
                            <p className='text-sm text-gray-500 font-semibold'>{item}</p>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    )
}

export default Keygrowthlevers