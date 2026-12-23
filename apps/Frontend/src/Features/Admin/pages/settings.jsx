import { useEffect, useState } from 'react'
import { useNavigate } from "react-router"
import useauth from "../../Auth/hooks/useAuth"
import { useTheme } from "../../../app/themeContext"
import { Building2, Check, ChevronRight, Mail, Moon, Pencil, Phone, Plus, RefreshCw, RotateCcw, ShieldCheck, SlidersHorizontal, Sun, UserCheck, UserRound, X, KeyRound, Lock, LogOut } from "lucide-react"
import { createHotel, getOwnedHotels, updateHotelInfo } from "../services/Admin.services"

const SETTINGS_TABS = [
    { key: "profile", label: "Profile" },
    { key: "outlets", label: "Outlets" },
    { key: "preferences", label: "Preferences" },
    { key: "security", label: "Security" },
]

const formatJoinedDate = (iso) => {
    if (!iso) return "-"
    const d = new Date(iso)
    if (Number.isNaN(d.getTime())) return "-"
    return d.toLocaleDateString("en-us", {
        month: "short",
        day: "numeric",
        year: "numeric"
    })
}

const PREFS_STORAGE_KEY = "smhs-preferences"

const DEFAULT_PREFS = {
    defaultHotelId: "ALL",
    auditPageSize: 25,
    timeFormat: "12h",
    sidebarCollapsedByDefault: false

}

const loadStoredPrefs = () => {
    try {
        const raw = window.localStorage.getItem(PREFS_STORAGE_KEY)
        if (!raw) return DEFAULT_PREFS
        return { ...DEFAULT_PREFS, ...JSON.parse(raw) }
    } catch {
        return DEFAULT_PREFS
    }
}

