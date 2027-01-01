import React from 'react'
import XorviaWordmark from './brand/XorviaWordmark'

function Footer() {
    return (
        <footer className='w-full bg-[#111827] text-white py-8 px-6 max-[480px]:py-6 max-[480px]:px-4'>
            <div className='max-w-7xl mx-auto'>
                <div className='grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6 max-[480px]:gap-4'>
                    <div>
                        <div className='flex items-center gap-3 mb-3 max-[480px]:mb-2'>
                            <XorviaWordmark size={40} className='text-xl max-[480px]:text-lg' tone='on-dark' />
                        </div>
                        <p className='text-gray-400 text-sm font-medium max-[480px]:text-xs leading-relaxed'>AI-powered platform to build your entire startup from just an idea.</p>
                    </div>
                    <div>
                        <h2 className='font-semibold mb-2 max-[480px]:text-sm'>Product</h2>
                        <ul className='space-y-2 text-gray-400 text-sm max-[480px]:text-xs max-[480px]:space-y-1'>
                            <li><a href='#' className='hover:text-white transition'>Features</a></li>
                            <li><a href='#pricing' className='hover:text-white transition'>Pricing</a></li>
                            <li><a href='#faq' className='hover:text-white transition'>FAQ</a></li>
                        </ul>
                    </div>
                    <div>
                        <h2 className='font-semibold mb-2 max-[480px]:text-sm'>Company</h2>
                        <ul className='space-y-2 text-gray-400 text-sm max-[480px]:text-xs max-[480px]:space-y-1'>
                            <li><a href='#' className='hover:text-white transition'>About</a></li>
                            <li><a href='#' className='hover:text-white transition'>Blog</a></li>
                            <li><a href='#' className='hover:text-white transition'>Contact</a></li>
                        </ul>
                    </div>
                    <div>
                        <h2 className='font-semibold mb-2 max-[480px]:text-sm'>Legal</h2>
                        <ul className='space-y-2 text-gray-400 text-sm max-[480px]:text-xs max-[480px]:space-y-1'>
                            <li><a href='#' className='hover:text-white transition'>Privacy</a></li>
                            <li><a href='#' className='hover:text-white transition'>Terms</a></li>
                        </ul>
                    </div>
                </div>

                <hr className='border-t border-gray-700 my-6 max-[480px]:my-4' />

                <div className='flex flex-col md:flex-row items-center md:justify-between text-center md:text-left gap-2'>
                    <p className='text-sm text-gray-400 max-[480px]:text-xs leading-relaxed'>© 2026 StartupAI, All rights reserved. Powered by Haseeb Devs</p>
                </div>
            </div>
        </footer>
    )
}

export default Footer