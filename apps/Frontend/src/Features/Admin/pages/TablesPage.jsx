import { useEffect, useRef, useState } from "react"
import useAuth from "../../Auth/hooks/useAuth"
import { CalendarClock, LayoutGrid, List, Plus, RefreshCw, Search, Ban, X, Download, QrCode, RotateCw } from "lucide-react"
import {createTable, getOwnedHotels, listAllTables, deactivateTable, updatedTable, getTableQrBlob, rotateTableQr } from "../services/Admin.services"

const Status_Style = {
    AVAILABLE: {
        card: "border-gray-300 bg-white text-gray-800",
        chair: "bg-gray-300",
        sub: "text-gray-400",
        dot: "bg-gray-300",
        label: "Available",
    },
    OCCUPIED: {
        card: "border-[#7853e3]/60 bg-[#f3efff] text-[#111115]",
        chair: "bg-[#7853e3]",
        sub: "text-[#623fd1]",
        dot: "bg-[#7853e3]",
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
                            ${isSelected ? "ring-2 ring-[#7853e3] ring-offset-2 shadow-md"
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
    const selectedTableIdRef = useRef(null)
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

    const [qrUrl, setQrUrl] = useState("")
    const [qrLoading, setQrLoading] = useState(false)
    const [qrError, setQrError] = useState("")
    const [qrRefreshKey, setQrRefreshKey] = useState(0)

    const selectedTable = tables.find((t) => t.id === selectedTableId) ?? null

    const activeTableId = selectedTable?.id ?? null
    const canShowQr = Boolean(
        selectedTable && selectedTable.status !== "OUT_OF_SERVICE" && selectedTable.isActive
    )

    useEffect(() => {
        if (!canShowQr || !activeTableId) {
            return
        }
        let active = true
        let createdUrl = ""

        const loadQr = async () => {
            setQrLoading(true)
            setQrError("")
            try {
                const blob = await getTableQrBlob(activeTableId)
                if (!active) return
                createdUrl = URL.createObjectURL(blob)
                setQrUrl(createdUrl)
            } catch (err) {
                if (!active) return
                setQrUrl("")
                setQrError(
                    err?.response?.data?.message || err?.message || "Failed to load QR code."
                )
            } finally {
                if (active) setQrLoading(false)
            }
        }

        loadQr()
        return () => {
            active = false
            if (createdUrl) URL.revokeObjectURL(createdUrl)
        }
    }, [activeTableId, canShowQr, qrRefreshKey])


    const handleDownloadQr = () => {
        if (!qrUrl || !selectedTable) return
        const link = document.createElement("a")
        link.href = qrUrl
        link.download = `table-${selectedTable.number}-qr.png`
        document.body.appendChild(link)
        link.click()
        link.remove()
    }

    const handleRotateQr = async () => {
        if (!selectedTable || actionLoading) return
        setActionLoading(true)
        setActionError("")
        setActionSuccess("")
        try {
            const res = await rotateTableQr(selectedTable.id)
            setActionSuccess(res?.message || "QR token rotated. Previous QR is now invalid.")
            setQrRefreshKey((k) => k + 1)
        } catch (err) {
            setActionError(
                err?.response?.data?.message || err?.message || "Failed to rotate QR token."
            )
        } finally {
            setActionLoading(false)
        }
    }

    const [addOpen, setAddOpen] = useState(false)
    const [addLoading, setAddLoading] = useState(false)
    const [addError, setAddError] = useState("")
    const [addForm, setAddForm] = useState({
        hotelId: "",
        number: "",
        capacity: "4",
        floor: "Ground",
        tableSize: "MEDIUM",
    })

    const computeNextTableNumber = (list, hotelId) => {
        if (!hotelId) return "1"
        const hotelTables = list.filter((t) => String(t.hotelId) === String(hotelId))
        const maxNum = hotelTables.reduce((max, t) => Math.max(max, Number(t.number) || 0), 0)
        return String(maxNum + 1)
    }

    const syncNextNumberForHotel = async (hotelId) => {
        if (!hotelId) {
            setAddForm((prev) => ({ ...prev, hotelId: "", number: "1" }))
            return
        }
        if (selectedHotelId === "ALL" || String(selectedHotelId) === String(hotelId)) {
            setAddForm((prev) => ({
                ...prev,
                hotelId: String(hotelId),
                number: computeNextTableNumber(tables, hotelId),
            }))
            return
        }
        try {
            const res = await listAllTables(hotelId)
            const list = res?.tables ?? []
            setAddForm((prev) =>
                String(prev.hotelId) === String(hotelId)
                    ? { ...prev, number: computeNextTableNumber(list, hotelId) }
                    : prev
            )
        } catch {
            // Keep manual entry editable if lookup fails
        }
    }

    const openAddModal = () => {
        const defaultHotelId = selectedHotelId !== "ALL"
            ? selectedHotelId
            : hotels[0]?.id
                ? String(hotels[0].id) : ""

        setAddForm({
            hotelId: defaultHotelId,
            number: computeNextTableNumber(tables, defaultHotelId),
            capacity: "4",
            floor: "Ground",
            tableSize: "MEDIUM",
        })
        setAddError("")
        setAddOpen(true)
        if (defaultHotelId && selectedHotelId !== "ALL" && String(selectedHotelId) !== defaultHotelId) {
            syncNextNumberForHotel(defaultHotelId)
        }
    }

useEffect(() => {
    if (!addOpen) return
    const onKeyDown = (e) => {
        if (e.key === "Escape" && !addLoading) setAddOpen(false)
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
}, [addOpen, addLoading])

const handleCreateTable = async (e) => {
    e.preventDefault()
    if (addLoading) return

    const num = Number(addForm.number)
    const cap = Number(addForm.capacity)
    if (!addForm.hotelId) {
        setAddError("Please select an outlet.")
        return
    }
    if (!Number.isInteger(num) || num <= 0 || !Number.isInteger(cap) || cap <= 0) {
        setAddError("Table number and capacity must be positive integers.")
        return
    }
    if (!addForm.floor.trim()) {
        setAddError("Floor name is required.")
        return
    }

    setAddLoading(true)
    setAddError("")
    try {
        const res = await createTable({
            hotelId: Number(addForm.hotelId),
            number: num,
            capacity: cap,
            floor: addForm.floor.trim(),
            tableSize: addForm.tableSize,
        })
        if (res?.table) selectTable(res.table)
        setAddOpen(false)
        setRefreshKey((k) => k + 1)
    } catch (err) {
        setAddError(
            err?.response?.data?.message || err?.message || "Failed to create table."
        )
        } finally {
            setAddLoading(false)
        }
    }

    useEffect(() => {
    selectedTableIdRef.current = selectedTableId
}, [selectedTableId])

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
            const nextTable = list.find((t) => t.id === selectedTableIdRef.current) ?? list[0] ?? null
            setSelectedTableId(nextTable?.id ?? null)
            if (nextTable) {
                setInspectorForm({
                    capacity: String(nextTable.capacity ?? ""),
                    floor: nextTable.floor ?? "Ground",
                    tableSize: nextTable.tableSize ?? "MEDIUM",
                    status: nextTable.status ?? "AVAILABLE",
                    reservationTime: toDateTimeLocal(nextTable.reservationTime),
                })
            }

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

const selectTable = (table) => {
    setSelectedTableId(table.id)
    setInspectorForm({
        capacity: String(table.capacity ?? ""),
        floor: table.floor ?? "Ground",
        tableSize: table.tableSize ?? "MEDIUM",
        status: table.status ?? "AVAILABLE",
        reservationTime: toDateTimeLocal(table.reservationTime),
    })
    setActionError("")
    setActionSuccess("")
    setConfirmDeactivate(false)
}

const handleUpdateTable = async (e) => {
    e.preventDefault()
    if (!selectedTable || actionLoading) return

    const capNum = Number(inspectorForm.capacity)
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
        isActive: inspectorForm.status !== "OUT_OF_SERVICE",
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
    <div className="flex h-full w-full gap-4 overflow-hidden">
        {/* Left Column: Top Bar + View Tabs + Floor Plan Canvas */}
        <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-hidden">
            {/* topmostbar */}
            <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 rounded-2xl bg-white px-4 py-3 shadow-sm">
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
                            className="h-9 w-48 rounded-xl border border-gray-200 bg-gray-50 pl-9 pr-3 text-sm text-gray-700 focus:border-[#7853e3] focus:bg-white focus:outline-none"
                        />
                    </div>

                    <select
                        aria-label="Filter by property"
                        value={selectedHotelId}
                        onChange={(e) => {
                            setSelectedHotelId(e.target.value)
                            setSelectedFloor("ALL")
                        }}
                        className="h-9 rounded-xl border border-gray-200 bg-white px-3 text-sm font-medium text-gray-700 focus:border-[#7853e3] focus:outline-none"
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
                        onClick={openAddModal}
                        className="btn-purple inline-flex h-9 items-center gap-1.5 rounded-xl px-3.5 text-sm font-semibold"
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
                            ? "border-[#7853e3] text-[#7853e3]"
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
                            ? "border-[#7853e3] text-[#7853e3]"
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
                            ? "border-[#7853e3] text-[#7853e3]"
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

            {/* Left: Floor Plan Canvas */}
            <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl bg-white p-4 shadow-sm">
                {/* Floor filter pills  */}
                <div className="mb-3 flex shrink-0 flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                        <button
                            type="button"
                            onClick={() => setSelectedFloor("ALL")}
                            className={`rounded-lg px-3 py-1 text-xs font-semibold transition-colors ${selectedFloor === "ALL"
                                ? "btn-purple"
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
                                    ? "btn-purple"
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
                                                    onSelect={selectTable}
                                                />
                                            ))}
                                        </div>
                                    </div>
                                )
                            })}
                        </div>
                    ) : activeView === "list" ? (
                        <div className="overflow-hidden rounded-xl border border-gray-200">
                            <div className="grid grid-cols-[minmax(0,0.8fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1.1fr)_minmax(0,1fr)_minmax(0,1.1fr)] items-center gap-3 bg-gray-100 px-4 py-2.5 text-left text-xs font-semibold uppercase tracking-wide text-gray-600">
                                <span>Table</span>
                                <span>Floor</span>
                                <span>Size / Seats</span>
                                <span>Status</span>
                                <span>Reservation</span>
                                <span>Outlet</span>
                            </div>
                            <div className="divide-y divide-gray-100 bg-white">
                                {filteredTables.map((t) => {
                                    const st = Status_Style[t.status] ?? Status_Style.AVAILABLE
                                    return (
                                        <button
                                            key={t.id}
                                            type="button"
                                            onClick={() => selectTable(t)}
                                            className={`grid w-full grid-cols-[minmax(0,0.8fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1.1fr)_minmax(0,1fr)_minmax(0,1.1fr)] items-center gap-3 px-4 py-3 text-left text-sm transition-colors hover:bg-gray-50 ${t.id === selectedTableId ? "bg-[#f3efff]/80 dark:bg-[#7853e3]/20" : ""
                                                }`}
                                        >
                                            <span className="font-bold text-gray-900">T{t.number}</span>
                                            <span className="truncate text-gray-600">
                                                {t.floor || "Ground"}
                                            </span>
                                            <span className="truncate text-xs font-medium text-gray-600">
                                                {t.tableSize || "MEDIUM"} • {t.capacity} seats
                                            </span>
                                            <span>
                                                <span className="inline-flex items-center gap-1.5 rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-semibold text-gray-700">
                                                    <span className={`h-1.5 w-1.5 rounded-full ${st.dot}`} />
                                                    {st.label}
                                                </span>
                                            </span>
                                            <span className="truncate text-xs font-medium text-amber-700">
                                                {t.reservationTime
                                                    ? formatReservationTime(t.reservationTime)
                                                    : "-"}
                                            </span>
                                            <span className="truncate text-xs text-gray-500">
                                                {t.hotel?.name ?? "-"}
                                            </span>
                                        </button>
                                    )
                                })}
                            </div>
                        </div>
                    ) : (
                        (() => {
                            const filteredReservations = filteredTables
                                .filter((t) => t.status === "RESERVED" || Boolean(t.reservationTime))
                                .sort((a, b) => {
                                    const ta = a.reservationTime
                                        ? new Date(a.reservationTime).getTime()
                                        : Infinity
                                    const tb = b.reservationTime
                                        ? new Date(b.reservationTime).getTime()
                                        : Infinity
                                    return ta - tb
                                })

                            return filteredReservations.length === 0 ? (
                                <div className="flex h-full min-h-[240px] items-center justify-center text-sm text-gray-400">
                                    No reserved tables match your filters.
                                </div>
                            ) : (
                                <div className="flex flex-col gap-2.5">
                                    {filteredReservations.map((t) => (
                                        <button
                                            key={t.id}
                                            type="button"
                                            onClick={() => selectTable(t)}
                                            className={`flex w-full items-center justify-between rounded-xl border px-4 py-3 text-left transition-colors ${t.id === selectedTableId
                                                ? "border-[#7853e3] bg-[#f3efff]/80 dark:bg-[#7853e3]/20"
                                                : "border-gray-200 bg-white hover:bg-gray-50"
                                                }`}
                                        >
                                            <div className="flex items-center gap-4 min-w-0">
                                                <span className="rounded-lg bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-800">
                                                    {formatReservationTime(t.reservationTime)}
                                                </span>
                                                <div className="min-w-0">
                                                    <p className="truncate text-sm font-semibold text-gray-900">
                                                        Table {t.number} • {t.capacity} seats ({t.tableSize || "MEDIUM"})
                                                    </p>
                                                    <p className="truncate text-xs text-gray-500">
                                                        {t.floor || "Ground"}
                                                        {t.hotel?.name ? ` • ${t.hotel.name}` : ""}
                                                    </p>
                                                </div>
                                            </div>
                                            <span className="shrink-0 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                                                Reserved
                                            </span>
                                        </button>
                                    ))}
                                </div>
                            )
                        })()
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
                            <span className="h-2.5 w-2.5 rounded-sm bg-[#7853e3]" />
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
        </div>

        {/* Right Column: Inspector + Coming Up */}
        <div className="flex h-full w-80 shrink-0 flex-col gap-4 lg:w-96">
            {/* Top: Table Inspector */}
            <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl bg-white shadow-sm">
                {!selectedTable ? (
                    <div className="flex h-full items-center justify-center p-6 text-center text-sm text-gray-400">
                        Click any table on the floor plan to inspect and edit it.
                    </div>
                ) : (
                    (() => {
                        const style =
                            Status_Style[selectedTable.status] ?? Status_Style.AVAILABLE
                        return (
                            <div className="flex h-full min-h-0 flex-col">
                                {/* Header */}
                                <div className="flex shrink-0 items-start justify-between border-b border-gray-100 px-4 py-3">
                                    <div className="min-w-0">
                                        <div className="flex items-center gap-2">
                                            <h2 className="text-lg font-bold text-gray-900">
                                                Table {selectedTable.number}
                                            </h2>
                                            <span className="inline-flex items-center gap-1.5 rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-semibold text-gray-700">
                                                <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
                                                {style.label}
                                            </span>
                                        </div>
                                        <p className="mt-0.5 truncate text-xs text-gray-500">
                                            {selectedTable.floor || "Ground"} •{" "}
                                            {selectedTable.tableSize || "MEDIUM"} •{" "}
                                            {selectedTable.capacity} seats
                                            {selectedTable.hotel?.name
                                                ? ` • ${selectedTable.hotel.name}`
                                                : ""}
                                        </p>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => setSelectedTableId(null)}
                                        aria-label="Clear selection"
                                        className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
                                    >
                                        <X className="h-4 w-4" />
                                    </button>
                                </div>

                                {/* Summary strip */}
                                <div className="grid shrink-0 grid-cols-3 gap-2 border-b border-gray-100 bg-slate-50/70 px-4 py-2.5 text-xs">
                                    <div>
                                        <p className="text-gray-400">Floor</p>
                                        <p className="truncate font-semibold text-gray-800">
                                            {selectedTable.floor || "Ground"}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-gray-400">Size</p>
                                        <p className="font-semibold text-gray-800">
                                            {selectedTable.tableSize || "MEDIUM"}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-gray-400">Reservation</p>
                                        <p className="font-semibold text-amber-700">
                                            {selectedTable.reservationTime
                                                ? formatReservationTime(selectedTable.reservationTime)
                                                : "None"}
                                        </p>
                                    </div>
                                </div>

                                {/* Scrollable Body */}
                                <form
                                    onSubmit={handleUpdateTable}
                                    className="min-h-0 flex-1 space-y-3 overflow-y-auto p-4 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
                                >
                                    {actionError && (
                                        <div className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
                                            {actionError}
                                        </div>
                                    )}
                                    {actionSuccess && (
                                        <div className="rounded-lg bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-700">
                                            {actionSuccess}
                                        </div>
                                    )}

                                    {/* Status switcher */}
                                    <div className="space-y-1.5">
                                        <label className="block text-xs font-semibold text-gray-700">
                                            Table Status
                                        </label>
                                        <div className="grid grid-cols-2 gap-1.5">
                                            {["AVAILABLE", "OCCUPIED", "RESERVED", "OUT_OF_SERVICE"].map(
                                                (st) => {
                                                    const active = inspectorForm.status === st
                                                    const activeClass =
                                                        st === "AVAILABLE"
                                                            ? "border-emerald-600 bg-emerald-600 text-white"
                                                            : st === "OCCUPIED"
                                                                ? "btn-purple"
                                                                : st === "RESERVED"
                                                                    ? "border-amber-500 bg-amber-500 text-white"
                                                                    : "border-rose-600 bg-rose-600 text-white"
                                                    return (
                                                        <button
                                                            key={st}
                                                            type="button"
                                                            onClick={() =>
                                                                setInspectorForm((prev) => ({
                                                                    ...prev,
                                                                    status: st,
                                                                }))
                                                            }
                                                            className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors ${active
                                                                ? activeClass
                                                                : "border-gray-200 bg-white text-gray-700 hover:bg-gray-50"
                                                                }`}
                                                        >
                                                            {Status_Style[st].label}
                                                        </button>
                                                    )
                                                }
                                            )}
                                        </div>
                                    </div>

                                    {inspectorForm.status === "RESERVED" && (
                                        <div className="space-y-1">
                                            <label className="block text-xs font-semibold text-gray-700">
                                                Reservation Time
                                            </label>
                                            <input
                                                type="datetime-local"
                                                value={inspectorForm.reservationTime}
                                                onChange={(e) =>
                                                    setInspectorForm((prev) => ({
                                                        ...prev,
                                                        reservationTime: e.target.value,
                                                    }))
                                                }
                                                className="h-9 w-full rounded-lg border border-gray-200 px-2.5 text-sm text-gray-800 focus:border-[#7853e3] focus:outline-none"
                                            />
                                        </div>
                                    )}

                                    <div className="grid grid-cols-2 gap-2.5">
                                        <div className="space-y-1">
                                            <label className="block text-xs font-semibold text-gray-700">
                                                Floor
                                            </label>
                                            <input
                                                type="text"
                                                value={inspectorForm.floor}
                                                onChange={(e) =>
                                                    setInspectorForm((prev) => ({
                                                        ...prev,
                                                        floor: e.target.value,
                                                    }))
                                                }
                                                className="h-9 w-full rounded-lg border border-gray-200 px-2.5 text-sm text-gray-800 focus:border-[#7853e3] focus:outline-none"
                                            />
                                        </div>
                                        <div className="space-y-1">
                                            <label className="block text-xs font-semibold text-gray-700">
                                                Capacity
                                            </label>
                                            <input
                                                type="number"
                                                min="1"
                                                value={inspectorForm.capacity}
                                                onChange={(e) =>
                                                    setInspectorForm((prev) => ({
                                                        ...prev,
                                                        capacity: e.target.value,
                                                    }))
                                                }
                                                className="h-9 w-full rounded-lg border border-gray-200 px-2.5 text-sm text-gray-800 focus:border-[#7853e3] focus:outline-none"
                                            />
                                        </div>
                                    </div>

                                    <div className="space-y-1">
                                        <label className="block text-xs font-semibold text-gray-700">
                                            Table Size
                                        </label>
                                        <select
                                            value={inspectorForm.tableSize}
                                            onChange={(e) =>
                                                setInspectorForm((prev) => ({
                                                    ...prev,
                                                    tableSize: e.target.value,
                                                }))
                                            }
                                            className="h-9 w-full rounded-lg border border-gray-200 px-2.5 text-sm text-gray-800 focus:border-[#7853e3] focus:outline-none"
                                        >
                                            <option value="SMALL">SMALL (Round)</option>
                                            <option value="MEDIUM">MEDIUM (Square)</option>
                                            <option value="LARGE">LARGE (Rectangular)</option>
                                        </select>
                                    </div>

                                    {/* Live Table QR */}
                                    <div className="rounded-xl border border-gray-200 bg-slate-50/70 p-3">
                                        <div className="mb-2 flex items-center justify-between">
                                            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-700">
                                                <QrCode className="h-3.5 w-3.5 text-[#7853e3]" />
                                                Table QR Code
                                            </span>
                                            {canShowQr && (
                                                <div className="flex items-center gap-1.5">
                                                    <button
                                                        type="button"
                                                        disabled={!qrUrl || qrLoading}
                                                        onClick={handleDownloadQr}
                                                        className="inline-flex items-center gap-1 rounded-lg border border-gray-200 bg-white px-2 py-1 text-[11px] font-semibold text-gray-700 hover:bg-gray-100 disabled:opacity-50"
                                                    >
                                                        <Download className="h-3 w-3" />
                                                        Download
                                                    </button>
                                                    <button
                                                        type="button"
                                                        disabled={actionLoading || qrLoading}
                                                        onClick={handleRotateQr}
                                                        className="inline-flex items-center gap-1 rounded-lg border border-gray-200 bg-white px-2 py-1 text-[11px] font-semibold text-[#623fd1] hover:bg-[#f3efff] disabled:opacity-50"
                                                    >
                                                        <RotateCw className="h-3 w-3" />
                                                        Rotate
                                                    </button>
                                                </div>
                                            )}
                                        </div>

                                        {!canShowQr ? (
                                            <p className="py-4 text-center text-xs text-gray-400">
                                                QR disabled while table is out of service.
                                            </p>
                                        ) : qrLoading ? (
                                            <p className="py-6 text-center text-xs text-gray-400">
                                                Loading QR...
                                            </p>
                                        ) : qrError ? (
                                            <p className="py-4 text-center text-xs text-rose-600">
                                                {qrError}
                                            </p>
                                        ) : qrUrl ? (
                                            <div className="flex justify-center rounded-lg border border-gray-100 bg-white p-2">
                                                <img
                                                    src={qrUrl}
                                                    alt={`Table ${selectedTable.number} QR`}
                                                    className="h-32 w-32 object-contain"
                                                />
                                            </div>
                                        ) : null}
                                    </div>

                                    <div className="flex gap-2 pt-1">
                                        <button
                                            type="submit"
                                            disabled={actionLoading}
                                            className="btn-purple flex-1 rounded-xl py-2 text-sm font-semibold disabled:opacity-60"
                                        >
                                            {actionLoading ? "Saving..." : "Save Changes"}
                                        </button>
                                        <button
                                            type="button"
                                            disabled={
                                                actionLoading ||
                                                (selectedTable.status === "OUT_OF_SERVICE" &&
                                                    !selectedTable.isActive)
                                            }
                                            onClick={handleDeactivateTable}
                                            className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100 disabled:opacity-50"
                                        >
                                            <Ban className="h-3.5 w-3.5" />
                                            {confirmDeactivate ? "Confirm" : "Deactivate"}
                                        </button>
                                    </div>
                                </form>
                            </div>
                        )
                    })()
                )}
            </div>

            {/* Bottom: Coming Up Reservations */}
            <div className="flex h-48 shrink-0 flex-col overflow-hidden rounded-2xl bg-white p-4 shadow-sm">
                <div className="mb-2 flex shrink-0 items-center justify-between">
                    <div>
                        <p className="text-sm font-bold text-gray-900">Coming up</p>
                        <p className="text-[11px] text-gray-400">Reserved tables</p>
                    </div>
                    <button
                        type="button"
                        onClick={() => setActiveView("reservations")}
                        className="text-xs font-semibold text-[#623fd1] hover:underline"
                    >
                        View all
                    </button>
                </div>

                <div className="min-h-0 flex-1 space-y-2 overflow-y-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
                    {reservedTables.length === 0 ? (
                        <div className="flex h-full items-center justify-center text-xs text-gray-400">
                            No upcoming reservations.
                        </div>
                    ) : (
                        reservedTables.map((t) => (
                            <button
                                key={t.id}
                                type="button"
                                onClick={() => selectTable(t)}
                                className={`flex w-full items-center justify-between rounded-xl border px-3 py-2 text-left transition-colors ${t.id === selectedTableId
                                    ? "border-[#7853e3] bg-[#f3efff]/80 dark:bg-[#7853e3]/20"
                                    : "border-gray-100 bg-gray-50/70 hover:bg-gray-100/70"
                                    }`}
                            >
                                <div className="flex items-center gap-3 min-w-0">
                                    <span className="shrink-0 text-xs font-bold text-gray-800">
                                        {formatReservationTime(t.reservationTime)}
                                    </span>
                                    <div className="min-w-0">
                                        <p className="truncate text-xs font-semibold text-gray-900">
                                            Table {t.number} • {t.capacity} seats
                                        </p>
                                        <p className="truncate text-[11px] text-gray-500">
                                            {t.floor || "Ground"}
                                            {t.hotel?.name ? ` • ${t.hotel.name}` : ""}
                                        </p>
                                    </div>
                                </div>
                                <span className="shrink-0 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                                    Reserved
                                </span>
                            </button>
                        ))
                    )}
                </div>
            </div>
        </div>
                    {addOpen && (
                <div
                    onClick={() => !addLoading && setAddOpen(false)}
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-sm"
                >
                    <div
                        onClick={(e) => e.stopPropagation()}
                        className="flex w-full max-w-md flex-col overflow-hidden rounded-2xl bg-white shadow-xl"
                    >
                        <div className="flex items-center justify-between border-b border-gray-200 px-5 py-3.5">
                            <h3 className="text-lg font-semibold text-gray-900">Add New Table</h3>
                            <button
                                type="button"
                                onClick={() => !addLoading && setAddOpen(false)}
                                aria-label="Close modal"
                                className="rounded-lg p-1 text-gray-500 hover:bg-gray-100 hover:text-gray-800"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <form onSubmit={handleCreateTable} className="space-y-3 p-5">
                            {addError && (
                                <div className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
                                    {addError}
                                </div>
                            )}

                            <div className="space-y-1">
                                <label className="block text-xs font-semibold text-gray-700">
                                    Outlet / Property
                                </label>
                                <select
                                    value={addForm.hotelId}
                                    onChange={(e) => {
                                        const nextHotelId = e.target.value
                                        setAddError("")
                                        setAddForm((prev) => ({
                                            ...prev,
                                            hotelId: nextHotelId,
                                            number: computeNextTableNumber(tables, nextHotelId),
                                        }))
                                        syncNextNumberForHotel(nextHotelId)
                                    }}
                                    className="h-9 w-full rounded-lg border border-gray-200 px-2.5 text-sm text-gray-800 focus:border-[#7853e3] focus:outline-none"
                                >
                                    <option value="">Select outlet</option>
                                    {hotels.map((hotel) => (
                                        <option key={hotel.id} value={String(hotel.id)}>
                                            {hotel.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div className="space-y-1">
                                    <label className="block text-xs font-semibold text-gray-700">
                                        Table Number
                                    </label>
                                    <input
                                        type="number"
                                        min="1"
                                        value={addForm.number}
                                        onChange={(e) =>
                                            setAddForm((prev) => ({ ...prev, number: e.target.value }))
                                        }
                                        className="h-9 w-full rounded-lg border border-gray-200 px-3 text-sm text-gray-800 focus:border-[#7853e3] focus:outline-none"
                                    />
                                </div>
                                <div className="space-y-1">
                                    <label className="block text-xs font-semibold text-gray-700">
                                        Capacity (Seats)
                                    </label>
                                    <input
                                        type="number"
                                        min="1"
                                        value={addForm.capacity}
                                        onChange={(e) =>
                                            setAddForm((prev) => ({ ...prev, capacity: e.target.value }))
                                        }
                                        className="h-9 w-full rounded-lg border border-gray-200 px-3 text-sm text-gray-800 focus:border-[#7853e3] focus:outline-none"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div className="space-y-1">
                                    <label className="block text-xs font-semibold text-gray-700">
                                        Floor
                                    </label>
                                    <input
                                        type="text"
                                        placeholder="e.g. Ground, Terrace"
                                        value={addForm.floor}
                                        onChange={(e) =>
                                            setAddForm((prev) => ({ ...prev, floor: e.target.value }))
                                        }
                                        className="h-9 w-full rounded-lg border border-gray-200 px-3 text-sm text-gray-800 focus:border-[#7853e3] focus:outline-none"
                                    />
                                </div>
                                <div className="space-y-1">
                                    <label className="block text-xs font-semibold text-gray-700">
                                        Table Size
                                    </label>
                                    <select
                                        value={addForm.tableSize}
                                        onChange={(e) =>
                                            setAddForm((prev) => ({ ...prev, tableSize: e.target.value }))
                                        }
                                        className="h-9 w-full rounded-lg border border-gray-200 px-2.5 text-sm text-gray-800 focus:border-[#7853e3] focus:outline-none"
                                    >
                                        <option value="SMALL">SMALL (Round)</option>
                                        <option value="MEDIUM">MEDIUM (Square)</option>
                                        <option value="LARGE">LARGE (Rectangular)</option>
                                    </select>
                                </div>
                            </div>

                            <div className="flex gap-2.5 pt-2">
                                <button
                                    type="submit"
                                    disabled={addLoading}
                                    className="btn-purple flex-1 rounded-xl py-2 text-sm font-semibold disabled:opacity-60"
                                >
                                    {addLoading ? "Creating..." : "Create Table"}
                                </button>
                                <button
                                    type="button"
                                    disabled={addLoading}
                                    onClick={() => setAddOpen(false)}
                                    className="flex-1 rounded-xl border border-gray-200 bg-white py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50"
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
    </div>
)
}

export default TablesPage
