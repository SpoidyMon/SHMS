import { ArrowLeft, Ban, Check, Mail, Pencil, Plus, Search, Trash2 } from "lucide-react"
import { useEffect, useState } from "react"
import useAuth from "../../Auth/hooks/useAuth"
import {
    createHotelStaff,
    createStaff,
    deactivateHotelStaff,
    deactivateUser,
    deleteHotelStaff,
    deleteStaff,
    getOwnedHotels,
    listallstaff,
    listHotelStaff,
    resendInviteEmail,
    updateHotelStaff,
    updateStaff,
} from "../services/Admin.services"

const ROLE_TABS = ["ALL", "MANAGER", "SUPERVISOR", "CHEF", "WAITER"]
const STAFF_ROLES = ["MANAGER", "SUPERVISOR", "CHEF", "WAITER"]

const STATUS_BADGE = {
    ACTIVE: "bg-emerald-100 text-emerald-700",
    INVITED: "bg-amber-100 text-amber-700",
    DISABLED: "bg-rose-100 text-rose-700",
}

const STATUS_PILL = {
    ACTIVE: { wrap: "bg-emerald-50 text-emerald-700", dot: "bg-emerald-500", label: "Active" },
    INVITED: { wrap: "bg-amber-50 text-amber-700", dot: "bg-amber-500", label: "Invited" },
    DISABLED: { wrap: "bg-rose-50 text-rose-700", dot: "bg-rose-500", label: "Disabled" },
}

