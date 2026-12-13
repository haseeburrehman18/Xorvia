
'use client'

import React from 'react'
import { useRouter, useSearchParams } from 'next/navigation'

import { GoPerson } from 'react-icons/go'
import { MdOutlineSettings } from 'react-icons/md'
import { BiWallet } from 'react-icons/bi'
import { HiOutlineBuildingOffice2 } from 'react-icons/hi2'
import Settingprofile from './settingprofile'
import Settingstartupdetails from './settingstartupdetails'
import Settingbilling from './settingbilling'
import Settingaccount from './settingaccount'



const TAB_KEYS = ['profile', 'startup', 'billing', 'account']

export default function SettingContent() {
  const router = useRouter()
  const search = useSearchParams()

  const requested = TAB_KEYS.indexOf(search.get('tab') || 'profile')
  const activeTab = requested < 0 ? 0 : requested
  const tabs = [
    {
      icon: <GoPerson />,
      text: 'Profile',
      comp: <Settingprofile />
    },
    {
      icon: <HiOutlineBuildingOffice2 />,
      text: 'Startup Details',
      comp: <Settingstartupdetails />
    },
    {
      icon: <BiWallet />,
      text: 'Billing',
      comp: <Settingbilling />
    },
    {
      icon: <MdOutlineSettings />,
      text: 'Account',
      comp: <Settingaccount />
    }
  ]

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div>

        {/* Settings Tabs */}
        <div className="grid grid-cols-4 border-t border-gray-200 border-b bg-white text-xs sm:text-sm rounded-t-2xl overflow-hidden">

          {tabs.map((item, idx) => (
            <button
              key={item.text}
              type="button"
              onClick={() => router.replace(`/app/setting?tab=${TAB_KEYS[idx]}`)}
              className={`p-3 flex items-center justify-center border-b-2 ${
                activeTab === idx
                  ? 'border-[#1E9C90] text-[#179689] bg-[#F0FDFA]'
                  : 'text-[#4B5C70] border-0'
              } font-bold gap-2`}
            >
              <span className="font-extrabold">
                {item.icon}
              </span>

              <p className="hidden sm:block">
                {item.text}
              </p>
            </button>
          ))}

        </div>

        {/* Active Tab Content */}
        {tabs.map((item, idx) =>
        activeTab === idx ? (
            <div key={item.text}>
              {item.comp}
            </div>
          ) : null
        )}

      </div>
    </div>
  )
}
