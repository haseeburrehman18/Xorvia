import React from 'react'
import { MdOutlineCheckCircle } from 'react-icons/md'
import { RiBarChartLine } from 'react-icons/ri'

function Roadmapweeks({ week = 1, title = "", goals = [], metrics = [] }) {
    return (
        <div className='p-4 rounded-xl bg-[#FBFCFD] border'>
            <div className='flex items-center gap-3'>
                <div className='rounded-xl py-2 px-4 bg-[#0DB7BE] text-white text-xl'>{week}</div>
                <div>
                    <h1 className='font-bold'>Week {week}</h1>
                    <p className='text-sm text-gray-500 font-semibold'>{title}</p>
                </div>
            </div>
            <div className='my-3 flex'>
                <div className='w-[50%]'>
                    <h1 className='font-bold text-[15px] text-gray-600'>Goals:</h1>
                    {goals.map((goal) => (
                        <div className='flex items-center gap-2 my-2' key={goal}>
                            <p className='text-[#4a6cf7]'><MdOutlineCheckCircle /></p>
                            <p className='text-sm text-gray-500 font-semibold'>{goal}</p>
                        </div>
                    ))}
                </div>
                <div className='w-[50%]'>
                    <h1 className='font-bold text-[15px] text-gray-600'>Success Metrices:</h1>
                    {metrics.map((metric) => (
                        <div className='flex items-center gap-2 my-2' key={metric}>
                            <p className='text-[#4a6cf7]'><RiBarChartLine /></p>
                            <p className='text-sm text-gray-500 font-semibold'>{metric}</p>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    )
}

export default Roadmapweeks