const Settings = () => {

    const { user, handleForgetPassword, handleResetPassword, handleLogout } = useauth()
    const navigate = useNavigate()

    const { isDark, setTheme } = useTheme()
    const [prefs, setPrefs] = useState(loadStoredPrefs)
    const [prefsFeedback, setPrefsFeedback] = useState(null)


    const handleSavePrefs = (e) => {
        e.preventDefault()
        window.localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(prefs))
        setPrefsFeedback({ type: "success", message: "Workspace preferences saved." })
    }

    const handleResetPrefs = () => {
        setPrefs(DEFAULT_PREFS)
        window.localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(DEFAULT_PREFS))
        setPrefsFeedback({ type: "success", message: "Preferences reset to defaults." })
    }

    const [otpSent, setOtpSent] = useState(false)
    const [resetOtp, setResetOtp] = useState("")
    const [newPassword, setNewPassword] = useState("")
    const [confirmPassword, setConfirmPassword] = useState("")
    const [securityLoading, setSecurityLoading] = useState(false)
    const [securityFeedback, setSecurityFeedback] = useState(null)
    const [loggingOut, setLoggingOut] = useState(false)

    const [activeTab, setActiveTab] = useState("profile")

    const activeSection = SETTINGS_TABS.find((t) => t.key === activeTab) ?? SETTINGS_TABS[0]
    const hotelCount = Array.isArray(user?.hotels) ? user.hotels.length : 0

    const [hotels, setHotels] = useState([])
    const [hotelsLoading, setHotelsLoading] = useState(false)
    const [hotelsError, setHotelsError] = useState("")
    const [outletFeedback, setOutleFeedback] = useState(null)

    const [newHotelName, setNewHotelName] = useState("")
    const [creatingHotel, setCreatingHotel] = useState(false)

    const [editingHotelId, setEditingHotelId] = useState(null)
    const [editingHotelName, setEditingHotelName] = useState("")
    const [savingHotelId, setSavingHotelId] = useState(null)

    const loadHotels = async () => {
        try {
            setHotelsLoading(true)
            setHotelsError("")
            const res = await getOwnedHotels()
            setHotels(Array.isArray(res?.hotels) ? res.hotels : [])
        } catch (err) {
            setHotelsError(err?.response?.data?.message || "Failed to load outlets.")
        } finally {
            setHotelsLoading(false)
        }
    }

    useEffect(() => {
        const LoadHotels = async () => {
            return await loadHotels()
        }

        if (activeTab === "outlets" || activeTab === "preferences") {
            LoadHotels()
        }

    }, [activeTab])

    const handleCreateHotel = async (e) => {
        e.preventDefault()
        const trimmed = newHotelName.trim()
        if (!trimmed) return
        try {
            setCreatingHotel(true)
            setOutleFeedback(null)
            const res = await createHotel({ name: trimmed })
            setNewHotelName("")
            setOutleFeedback({
                type: "success",
                message: res?.message || "Outlets Created"
            })
            await loadHotels()
        } catch (err) {
            setOutleFeedback({
                type: "error",
                message: err?.response?.data?.message || "Failed to create outlet.",
            })
        } finally {
            setCreatingHotel(false)
        }
    }

    const handleRenameHotel = async (hotelId) => {
        const trimmed = editingHotelName.trim()
        if (!trimmed) return
        try {
            setSavingHotelId(hotelId)
            setOutleFeedback(null)
            await updateHotelInfo(hotelId, { name: trimmed })
            setEditingHotelId(null)
            setEditingHotelName("")
            setOutleFeedback({ type: "success", message: "Outlet renamed successfully" })
            await loadHotels()
        } catch (err) {
            setOutleFeedback({
                type: "success",
                message: err?.response?.data?.message || "Failed to rename outlet.",
            })
        } finally {
            setSavingHotelId(null)
        }
    }

    const handleToggleHotelstatus = async (hotel) => {
        try {
            setSavingHotelId(hotel.id)
            setOutleFeedback(null)
            await updateHotelInfo(hotel.id, { isActive: !hotel.isActive })
            setOutleFeedback({
                type: "success",
                message: `Outlet "${hotel.name}" ${hotel.isActive ? "deactivated" : "activated"}.`,
            })
        } catch (err) {
            setOutleFeedback({
                type: "error",
                message: err?.response?.data?.message || "Failed to update outlet status.",
            })
        } finally {
            setSavingHotelId(null)
        }
    }
    const handleSendResetOtp = async () => {
        if (!user?.email) {
            setSecurityFeedback({ type: "error", message: "No account email found." })
            return
        }
        try {
            setSecurityLoading(true)
            setSecurityFeedback(null)
            const res = await handleForgetPassword({ email: user.email })
            setOtpSent(true)
            setSecurityFeedback({
                type: "success",
                message: res?.message || `OTP sent to ${user.email}.`,
            })
        } catch (err) {
            setSecurityFeedback({
                type: "error",
                message: err?.response?.data?.message || "Failed to send OTP.",
            })
        } finally {
            setSecurityLoading(false)
        }
    }

    const handleConfirmResetPassword = async (e) => {
        e.preventDefault()
        if (!resetOtp.trim() || !newPassword) {
            setSecurityFeedback({ type: "error", message: "Enter the OTP and new password." })
            return
        }
        if (newPassword !== confirmPassword) {
            setSecurityFeedback({ type: "error", message: "Passwords do not match." })
            return
        }
        try {
            setSecurityLoading(true)
            setSecurityFeedback(null)
            const res = await handleResetPassword({
                email: user.email,
                otp: resetOtp.trim(),
                newPassword,
            })
            setOtpSent(false)
            setResetOtp("")
            setNewPassword("")
            setConfirmPassword("")
            setSecurityFeedback({
                type: "success",
                message: res?.message || "Password updated successfully.",
            })
        } catch (err) {
            setSecurityFeedback({
                type: "error",
                message: err?.response?.data?.message || "Failed to reset password.",
            })
        } finally {
            setSecurityLoading(false)
        }
    }

    const handleSignOut = async () => {
        try {
            setLoggingOut(true)
            await handleLogout()
            navigate("/login", { replace: true })
        } catch (err) {
            setSecurityFeedback({
                type: "error",
                message: err?.response?.data?.message || "Failed to sign out.",
            })
        } finally {
            setLoggingOut(false)
        }
    }

    return (
        <div className="flex h-full min-h-0 flex-col overflow-hidden rounded-2xl border border-[#111115]/10 bg-white shadow-sm dark:border-white/10 dark:bg-[#171721]">
            {/* Breadcrumb Header & Section Toggle Bar */}
            <div className="shrink-0 border-b border-gray-200 px-6 pt-5 dark:border-white/10">
                <div className="flex items-center gap-2 text-sm">
                    <span className='font-semibold text-[#111115] dark:text-white'>Settings </span>
                    <ChevronRight className="h-4 w-4 text-gray-400 dark:text-zinc-500" />
                    <span className="font-semibold text-[#111115] dark:text-white">
                        {activeSection.label}
                    </span>
                </div>

                {/* Tab Toggle Row */}
                <div
                    role="tablist"
                    aria-label="Settings sections"
                    className="mt-4 flex flex-wrap items-center gap-1"
                >
                    {SETTINGS_TABS.map((tab) => {
                        const isActive = activeTab === tab.key
                        return (
                            <button
                                key={tab.key}
                                type="button"
                                role="tab"
                                aria-selected={isActive}
                                onClick={() => setActiveTab(tab.key)}
                                className={`-mb-px rounded-t-lg border-b-2 px-4 py-2 text-sm font-medium transition-colors ${isActive
                                    ? "border-[#7853e3] bg-[#f6f5fb] font-semibold text-[#7853e3] dark:border-[#7853e3] dark:bg-[#232332] dark:text-[#9f7ff5]"
                                    : "border-transparent text-gray-600 hover:bg-gray-50 hover:text-[#111115] dark:text-zinc-400 dark:hover:bg-white/5 dark:hover:text-white"
                                    }`}
                            >
                                {tab.label}
                            </button>
                        )
                    })}
                </div>
            </div>
            {/* Active Section Content */}
            <div className="min-h-0 flex-1 overflow-y-auto p-6 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
                {activeTab === "profile" && (
                    <div className="mx-auto flex max-w-4xl flex-col gap-5">
                        {/* Identity Summary Card */}
                        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-gray-200 bg-[#faf9fc] p-5 dark:border-white/10 dark:bg-[#1d1d29]">
                            <div className="flex items-center gap-4">
                                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#7853e3]/15 text-[#7853e3]">
                                    <UserRound className="h-7 w-7" />
                                </div>
                                <div>
                                    <div className="flex flex-wrap items-center gap-2">
                                        <h2 className="text-lg font-bold text-[#111115] dark:text-white">
                                            {user?.username || "Admin User"}
                                        </h2>
                                        <span className="rounded-full bg-[#7853e3]/15 px-2.5 py-0.5 text-xs font-semibold text-[#623fd1] dark:text-[#c7b3ff]">
                                            {user?.role || "ADMIN"}
                                        </span>
                                    </div>
                                    <p className="mt-0.5 text-sm text-gray-500 dark:text-zinc-400">
                                        {user?.email || "-"}
                                    </p>
                                </div>
                            </div>

                            <span
                                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${user?.verified
                                    ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300"
                                    : "bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300"
                                    }`}
                            >
                                <UserCheck className="h-3.5 w-3.5" />
                                {user?.verified ? "Email Verified" : "Verification Pending"}
                            </span>
                        </div>

                        {/* Account Details Grid */}
                        <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-white/10 dark:bg-[#171721]">
                            <h3 className="text-base font-semibold text-[#111115] dark:text-white">
                                Account Overview
                            </h3>
                            <p className="mt-0.5 text-xs text-gray-500 dark:text-zinc-400">
                                Profile details synced from your authenticated session (`/api/auth/getme`).
                            </p>

                            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div className="rounded-xl border border-gray-200 bg-gray-50/70 p-3.5 dark:border-white/10 dark:bg-[#1d1d29]">
                                    <p className="text-xs font-medium text-gray-500 dark:text-zinc-400">Username</p>
                                    <p className="mt-1 text-sm font-semibold text-[#111115] dark:text-white">
                                        {user?.username || "-"}
                                    </p>
                                </div>

                                <div className="rounded-xl border border-gray-200 bg-gray-50/70 p-3.5 dark:border-white/10 dark:bg-[#1d1d29]">
                                    <p className="flex items-center gap-1.5 text-xs font-medium text-gray-500 dark:text-zinc-400">
                                        <Mail className="h-3.5 w-3.5 text-[#7853e3]" />
                                        Email Address
                                    </p>
                                    <p className="mt-1 truncate text-sm font-semibold text-[#111115] dark:text-white">
                                        {user?.email || "-"}
                                    </p>
                                </div>

                                <div className="rounded-xl border border-gray-200 bg-gray-50/70 p-3.5 dark:border-white/10 dark:bg-[#1d1d29]">
                                    <p className="flex items-center gap-1.5 text-xs font-medium text-gray-500 dark:text-zinc-400">
                                        <Phone className="h-3.5 w-3.5 text-[#7853e3]" />
                                        Mobile Number
                                    </p>
                                    <p className="mt-1 text-sm font-semibold text-[#111115] dark:text-white">
                                        {user?.mobileNo || "-"}
                                    </p>
                                </div>

                                <div className="rounded-xl border border-gray-200 bg-gray-50/70 p-3.5 dark:border-white/10 dark:bg-[#1d1d29]">
                                    <p className="flex items-center gap-1.5 text-xs font-medium text-gray-500 dark:text-zinc-400">
                                        <Building2 className="h-3.5 w-3.5 text-[#7853e3]" />
                                        Owned Outlets &amp; Joined
                                    </p>
                                    <p className="mt-1 text-sm font-semibold text-[#111115] dark:text-white">
                                        {hotelCount} {hotelCount === 1 ? "outlet" : "outlets"} • Joined {formatJoinedDate(user?.createdAt)}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === "outlets" && (
                    <div className="mx-auto flex max-w-4xl flex-col gap-5">
                        {/* Create Outlet Form */}
                        <div className="rounded-2xl border border-gray-200 bg-[#faf9fc] p-5 dark:border-white/10 dark:bg-[#1d1d29]">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <div>
                                    <h2 className="text-base font-semibold text-[#111115] dark:text-white">
                                        Outlets &amp; Properties
                                    </h2>
                                    <p className="mt-0.5 text-xs text-gray-500 dark:text-zinc-400">
                                        Register a new outlet or rename and toggle active status for existing ones.
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    disabled={hotelsLoading}
                                    onClick={loadHotels}
                                    className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50 dark:border-white/10 dark:bg-[#232332] dark:text-zinc-200"
                                >
                                    <RefreshCw className={`h-3.5 w-3.5 ${hotelsLoading ? "animate-spin" : ""}`} />
                                    Refresh
                                </button>
                            </div>

                            <form onSubmit={handleCreateHotel} className="mt-4 flex flex-wrap gap-2.5">
                                <input
                                    type="text"
                                    value={newHotelName}
                                    onChange={(e) => setNewHotelName(e.target.value)}
                                    placeholder="New outlet name (e.g., Spice Garden Downtown)"
                                    className="h-9 min-w-[220px] flex-1 rounded-lg border border-gray-200 bg-white px-3 text-sm text-gray-800 placeholder:text-gray-400 focus:border-[#7853e3] focus:outline-none dark:border-white/10 dark:bg-[#171721] dark:text-white"
                                />
                                <button
                                    type="submit"
                                    disabled={creatingHotel || !newHotelName.trim()}
                                    className="btn-purple inline-flex h-9 items-center gap-1.5 rounded-lg px-4 text-sm font-medium disabled:opacity-50"
                                >
                                    <Plus className="h-4 w-4" />
                                    {creatingHotel ? "Creating..." : "Create Outlet"}
                                </button>
                            </form>

                            {outletFeedback && (
                                <div
                                    className={`mt-3 rounded-lg px-3 py-2 text-xs font-medium ${outletFeedback.type === "success"
                                        ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300"
                                        : "bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300"
                                        }`}
                                >
                                    {outletFeedback.message}
                                </div>
                            )}
                        </div>

                        {/* Outlets List */}
                        {hotelsLoading ? (
                            <div className="flex min-h-[180px] items-center justify-center rounded-2xl border border-gray-200 bg-white text-sm text-gray-400 dark:border-white/10 dark:bg-[#171721]">
                                Loading outlets...
                            </div>
                        ) : hotelsError ? (
                            <div className="flex min-h-[180px] items-center justify-center rounded-2xl border border-rose-200 bg-rose-50/50 text-sm text-rose-600 dark:border-rose-500/20 dark:bg-rose-500/10 dark:text-rose-300">
                                {hotelsError}
                            </div>
                        ) : hotels.length === 0 ? (
                            <div className="flex min-h-[180px] flex-col items-center justify-center gap-1 rounded-2xl border border-dashed border-gray-200 bg-white text-sm text-gray-400 dark:border-white/10 dark:bg-[#171721]">
                                <Building2 className="h-7 w-7 text-[#7853e3]/60" />
                                No outlets registered yet.
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 gap-3">
                                {hotels.map((hotel) => {
                                    const isEditing = editingHotelId === hotel.id
                                    const isBusy = savingHotelId === hotel.id
                                    const counts = hotel.counts ?? {}

                                    return (
                                        <div
                                            key={hotel.id}
                                            className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-gray-200 bg-white p-4 shadow-xs dark:border-white/10 dark:bg-[#171721]"
                                        >
                                            <div className="min-w-0 flex-1">
                                                {isEditing ? (
                                                    <div className="flex flex-wrap items-center gap-2">
                                                        <input
                                                            type="text"
                                                            value={editingHotelName}
                                                            onChange={(e) => setEditingHotelName(e.target.value)}
                                                            className="h-8.5 min-w-[200px] flex-1 rounded-lg border border-gray-300 bg-white px-2.5 text-sm text-gray-800 focus:border-[#7853e3] focus:outline-none dark:border-white/15 dark:bg-[#1d1d29] dark:text-white"
                                                        />
                                                        <button
                                                            type="button"
                                                            disabled={isBusy || !editingHotelName.trim()}
                                                            onClick={() => handleRenameHotel(hotel.id)}
                                                            className="btn-purple inline-flex h-8.5 items-center gap-1 rounded-lg px-3 text-xs font-semibold disabled:opacity-50"
                                                        >
                                                            <Check className="h-3.5 w-3.5" />
                                                            Save
                                                        </button>
                                                        <button
                                                            type="button"
                                                            disabled={isBusy}
                                                            onClick={() => {
                                                                setEditingHotelId(null)
                                                                setEditingHotelName("")
                                                            }}
                                                            className="inline-flex h-8.5 items-center gap-1 rounded-lg border border-gray-200 bg-white px-2.5 text-xs font-medium text-gray-600 hover:bg-gray-50 dark:border-white/10 dark:bg-[#232332] dark:text-zinc-300"
                                                        >
                                                            <X className="h-3.5 w-3.5" />
                                                            Cancel
                                                        </button>
                                                    </div>
                                                ) : (
                                                    <div className="flex flex-wrap items-center gap-2.5">
                                                        <span className="truncate text-base font-bold text-[#111115] dark:text-white">
                                                            {hotel.name}
                                                        </span>
                                                        <span
                                                            className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${hotel.isActive
                                                                ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300"
                                                                : "bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300"
                                                                }`}
                                                        >
                                                            {hotel.isActive ? "Active" : "Inactive"}
                                                        </span>
                                                        <span className="text-xs text-gray-400">#{hotel.id}</span>
                                                    </div>
                                                )}

                                                <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-gray-500 dark:text-zinc-400">
                                                    <span>Staff: <strong className="text-[#111115] dark:text-white">{counts.staff ?? 0}</strong></span>
                                                    <span>Categories: <strong className="text-[#111115] dark:text-white">{counts.categories ?? 0}</strong></span>
                                                    <span>Menu Items: <strong className="text-[#111115] dark:text-white">{counts.menuItems ?? 0}</strong></span>
                                                    <span>Tables: <strong className="text-[#111115] dark:text-white">{counts.tables ?? 0}</strong></span>
                                                </div>
                                            </div>

                                            {!isEditing && (
                                                <div className="flex shrink-0 items-center gap-2">
                                                    <button
                                                        type="button"
                                                        disabled={isBusy}
                                                        onClick={() => {
                                                            setEditingHotelId(hotel.id)
                                                            setEditingHotelName(hotel.name)
                                                        }}
                                                        className="inline-flex items-center gap-1 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50 dark:border-white/10 dark:bg-[#232332] dark:text-zinc-200"
                                                    >
                                                        <Pencil className="h-3.5 w-3.5" />
                                                        Rename
                                                    </button>
                                                    <button
                                                        type="button"
                                                        disabled={isBusy}
                                                        onClick={() => handleToggleHotelstatus(hotel)}
                                                        className={`rounded-lg px-3 py-1.5 text-xs font-semibold disabled:opacity-50 ${hotel.isActive
                                                            ? "bg-amber-100 text-amber-900 hover:bg-amber-200 dark:bg-amber-500/20 dark:text-amber-300"
                                                            : "bg-emerald-600 text-white hover:bg-emerald-700"
                                                            }`}
                                                    >
                                                        {hotel.isActive ? "Deactivate" : "Activate"}
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    )
                                })}
                            </div>
                        )}
                    </div>
                )}
                {activeTab === "preferences" && (
                    <form onSubmit={handleSavePrefs} className="mx-auto flex max-w-4xl flex-col gap-5">
                        {/* Theme Selector Card */}
                        <div className="rounded-2xl border border-gray-200 bg-[#faf9fc] p-5 dark:border-white/10 dark:bg-[#1d1d29]">
                            <div className="flex items-center gap-2.5">
                                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#7853e3]/15 text-[#7853e3]">
                                    <SlidersHorizontal className="h-4.5 w-4.5" />
                                </div>
                                <div>
                                    <h2 className="text-base font-semibold text-[#111115] dark:text-white">
                                        Appearance &amp; Theme
                                    </h2>
                                    <p className="text-xs text-gray-500 dark:text-zinc-400">
                                        Synced live with the top navigation bar toggle.
                                    </p>
                                </div>
                            </div>

                            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                                <button
                                    type="button"
                                    onClick={() => setTheme("light")}
                                    className={`flex items-center justify-between rounded-xl border p-4 text-left transition-colors ${!isDark
                                        ? "border-[#7853e3] bg-white shadow-xs"
                                        : "border-gray-200 bg-white/60 hover:bg-white dark:border-white/10 dark:bg-[#171721] dark:hover:bg-[#232332]"
                                        }`}
                                >
                                    <div className="flex items-center gap-3">
                                        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#f3efff] text-[#7853e3]">
                                            <Sun className="h-4.5 w-4.5" />
                                        </span>
                                        <div>
                                            <p className="text-sm font-semibold text-[#111115] dark:text-white">Light Mode</p>
                                            <p className="text-xs text-gray-500 dark:text-zinc-400">Crisp white cards &amp; soft canvas</p>
                                        </div>
                                    </div>
                                    {!isDark && <Check className="h-4.5 w-4.5 text-[#7853e3]" />}
                                </button>

                                <button
                                    type="button"
                                    onClick={() => setTheme("dark")}
                                    className={`flex items-center justify-between rounded-xl border p-4 text-left transition-colors ${isDark
                                        ? "border-[#7853e3] bg-[#171721] shadow-xs"
                                        : "border-gray-200 bg-white/60 hover:bg-white dark:border-white/10 dark:bg-[#171721]"
                                        }`}
                                >
                                    <div className="flex items-center gap-3">
                                        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#111115] text-amber-300 dark:bg-[#232332]">
                                            <Moon className="h-4.5 w-4.5" />
                                        </span>
                                        <div>
                                            <p className="text-sm font-semibold text-[#111115] dark:text-white">Dark Mode</p>
                                            <p className="text-xs text-gray-500 dark:text-zinc-400">Obsidian surfaces &amp; purple glow</p>
                                        </div>
                                    </div>
                                    {isDark && <Check className="h-4.5 w-4.5 text-[#7853e3]" />}
                                </button>
                            </div>
                        </div>

                        {/* Workspace Defaults */}
                        <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-white/10 dark:bg-[#171721]">
                            <h3 className="text-base font-semibold text-[#111115] dark:text-white">
                                Workspace Defaults
                            </h3>
                            <p className="mt-0.5 text-xs text-gray-500 dark:text-zinc-400">
                                Stored locally in your browser (`smhs-preferences`).
                            </p>

                            {prefsFeedback && (
                                <div className="mt-3 rounded-lg bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                                    {prefsFeedback.message}
                                </div>
                            )}

                            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div className="space-y-1">
                                    <label className="block text-xs font-semibold text-gray-700 dark:text-zinc-300">
                                        Default Outlet Scope
                                    </label>
                                    <select
                                        value={prefs.defaultHotelId}
                                        onChange={(e) => {
                                            setPrefsFeedback(null)
                                            setPrefs((prev) => ({ ...prev, defaultHotelId: e.target.value }))
                                        }}
                                        className="h-9 w-full rounded-lg border border-gray-200 bg-white px-3 text-sm text-gray-800 focus:border-[#7853e3] focus:outline-none dark:border-white/10 dark:bg-[#1d1d29] dark:text-white"
                                    >
                                        <option value="ALL">All Properties</option>
                                        {hotels.map((h) => (
                                            <option key={h.id} value={String(h.id)}>
                                                {h.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="space-y-1">
                                    <label className="block text-xs font-semibold text-gray-700 dark:text-zinc-300">
                                        Audit Logs Rows Per Page
                                    </label>
                                    <select
                                        value={prefs.auditPageSize}
                                        onChange={(e) => {
                                            setPrefsFeedback(null)
                                            setPrefs((prev) => ({ ...prev, auditPageSize: Number(e.target.value) }))
                                        }}
                                        className="h-9 w-full rounded-lg border border-gray-200 bg-white px-3 text-sm text-gray-800 focus:border-[#7853e3] focus:outline-none dark:border-white/10 dark:bg-[#1d1d29] dark:text-white"
                                    >
                                        <option value={25}>25 rows</option>
                                        <option value={50}>50 rows</option>
                                        <option value={100}>100 rows</option>
                                    </select>
                                </div>

                                <div className="space-y-1">
                                    <label className="block text-xs font-semibold text-gray-700 dark:text-zinc-300">
                                        Time Format
                                    </label>
                                    <select
                                        value={prefs.timeFormat}
                                        onChange={(e) => {
                                            setPrefsFeedback(null)
                                            setPrefs((prev) => ({ ...prev, timeFormat: e.target.value }))
                                        }}
                                        className="h-9 w-full rounded-lg border border-gray-200 bg-white px-3 text-sm text-gray-800 focus:border-[#7853e3] focus:outline-none dark:border-white/10 dark:bg-[#1d1d29] dark:text-white"
                                    >
                                        <option value="12h">12-hour (AM / PM)</option>
                                        <option value="24h">24-hour</option>
                                    </select>
                                </div>

                                <div className="flex items-end">
                                    <label className="flex h-9 w-full cursor-pointer items-center justify-between rounded-lg border border-gray-200 bg-gray-50/70 px-3 dark:border-white/10 dark:bg-[#1d1d29]">
                                        <span className="text-xs font-semibold text-gray-700 dark:text-zinc-300">
                                            Collapse Sidebar by Default
                                        </span>
                                        <input
                                            type="checkbox"
                                            checked={prefs.sidebarCollapsedByDefault}
                                            onChange={(e) => {
                                                setPrefsFeedback(null)
                                                setPrefs((prev) => ({
                                                    ...prev,
                                                    sidebarCollapsedByDefault: e.target.checked,
                                                }))
                                            }}
                                            className="size-4 accent-[#7853e3]"
                                        />
                                    </label>
                                </div>
                            </div>

                            <div className="mt-5 flex flex-wrap items-center justify-end gap-2.5 border-t border-gray-100 pt-4 dark:border-white/10">
                                <button
                                    type="button"
                                    onClick={handleResetPrefs}
                                    className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3.5 text-xs font-semibold text-gray-700 hover:bg-gray-50 dark:border-white/10 dark:bg-[#232332] dark:text-zinc-200"
                                >
                                    <RotateCcw className="h-3.5 w-3.5" />
                                    Reset Defaults
                                </button>
                                <button
                                    type="submit"
                                    className="btn-purple inline-flex h-9 items-center gap-1.5 rounded-lg px-4 text-sm font-medium"
                                >
                                    <Check className="h-4 w-4" />
                                    Save Preferences
                                </button>
                            </div>
                        </div>
                    </form>
                )}

                {activeTab === "security" && (
                    <div className="mx-auto flex max-w-4xl flex-col gap-5">
                        {/* Change / Reset Password Card */}
                        <div className="rounded-2xl border border-gray-200 bg-[#faf9fc] p-5 dark:border-white/10 dark:bg-[#1d1d29]">
                            <div className="flex flex-wrap items-start justify-between gap-3">
                                <div className="flex items-start gap-3">
                                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#7853e3]/15 text-[#7853e3]">
                                        <KeyRound className="h-5 w-5" />
                                    </div>
                                    <div>
                                        <h2 className="text-base font-semibold text-[#111115] dark:text-white">
                                            Change Password
                                        </h2>
                                        <p className="mt-0.5 text-xs text-gray-500 dark:text-zinc-400">
                                            Verify via a 6-digit OTP sent to <strong className="text-[#111115] dark:text-white">{user?.email || "your email"}</strong>.
                                        </p>
                                    </div>
                                </div>

                                {!otpSent && (
                                    <button
                                        type="button"
                                        disabled={securityLoading}
                                        onClick={handleSendResetOtp}
                                        className="btn-purple inline-flex h-9 items-center gap-1.5 rounded-lg px-4 text-sm font-medium disabled:opacity-50"
                                    >
                                        <Lock className="h-3.5 w-3.5" />
                                        {securityLoading ? "Sending OTP..." : "Send Reset OTP"}
                                    </button>
                                )}
                            </div>

                            {securityFeedback && (
                                <div
                                    className={`mt-4 rounded-lg px-3 py-2 text-xs font-medium ${securityFeedback.type === "success"
                                        ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300"
                                        : "bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300"
                                        }`}
                                >
                                    {securityFeedback.message}
                                </div>
                            )}

                            {otpSent && (
                                <form onSubmit={handleConfirmResetPassword} className="mt-4 space-y-3 rounded-xl border border-gray-200 bg-white p-4 dark:border-white/10 dark:bg-[#171721]">
                                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                                        <div className="space-y-1">
                                            <label className="block text-xs font-semibold text-gray-700 dark:text-zinc-300">
                                                6-Digit OTP
                                            </label>
                                            <input
                                                type="text"
                                                inputMode="numeric"
                                                maxLength={6}
                                                value={resetOtp}
                                                onChange={(e) => setResetOtp(e.target.value)}
                                                placeholder="Enter OTP"
                                                className="h-9 w-full rounded-lg border border-gray-200 bg-white px-3 text-sm text-gray-800 focus:border-[#7853e3] focus:outline-none dark:border-white/10 dark:bg-[#1d1d29] dark:text-white"
                                            />
                                        </div>

                                        <div className="space-y-1">
                                            <label className="block text-xs font-semibold text-gray-700 dark:text-zinc-300">
                                                New Password
                                            </label>
                                            <input
                                                type="password"
                                                value={newPassword}
                                                onChange={(e) => setNewPassword(e.target.value)}
                                                placeholder="New password"
                                                className="h-9 w-full rounded-lg border border-gray-200 bg-white px-3 text-sm text-gray-800 focus:border-[#7853e3] focus:outline-none dark:border-white/10 dark:bg-[#1d1d29] dark:text-white"
                                            />
                                        </div>

                                        <div className="space-y-1">
                                            <label className="block text-xs font-semibold text-gray-700 dark:text-zinc-300">
                                                Confirm Password
                                            </label>
                                            <input
                                                type="password"
                                                value={confirmPassword}
                                                onChange={(e) => setConfirmPassword(e.target.value)}
                                                placeholder="Confirm password"
                                                className="h-9 w-full rounded-lg border border-gray-200 bg-white px-3 text-sm text-gray-800 focus:border-[#7853e3] focus:outline-none dark:border-white/10 dark:bg-[#1d1d29] dark:text-white"
                                            />
                                        </div>
                                    </div>

                                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                                        <button
                                            type="button"
                                            disabled={securityLoading}
                                            onClick={handleSendResetOtp}
                                            className="text-xs font-semibold text-[#7853e3] hover:underline disabled:opacity-50"
                                        >
                                            Resend OTP
                                        </button>

                                        <div className="flex items-center gap-2">
                                            <button
                                                type="button"
                                                disabled={securityLoading}
                                                onClick={() => {
                                                    setOtpSent(false)
                                                    setResetOtp("")
                                                    setNewPassword("")
                                                    setConfirmPassword("")
                                                }}
                                                className="h-9 rounded-lg border border-gray-200 bg-white px-3 text-xs font-semibold text-gray-700 hover:bg-gray-50 dark:border-white/10 dark:bg-[#232332] dark:text-zinc-200"
                                            >
                                                Cancel
                                            </button>
                                            <button
                                                type="submit"
                                                disabled={securityLoading}
                                                className="btn-purple h-9 rounded-lg px-4 text-sm font-medium disabled:opacity-50"
                                            >
                                                {securityLoading ? "Updating..." : "Update Password"}
                                            </button>
                                        </div>
                                    </div>
                                </form>
                            )}
                        </div>

                        {/* Session Card */}
                        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-gray-200 bg-white p-5 dark:border-white/10 dark:bg-[#171721]">
                            <div className="flex items-center gap-3">
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                                    <ShieldCheck className="h-5 w-5" />
                                </div>
                                <div>
                                    <h3 className="text-base font-semibold text-[#111115] dark:text-white">
                                        Current Session
                                    </h3>
                                    <p className="text-xs text-gray-500 dark:text-zinc-400">
                                        Signed in as {user?.email || "-"} ({user?.role || "ADMIN"})
                                    </p>
                                </div>
                            </div>

                            <button
                                type="button"
                                disabled={loggingOut}
                                onClick={handleSignOut}
                                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-rose-300 bg-rose-50 px-4 text-xs font-semibold text-rose-700 hover:bg-rose-100 disabled:opacity-50 dark:border-rose-500/25 dark:bg-rose-500/10 dark:text-rose-300"
                            >
                                <LogOut className="h-3.5 w-3.5" />
                                {loggingOut ? "Signing out..." : "Sign Out"}
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}

export default Settings