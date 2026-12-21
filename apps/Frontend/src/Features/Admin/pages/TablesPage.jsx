import { useEffect, useState } from "react"
import useAuth from "../../Auth/hooks/useAuth"
import { CalendarClock, LayoutGrid, List, Plus, RefreshCw, Search, Ban, X } from "lucide-react"
import { getOwnedHotels, listAllTables, deactivateTable, updatedTable } from "../services/Admin.services"

const Status_Style = {
    AVAILABLE: {
        card: "border-gray-300 bg-white text-gray-800",
        chair: "bg-gray-300",
        sub: "text-gray-400",
        dot: "bg-gray-300",
        label: "Available",
    },
    OCCUPIED: {
        card: "border-blue-400 bg-blue-50 text-blue-950",
        chair: "bg-blue-600",
        sub: "text-blue-700",
        dot: "bg-blue-600",
        label: "Occupied",
    },
    RESERVED: {
        card: "border-dashed border-amber-400 bg-amber-50/70 text-amber-950",
        chair: "bg-amber-400",
        sub: "text-amber-700",
        dot: "bg-amber-400",
        label: "Reserved",
    },
    OUT_OF_SERVICE: {
        card: "border-dashed border-rose-300 bg-rose-50/60 text-rose-800 opacity-75",
        chair: "bg-rose-300",
        sub: "text-rose-600",
        dot: "bg-rose-400",
        label: "Out of service",
    }
}

const formatReservationTime = (iso) => {
    if (!iso) return "Reserved"
    const d = new Date(iso)
    if (Number.isNaN(d.getTime())) return "Reserved"
    return d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })
}

