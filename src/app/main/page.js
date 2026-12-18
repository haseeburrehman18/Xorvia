"use client"
import React, { useEffect, useState } from 'react'
import { BiLineChart } from 'react-icons/bi'
import { FaRegClock } from 'react-icons/fa'
import { FiSearch } from 'react-icons/fi'
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { GrDocumentText } from 'react-icons/gr'
import { MdOutlineArrowForward, MdOutlineColorLens } from 'react-icons/md'
import { RiLayoutLine, RiRocketLine, RiTeamLine } from 'react-icons/ri'
import { TbSpeakerphone } from 'react-icons/tb'
import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectLabel,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { api } from '../../lib/api'
import { ACTIVE_STARTUP_KEY, apiMessage } from '../../lib/format'

function page() {

    let router=useRouter();
    const [submitting, setSubmitting] = useState(false)
    const [usage, setUsage] = useState({ loading: true, error: false, plan: "FREE", projectLimit: 1, projectCount: 0 });

    useEffect(() => {
        let active = true;
        Promise.all([api.get("/user"), api.get("/startup")])
            .then(([profileResponse, startupsResponse]) => {
                if (!active) return;
                const profile = profileResponse.data || {};
                const plan = profile.plan || "FREE";
                const defaultLimit = plan === "FREE" ? 1 : ["PLUS", "STARTER"].includes(plan) ? 5 : 20;
                setUsage({
                    loading: false,
                    error: false,
                    plan,
                    projectLimit: Number(profile.projectLimit) || defaultLimit,
                    projectCount: Array.isArray(startupsResponse.data) ? startupsResponse.data.length : 0,
                });
            })
            .catch(() => {
                if (active) setUsage((current) => ({ ...current, loading: false, error: true }));
            });
        return () => { active = false; };
    }, []);

    const atProjectLimit = !usage.loading && !usage.error && usage.projectCount >= usage.projectLimit;
    let intialData={
  name:"",
  description: "",
  industry: "",
  targetMarket: "",
  budgetRange: "",
  country: ""
}

let [data,setdata]=useState(intialData)

let handleChange=(e)=>{
    setdata((prev)=>{
        return {...prev,[e.target.name]:e.target.value}
    })
}


let handleSubmit=async(event)=>{
    event.preventDefault()
    if (usage.loading) {
        toast.error("Checking your project allowance. Please try again in a moment.")
        return
    }
    if (atProjectLimit) {
        toast.error(`Your ${usage.plan} plan allows ${usage.projectLimit} project${usage.projectLimit === 1 ? "" : "s"}. Upgrade to create more.`)
        return
    }
    if (!data.name || !data.description || !data.industry || !data.targetMarket || !data.budgetRange || !data.country) {
        toast.error("Fill in every field before building")
        return
    }
    setSubmitting(true)
try {
    const response = await api.post("/startup", data);
    if(response.data?.id){
        localStorage.setItem(ACTIVE_STARTUP_KEY, response.data.id)
        router.push("/processing/"+response.data.id)
    } else {
        throw new Error("Startup was created but no ID was returned")
    }

} catch (error) {
    console.error("Failed to create startup", error)
    toast.error(apiMessage(error, "Failed to create startup"))
} finally {
    setSubmitting(false)
}
}





    return (
        <div className='min-h-screen'>
            <div className='flex flex-col lg:flex-row'>

                <div className='flex flex-col p-5 w-full lg:w-[40%] bg-linear-to-br from-[#090a0f] via-[#111827] to-[#3d5ee8] lg:min-h-screen'>
                    <div className='p-2'>
                        <a
                            href="#top"
                            className="flex items-center gap-[0.4rem] font-[Sora,sans-serif] font-semibold text-[1.4rem] tracking-[-0.01em] text-[rgb(var(--ink))] max-[480px]:text-[1.1rem] max-[480px]:gap-[0.3rem]"
                        >
                            <img
                                src={'/images/logo.png'}
                                alt="Xorvia"
                                className="w-[32px] h-[30px] object-contain [filter:drop-shadow(0_0_8px_rgba(74,108,247,0.55))] max-[480px]:w-[24px] max-[480px]:h-[24px]"
                            />
                            <span className="max-[480px]:hidden"></span>
                        </a>
                    </div>
                    <h1 className='text-3xl text-white font-bold mt-5'>
                        What happens next?
                    </h1>
                    <p className='text-gray-400 text-sm mt-3 font-semibold'>
                        Our Al will analyze your idea and generate everything
                        you need to launch your startup.
                    </p>

                    <div className='grid flex-1 grid-cols-[2.5rem_minmax(0,1fr)] gap-x-3'>
                        <div className='flex flex-col gap-3 pt-9'>
                            <p className='bg-[#1f2a44] p-3 rounded-lg w-10 text-[#7c6cff] text-md font-bold'>
                                <FiSearch />
                            </p>
                            <div className='bg-[#1f2a44] p-3 rounded-lg w-10 text-[#7c6cff] text-md font-bold'>
                                <GrDocumentText />
                            </div>
                            <div className='bg-[#1f2a44] p-3 rounded-lg w-10 text-[#7c6cff] text-md font-bold'>
                                <MdOutlineColorLens />
                            </div>
                            <div className='bg-[#1f2a44] p-3 rounded-lg w-10 text-[#7c6cff] text-md font-bold'>
                                <BiLineChart />
                            </div>
                            <div className='bg-[#1f2a44] p-3 rounded-lg w-10 text-[#7c6cff] text-md font-bold'>
                                <RiLayoutLine />
                            </div>
                            <div className='bg-[#1f2a44] p-3 rounded-lg w-10 text-[#7c6cff] text-md font-bold'>
                                <TbSpeakerphone />
                            </div>
                            <div className='bg-[#1f2a44] p-3 rounded-lg w-10 text-[#7c6cff] text-md font-bold'>
                                <RiRocketLine />
                            </div>
                        </div>

                        <div className='flex min-w-0 flex-col gap-2.5 pt-9 text-white'>
                            <div>
                                <div className='flex justify-between'>
                                    <p className='font-semibold text-white'>Market Research</p>
                                    <button className='text-gray-400 text-sm'></button>
                                </div>
                                <div className='text-[12px] text-gray-400 font-semibold'>Validate demand and analyze competitors</div>
                            </div>
                            <div>
                                <div className='flex justify-between'>
                                    <p className='font-semibold text-white'>Business Plan</p>
                                    <button className='text-gray-400 text-sm'></button>
                                </div>
                                <div className='text-[12px] text-gray-400 font-semibold'>Complete strategy and Revenue</div>
                            </div>
                            <div>
                                <div className='flex justify-between'>
                                    <p className='font-semibold'>Brand Identity</p>
                                    <button className='text-gray-400 text-sm'></button>
                                </div>
                                <div className='text-[12px] text-gray-400 font-semibold'>Set up pre-launch checklist</div>
                            </div>
                            <div>
                                <div className='flex justify-between'>
                                    <p className='font-semibold'>Financial Plan</p>
                                    <button className='text-gray-400 text-sm'></button>
                                </div>
                                <div className='text-[12px] text-gray-400 font-semibold'>Set up pre-launch checklist</div>
                            </div>
                            <div>
                                <div className='flex justify-between'>
                                    <p className='font-semibold'>Website Structure</p>
                                    <button className='text-gray-400 text-sm'></button>
                                </div>
                                <div className='text-[12px] text-gray-400 font-semibold'>Set up pre-launch checklist</div>
                            </div>
                            <div>
                                <div className='flex justify-between'>
                                    <p className='font-semibold'>Marketing Strategy</p>
                                    <button className='text-gray-400 text-sm'></button>
                                </div>
                                <div className='text-[12px] text-gray-400 font-semibold'>Assign responsibilities</div>
                            </div>
                            <div>
                                <div className='flex justify-between'>
                                    <p className='font-semibold'>Launch Roadmap</p>
                                    <button className='text-gray-400 text-sm'></button>
                                </div>
                                <div className='text-[12px] text-gray-400 font-semibold'>Assign responsibilities</div>
                            </div>
                        </div>
                    </div>

                    <div className='flex gap-2 items-center mt-8 pb-2'>
                        <div className='text-[#7c6cff]'><FaRegClock /></div>
                        <div className='text-gray-400 font-semibold text-sm'>Estimated time: 2-3 minutes</div>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className='mt-4 min-h-screen w-full p-5 lg:w-[60%]'>
                    <h1 className='text-2xl font-bold sm:text-3xl'>Tell Us About your Startup Idea</h1>
                    <p className='text-sm font-semibold text-gray-500 mt-3'>
                        Share your vision and we'll help you build a complete business plan
                    </p>
                    <div className="mt-4 rounded-xl border border-indigo-100 bg-indigo-50 p-4 text-sm text-slate-700">
                        {usage.loading ? "Checking your project allowance..." : usage.error ? "Project limits are enforced when you create a project." : `${usage.plan} plan: ${usage.projectCount} of ${usage.projectLimit} projects used.`}
                        {atProjectLimit && <div className="mt-2"><Link href="/app/Subscription" className="font-semibold text-indigo-700 underline">Upgrade your plan to create another project</Link></div>}
                    </div>

                    <div className='bg-white rounded-2xl p-4 mt-4'>
                        <div className='font-bold'>Startup Idea Name</div>
                        <div className='mt-2'>
                            <Input
                            name="name"
                            onChange={handleChange}
                                className="h-10 bg-gray-100 rounded-full font-semibold px-4"
                                type='text'
                                placeholder='e.g., EcoDelivery - Sustainable Food Delivery'
                            />
                        </div>
                    </div>

                    <div className='bg-white rounded-2xl p-4 my-4'>
                        <div className='font-bold'>Idea Description</div>
                        <div className='mt-2'>
                            <Textarea
                                name="description"
                                value={data.description}
                                onChange={handleChange}
                                className="min-h-[100px] bg-gray-50 rounded-xl font-semibold resize-none"
                                placeholder='Describe your startup idea, the problem it solves, and who it helps...'
                            />
                        </div>
                    </div>

                    {/* Industry */}
                    <div className='bg-white rounded-2xl p-4 my-4'>
                        <div className='font-bold'>Industry</div>
                        <div className='mt-2'>
                            <Select
                                value={data.industry}
                                onValueChange={(value) => setdata((prev) => ({ ...prev, industry: value }))}
                            >
                                <SelectTrigger className="rounded-2xl w-full sm:max-w-xs">
                                    <SelectValue className='font-bold' placeholder="Select an industry" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectGroup>
                                        <SelectLabel>Industries</SelectLabel>
                                        <SelectItem value="technology">Technology</SelectItem>
                                        <SelectItem value="healthcare">Healthcare</SelectItem>
                                        <SelectItem value="finance">Finance</SelectItem>
                                        <SelectItem value="e-commerce">E-Commerce</SelectItem>
                                        <SelectItem value="education">Education</SelectItem>
                                        <SelectItem value="food-and-beverage">Food & Beverage</SelectItem>
                                        <SelectItem value="logistics">Logistics</SelectItem>
                                        <SelectItem value="real-estate">Real Estate</SelectItem>
                                        <SelectItem value="other">Other</SelectItem>
                                    </SelectGroup>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    <div className='bg-white rounded-2xl p-4 my-4'>
                        <div className='font-bold'>Target Market</div>
                        <div className='mt-2'>
                            <Textarea
                                name="targetMarket"
                                value={data.targetMarket}
                                onChange={handleChange}
                                className="min-h-[100px] bg-gray-50 rounded-xl font-semibold resize-none"
                                placeholder='Describe your target audience, their pain points, and market size...'
                            />
                        </div>
                    </div>

                    <div className='bg-white rounded-2xl p-4 my-4'>
                        <div className='font-bold'>Budget Range</div>
                        <div className='mt-2 grid grid-cols-2 lg:grid-cols-4 gap-3 font-semibold'>
                            <button
                                type='button'
                                onClick={() => setdata((prev) => ({ ...prev, budgetRange: "Under $10k" }))}
                                aria-pressed={data.budgetRange === "Under $10k"}
                                className={`rounded-2xl border border-gray-200 p-5 flex items-center justify-center text-sm cursor-pointer hover:border-[#4a6cf7] hover:bg-indigo-50 hover:text-[#4a6cf7] transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[#4a6cf7] ${data.budgetRange === "Under $10k" ? "border-[#4a6cf7] bg-indigo-50 text-[#4a6cf7]" : "bg-white"}`}
                            >
                                Under $10k
                            </button>
                            <button
                                type='button'
                                onClick={() => setdata((prev) => ({ ...prev, budgetRange: "$10k – $50k" }))}
                                aria-pressed={data.budgetRange === "$10k – $50k"}
                                className={`rounded-2xl border border-gray-200 p-5 flex items-center justify-center text-sm cursor-pointer hover:border-[#4a6cf7] hover:bg-indigo-50 hover:text-[#4a6cf7] transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[#4a6cf7] ${data.budgetRange === "$10k – $50k" ? "border-[#4a6cf7] bg-indigo-50 text-[#4a6cf7]" : "bg-white"}`}
                            >
                                $10k – $50k
                            </button>
                            <button
                                type='button'
                                onClick={() => setdata((prev) => ({ ...prev, budgetRange: "$50k – $100k" }))}
                                aria-pressed={data.budgetRange === "$50k – $100k"}
                                className={`rounded-2xl border border-gray-200 p-5 flex items-center justify-center text-sm cursor-pointer hover:border-[#4a6cf7] hover:bg-indigo-50 hover:text-[#4a6cf7] transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[#4a6cf7] ${data.budgetRange === "$50k – $100k" ? "border-[#4a6cf7] bg-indigo-50 text-[#4a6cf7]" : "bg-white"}`}
                            >
                                $50k – $100k
                            </button>
                            <button
                                type='button'
                                onClick={() => setdata((prev) => ({ ...prev, budgetRange: "Over $100k" }))}
                                aria-pressed={data.budgetRange === "Over $100k"}
                                className={`rounded-2xl border border-gray-200 p-5 flex items-center justify-center text-sm cursor-pointer hover:border-[#4a6cf7] hover:bg-indigo-50 hover:text-[#4a6cf7] transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[#4a6cf7] ${data.budgetRange === "Over $100k" ? "border-[#4a6cf7] bg-indigo-50 text-[#4a6cf7]" : "bg-white"}`}
                            >
                                Over $100k
                            </button>
                        </div>
                    </div>

                    <div className='bg-white rounded-2xl p-4 my-4'>
                        <div className='font-bold'>Country</div>
                        <div className='mt-2'>
                            <Select
                                value={data.country}
                                onValueChange={(value) => setdata((prev) => ({ ...prev, country: value }))}
                            >
                                <SelectTrigger className="rounded-2xl w-full sm:max-w-xs">
                                    <SelectValue className='font-bold' placeholder="Select a country" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectGroup>
                                        <SelectLabel>Countries</SelectLabel>
                                        <SelectItem value="us">United States</SelectItem>
                                        <SelectItem value="uk">United Kingdom</SelectItem>
                                        <SelectItem value="ca">Canada</SelectItem>
                                        <SelectItem value="au">Australia</SelectItem>
                                        <SelectItem value="ae">United Arab Emirates</SelectItem>
                                        <SelectItem value="pk">Pakistan</SelectItem>
                                        <SelectItem value="in">India</SelectItem>
                                        <SelectItem value="other">Other</SelectItem>
                                    </SelectGroup>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    <div className='mt-4 flex w-full flex-col items-stretch justify-between gap-4 rounded-2xl bg-white p-5 shadow-lg sm:flex-row sm:items-center'>
                        <span className='text-sm leading-relaxed text-gray-500'>
                            Your idea is saved when you build it
                        </span>
                        <button
                            type='submit'
                            disabled={submitting || usage.loading || atProjectLimit}
                            className='flex items-center justify-center gap-2 rounded-xl bg-linear-to-br from-[#4a6cf7] to-[#9d6cff] px-6 py-3.5 font-semibold text-white transition-opacity hover:opacity-90 active:opacity-80 disabled:opacity-60 sm:px-8'
                        >
                            <p>{submitting ? "Creating..." : "Build My Business"}</p>
                            <p><MdOutlineArrowForward /></p>
                        </button>
                    </div>
                </form>

            </div>
        </div>
    )
}

export default page
