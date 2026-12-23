import { IndianRupee, PersonSitting, UsersRound, CalendarDays, ChevronDown } from "lucide-react"

import { useEffect, useState } from "react"
import { getAllLogs, listallstaff, listAllTables, listMenuItems } from "../services/Admin.services"

const AdminDashboard = () => {
    const [tables, setTables] = useState([])
    const [menuItems, setMenuItems] = useState([])
    const [selectedHotel, setselectedHotel] = useState("ALL")
    const [selectedAction, setSelectedAction] = useState("Default")
    const [logs, setLogs] = useState([])
    const [logsLoading, setLogsLoading] = useState(true)
    const [logsError, setLogsError] = useState("")

    const [staffCount, setStaffCount] = useState(0)
    const [activestaff, setactiveStaff] = useState(0)
    const [inactivestaff, setinactiveStaff] = useState(0)
    const [invitedStaff, setInvitedStaff] = useState(0)
    const [now, setNow] = useState(() => new Date())

    useEffect(() => {
        const timer = setInterval(() => {
            setNow(new Date())
        }, 1000)

        return () => clearInterval(timer)
    }, [])

    const formattedDate = `${now.getDate()} ${now.toLocaleDateString("en-IN", { month: "long" })}, ${now.toLocaleDateString("en-IN", { weekday: "long" })}`
    const formattedTime = now.toLocaleTimeString("en-IN", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true
    })



    useEffect(() => {
        let active = true

        const getdata = async () => {
            setLogsLoading(true)
            setLogsError("")
            try {
                const [response, staffRes, tablesRes, menuRes] = await Promise.all([
                    getAllLogs(),
                    listallstaff(),
                    listAllTables(),
                    listMenuItems()
                ])
                if (!active) return

                const { count, staffList } = staffRes ?? { count: 0, staffList: [] }
                setStaffCount(count ?? 0)
                setactiveStaff((staffList ?? []).filter((staff) => staff.status === "ACTIVE").length)
                setinactiveStaff((staffList ?? []).filter((staff) => staff.status === "DISABLED").length)
                setInvitedStaff((staffList ?? []).filter((staff) => staff.status === "INVITED").length)
                setTables(tablesRes?.tables ?? [])
                setMenuItems(menuRes?.menuItems ?? [])

                const alllogs = (response?.logs ?? []).map((log) => ({
                    id: log.id,
                    action: log.action ?? "-",
                    actorRole: log.actorRole ?? log.actor?.role ?? "-",
                    doer: log.actor?.username ?? "System",
                    doerEmail: log.actor?.email ?? "",
                    doerId: log.actor?.id ?? log.actorId ?? "-",
                    entityType: log.entityType ?? "-",
                    entityId: log.entityId ?? "-",
                    hotelId: log.hotel?.id ?? log.hotelId ?? null,
                    hotelName: log.hotel?.name ?? "-",
                    date: new Date(log.createdAt).toLocaleDateString("en-IN"),
                    time: new Date(log.createdAt).toLocaleTimeString("en-IN", {
                        hour: "2-digit",
                        minute: "2-digit",
                        hour12: true
                    }),

                }))
                setLogs(alllogs)
            } catch (error) {
                if (!active) return
                setLogsError(error?.response?.data?.message || error?.message || "Failed to load audit logs.")
            } finally {
                if (active) setLogsLoading(false)
            }
        }
        getdata()

        return () => {
            active = false
        }
    }, [])

    const hotelOptions = Array.from(
        new Map([
            ...logs
                .filter((l) => l.hotelId !== null)
                .map((l) => [String(l.hotelId), { id: String(l.hotelId), name: l.hotelName }]),
            ...tables
                .filter((t) => t.hotelId !== null && t.hotel?.name)
                .map((t) => [String(t.hotelId), { id: String(t.hotelId), name: t.hotel.name }]),
            ...menuItems
                .filter((m) => m.hotelId !== null && m.hotel?.name)
                .map((m) => [String(m.hotelId), { id: String(m.hotelId), name: m.hotel.name }])
        ]).values()
    )

    const totaltables = tables.length
    const occupiedTables = tables.filter((t) => t.status === "OCCUPIED").length
    const availableTables = tables.filter((t) => t.status === "AVAILABLE" && t.isActive).length
    const reservedTables = tables.filter((t) => t.status === "RESERVED").length

    const totalMenuItems = menuItems.length
    const servingMenuItems = menuItems.filter((item) => item.isAvailable).length
    const newDishListings = menuItems.filter((item) => item.newListing).length

    const filteredLogs = logs.filter((log) => {
        const matchesAction =
            selectedAction === "Default" ||
            log.action.toLowerCase().includes(selectedAction.toLowerCase())
        const matchesHotel =
            selectedHotel === "ALL" || String(log.hotelId) === selectedHotel
        return matchesAction && matchesHotel
    })

    const getPercent = (count) =>
        totaltables > 0 ? Math.min(100, Math.max(0, Math.round((count / totaltables) * 100))) : 0

    const tableBars = [
        {
            key: "occupied",
            label: "Occupied",
            count: occupiedTables,
            percent: getPercent(occupiedTables),
            icon: <PersonSitting className="h-5 w-5" />,
            trackClass: "bg-[#f3efff]",
            fillClass: "bg-[#7853e3]"
        },
        {
            key: "available",
            label: "Available",
            count: availableTables,
            percent: getPercent(availableTables),
            icon: <img src="/chair.png" alt="available tables" className="h-5 w-5" />,
            trackClass: "bg-[#f3efff]",
            fillClass: "bg-[#7853e3]"
        }
    ]

    return (
        <div className="flex min-h-full flex-col gap-5">
            <div className="statics-card grid shrink-0 grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
                {/* //tables stat */}
                <div className="flex flex-col justify-between h-[160px] rounded-2xl bg-white p-5 shadow-sm">
                    <span className="flex flex-row justify-between items-center pb-1"><p className="opacity-70">Total Tables : <span className="font-bold text-xl ">{totaltables}</span></p> <div className="p-1.5 rounded-2xl bg-[#f3efff] text-[#7853e3]"><img src="/table.png" className="h-6 w-6 " alt="Tables" /></div></span>
                    <div className="flex flex-col gap-2 pb-1">
                        <div className="occupancy flex flex-col gap-2 pb-2">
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
                    <div className="flex flex-row justify-between items-center"><span className="opacity-70 text-xs flex flex-row items-center gap-1">Tables Reserved : <span className="flex flex-row items-center text-[14px] font-bold ">{reservedTables}</span></span></div>
                </div>
                {/* staff stat */}
                <div className="flex flex-col h-[160px] rounded-2xl bg-white p-5 shadow-sm">
                    <span className="flex flex-row justify-between items-center pb-1"><p className="opacity-70">Total Staff : <span className="font-bold text-xl ">{staffCount}</span></p> <div className="p-1.5 rounded-2xl bg-[#f3efff] text-[#7853e3]"><UsersRound className="h-6 w-6 " /></div></span>

                    <div className="staff flex flex-col items-center gap-1.5 justify-between pb-3">
                        <span className="flex flex-row justify-between  h-6 w-70 pl-2"><p className="font-semibold text-[22px]">Active : </p> <p className="text-xl font-bold pr-5">{activestaff}</p></span>
                        <span className="flex flex-row justify-between  h-6 w-70 pl-2"><p className="font-semibold text-[22px]">Ousted<span className="font-semibold text-[#7853e3] text-xl">/</span>Supended : </p> <p className="text-xl font-bold pr-5 text-[#7853e3]">{inactivestaff}</p></span>
                    </div>

                    <div className="flex flex-row justify-between items-center"><span className="opacity-70 text-xs flex flex-row items-center gap-1">Pending Invites : <span className="flex flex-row items-center text-[14px] font-bold ">{invitedStaff}</span></span></div>
                </div>
                {/* Menu Audits */}
                <div className="flex flex-col h-[160px] rounded-2xl bg-white p-5 shadow-sm">
                    <span className="flex flex-row justify-between items-center pb-0.5"><p className="opacity-70">Listed Menu Items : <span className="font-bold text-xl ">{totalMenuItems}</span></p> <div className="p-1.5 rounded-2xl bg-[#f3efff] text-[#7853e3]"><img src="/menu.png" className="h-6 w-6 " alt="menu" /></div></span>
                    <div className="in-serving items-center justify-between flex flex-row">
                        <div className="flex flex-col gap-0 pb-[2px]">
                            <p className="text-3xl font-bold">In <span className="bg-[#7853e3]/15 text-[#623fd1] h-4 w-24 text-xl px-3 py-0.5 mr-2 ml-1 rounded-2xl">cooking</span> <br />Serving</p>
                        </div>
                        <div className="in-servingcount">
                            <p className="text-6xl font-semibold pr-7">{servingMenuItems}</p>
                        </div>
                    </div>

                    <div className="flex flex-row justify-between items-center pb"><span className="opacity-70 text-xs flex flex-row items-center gap-1">New Dishes Listings : <span className="flex flex-row items-center text-[14px] font-bold ">{newDishListings}</span></span></div>

                </div>

                {/* Revenue */}
                <div className="flex flex-col h-[160px] rounded-2xl bg-white p-5 shadow-sm">
                    <span className="flex flex-row justify-between items-center"><p className="opacity-70">Total Revenue</p>  <div className="p-1.5 rounded-2xl bg-[#f3efff] text-[#7853e3]"><IndianRupee className="h-5 w-5 " /></div></span>
                    <div className="crnt-revenue items-center  h-[70px] w-[250px]">
                        <span className="flex flex-row items-start"> <IndianRupee className="h-20 w-8 pb-4  " /><p className="text-[45px] font-[550] pb-3"> 8,22,000</p></span>
                    </div>
                    <div className="flex flex-row justify-between items-center"><span className="opacity-70 text-xs flex flex-row items-center gap-1">Last month : <span className="flex flex-row items-center font-bold"><IndianRupee className="h-4 w-4" /> 8,20,000</span></span></div>

                </div>
            </div>

            <div className="stat-container2 grid min-h-0 flex-1 grid-cols-1 gap-5 lg:grid-cols-12">
                <div className="flex min-h-0 flex-col gap-5 lg:col-span-8">

                    <div className="hotel-list shrink-0 rounded-2xl bg-white p-2 shadow-sm">
                        <div className="flex flex-row min-h-[50px] items-center  justify-between p-2 bg-gray-100 rounded-2xl px-4 pr-5 ">
                            <div className="flex flex-col items-start justify-between py-1">
                                <p className="text-xl font-semibold">Action Logs </p>
                                <p className="text-xs font-semibold">Keep track of all actions </p>
                            </div>

                            <div className=" flex flex-row items-center justify-between gap-8">
                                <div className="actions flex flex-row text-[14px]">
                                    <label className="opacity-70 px-4 font-semibold">Action: </label>

                                    <select className="px-1 border-1 rounded-2xl opacity-70 " value={selectedAction} onChange={(e) => { setSelectedAction(e.target.value) }}>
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
                                        <option value="ALL">All Hotels</option>
                                        {hotelOptions.map((hotel) => (
                                            <option key={hotel.id} value={hotel.id}>
                                                {hotel.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* //logs */}

                    <div className="hotel-list flex min-h-[340px] h-full flex-1 flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white p-3 shadow-sm">
                        <div className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden">
                            <div className="sticky top-0 z-10 grid w-full grid-cols-[minmax(0,0.75fr)_minmax(0,0.9fr)_minmax(0,1.6fr)_minmax(0,1fr)_minmax(0,0.65fr)_minmax(0,0.95fr)_minmax(0,1.15fr)] items-center gap-2 rounded-xl bg-gray-100 px-3 py-3 text-[13px] font-semibold uppercase tracking-wide text-gray-600">
                                <p className="truncate">Entity ID</p>
                                <p className="truncate">Entity Type</p>
                                <p className="truncate pl-6">Action</p>
                                <p className="truncate pl-6">User</p>
                                <p className="truncate">User ID</p>
                                <p className="truncate">User Role</p>
                                <p className="truncate">Date & Time</p>
                            </div>

                            {logsLoading ? (
                                <div className="flex min-h-[250px] items-center justify-center text-sm text-gray-400">
                                    Loading audit logs...
                                </div>
                            ) : logsError ? (
                                <div className="flex min-h-[250px] items-center justify-center text-sm text-red-500">
                                    {logsError}
                                </div>
                            ) : filteredLogs.length === 0 ? (
                                <div className="flex min-h-[250px] items-center justify-center text-sm text-gray-400">
                                    No audit logs found.
                                </div>
                            ) : (
                                <div className="mt-2 divide-y divide-gray-100 gap-2 mb-2">
                                    {filteredLogs.map(({
                                        id,
                                        action,
                                        actorRole,
                                        doer,
                                        doerEmail,
                                        doerId,
                                        entityType,
                                        entityId,
                                        date,
                                        time
                                    }) => (
                                        <div
                                            key={id}
                                            className=" bg-gray-100 rounded-2xl grid w-full grid-cols-[minmax(0,0.75fr)_minmax(0,0.9fr)_minmax(0,1.6fr)_minmax(0,1fr)_minmax(0,0.65fr)_minmax(0,0.95fr)_minmax(0,1.15fr)] items-center gap-2 px-3 py-2 my-1.5 text-[15px] text-gray-700 transition-colors hover:bg-gray-50"
                                        >
                                            <p className="truncate pl-4 font-medium text-gray-800" title={String(entityId)}>{entityId}</p>
                                            <p className="truncate">{entityType}</p>
                                            <p className="truncate font-medium text-gray-600" title={action}>{action}</p>
                                            <p className="truncate" title={doerEmail || doer}>{doer}</p>
                                            <p className="truncate pl-5 text-gray-500">{doerId}</p>
                                            <div className="min-w-0">
                                                <span className="inline-block max-w-full truncate rounded-full bg-[#7853e3]/15 px-2.5 py-0.5 text-[13px] font-medium text-[#623fd1]">
                                                    {actorRole}
                                                </span>
                                            </div>
                                            <div className="flex min-w-0 flex-col gap-0.5">
                                                <p className="truncate font-medium text-gray-700">{date}</p>
                                                <p className="truncate text-[13px] text-gray-400">{time}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
                <div className="flex min-h-0 flex-col gap-5 lg:col-span-4">
                    <div className="min-h-[60px] flex flex-row items-center justify-between shrink-0 rounded-2xl bg-white p-2 shadow-sm">
                        <div className="flex flex-1 flex-row items-center justify-between gap-2 rounded-xl bg-gray-100 p-2">
                            <div className="day flex min-w-0 flex-row items-center gap-2 text-base font-semibold">
                                <CalendarDays className="h-6 w-6 shrink-0" />
                                <span className="truncate">{formattedDate}</span>
                                <ChevronDown className="h-4 w-4 shrink-0 opacity-60" />
                            </div>
                            <div className="time flex shrink-0 flex-row items-center gap-2 pr-2 text-base font-bold tabular-nums">
                                <img src="/clock.png" alt="Clock" className="h-7 w-7 shrink-0" />
                                <span>{formattedTime}</span>
                            </div>
                        </div>
                    </div>
                    <div className="min-h-[340px] flex-1 rounded-2xl bg-white p-5 shadow-sm"></div>
                </div>
            </div>
        </div>


    )
}

export default AdminDashboard