const toDateTimeLocal = (iso) => {
    if (!iso) return ""
    const d = new Date(iso)
    if (Number.isNaN(d.getTime())) return ""
    const pad = (n) => String(n).padStart(2, "0")
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

const TableTitle = ({ table, isSelected, onSelect }) => {
    const style = Status_Style[table.status] ?? Status_Style.AVAILABLE
    const size = table.tableSize ?? "MEDIUM"

    const boxClass = size === "SMALL" ? "h-20 w-20 rounded-full"
        : size === "LARGE" ? "h-22 w-36 rounded-2xl"
            : "h-22 w-24 rounded-2xl"

    const subText = table.status === "AVAILABLE" ? "Free"
        : table.status === "RESERVED" ? formatReservationTime(table.reservationTime)
            : table.status === "OUT_OF_SERVICE" ? "Inactive"
                : `${table.capacity} seats`

    return (
        <button
            type="button"
            onClick={() => onSelect(table)}
            className="group relative flex flex-col items-center justify-center p-2.5 focus:outline-none"
        >
            {/* top chair/chairs */}
            <div className="mb-1 flex items-center justify-center gap-2">
                <span className={`h-1 w-5 rounded-full ${style.chair}`} />
                {size === "LARGE" && <span className={`h-1 w-5 rounded-full ${style.chair}`} />}
            </div>

            {/* Table and sideways chair */}
            <div className="flex items-center">
                {/* left chair */}
                {size !== "SMALL" && <span className={` mr-1 h-5 w-1 rounded-full ${style.chair}`} />}

                <div
                    className={`flex flex-col items-center justify-center border-2 transition-all ${boxClass} ${style.card} 
                            ${isSelected ? "ring-2 ring-[#0039a6] ring-offset-2 shadow-md"
                            : "hover:shadow-sm"
                        }`}
                >
                    <span className="text-sm font-bold leading-tight">T{table.number}</span>
                    <span className={`mt-0.5 text-[11px] font-medium ${style.sub}`}>{subText}</span>
                </div>

                {/* right chair */}
                {size !== "SMALL" && <span className={` mr-1 h-5 w-1 rounded-full ${style.chair}`} />}
            </div>

            {/* Bottom chair  */}
            <div className="mt-1 flex items-center justify-center gap-2">
                <span className={`h-1 w-5 rounded-full ${style.chair}`} />
                {size === "LARGE" && <span className={`h-1 w-5 rounded-full ${style.chair}`} />}
            </div>

        </button>
    )

}



const TablesPage = () => {
    const { user } = useAuth()
    const [hotels, setHotels] = useState(user?.hotels ?? [])
    const [selectedHotelId, setSelectedHotelId] = useState("ALL")
    const [tables, setTables] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState("")
    const [refreshKey, setRefreshKey] = useState(0)

    const [activeView, setActiveView] = useState("floor")  //floor / list / reservations
    const [selectedFloor, setSelectedFloor] = useState("ALL")
    const [searchQuery, setSearchQuery] = useState("")
    const [selectedTableId, setSelectedTableId] = useState(null)

    useEffect(() => {
        let active = true
        const fetchHotels = async () => {
            try {
                const res = await getOwnedHotels()
                if (active && Array.isArray(res.hotels)) {
                    setHotels(res.hotels)
                }
            } catch (error) {
                if (!active) return
                setError(error?.response?.data?.message || error?.message || "Failed to Fetch Owned Hotels")
            }
        }
        fetchHotels()
        return () => {
            active = false
        }

    }, [])

    useEffect(() => {
        let active = true
        const fetchTables = async () => {
            setLoading(true)
            setError("")
            try {
                const res = selectedHotelId === "ALL" ? await listAllTables() : await listAllTables(selectedHotelId)
                if (!active) return
                const list = res?.tables ?? []
                setTables(list)
                setSelectedTableId((prev) =>
                    list.some((t) => t.id === prev) ? prev : (list[0]?.id ?? null)
                )

            } catch (error) {
                if (!active) return
                setError(error?.response?.data?.message || error?.message || "Failed to Fetch Hotel Tables")
                setTables([])
            } finally {
                if (active) setLoading(false)
            }
        }
        fetchTables()
        return () => {
            active = false
        }
    }, [selectedHotelId, refreshKey])

    const availableCount = tables.filter((t) => t.status === "AVAILABLE").length
    const occupiedCount = tables.filter((t) => t.status === "OCCUPIED").length
    const reservedCount = tables.filter((t) => t.status === "RESERVED").length
    const outOfServiceCount = tables.filter((t) => t.status === "OUT_OF_SERVICE").length
    const totalSeats = tables.reduce((sum, t) => sum + (t.capacity || 0), 0)

    const floors = Array.from(new Set(tables.map((t) => t.floor || "Ground")))

    const normalizedQuery = searchQuery.trim().toLowerCase()
    const filteredTables = tables.filter((t) => {
        const floorName = t.floor || "Ground"
        const matchesFloor = selectedFloor === "ALL" || floorName === selectedFloor
        const matchesSearch =
            !normalizedQuery || `t${t.number}`.includes(normalizedQuery)
            || String(t.number).includes(normalizedQuery)
            || floorName.toLowerCase().includes(normalizedQuery)
            || (t.status ?? "").toLowerCase().includes(normalizedQuery)

        return matchesFloor && matchesSearch
    })

    const floorGroups = filteredTables.reduce((acc, table) => {
        const floor = table.floor || "Ground"
        if (!acc[floor]) acc[floor] = []
        acc[floor].push(table)
        return acc
    }, {})

    const selectedTable = tables.find((t) => t.id === selectedTableId) ?? null

    const [inspectorForm, setInspectorForm] = useState({
        capacity: "",
        floor: "",
        tableSize: "MEDIUM",
        status: "AVAILABLE",
        reservationTime: "",
    })
    const [actionLoading, setActionLoading] = useState(false)
    const [actionError, setActionError] = useState("")
    const [actionSuccess, setActionSuccess] = useState("")
    const [confirmDeactivate, setConfirmDeactivate] = useState(false)

    useEffect(() => {
        if (!selectedTable) return
        setInspectorForm({
            capacity: String(selectedTable.capacity ?? ""),
            floor: selectedTable.floor,
            tableSize: selectedTable.tableSize,
            status: selectedTable.status,
            reservationTime: toDateTimeLocal(selectedTable.reservationTime)

        })
        setActionError("")
        setActionSuccess("")
        setConfirmDeactivate(false)
    }, [selectedTable])

    const handleUpdateTable = async (e) => {
        e.preventDefault()
        if (!selectedTable || actionLoading) return

        const capNum = Number(selectedTable.capacity)
        if (!Number.isInteger(capNum) || capNum <= 0) {
            setActionError("Capacity must be a positive integer")
            return
        }
        if (!inspectorForm.floor.trim()) {
            setActionError("Floor name is required")
            return
        }

        const payload = {
            capacity: capNum,
            floor: inspectorForm.floor.trim(),
            tableSize: inspectorForm.tableSize,
            status: inspectorForm.status,
            isActive: inspectorForm.isActive !== "OUT_O_SERVICE",
            reservationTime: inspectorForm.status === "RESERVED" && inspectorForm.reservationTime
                ? new Date(inspectorForm.reservationTime).toISOString()
                : null,
        }

        setActionLoading(true)
        setActionError("")
        setActionSuccess("")
        try {
            const res = await updatedTable(selectedTable.id, payload)
            setActionSuccess(res?.message || "Table Updated")
            setRefreshKey((k) => k + 1)
        } catch (err) {
            setActionError(
                err?.response?.data?.message || err?.message || "Failed to update table."
            )
        } finally {
            setActionLoading(false)
        }
    }

    const handleDeactivateTable = async () => {
        if (!selectedTable || actionLoading) return
        if (!confirmDeactivate) {
            setConfirmDeactivate(true)
            return
        }
        setActionLoading(true)
        setActionError("")
        setActionSuccess("")
        try {
            const res = await deactivateTable(selectedTable.id)
            setActionSuccess(res?.message || "Table Deactivated")
            setConfirmDeactivate(false)
            setRefreshKey((k) => k + 1)

        } catch (err) {
            setActionError(
                err?.response?.data?.message || err?.message || "Failed to delete table."
            )
            setConfirmDeactivate(false)
        } finally {
            setActionLoading(false)
        }
    }

    const reservedTables = tables
        .filter((t) => t.status === "RESERVED" || Boolean(t.reservationTime))
        .sort((a, b) => {
            const ta = a.reservationTime ? new Date(a.reservationTime).getTime() : Infinity
            const tb = b.reservationTime ? new Date(b.reservationTime).getTime() : Infinity
            return ta - tb
        })

    return (
        <div className="flex h-full w-full flex-col gap-4 overflow-hidden">
            {/* topmostbar */}
            <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 rounded-2xl bg-white
            px-3.5 py-3.5 shadow-sm">
                <div className="">
                    <h1 className="text-xl font-bold text-gray-900">Tables</h1>
                    <p className="text-xs font-medium text-gray-500">{occupiedCount} of {tables.length} tables are Occupied • {totalSeats} seats •{" "}
                        {reservedCount} reserved</p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                    <div className="relative">
                        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search T1, floor, status..."
                            className="h-9 w-52 rounded-xl border border-gray-200 bg-gray-50 pl-9 pr-3 text-sm text-gray-700 focus:border-[#0039a6] focus:bg-white focus:outline-none"
                        />
                    </div>

                    <select
                        aria-label="Filter by property"
                        value={selectedHotelId}
                        onChange={(e) => {
                            setSelectedHotelId(e.target.value)
                            setSelectedFloor("ALL")
                        }}
                        className="h-9 rounded-xl border border-gray-200 bg-white px-3 text-sm font-medium text-gray-700 focus:border-[#0039a6] focus:outline-none"
                    >
                        <option value="ALL">All Outlets</option>
                        {hotels.map((hotel) => (
                            <option key={hotel.id} value={String(hotel.id)}>
                                {hotel.name}
                            </option>
                        ))}
                    </select>
                    <button
                        type="button"
                        className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#0039a6] px-3.5 text-sm font-semibold text-white hover:bg-[#002d85]"
                    >
                        <Plus className="h-4 w-4" />
                        Add Table
                    </button>
                </div>
            </div>

            {/* View Tabs Bar */}
            <div className="flex shrink-0 items-center justify-between gap-3 rounded-2xl bg-white px-5 py-2 shadow-sm">
                <div className="flex items-center gap-1">
                    <button
                        type="button"
                        onClick={() => setActiveView("floor")}
                        className={`inline-flex items-center gap-1.5 border-b-2 px-3 py-2 text-sm font-semibold transition-colors ${activeView === "floor"
                            ? "border-[#0039a6] text-[#0039a6]"
                            : "border-transparent text-gray-500 hover:text-gray-800"
                            }`}
                    >
                        <LayoutGrid className="h-4 w-4" />
                        Floor plan
                    </button>
                    <button
                        type="button"
                        onClick={() => setActiveView("list")}
                        className={`inline-flex items-center gap-1.5 border-b-2 px-3 py-2 text-sm font-semibold transition-colors ${activeView === "list"
                            ? "border-[#0039a6] text-[#0039a6]"
                            : "border-transparent text-gray-500 hover:text-gray-800"
                            }`}
                    >
                        <List className="h-4 w-4" />
                        List
                    </button>
                    <button
                        type="button"
                        onClick={() => setActiveView("reservations")}
                        className={`inline-flex items-center gap-1.5 border-b-2 px-3 py-2 text-sm font-semibold transition-colors ${activeView === "reservations"
                            ? "border-[#0039a6] text-[#0039a6]"
                            : "border-transparent text-gray-500 hover:text-gray-800"
                            }`}
                    >
                        <CalendarClock className="h-4 w-4" />
                        Reservations
                        <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-700">
                            {reservedCount}
                        </span>
                    </button>
                </div>

                <button
                    type="button"
                    onClick={() => setRefreshKey((k) => k + 1)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-semibold text-gray-600 hover:bg-gray-50"
                >
                    <RefreshCw className="h-3.5 w-3.5" />
                    Refresh
                </button>
            </div>

            {/* Main 2-Column Body */}
            <div className="flex min-h-0 flex-1 gap-4 overflow-hidden">
                {/* Left: Floor Plan Canvas */}
                <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl bg-white p-4 shadow-sm">
                    {/* Floor filter pills  */}
                    <div className="mb-3 flex shrink-0 flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                            <button
                                type="button"
                                onClick={() => setSelectedFloor("ALL")}
                                className={`rounded-lg px-3 py-1 text-xs font-semibold transition-colors ${selectedFloor === "ALL"
                                    ? "bg-[#0039a6] text-white"
                                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                                    }`}
                            >
                                All floors
                            </button>
                            {floors.map((floor) => (
                                <button
                                    key={floor}
                                    type="button"
                                    onClick={() => setSelectedFloor(floor)}
                                    className={`rounded-lg px-3 py-1 text-xs font-semibold transition-colors ${selectedFloor === floor
                                        ? "bg-[#0039a6] text-white"
                                        : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                                        }`}
                                >
                                    {floor}
                                </button>
                            ))}
                        </div>


                    </div>

                    {/* Canvas Scroll Area */}
                    <div className="min-h-0 flex-1 overflow-y-auto pr-1 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
                        {loading ? (
                            <div className="flex h-full min-h-[240px] items-center justify-center text-sm text-gray-400">
                                Loading tables...
                            </div>
                        ) : error ? (
                            <div className="flex h-full min-h-[240px] items-center justify-center text-sm text-rose-600">
                                {error}
                            </div>
                        ) : filteredTables.length === 0 ? (
                            <div className="flex h-full min-h-[240px] items-center justify-center text-sm text-gray-400">
                                No tables match your filters.
                            </div>
                        ) : activeView === "floor" ? (
                            <div
                                className="flex flex-col gap-4 origin-top-left transition-transform"

                            >
                                {Object.entries(floorGroups).map(([floorName, floorTables]) => {
                                    const floorOccupied = floorTables.filter(
                                        (t) => t.status === "OCCUPIED"
                                    ).length
                                    return (
                                        <div
                                            key={floorName}
                                            className="rounded-2xl border border-gray-200 bg-slate-50/70 p-4"
                                        >
                                            <div className="mb-3 flex items-center justify-between">
                                                <p className="text-xs font-bold uppercase tracking-wider text-gray-500">
                                                    {floorName}{" "}
                                                    <span className="font-medium lowercase text-gray-400">
                                                        • {floorTables.length} tables • {floorOccupied} occupied
                                                    </span>
                                                </p>
                                            </div>

                                            <div className="flex flex-wrap items-center gap-4">
                                                {floorTables.map((table) => (
                                                    <TableTitle
                                                        key={table.id}
                                                        table={table}
                                                        isSelected={table.id === selectedTableId}
                                                        onSelect={(t) => setSelectedTableId(t.id)}
                                                    />
                                                ))}
                                            </div>
                                        </div>
                                    )
                                })}
                            </div>
                        ) : (
                            <div className="py-10 text-center text-sm text-gray-400">
                                Phase 3 will render the {activeView} view here...
                            </div>
                        )}
                    </div>

                    {/* Legend Footer */}
                    <div className="mt-3 flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-gray-100 pt-2.5 text-xs text-gray-500">
                        <div className="flex flex-wrap items-center gap-4">
                            <span className="inline-flex items-center gap-1.5">
                                <span className="h-2.5 w-2.5 rounded-sm bg-gray-300" />
                                Available • {availableCount}
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                                <span className="h-2.5 w-2.5 rounded-sm bg-blue-600" />
                                Occupied • {occupiedCount}
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                                <span className="h-2.5 w-2.5 rounded-sm bg-amber-400" />
                                Reserved • {reservedCount}
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                                <span className="h-2.5 w-2.5 rounded-sm bg-rose-400" />
                                Out of service • {outOfServiceCount}
                            </span>
                        </div>
                        <span className="text-[11px] text-gray-400">Click any table to inspect</span>
                    </div>
                </div>

                {/* Right Column (Phase 2 Inspector + Reservations) */}
                <div className="flex h-full w-80 shrink-0 flex-col gap-4 lg:w-96">
                    <div className="flex min-h-0 flex-1 flex-col rounded-2xl bg-white p-4 shadow-sm">
                        {selectedTable ? (
                            <p className="text-sm text-gray-600">
                                Selected: <strong>T{selectedTable.number}</strong> ({selectedTable.floor} •{" "}
                                {selectedTable.tableSize}) — Phase 2 Inspector goes here.
                            </p>
                        ) : (
                            <p className="text-sm text-gray-400">Select a table to inspect.</p>
                        )}
                    </div>
                    <div className="h-44 shrink-0 rounded-2xl bg-white p-4 shadow-sm">
                        <p className="text-sm font-semibold text-gray-800">Coming up</p>
                        <p className="mt-1 text-xs text-gray-400">Phase 2 Reservations list goes here...</p>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default TablesPage
