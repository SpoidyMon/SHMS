// import AdminSidebar from "../components/AdminSidebar"
// import MainSection from "../components/MainSection"
// import Navbar from "../components/Navbar"
import { IndianRupee, PersonSitting, UsersRound, CalendarDays, ChevronDown, Hotel } from "lucide-react"
import { useState } from "react"


const AdminDashboard = () => {
    const [totaltables] = useState(50)
    const [occupiedTables] = useState(32)
    const availableTables = Math.max(0, totaltables - occupiedTables)
    const [selectedHotel, setselectedHotel] = useState("H1")
    const [selectedAction, setSelectedAction] = useState("Default")

    const 

    const getPercent = (count) =>
        totaltables > 0 ? Math.min(100, Math.max(0, Math.round((count / totaltables) * 100))) : 0

    const tableBars = [
        {
            key: "occupied",
            label: "Occupied",
            count: occupiedTables,
            percent: getPercent(occupiedTables),
            icon: <PersonSitting className="h-5 w-5" />,
            trackClass: "bg-[#f3f3f3]",
            fillClass: "bg-[#d51617]"
        },
        {
            key: "available",
            label: "Available",
            count: availableTables,
            percent: getPercent(availableTables),
            icon: <img src="/chair.png" alt="available tables" className="h-5 w-5" />,
            trackClass: "bg-[#f3f3f3]",
            fillClass: "bg-[#d51617]"
        }
    ]

    return (
        <div className="flex min-h-full flex-col gap-5">
            <div className="statics-card grid shrink-0 grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
                {/* //tables stat */}
                <div className="flex flex-col h-[160px] rounded-2xl bg-white p-5 ">
                    <span className="flex flex-row justify-between items-center pb-4"><p className="opacity-70">Total Tables : <span className="font-bold text-xl ">{totaltables}</span></p> <div className="p-1.5 rounded-2xl bg-[#f3f3f3]"><img src="/table.png" className="h-6 w-6 " alt="Tables" /></div></span>
                    <div className="flex flex-col gap-2 pt-3">                        <div className="occupancy flex flex-col gap-2">
                            {tableBars.map(({ key, label, count, percent, icon, trackClass, fillClass }) => (
                                <div className="flex flex-row items-center gap-2"
                                    key={key}
                                    title={`${label}: ${count}/${totaltables} (${percent}%)`}
                                >
                                    <div className="flex w-6 shrink-0 items-center justify-center">{icon}</div>
                                    <div className={`h-5 flex-1 overflow-hidden rounded-2xl ${trackClass}`}>
                                        <div className={`h-full rounded-2xl transition-all duration-500 ${fillClass}`}
                                            style={{ width: `${percent}%` }}
                                        />
                                    </div>
                                    <span className="w-7 shrink-0 text-right text-xs font-semibold text-gray-600">
                                        {count}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
                {/* staff stat */}
                <div className="flex flex-col h-[160px] rounded-2xl bg-white p-5  ">
                    <span className="flex flex-row justify-between items-center pb-1"><p className="opacity-70">Total Staff : <span className="font-bold text-xl ">117</span></p> <div className="p-1.5 rounded-2xl bg-[#f3f3f3]"><UsersRound className="h-6 w-6 " /></div></span>

                    <div className="staff flex flex-col items-center gap-1.5 justify-between pb-3">
                        <span className="flex flex-row justify-between  h-6 w-70 pl-2"><p className="font-semibold text-[22px]">Active : </p> <p className="text-xl font-bold pr-5">97</p></span>
                        <span className="flex flex-row justify-between  h-6 w-70 pl-2"><p className="font-semibold text-[22px]">Ousted<span className="font-semibold text-[#d51617] text-xl">/</span>Supended : </p> <p className="text-xl font-bold pr-5 text-[#d51617]">20</p></span>
                    </div>

                    <div className="flex flex-row justify-between items-center"><span className="opacity-70 text-xs flex flex-row items-center gap-1">Pending Invites : <span className="flex flex-row items-center text-[14px] font-bold ">23</span></span></div>
                </div>
                {/* Menu Audits */}
                <div className="flex flex-col h-[160px] rounded-2xl bg-white p-5  ">
                    <span className="flex flex-row justify-between items-center pb-0.5"><p className="opacity-70">Listed Menu Items : <span className="font-bold text-xl ">31</span></p> <div className="p-1.5 rounded-2xl bg-[#f3f3f3]"><img src="/menu.png" className="h-6 w-6 " alt="menu" /></div></span>
                    <div className="in-serving items-center justify-between flex flex-row">
                        <div className="flex flex-col gap-0 pb-[2px]">
                            <p className="text-3xl font-bold">In <span className="bg-amber-200 h-4 w-24 text-xl px-3 py-0.5 mr-2 ml-1 rounded-2xl">cooking</span> <br />Serving</p>
                        </div>
                        <div className="in-servingcount">
                            <p className="text-6xl font-semibold pr-7">29</p>
                        </div>
                    </div>

                    <div className="flex flex-row justify-between items-center pb"><span className="opacity-70 text-xs flex flex-row items-center gap-1">New Dishes Listings : <span className="flex flex-row items-center text-[14px] font-bold ">3</span></span></div>

                </div>

                {/* Revenue */}
                <div className="flex flex-col h-[160px] rounded-2xl bg-white p-5 ">
                    <span className="flex flex-row justify-between items-center"><p className="opacity-70">Total Revenue</p>  <div className="p-1.5 rounded-2xl bg-[#f3f3f3]"><IndianRupee className="h-5 w-5 " /></div></span>
                    <div className="crnt-revenue items-center  h-[70px] w-[250px]">
                        <span className="flex flex-row items-start"> <IndianRupee className="h-20 w-8 pb-4  " /><p className="text-[45px] font-[550] pb-3"> 8,22,000</p></span>
                    </div>
                    <div className="flex flex-row justify-between items-center"><span className="opacity-70 text-xs flex flex-row items-center gap-1">Last month : <span className="flex flex-row items-center font-bold"><IndianRupee className="h-4 w-4" /> 8,20,000</span></span></div>

                </div>
            </div>

            <div className="stat-container2 grid min-h-0 flex-1 grid-cols-1 gap-5 lg:grid-cols-12">
                <div className="flex min-h-0 flex-col gap-5 lg:col-span-8">

                    <div className="hotel-list shrink-0 rounded-2xl bg-white p-2">
                        <div className="flex flex-row min-h-[50px] items-center  justify-between p-2 bg-gray-100 rounded-2xl px-4 pr-5 ">
                            <div className="">
                                <p className="text-xl font-semibold">Action Logs </p>
                            </div>

                            <div className=" flex flex-row items-center justify-between gap-8">
                                <div className="actions flex flex-row text-[14px]">
                                    <label className="opacity-70 px-4 font-semibold">Action: </label>

                                    <select className="px-3 border-1 rounded-2xl opacity-70 " value={selectedAction} onChange={(e) => { setSelectedAction(e.target.value) }}>
                                        <option value="Default">Default</option>
                                        <option value="Order">Order</option>
                                        <option value="Create">Create</option>
                                        <option value="Update">Update</option>
                                        <option value="Delete">Delete</option>
                                    </select>
                                </div>
                                <div className="hotels flex flex-row text-[14px]">
                                    <label className="opacity-70 px-4 font-semibold">Matrix: </label>

                                    <select className="px-3 border-1 rounded-2xl opacity-70 " value={selectedHotel} onChange={(e) => { setselectedHotel(e.target.value) }}>
                                        <option value="Legend">Legend</option>
                                        <option value="H1">Hotel 1</option>
                                        <option value="H2">Hotel 2</option>
                                        <option value="H3">Hotel 3</option>
                                        <option value="H4">Hotel 4</option>
                                    </select>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="hotel-list min-h-[340px] flex-1 rounded-2xl bg-white p-5">

                    </div>
                </div>
                <div className="flex min-h-0 flex-col gap-5 lg:col-span-4">
                    <div className="min-h-[60px] flex flex-row items-center justify-between shrink-0 rounded-2xl bg-white  p-2">
                        <div className="flex flex-row items-center justify-between bg-gray-100 rounded-xl flex-1 p-2">
                            <div className="day flex flex-row gap-2 text-[18px] font-semibold items-center"> <CalendarDays className="h-8 w-8" /> 11 March,Thursday<span className="pb-3 pr-2 pl-0"><ChevronDown /></span></div>
                            <div className="time flex flex-row gap-2 text-[18px] pr-3 font-bold items-center"> <img src="/clock.png" className="h-8 w-8" /> 8 : 22</div>
                        </div>
                    </div>
                    <div className="min-h-[340px] flex-1 rounded-2xl bg-white p-5"></div>
                </div>
            </div>
        </div>


    )
}

export default AdminDashboard