const StaffPage = () => {
    const { user } = useAuth()
    const [hotels, setHotels] = useState(user?.hotels ?? [])
    const [selectedHotelId, setSelectedHotelId] = useState("ALL")
    const [staffList, setStaffList] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState("")
    const [refreshKey, setRefreshKey] = useState(0)

    const [panelMode, setPanelMode] = useState("idle") // "idle" | "edit" | "create"
    const [selectedStaff, setSelectedStaff] = useState(null)
    const [editForm, setEditForm] = useState({
        username: "",
        email: "",
        mobileNo: "",
        role: "WAITER",
        isActive: true,
    })
    const [createForm, setCreateForm] = useState({
        hotelId: "",
        username: "",
        email: "",
        mobileNo: "",
        role: "WAITER",
    })
    const [submitting, setSubmitting] = useState(false)
    const [confirmDelete, setConfirmDelete] = useState(false)
    const [formFeedback, setFormFeedback] = useState(null)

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
    }, [selectedHotelId, refreshKey])

    const resolveStaffHotelId = (staff) => {
        if (staff?.hotelId) return staff.hotelId
        if (selectedHotelId !== "ALL") return selectedHotelId
        return null
    }

    const closePanel = () => {
        setPanelMode("idle")
        setSelectedStaff(null)
        setConfirmDelete(false)
        setFormFeedback(null)
    }

    const openEditForm = (staff) => {
        setSelectedStaff(staff)
        setEditForm({
            username: staff.username ?? "",
            email: staff.email ?? "",
            mobileNo: staff.mobileNo ?? "",
            role: staff.role ?? "WAITER",
            isActive: Boolean(staff.isActive),
        })
        setConfirmDelete(false)
        setFormFeedback(null)
        setPanelMode("edit")
    }

    const openCreateForm = () => {
        const defaultHotelId =
            selectedHotelId !== "ALL"
                ? selectedHotelId
                : hotels[0]?.id
                    ? String(hotels[0].id)
                    : ""
        setCreateForm({
            hotelId: defaultHotelId,
            username: "",
            email: "",
            mobileNo: "",
            role: "WAITER",
        })
        setSelectedStaff(null)
        setConfirmDelete(false)
        setFormFeedback(null)
        setPanelMode("create")
    }

    const handleSaveEdit = async (e) => {
        e.preventDefault()
        if (!selectedStaff || submitting) return

        const payload = {
            username: editForm.username.trim(),
            email: editForm.email.trim(),
            mobileNo: editForm.mobileNo.trim(),
            role: editForm.role,
        }
        if (!payload.username || !payload.email || !payload.mobileNo) {
            setFormFeedback({ type: "error", message: "Username, email, and mobile number are required." })
            return
        }

        setSubmitting(true)
        setFormFeedback(null)
        try {
            const hotelId = resolveStaffHotelId(selectedStaff)
            let updatedUser = null
            let message = "Staff member updated successfully."

            if (hotelId) {
                const res = await updateHotelStaff(hotelId, selectedStaff.id, {
                    ...payload,
                    isActive: editForm.isActive,
                })
                updatedUser = res?.user ?? null
                message = res?.message || message
            } else {
                const res = await updateStaff({ id: selectedStaff.id, ...payload })
                updatedUser = res?.user ?? null
                message = res?.message || message
                if (selectedStaff.isActive && !editForm.isActive) {
                    const deactRes = await deactivateUser({ email: payload.email, id: selectedStaff.id })
                    updatedUser = deactRes?.user ?? updatedUser
                }
            }

            if (updatedUser) {
                setSelectedStaff(updatedUser)
                setEditForm({
                    username: updatedUser.username ?? payload.username,
                    email: updatedUser.email ?? payload.email,
                    mobileNo: updatedUser.mobileNo ?? payload.mobileNo,
                    role: updatedUser.role ?? payload.role,
                    isActive: Boolean(updatedUser.isActive),
                })
            }
            setFormFeedback({ type: "success", message })
            setRefreshKey((k) => k + 1)
        } catch (err) {
            setFormFeedback({
                type: "error",
                message: err?.response?.data?.message || err?.message || "Failed to update staff member.",
            })
        } finally {
            setSubmitting(false)
        }
    }

    const handleResendInvite = async (email) => {
        if (!email || submitting) return
        setSubmitting(true)
        setFormFeedback(null)
        try {
            const res = await resendInviteEmail(email)
            setFormFeedback({
                type: "success",
                message: res?.message || "Invitation sent successfully.",
            })
        } catch (err) {
            setFormFeedback({
                type: "error",
                message: err?.response?.data?.message || err?.message || "Failed to resend invite.",
            })
        } finally {
            setSubmitting(false)
        }
    }

    const handleDeactivate = async () => {
        if (!selectedStaff || submitting) return
        setSubmitting(true)
        setFormFeedback(null)
        try {
            const hotelId = resolveStaffHotelId(selectedStaff)
            const res = hotelId
                ? await deactivateHotelStaff(hotelId, selectedStaff.id)
                : await deactivateUser({ email: selectedStaff.email, id: selectedStaff.id })
            const updatedUser = res?.user ?? { ...selectedStaff, isActive: false, status: "DISABLED" }
            setSelectedStaff(updatedUser)
            setEditForm((prev) => ({ ...prev, isActive: false }))
            setFormFeedback({
                type: "success",
                message: res?.message || "Staff deactivated successfully.",
            })
            setRefreshKey((k) => k + 1)
        } catch (err) {
            setFormFeedback({
                type: "error",
                message: err?.response?.data?.message || err?.message || "Failed to deactivate staff.",
            })
        } finally {
            setSubmitting(false)
        }
    }

    const handleDeleteStaff = async () => {
        if (!selectedStaff || submitting) return
        if (!confirmDelete) {
            setConfirmDelete(true)
            return
        }
        setSubmitting(true)
        setFormFeedback(null)
        try {
            const hotelId = resolveStaffHotelId(selectedStaff)
            if (hotelId) {
                await deleteHotelStaff(hotelId, selectedStaff.id)
            } else {
                await deleteStaff({ email: selectedStaff.email, id: selectedStaff.id })
            }
            setRefreshKey((k) => k + 1)
            closePanel()
        } catch (err) {
            setFormFeedback({
                type: "error",
                message: err?.response?.data?.message || err?.message || "Failed to delete staff member.",
            })
            setConfirmDelete(false)
        } finally {
            setSubmitting(false)
        }
    }

    const handleCreateSubmit = async (e) => {
        e.preventDefault()
        if (submitting) return

        const payload = {
            username: createForm.username.trim(),
            email: createForm.email.trim(),
            mobileNo: createForm.mobileNo.trim(),
            role: createForm.role,
        }
        if (!payload.username || !payload.email || !payload.mobileNo) {
            setFormFeedback({ type: "error", message: "Username, email, and mobile number are required." })
            return
        }

        setSubmitting(true)
        setFormFeedback(null)
        try {
            const res = createForm.hotelId
                ? await createHotelStaff(createForm.hotelId, payload)
                : await createStaff(payload)
            setFormFeedback({
                type: "success",
                message: res?.message || "Invitation sent successfully.",
            })
            setCreateForm((prev) => ({
                ...prev,
                username: "",
                email: "",
                mobileNo: "",
                role: "WAITER",
            }))
            setRefreshKey((k) => k + 1)
        } catch (err) {
            setFormFeedback({
                type: "error",
                message: err?.response?.data?.message || err?.message || "Failed to enroll staff member.",
            })
        } finally {
            setSubmitting(false)
        }
    }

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
                                                    <button
                                                        type="button"
                                                        onClick={() => handleResendInvite(staff.email)}
                                                        className="resend-invite ml-4 rounded-lg border border-gray-300 bg-slate-100 px-2.5 py-1 text-xs font-semibold text-blue-800 hover:bg-slate-200"
                                                    >
                                                        Resend
                                                    </button>
                                                </div>
                                            )}
                                        </div>

                                        <div className="action flex items-center justify-start">
                                            <button
                                                type="button"
                                                aria-label={`Edit ${staff.username || "staff member"}`}
                                                onClick={() => openEditForm(staff)}
                                                className="ml-2 rounded-lg p-1.5 text-gray-600 transition-colors hover:bg-gray-100 hover:text-gray-900"
                                            >
                                                <Pencil className="h-4 w-4" />
                                            </button>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>

                {/* Right Column */}
                <div className="flex h-full w-2/6 min-h-0 flex-col gap-5">
                    <div
                        className={`flex min-h-0 shrink-0 flex-col overflow-hidden rounded-2xl bg-white shadow-sm transition-[height] duration-200 ${panelMode === "idle" ? "h-[65%]" : "h-[74%]"}`}
                    >
                        {panelMode === "idle" && (
                            <div className="flex h-full flex-col items-center justify-center gap-2 p-4">
                                <img src="/staffMem.webp" className="m-0 max-h-[55%] w-full rounded-[8px] object-cover" alt="Add new staff" />
                                <div className="flex flex-col items-center">
                                    <p className="py-1.5 text-center text-xl font-[550] text-gray-900">Add New Staff !</p>
                                    <p className="text-center text-[13px] text-gray-500">
                                        New Staff are enrolled <br /> by sending invite email valid upto 2 days <br /> so mail is required
                                    </p>
                                    <button
                                        type="button"
                                        onClick={openCreateForm}
                                        className="mt-3 rounded-[8px] bg-[#163a9c] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#102d7c]"
                                    >
                                        Enroll New Staff
                                    </button>
                                </div>
                            </div>
                        )}

                        {panelMode === "edit" && selectedStaff && (() => {
                            const statusMeta = STATUS_PILL[selectedStaff.status] ?? {
                                wrap: "bg-gray-100 text-gray-600",
                                dot: "bg-gray-400",
                                label: selectedStaff.status || "Unknown",
                            }

                            return (
                                <div className="flex h-full min-h-0 flex-col">
                                    {/* Header */}
                                    <div className="flex shrink-0 items-center justify-between border-b border-gray-200 bg-slate-50 px-4 py-2.5">
                                        <div className="flex min-w-0 items-center gap-2">
                                            <p className="truncate text-sm font-bold text-gray-900">Edit Staff Member</p>
                                            <span className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusMeta.wrap}`}>
                                                <span className={`h-1.5 w-1.5 rounded-full ${statusMeta.dot}`} />
                                                {statusMeta.label}
                                            </span>
                                        </div>
                                        <div className="flex shrink-0 items-center gap-1.5">
                                            <button
                                                type="button"
                                                onClick={openCreateForm}
                                                className="inline-flex items-center gap-1 rounded-lg border border-gray-200 bg-white px-2.5 py-1 text-xs font-semibold text-[#0039a6] hover:bg-blue-50"
                                            >
                                                <Plus className="h-3.5 w-3.5" />
                                                New Invite
                                            </button>
                                            <button
                                                type="button"
                                                onClick={closePanel}
                                                aria-label="Back to staff intro"
                                                className="rounded-lg p-1 text-gray-600 hover:bg-gray-200/70 hover:text-gray-900"
                                            >
                                                <ArrowLeft className="h-4 w-4" />
                                            </button>
                                        </div>
                                    </div>

                                    {/* Scrollable form body */}
                                    <form
                                        onSubmit={handleSaveEdit}
                                        className="min-h-0 flex-1 space-y-2.5 overflow-x-hidden overflow-y-auto px-4 py-3 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
                                    >

                                        {formFeedback && (
                                            <div
                                                className={`rounded-lg px-3 py-1.5 text-xs font-medium ${formFeedback.type === "success"
                                                    ? "bg-emerald-50 text-emerald-700"
                                                    : "bg-rose-50 text-rose-700"
                                                    }`}
                                            >
                                                {formFeedback.message}
                                            </div>
                                        )}

                                        <div className="space-y-1">
                                            <label className="block text-xs font-medium text-gray-700">Username</label>
                                            <input
                                                type="text"
                                                value={editForm.username}
                                                onChange={(e) => setEditForm((prev) => ({ ...prev, username: e.target.value }))}
                                                className="h-8.5 w-full rounded-lg border border-gray-200 bg-white px-3 text-sm text-gray-800 focus:border-[#0039a6] focus:outline-none"
                                            />
                                        </div>

                                        <div className="space-y-1">
                                            <label className="block text-xs font-medium text-gray-700">Email address</label>
                                            <input
                                                type="email"
                                                value={editForm.email}
                                                onChange={(e) => setEditForm((prev) => ({ ...prev, email: e.target.value }))}
                                                className="h-8.5 w-full rounded-lg border border-gray-200 bg-white px-3 text-sm text-gray-800 focus:border-[#0039a6] focus:outline-none"
                                            />
                                        </div>

                                        <div className="space-y-1">
                                            <label className="block text-xs font-medium text-gray-700">Mobile number</label>
                                            <input
                                                type="tel"
                                                value={editForm.mobileNo}
                                                onChange={(e) => setEditForm((prev) => ({ ...prev, mobileNo: e.target.value }))}
                                                className="h-8.5 w-full rounded-lg border border-gray-200 bg-white px-3 text-sm text-gray-800 focus:border-[#0039a6] focus:outline-none"
                                            />
                                        </div>

                                        <div className="space-y-1">
                                            <label className="block text-xs font-medium text-gray-700">Staff role</label>
                                            <select
                                                value={editForm.role}
                                                onChange={(e) => setEditForm((prev) => ({ ...prev, role: e.target.value }))}
                                                className="h-8.5 w-full rounded-lg border border-gray-200 bg-white px-3 text-sm text-gray-800 focus:border-[#0039a6] focus:outline-none"
                                            >
                                                {STAFF_ROLES.map((role) => (
                                                    <option key={role} value={role}>
                                                        {role}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>

                                        <label className="flex cursor-pointer items-center justify-between rounded-lg border border-gray-200 bg-slate-50/70 px-3 py-2">
                                            <div>
                                                <p className="text-xs font-semibold text-gray-800">Account active (isActive)</p>
                                                <p className="text-[11px] text-gray-500">Disabling bumps tokenVersion</p>
                                            </div>
                                            <input
                                                type="checkbox"
                                                checked={editForm.isActive}
                                                onChange={(e) => setEditForm((prev) => ({ ...prev, isActive: e.target.checked }))}
                                                className="h-4 w-4 rounded accent-[#0039a6]"
                                            />
                                        </label>

                                        <button
                                            type="submit"
                                            disabled={submitting}
                                            className="w-full rounded-lg bg-[#0039a6] py-2 text-sm font-semibold text-white transition-colors hover:bg-[#002d85] disabled:opacity-60"
                                        >
                                            {submitting ? "Saving..." : "Save Changes"}
                                        </button>

                                        <button
                                            type="button"
                                            disabled={submitting}
                                            onClick={() => handleResendInvite(editForm.email || selectedStaff.email)}
                                            className="flex w-full items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white py-2 text-xs font-semibold text-gray-700 transition-colors hover:bg-gray-50 disabled:opacity-60"
                                        >
                                            <Mail className="h-3.5 w-3.5" />
                                            Resend Invite Email
                                        </button>

                                        <div className="grid grid-cols-2 gap-2.5 pt-0.5">
                                            <button
                                                type="button"
                                                disabled={submitting || !selectedStaff.isActive}
                                                onClick={handleDeactivate}
                                                className="flex items-center justify-center gap-1.5 rounded-lg bg-amber-100/80 py-2 text-xs font-semibold text-amber-900 transition-colors hover:bg-amber-200/80 disabled:opacity-50"
                                            >
                                                <Ban className="h-3.5 w-3.5" />
                                                Deactivate
                                            </button>
                                            <button
                                                type="button"
                                                disabled={submitting}
                                                onClick={handleDeleteStaff}
                                                className="flex items-center justify-center gap-1.5 rounded-lg border border-rose-300 bg-rose-50 py-2 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-100 disabled:opacity-50"
                                            >
                                                <Trash2 className="h-3.5 w-3.5" />
                                                {confirmDelete ? "Confirm Delete" : "Delete Staff"}
                                            </button>
                                        </div>
                                    </form>
                                </div>
                            )
                        })()}

                        {panelMode === "create" && (
                            <div className="flex h-full min-h-0 flex-col">
                                {/* Header */}
                                <div className="flex shrink-0 items-center justify-between border-b border-gray-200 bg-slate-50 px-4 py-2.5">
                                    <p className="truncate text-sm font-bold text-gray-900">Add New Staff</p>
                                    <button
                                        type="button"
                                        onClick={closePanel}
                                        aria-label="Back to staff intro"
                                        className="rounded-lg p-1 text-gray-600 hover:bg-gray-200/70 hover:text-gray-900"
                                    >
                                        <ArrowLeft className="h-4 w-4" />
                                    </button>
                                </div>

                                {/* Scrollable form body */}
                                <form
                                    onSubmit={handleCreateSubmit}
                                    className="min-h-0 flex-1 space-y-2.5 overflow-x-hidden overflow-y-auto px-4 py-3 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
                                >
                                    <div className="flex items-center justify-between border-b border-gray-100 pb-2">
                                        <p className="text-xs text-gray-500">Invite email expires in 24 hours</p>
                                        <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700">
                                            <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />
                                            New Invite
                                        </span>
                                    </div>

                                    {formFeedback && (
                                        <div
                                            className={`rounded-lg px-3 py-1.5 text-xs font-medium ${formFeedback.type === "success"
                                                ? "bg-emerald-50 text-emerald-700"
                                                : "bg-rose-50 text-rose-700"
                                                }`}
                                        >
                                            {formFeedback.message}
                                        </div>
                                    )}

                                    <div className="space-y-1">
                                        <label className="block text-xs font-medium text-gray-700">Property / Hotel</label>
                                        <select
                                            value={createForm.hotelId}
                                            onChange={(e) => setCreateForm((prev) => ({ ...prev, hotelId: e.target.value }))}
                                            className="h-8.5 w-full rounded-lg border border-gray-200 bg-white px-3 text-sm text-gray-800 focus:border-[#0039a6] focus:outline-none"
                                        >
                                            <option value="">Global (Unassigned)</option>
                                            {hotels.map((hotel) => (
                                                <option key={hotel.id} value={String(hotel.id)}>
                                                    {hotel.name}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div className="space-y-1">
                                        <label className="block text-xs font-medium text-gray-700">Username</label>
                                        <input
                                            type="text"
                                            placeholder="e.g. john.doe"
                                            value={createForm.username}
                                            onChange={(e) => setCreateForm((prev) => ({ ...prev, username: e.target.value }))}
                                            className="h-8.5 w-full rounded-lg border border-gray-200 bg-white px-3 text-sm text-gray-800 placeholder:text-gray-400 focus:border-[#0039a6] focus:outline-none"
                                        />
                                    </div>

                                    <div className="space-y-1">
                                        <label className="block text-xs font-medium text-gray-700">Email address</label>
                                        <input
                                            type="email"
                                            placeholder="john.doe@hotel.com"
                                            value={createForm.email}
                                            onChange={(e) => setCreateForm((prev) => ({ ...prev, email: e.target.value }))}
                                            className="h-8.5 w-full rounded-lg border border-gray-200 bg-white px-3 text-sm text-gray-800 placeholder:text-gray-400 focus:border-[#0039a6] focus:outline-none"
                                        />
                                    </div>

                                    <div className="space-y-1">
                                        <label className="block text-xs font-medium text-gray-700">Mobile number</label>
                                        <input
                                            type="tel"
                                            placeholder="e.g. 9876543210"
                                            value={createForm.mobileNo}
                                            onChange={(e) => setCreateForm((prev) => ({ ...prev, mobileNo: e.target.value }))}
                                            className="h-8.5 w-full rounded-lg border border-gray-200 bg-white px-3 text-sm text-gray-800 placeholder:text-gray-400 focus:border-[#0039a6] focus:outline-none"
                                        />
                                    </div>

                                    <div className="space-y-1">
                                        <label className="block text-xs font-medium text-gray-700">Staff role</label>
                                        <select
                                            value={createForm.role}
                                            onChange={(e) => setCreateForm((prev) => ({ ...prev, role: e.target.value }))}
                                            className="h-8.5 w-full rounded-lg border border-gray-200 bg-white px-3 text-sm text-gray-800 focus:border-[#0039a6] focus:outline-none"
                                        >
                                            {STAFF_ROLES.map((role) => (
                                                <option key={role} value={role}>
                                                    {role}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div className="flex flex-col gap-2 pt-1">
                                        <button
                                            type="submit"
                                            disabled={submitting}
                                            className="w-full rounded-lg bg-[#0039a6] py-2 text-sm font-semibold text-white transition-colors hover:bg-[#002d85] disabled:opacity-60"
                                        >
                                            {submitting ? "Sending Invite..." : "Send Invite"}
                                        </button>
                                        <button
                                            type="button"
                                            disabled={submitting}
                                            onClick={closePanel}
                                            className="w-full rounded-lg border border-gray-200 bg-white py-2 text-xs font-semibold text-gray-700 transition-colors hover:bg-gray-50"
                                        >
                                            Cancel
                                        </button>
                                    </div>
                                </form>
                            </div>
                        )}
                    </div>
                    <div className="min-h-0 flex-1 overflow-hidden rounded-2xl bg-white p-4 shadow-sm">
                        Birthdays
                    </div>
                </div>
            </div>
        </div>
    )
}

export default StaffPage
