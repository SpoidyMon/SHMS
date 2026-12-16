import { Search, Check, Pencil } from "lucide-react"
import { useEffect, useState } from "react"
import useAuth from "../../Auth/hooks/useAuth"
import { getOwnedHotels, listallstaff, listHotelStaff } from "../services/Admin.services"

const ROLE_TABS = ["ALL", "MANAGER", "SUPERVISOR", "CHEF", "WAITER"]

const STATUS_BADGE = {
    ACTIVE: "bg-emerald-100 text-emerald-700",
    INVITED: "bg-amber-100 text-amber-700",
    DISABLED: "bg-rose-100 text-rose-700",
}

const StaffPage = () => {
    const { user } = useAuth()
    const [hotels, setHotels] = useState(user?.hotels ?? [])
    const [selectedHotelId, setSelectedHotelId] = useState("ALL")
    const [staffList, setStaffList] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState("")

    const [editStaff, setEditStaff] = useState(false)

    const [selectedRole, setSelectedRole] = useState("ALL")
    const [searchQuery, setSearchQuery] = useState("")
    const [selectedStatus, setSelectedStatus] = useState("ALL")

    useEffect(() => {
        let active = true
        const fetchHotels = async () => {
            try {
                const res = await getOwnedHotels()
                if (active && Array.isArray(res?.hotels)) {
                    setHotels(res.hotels)
                }
            } catch (err) {
                setError(err?.response?.data?.message || err?.message || "Failed to fetch Hotel Info.")
                setHotels([])
            }
        }
        fetchHotels()
        return () => {
            active = false
        }
    }, [])

    useEffect(() => {
        let active = true
        const fetchStaff = async () => {
            setLoading(true)
            setError("")
            try {
                const res =
                    selectedHotelId === "ALL"
                        ? await listallstaff()
                        : await listHotelStaff(selectedHotelId)
                if (!active) return
                setStaffList(res?.staffList ?? [])
            } catch (err) {
                if (!active) return
                setError(err?.response?.data?.message || err?.message || "Failed to load staff.")
                setStaffList([])
            } finally {
                if (active) setLoading(false)
            }
        }
        fetchStaff()
        return () => {
            active = false
        }
    }, [selectedHotelId])

    const activeCount = staffList.filter((s) => s.status === "ACTIVE").length
    const invitedCount = staffList.filter((s) => s.status === "INVITED").length
    const deactivatedCount = staffList.filter((s) => s.status === "DISABLED").length

    const roleCounts = ROLE_TABS.reduce((acc, role) => {
        acc[role] =
            role === "ALL"
                ? staffList.length
                : staffList.filter((s) => s.role === role).length
        return acc
    }, {})

    const normalizedQuery = searchQuery.trim().toLowerCase()
    const filteredStaff = staffList.filter((staff) => {
        const matchesRole = selectedRole === "ALL" || staff.role === selectedRole
        const matchesStatus = selectedStatus === "ALL" || staff.status === selectedStatus
        const matchesQuery =
            !normalizedQuery ||
            (staff.username ?? "").toLowerCase().includes(normalizedQuery) ||
            (staff.email ?? "").toLowerCase().includes(normalizedQuery) ||
            (staff.mobileNo ?? "").toLowerCase().includes(normalizedQuery)
        return matchesRole && matchesStatus && matchesQuery
    })
    // console.log(filteredStaff)

    return (
        <div className="h-full w-full overflow-hidden">
            <div className="flex h-full flex-row gap-5">
                {/* Left Column */}
                <div className="flex h-full w-4/6 min-h-0 flex-col gap-5">
                    <div className="flex shrink-0 flex-col gap-3 rounded-2xl bg-white p-4 shadow-sm">
                        {/* Property scope + summary pills */}
                        <div className="flex flex-wrap items-end justify-between gap-3">
                            <div className="flex min-w-[200px] flex-1 flex-col gap-1">
                                <label htmlFor="property-scope" className="pl-1 text-xs font-medium text-gray-500">
                                    Property Scope :
                                </label>
                                <select
                                    id="property-scope"
                                    value={selectedHotelId}
                                    onChange={(e) => setSelectedHotelId(e.target.value)}
                                    className="h-9 w-full rounded-xl border border-gray-200 bg-gray-100 px-3 text-sm font-medium text-gray-700 focus:border-[#0039a6] focus:bg-white focus:outline-none"
                                >
                                    <option value="ALL">All Properties</option>
                                    {hotels.map((hotel) => (
                                        <option key={hotel.id} value={String(hotel.id)}>
                                            {hotel.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="flex flex-wrap items-center gap-2.5">
                                <div className="flex h-9 items-center rounded-lg bg-gray-100 px-3 text-sm">
                                    <span className="text-gray-500">Active :</span>
                                    <span className="pl-1.5 font-semibold text-green-700">{activeCount}</span>
                                </div>
                                <div className="flex h-9 items-center rounded-lg bg-gray-100 px-3 text-sm">
                                    <span className="text-gray-500">Pending Invite :</span>
                                    <span className="pl-1.5 font-semibold text-red-600">{invitedCount}</span>
                                </div>
                                <div className="flex h-9 items-center rounded-lg bg-gray-100 px-3 text-sm">
                                    <span className="text-gray-500">Deactivated :</span>
                                    <span className="pl-1.5 font-semibold text-red-600">{deactivatedCount}</span>
                                </div>
                            </div>
                        </div>

                        {/* Role tabs + search & status filter bar */}
                        <div className="flex flex-col gap-2.5 rounded-xl border border-gray-200 bg-white p-3">
                            <div className="flex flex-wrap items-center gap-2">
                                {ROLE_TABS.map((role) => {
                                    const isActive = selectedRole === role
                                    const label = role === "ALL" ? "All Staff" : role
                                    return (
                                        <button
                                            key={role}
                                            type="button"
                                            onClick={() => setSelectedRole(role)}
                                            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-sm font-medium transition-colors ${isActive
                                                ? "bg-[#0039a6] text-white"
                                                : "bg-[#f1f5fe] text-slate-700 hover:bg-[#e4ecfc]"
                                                }`}
                                        >
                                            <span>{label}</span>
                                            <span
                                                className={`rounded-md px-1.5 py-0.5 text-xs font-semibold ${isActive
                                                    ? "bg-white/20 text-white"
                                                    : "text-slate-600"
                                                    }`}
                                            >
                                                {roleCounts[role]}
                                            </span>
                                        </button>
                                    )
                                })}
                            </div>

                            <div className="flex flex-row items-center gap-2.5">
                                <div className="relative flex-1">
                                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                                    <input
                                        type="text"
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        placeholder="Search username, email, or mobile number..."
                                        className="h-9 w-full rounded-lg border border-gray-200 bg-white pl-9 pr-3 text-sm text-gray-700 placeholder:text-gray-400 focus:border-[#0039a6] focus:outline-none"
                                    />
                                </div>

                                <select
                                    aria-label="Filter by status"
                                    value={selectedStatus}
                                    onChange={(e) => setSelectedStatus(e.target.value)}
                                    className="h-9 shrink-0 rounded-lg border border-gray-200 bg-white px-3 text-sm font-medium text-gray-700 focus:border-[#0039a6] focus:outline-none"
                                >
                                    <option value="ALL">All statuses</option>
                                    <option value="ACTIVE">Active</option>
                                    <option value="INVITED">Invited</option>
                                    <option value="DISABLED">Deactivated</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    {/* Staff list panel */}
                    <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl bg-white p-4 shadow-sm">
                        <div className="grid w-full grid-cols-[minmax(0,2fr)_minmax(0,1.15fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1.35fr)_56px] items-center gap-3 rounded-xl bg-gray-100 px-3 py-2.5 text-left text-sm font-semibold tracking-wide text-gray-600">
                            <p className="truncate">Staff Member</p>
                            <p className="truncate">Mobile No</p>
                            <p className="truncate">Role</p>
                            <p className="truncate">Status</p>
                            <p className="truncate">Active</p>
                            <p className="truncate">Action</p>
                        </div>

                        <div className="mt-2 min-h-0 flex-1 divide-y divide-gray-100 overflow-x-hidden overflow-y-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
                            {loading ? (
                                <div className="flex h-full min-h-[160px] items-center justify-center text-sm text-gray-400">
                                    Loading staff...
                                </div>
                            ) : error ? (
                                <div className="flex h-full min-h-[160px] items-center justify-center text-sm text-red-500">
                                    {error}
                                </div>
                            ) : filteredStaff.length === 0 ? (
                                <div className="flex h-full min-h-[160px] items-center justify-center text-sm text-gray-400">
                                    No staff members match your filters.
                                </div>
                            ) : (
                                filteredStaff.map((staff) => (
                                    <div
                                        key={staff.id}
                                        className="grid w-full grid-cols-[minmax(0,2fr)_minmax(0,1.15fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1.35fr)_56px] items-center gap-3 px-3 py-3 text-left text-sm text-gray-700 hover:bg-gray-50"
                                    >
                                        <div className="staff-mem min-w-0">
                                            <p className="truncate text-[13px] font-[550] text-gray-800">{staff.username || "-"}</p>
                                            <p className="truncate text-[12px] font-medium text-gray-800 opacity-75">{staff.email || "-"}</p>
                                        </div>

                                        <p className="mobileNo truncate text-left text-gray-600">{staff.mobileNo || "-"}</p>

                                        <div className="flex items-center justify-start">
                                            <span className="inline-block rounded-lg bg-[#e5eeff] px-2.5 py-1.5 text-[12px] font-[550] uppercase">
                                                {staff.role}
                                            </span>
                                        </div>

                                        <div className="flex items-center justify-start">
                                            <span
                                                className={`inline-block rounded-lg px-2.5 py-1.5 text-[10px] font-[550] ${STATUS_BADGE[staff.status] ?? "bg-gray-100 text-gray-600"
                                                    }`}
                                            >
                                                {staff.status}
                                            </span>
                                        </div>

                                        <div className="flex items-center justify-start">
                                            {staff.isActive ? (
                                                <div className="inline-flex h-5 w-5 items-center justify-center rounded-lg bg-blue-700 text-white">
                                                    <Check className="h-3 w-3" strokeWidth={3.5} />
                                                </div>
                                            ) : (
                                                <div className="flex flex-row items-center gap-3">
                                                    <div className="inline-flex h-5 w-5 shrink-0 rounded-lg border border-gray-300 bg-gray-100"></div>
                                                    <button className="resend-invite rounded-lg border border-gray-300 bg-slate-100 px-2.5 py-1 text-xs font-semibold text-blue-800 ml-4">Resend</button>
                                                </div>
                                            )}
                                        </div>

                                        <div className="action flex items-center justify-start">
                                            <button onClick={() => { setEditStaff(true) }}><Pencil className="h-4 w-4 text-gray-600 ml-3" /></button>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>

                {/* Right Column */}
                <div className="flex h-full w-2/6 min-h-0 flex-col gap-5">
                    <div className="h-[65%] min-h-0 shrink-0 overflow-hidden rounded-2xl bg-white p-4 shadow-sm">
                        {!editStaff ? <div className="m-0 flex flex-col items-center p-0 gap-2">
                            <img src="/staffMem.webp" className="m-0 rounded-[8px]" alt="" />
                            <div className="flex flex-col items-center">
                                <p className="text-center font-[550] text-xl py-2 ">Add New Staff !</p>
                                <p className="text-center opacity-50 text-[14px]">New Staff are enrolled <br /> by sending invite email valid upto 2 days <br /> so mail is required</p>
                                <button className="px-3 py-1.5 m-2 rounded-[8px] bg-blue-900 text-white">Enroll New Staff</button>
                            </div>
                        </div> 
                        : 
                        <div className="">

                        </div>

                        }
                    </div>
                    <div className="min-h-0 flex-1 overflow-hidden rounded-2xl bg-white p-4 shadow-sm">
                        B
                    </div>
                </div>
            </div>
        </div>
    )
}

export default StaffPage
