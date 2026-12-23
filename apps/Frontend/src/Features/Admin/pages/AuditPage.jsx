import { Fragment, useEffect, useState } from "react"
import { Calendar, ChevronDown, ChevronRight, Columns3, Download, Filter, RefreshCw, Search, } from "lucide-react"
import { getAllLogs, getOwnedHotels } from "../services/Admin.services"

const ACTION_TYPE_BADGE = {
    CREATE: "bg-emerald-100 text-emerald-700",
    UPDATE: "bg-[#7853e3]/15 text-[#623fd1]",
    DELETE: "bg-rose-100 text-rose-700",
    ORDER: "bg-amber-100 text-amber-800",
    AUTH: "bg-slate-200 text-slate-700",
    OTHER: "bg-gray-100 text-gray-700",
}

const TIME_RANGES = [
    { value: "ALL", label: "All time", hours: null },
    { value: "24H", label: "Last 24 hours", hours: 24 },
    { value: "48H", label: "Last 48 hours", hours: 48 },
    { value: "7D", label: "Last 7 days", hours: 24 * 7 },
    { value: "30D", label: "Last 30 days", hours: 24 * 30 },
]

const formatActionLabel = (action = "") => (
    action
        .toLowerCase()
        .split("_")
        .filter(Boolean)
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(" ")
)

const formatDateTime = (iso) => {
    if (!iso) return "-"
    const d = new Date(iso)
    if (Number.isNaN(d.getTime())) return "-"
    return d.toLocaleString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit"
    })
}

const getTargetSummary = (log) => {
    const meta = log.metadata ?? {}
    if (meta.username) return meta.username
    if (meta.menuName) return meta.menuName
    if (meta.name) return meta.name
    if (meta.tableNumber !== undefined) return `Table ${meta.tableNumber}`
    if (meta.email) return meta.email
    return log.entityId ? `#${log.entityId}` : "-"
}

const TABLE_COLUMNS = [
    { key: "date", label: "Date & time" },
    { key: "action", label: "User action" },
    { key: "actionType", label: "Type" },
    { key: "email", label: "Email" },
    { key: "role", label: "Role" },
    { key: "entityType", label: "Item type" },
    { key: "itemName", label: "Item name" },
    { key: "hotel", label: "Outlet" },
]

const DetailRow = ({ label, value, mono = false }) => (
    <div className="flex items-baseline justify-between gap-3 border-b border-gray-100 py-1.5">
        <span className="shrink-0 text-[13px] font-medium text-gray-400 ">{label}</span>
        <span className={`truncate text-right text-[13px] font-medium text-gray-800 ${mono ? "font-mono" : ""}`}
            title={String(value ?? "-")}>
            {value ?? "-"}
        </span>
    </div>
)


