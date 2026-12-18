import React from 'react'
import { Suspense } from 'react'
import SignupPage from '../../../components/Signup'


function Page() {
  return (
    <div className='bg-gray-100 bg-linear-to-br from-blue-200 via-white to-purple-200   min-h-screen backdrop-blur-4xl'>
        <div className=''>
            <Suspense fallback={null}>
                <SignupPage/>
            </Suspense>
        </div>
    </div>
  )
}

export default Page
