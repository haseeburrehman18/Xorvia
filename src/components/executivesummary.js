import React from 'react'
import { GrDocumentText } from 'react-icons/gr'

function Executivesummary({ summary }) {
  return (
    <div className='p-5 rounded-xl bg-white mt-7'>
      <div className='flex gap-2'>
        <div className='p-3 text-white rounded-xl bg-linear-to-br from-[#4a6cf7] to-[#9d6cff]'>
          <GrDocumentText />
        </div>
        <div className='text-2xl font-bold '>Executive Summary</div>
      </div>
      <div className='flex flex-col gap-3 text-gray-500 font-semibold '>
        <p className='pt-3 whitespace-pre-line'>
          {summary || "The executive summary will appear after the business plan is generated."}
        </p>
      </div>
    </div>
  )
}
export default Executivesummary