const AuditPage = () => {
    const [logs, setLogs] = useState([])
    const [hotels, setHotels] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState("")
    const [refreshKey, setRefreshKey] = useState(0)

    const [searchQuery, setSearchQuery] = useState("")
    const [timeRange, setTimeRange] = useState("ALL")
    const [showFilters, setShowFilters] = useState(false)
    const [selectedHotelId, setSelectedHotelId] = useState("ALL")
    const [selectedActionType, setSelectedActionType] = useState("ALL")
    const [selectedEntityType, setSelectedEntityType] = useState("ALL")

    const [expandedIds, setExpandedIds] = useState({})
    const [nowMs, setNowMs] = useState(() => Date.now())

    const [showColumnMenu, setShowColumnMenu] = useState(false)
    const [visibleCols, setVisibleCols] = useState(() =>
        Object.fromEntries(TABLE_COLUMNS.map((c) => [c.key, true]))
    )

    const toggleColumn = (key) => {
        setVisibleCols((prev) => {
            const activeCount = Object.values(prev).filter(Boolean).length
            if (prev[key] && activeCount <= 1) return prev // keep at least 1 column visible
            return { ...prev, [key]: !prev[key] }
        })
    }

    const totalColSpan = 1 + TABLE_COLUMNS.filter((c) => visibleCols[c.key]).length

    const [page, setPage] = useState(1)
    const [limit, setLimit] = useState(25)
    const [total, setTotal] = useState(0)

    useEffect(() => {
        let active = true
        const fetchHotels = async () => {
            try {
                const res = await getOwnedHotels()
                if (active && Array.isArray(res.hotels)) {
                    setHotels(res.hotels)
                }
            } catch (error) {
                console.log(error)
            }
        }
        fetchHotels()
        return () => {
            active = false
        }
    }, [])

    useEffect(() => {
        let active = true
        const fetchLogs = async () => {
            setLoading(true)
            setError("")
            try {
                const params = { page, limit }
                if (selectedHotelId !== "ALL") params.hotelId = selectedHotelId
                if (selectedActionType !== "ALL") params.actionType = selectedActionType
                if (selectedEntityType !== "ALL") params.entityType = selectedEntityType

                const res = await getAllLogs(params)
                if (!active) return
                setLogs(res?.logs ?? [])
                setTotal(res?.total ?? 0)
                setNowMs(Date.now())
            } catch (err) {
                if (!active) return
                setError(
                    err?.response?.data?.message || err?.message || "Failed to load audit logs."
                )
                setLogs([])
                setTotal(0)
            } finally {
                if (active) setLoading(false)
            }
        }
        fetchLogs()
        return () => {
            active = false
        }
    }, [page, limit, selectedHotelId, selectedActionType, selectedEntityType, refreshKey])

    const entityTypes = Array.from(
        new Set(logs.map((i) => i.entityType).filter(Boolean))
    ).sort()

    const activeRange = TIME_RANGES.find((r) => r.value === timeRange)
    const normalizedQuery = searchQuery.trim().toLowerCase()

    const filteredLogs = logs.filter((log) => {
        if (activeRange?.hours) {
            const createdMs = new Date(log.createdAt).getTime()
            if (Number.isNaN(createdMs) || nowMs - createdMs > activeRange.hours * 3600 * 1000) {
                return false
            }
        }
        if (!normalizedQuery) return true
        const target = getTargetSummary(log).toLowerCase()
        return (
            (log.actor?.email ?? "").toLowerCase().includes(normalizedQuery) ||
            (log.actor?.username ?? "").toLowerCase().includes(normalizedQuery) ||
            (log.action ?? "").toLowerCase().includes(normalizedQuery) ||
            (log.entityType ?? "").toLowerCase().includes(normalizedQuery) ||
            (log.hotel?.name ?? "").toLowerCase().includes(normalizedQuery) ||
            target.includes(normalizedQuery)
        )
    })

    const toggleExpand = (id) => {
        setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }))
    }

    const handleExportCsv = () => {
        if (filteredLogs.length === 0) return

        const csvEscape = (value) => `"${String(value ?? "").replace(/"/g, '""')}"`

        const headers = [
            "Event ID",
            "Date & Time",
            "User Action",
            "Action Type",
            "Actor Email",
            "Actor Name",
            "Role",
            "Entity Type",
            "Entity ID",
            "Item Name",
            "Outlet",
            "IP Address",
            "Metadata",
        ]

        const rows = filteredLogs.map((log) => [
            log.id,
            log.createdAt ? new Date(log.createdAt).toISOString() : "",
            log.action,
            log.actionType || "OTHER",
            log.actor?.email ?? "",
            log.actor?.username ?? "System",
            log.actorRole ?? log.actor?.role ?? "",
            log.entityType ?? "",
            log.entityId ?? "",
            getTargetSummary(log),
            log.hotel?.name ?? "",
            log.ip ?? "",
            log.metadata ? JSON.stringify(log.metadata) : "",
        ])

        const csvContent = [headers, ...rows]
            .map((row) => row.map(csvEscape).join(","))
            .join("\n")

        const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
        const url = URL.createObjectURL(blob)
        const link = document.createElement("a")
        link.href = url
        link.download = `audit-logs-${new Date().toISOString().slice(0, 10)}.csv`
        document.body.appendChild(link)
        link.click()
        link.remove()
        URL.revokeObjectURL(url)
    }

    const totalPages = Math.max(1, Math.ceil(total / limit))
    const startItem = total === 0 ? 0 : (page - 1) * limit + 1
    const endItem = Math.min(page * limit, total)

    return (
        <div className="flex h-full w-full flex-col gap-4 overflow-hidden">
            {/* Page Heading */}
            <div className="flex shrink-0 items-center justify-between p-3 px-2 rounded-2xl shadow-sm bg-white">
                <div className="p-1.5 ">
                    <h1 className="text-2xl font-bold text-gray-900">Audit Logs</h1>
                    <p className="text-xs text-gray-500">
                        Track staff, menu, category, table, and property activity
                    </p>
                </div>
            </div>

            {/* Main Card */}
            <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
                {/* Toolbar */}
                <div className="flex shrink-0 flex-col gap-3 border-b border-gray-200 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-2.5">
                            <div className="relative">
                                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                                <input
                                    type="text"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    placeholder="Search by email, user, action..."
                                    className="h-9 w-60 rounded-lg border border-gray-200 bg-white pl-9 pr-3 text-sm text-gray-700 placeholder:text-gray-400 focus:border-[#7853e3] focus:outline-none"
                                />
                            </div>

                            <div className="relative inline-flex items-center">
                                <Calendar className="pointer-events-none absolute left-2.5 h-4 w-4 text-gray-500" />
                                <select
                                    aria-label="Time range"
                                    value={timeRange}
                                    onChange={(e) => setTimeRange(e.target.value)}
                                    className="h-9 rounded-lg border border-gray-200 bg-white pl-8 pr-3 text-sm font-medium text-gray-700 focus:border-[#7853e3] focus:outline-none"
                                >
                                    {TIME_RANGES.map((r) => (
                                        <option key={r.value} value={r.value}>
                                            {r.label}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <button
                                type="button"
                                onClick={() => setShowFilters((s) => !s)}
                                className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-sm font-medium transition-colors ${showFilters
                                    ? "border-[#7853e3] bg-[#f3efff] text-[#623fd1]"
                                    : "border-transparent text-[#623fd1] hover:bg-[#f3efff]"
                                    }`}
                            >
                                <Filter className="h-4 w-4" />
                                Filters
                            </button>
                        </div>

                        {/* Top-right utility buttons */}
                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                title="Export CSV"
                                disabled={filteredLogs.length === 0}
                                onClick={handleExportCsv}
                                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-40"
                            >
                                <Download className="h-4 w-4" />
                            </button>
                            <button
                                type="button"
                                title="Refresh logs"
                                onClick={() => setRefreshKey((k) => k + 1)}
                                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50"
                            >
                                <RefreshCw className="h-4 w-4" />
                            </button>
                            <div className="relative">
                                <button
                                    type="button"
                                    title="Toggle columns"
                                    onClick={() => setShowColumnMenu((s) => !s)}
                                    className={`inline-flex h-9 w-9 items-center justify-center rounded-lg border transition-colors ${showColumnMenu
                                        ? "border-[#7853e3] bg-[#f3efff] text-[#623fd1]"
                                        : "border-gray-200 text-gray-600 hover:bg-gray-50"
                                        }`}
                                >
                                    <Columns3 className="h-4 w-4" />
                                </button>

                                {showColumnMenu && (
                                    <div className="absolute right-0 z-20 mt-2 w-48 rounded-xl border border-gray-200 bg-white p-2 shadow-lg">
                                        <p className="px-2 py-1 text-[11px] font-semibold uppercase tracking-wide text-gray-400">
                                            Visible columns
                                        </p>
                                        {TABLE_COLUMNS.map((col) => (
                                            <label
                                                key={col.key}
                                                className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50"
                                            >
                                                <input
                                                    type="checkbox"
                                                    checked={visibleCols[col.key]}
                                                    onChange={() => toggleColumn(col.key)}
                                                    className="size-3.5 accent-[#7853e3]"
                                                />
                                                <span>{col.label}</span>
                                            </label>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Expandable Filters Bar */}
                    {showFilters && (
                        <div className="flex flex-wrap items-center gap-3 rounded-xl bg-gray-50 p-3">
                            <select
                                value={selectedHotelId}
                                onChange={(e) => {
                                    setSelectedHotelId(e.target.value)
                                    setPage(1)
                                }}
                                className="h-8 rounded-lg border border-gray-200 bg-white px-2.5 text-xs font-medium text-gray-700"
                            >
                                <option value="ALL">All Outlets</option>
                                {hotels.map((h) => (
                                    <option key={h.id} value={String(h.id)}>
                                        {h.name}
                                    </option>
                                ))}
                            </select>

                            <select
                                value={selectedActionType}
                                onChange={(e) => {
                                    setSelectedActionType(e.target.value)
                                    setPage(1)
                                }}
                                className="h-8 rounded-lg border border-gray-200 bg-white px-2.5 text-xs font-medium text-gray-700"
                            >
                                <option value="ALL">All Action Types</option>
                                {["CREATE", "UPDATE", "DELETE", "ORDER", "AUTH", "OTHER"].map((t) => (
                                    <option key={t} value={t}>
                                        {t}
                                    </option>
                                ))}
                            </select>

                            <select
                                value={selectedEntityType}
                                onChange={(e) => {
                                    setSelectedEntityType(e.target.value)
                                    setPage(1)
                                }}
                                className="h-8 rounded-lg border border-gray-200 bg-white px-2.5 text-xs font-medium text-gray-700"
                            >
                                <option value="ALL">All Entity Types</option>
                                {entityTypes.map((et) => (
                                    <option key={et} value={et}>
                                        {et}
                                    </option>
                                ))}
                            </select>

                            <button
                                type="button"
                                onClick={() => {
                                    setSearchQuery("")
                                    setTimeRange("ALL")
                                    setSelectedHotelId("ALL")
                                    setSelectedActionType("ALL")
                                    setSelectedEntityType("ALL")
                                    setPage(1)
                                }}
                                className="ml-auto text-xs font-semibold text-[#623fd1] hover:underline"
                            >
                                Clear all
                            </button>
                        </div>
                    )}
                </div>

                {/* Table Area */}
                <div className="min-h-0 flex-1 overflow-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
                    <table className="w-full min-w-[920px] border-collapse text-left">
                        <thead className="sticky top-0 z-10 border-b border-gray-200 bg-gray-50 text-[13px] font-semibold text-gray-600">
                            <tr>
                                <th className="w-10 px-3 py-3" />
                                {visibleCols.date && <th className="px-3 py-3">Date &amp; time</th>}
                                {visibleCols.action && <th className="px-3 py-3">User action</th>}
                                {visibleCols.actionType && <th className="px-3 py-3">Type</th>}
                                {visibleCols.email && <th className="px-3 py-3">Email</th>}
                                {visibleCols.role && <th className="px-3 py-3">Role</th>}
                                {visibleCols.entityType && <th className="px-3 py-3">Item type</th>}
                                {visibleCols.itemName && <th className="px-3 py-3">Item name</th>}
                                {visibleCols.hotel && <th className="px-3 py-3">Outlet</th>}
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-gray-100 text-sm text-gray-700">
                            {loading ? (
                                <tr>
                                    <td colSpan={totalColSpan} className="py-16 text-center text-gray-400">
                                        Loading audit logs...
                                    </td>
                                </tr>
                            ) : error ? (
                                <tr>
                                    <td colSpan={totalColSpan} className="py-16 text-center text-rose-600">
                                        {error}
                                    </td>
                                </tr>
                            ) : filteredLogs.length === 0 ? (
                                <tr>
                                    <td colSpan={totalColSpan} className="py-16 text-center text-gray-400">
                                        No audit logs match your filters.
                                    </td>
                                </tr>
                            ) : (
                                filteredLogs.map((log) => {
                                    const isExpanded = Boolean(expandedIds[log.id])
                                    const badgeClass =
                                        ACTION_TYPE_BADGE[log.actionType] ?? ACTION_TYPE_BADGE.OTHER
                                    const metaEntries =
                                        log.metadata && typeof log.metadata === "object"
                                            ? Object.entries(log.metadata)
                                            : []

                                    return (
                                        <Fragment key={log.id}>
                                            <tr
                                                onClick={() => toggleExpand(log.id)}
                                                className={`cursor-pointer transition-colors hover:bg-gray-50 ${isExpanded ? "bg-slate-50/70" : "bg-white"
                                                    }`}
                                            >
                                                <td className="px-3 py-3 text-gray-400">
                                                    {isExpanded ? (
                                                        <ChevronDown className="h-4 w-4" />
                                                    ) : (
                                                        <ChevronRight className="h-4 w-4" />
                                                    )}
                                                </td>
                                                {visibleCols.date && (
                                                    <td className="whitespace-nowrap px-3 py-3.5 text-sm text-gray-600">
                                                        {formatDateTime(log.createdAt)}
                                                    </td>
                                                )}
                                                {visibleCols.action && (
                                                    <td className="px-3 py-3.5">
                                                        <span
                                                            className={`inline-block rounded-md px-2.5 py-0.5 text-[13px] font-medium ${badgeClass}`}
                                                        >
                                                            {formatActionLabel(log.action)}
                                                        </span>
                                                    </td>
                                                )}
                                                {visibleCols.actionType && (
                                                    <td className="px-3 py-3.5 text-sm font-semibold text-gray-600">
                                                        {log.actionType || "OTHER"}
                                                    </td>
                                                )}
                                                {visibleCols.email && (
                                                    <td className="max-w-[200px] truncate px-3 py-3.5 text-sm text-gray-700">
                                                        {log.actor?.email ?? log.actor?.username ?? "System"}
                                                    </td>
                                                )}
                                                {visibleCols.role && (
                                                    <td className="px-3 py-3.5 text-sm text-gray-500">
                                                        {log.actorRole ?? log.actor?.role ?? "-"}
                                                    </td>
                                                )}
                                                {visibleCols.entityType && (
                                                    <td className="px-3 py-3.5 text-sm text-gray-700">
                                                        {log.entityType}
                                                    </td>
                                                )}
                                                {visibleCols.itemName && (
                                                    <td className="max-w-[200px] truncate px-3 py-3.5 text-sm text-gray-700">
                                                        {getTargetSummary(log)}
                                                    </td>
                                                )}
                                                {visibleCols.hotel && (
                                                    <td className="max-w-[170px] truncate px-3 py-3.5 text-sm text-gray-700">
                                                        {log.hotel?.name ?? "-"}
                                                    </td>
                                                )}
                                            </tr>

                                            {isExpanded && (
                                                <tr className="bg-slate-50/70">
                                                    <td colSpan={totalColSpan} className="px-8 py-4">
                                                        <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-xs">
                                                            <div className="grid grid-cols-1 gap-x-8 gap-y-2 md:grid-cols-3">
                                                                <div>
                                                                    <DetailRow label="Event ID" value={log.id} mono />
                                                                    <DetailRow label="Outlet" value={log.hotel?.name ?? "-"} />
                                                                    <DetailRow label="Outlet ID" value={log.hotelId ?? "-"} mono />
                                                                    <DetailRow label="IP Address" value={log.ip ?? "-"} mono />
                                                                </div>

                                                                <div>
                                                                    <DetailRow label="Item Name" value={getTargetSummary(log)} />
                                                                    <DetailRow label="Item Type" value={log.entityType ?? "-"} />
                                                                    <DetailRow label="Target ID" value={log.entityId ?? "-"} mono />
                                                                    <DetailRow label="Actor Name" value={log.actor?.username ?? "System"} />
                                                                    <DetailRow label="Email" value={log.actor?.email ?? "-"} />
                                                                </div>

                                                                <div>
                                                                    <DetailRow label="User Action" value={log.action} mono />
                                                                    <DetailRow label="Action Type" value={log.actionType ?? "OTHER"} />
                                                                    <DetailRow label="Role" value={log.actorRole ?? log.actor?.role ?? "-"} />
                                                                    <DetailRow
                                                                        label="Timestamp"
                                                                        value={
                                                                            log.createdAt
                                                                                ? new Date(log.createdAt).toLocaleString()
                                                                                : "-"
                                                                        }
                                                                    />
                                                                </div>
                                                            </div>

                                                            {metaEntries.length > 0 && (
                                                                <div className="mt-3 border-t border-gray-100 pt-3">
                                                                    <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-gray-400">
                                                                        Metadata
                                                                    </p>
                                                                    <div className="grid grid-cols-1 gap-x-6 gap-y-1 sm:grid-cols-2 lg:grid-cols-3">
                                                                        {metaEntries.map(([key, val]) => (
                                                                            <DetailRow
                                                                                key={key}
                                                                                label={key}
                                                                                value={
                                                                                    typeof val === "object" && val !== null
                                                                                        ? JSON.stringify(val)
                                                                                        : String(val)
                                                                                }
                                                                                mono
                                                                            />
                                                                        ))}
                                                                    </div>
                                                                </div>
                                                            )}
                                                        </div>
                                                    </td>
                                                </tr>
                                            )}
                                        </Fragment>
                                    )
                                })
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination Footer */}
                <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-t border-gray-200 bg-gray-50/70 px-4 py-2.5 text-xs text-gray-600">
                    <div>
                        Showing <span className="font-semibold text-gray-900">{startItem}</span>–
                        <span className="font-semibold text-gray-900">{endItem}</span> of{" "}
                        <span className="font-semibold text-gray-900">{total}</span> logs
                        {(searchQuery.trim() || timeRange !== "ALL") && (
                            <span className="ml-2 text-gray-400">
                                ({filteredLogs.length} matching on this page)
                            </span>
                        )}
                    </div>

                    <div className="flex items-center gap-2">
                        <label className="flex items-center gap-1.5">
                            <span className="text-gray-500">Rows:</span>
                            <select
                                value={limit}
                                onChange={(e) => {
                                    setLimit(Number(e.target.value))
                                    setPage(1)
                                }}
                                className="h-7 rounded-md border border-gray-200 bg-white px-2 text-xs font-medium text-gray-700 focus:border-[#7853e3] focus:outline-none"
                            >
                                <option value={25}>25</option>
                                <option value={50}>50</option>
                                <option value={100}>100</option>
                            </select>
                        </label>

                        <button
                            type="button"
                            disabled={page <= 1 || loading}
                            onClick={() => setPage((p) => Math.max(1, p - 1))}
                            className="h-7 rounded-md border border-gray-200 bg-white px-2.5 font-semibold text-gray-700 hover:bg-gray-100 disabled:opacity-40"
                        >
                            Previous
                        </button>
                        <span className="px-1 font-medium text-gray-700">
                            Page {page} of {totalPages}
                        </span>
                        <button
                            type="button"
                            disabled={page >= totalPages || loading}
                            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                            className="h-7 rounded-md border border-gray-200 bg-white px-2.5 font-semibold text-gray-700 hover:bg-gray-100 disabled:opacity-40"
                        >
                            Next
                        </button>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default AuditPage
