import { useEffect, useState } from "react"
import { ChevronDown, Search, X } from "lucide-react"
import useAuth from "../../Auth/hooks/useAuth"
import { getOwnedHotels, listMenuItems, createMenuItem, editMenuItem, deleteMenuItem, listHotelCategories, toggleMenuAvailbility } from "../services/Admin.services"


const MenuPage = () => {
    const { user } = useAuth()
    const [hotels, setHotels] = useState(user?.hotels ?? [])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState("")
    const [menuList, setMenuList] = useState([])

    const [selectedHotelId, setSelectedHotelId] = useState("ALL")
    const [refreshKey, setRefreshKey] = useState(0)

    const [searchQuery, setSearchQuery] = useState("")
    const [selectedCategories, setSelectedCategories] = useState([])
    const [selectedPriceRange, setSelectedPriceRange] = useState("ALL")
    const [selectedDietary, setSelectedDietary] = useState("ALL")
    const [selectedAvailability, setSelectedAvailability] = useState("ALL")

    const [activeModal, setActiveModal] = useState(null) //null/add/edit/details/new suggestion
    const [selectedItem, setSelectedItem] = useState(null)
    const [actionLoading, setActionLoading] = useState(false)
    const [actionError, setActionError] = useState("")

    const kitchenSuggestions = menuList.filter((item) => item.newListing)

    const openModal = (type, item = null) => {
        setSelectedItem(item)
        setActionError("")
        setActiveModal(type)
    }

    const closeModal = () => {
        if (actionLoading) return
        setActiveModal(null)
        setSelectedItem(null)
        setActionError("")
    }

    useEffect(() => {
        if (!activeModal) return
        const onkeyDown = (e) => {
            if (e.key === "Escape") closeModal()
        }
        window.addEventListener("keydown", onkeyDown)

        return () => window.removeEventListener("keydown", onkeyDown)

    }, [activeModal, actionLoading])

    const categoryNames = Array.from(new Set(menuList.map((item) => item.category?.name).filter(Boolean))).sort()

    const filters = [
        {
            title: "Category",
            type: "multi",
            options: [
                { label: "ALL", value: "ALL" },
                ...categoryNames.map((name) => ({ label: name, value: name }))
            ]
        },
        {
            title: "Dietary",
            type: "single",
            options: [
                { label: "All", value: "ALL" },
                { label: "Veg", value: "VEG" },
                { label: "Non-Veg", value: "NONVEG" },
            ],
        },
        {
            title: "Price Range",
            type: "single",
            options: [
                { label: "All", value: "ALL" },
                { label: "Under ₹100", value: "UNDER_100" },
                { label: "₹100 - ₹200", value: "100_200" },
                { label: "₹200 - ₹300", value: "200_300" },
                { label: "Above ₹300", value: "ABOVE_300" },
            ],
        },
        {
            title: "Availability",
            type: "single",
            options: [
                { label: "All", value: "ALL" },
                { label: "Available", value: "AVAILABLE" },
                { label: "Unavailable", value: "UNAVAILABLE" },
                { label: "New Listings", value: "NEW" },
            ],
        },
    ]


    useEffect(() => {
        let active = true;
        const fetchHotels = async () => {
            try {
                const res = await getOwnedHotels()
                if (active && Array.isArray(res.hotels)) {
                    setHotels(res.hotels)
                }
            } catch (error) {
                setError(error?.response?.data?.message || error?.message || "Failed to fetch Hotels")
                setHotels([])
            }
        }
        fetchHotels()
        return () => {
            active = false
        }
    }, [])

    const [isOpen, setIsOpen] = useState(() => ({
        Category: true,
        Dietary: true,
        "Price Range": false,
        Availability: false
    }))

    const toggleCategory = (value) => {
        if (value === "ALL") {
            setSelectedCategories([])
            return
        }
        setSelectedCategories((prev) =>
            prev.includes(value) ? prev.filter((c) => c !== value) : [...prev, value]
        )
    }


    const clearAllFilters = () => {
        setSelectedHotelId("ALL")
        setSearchQuery("")
        setSelectedCategories([])
        setSelectedDietary("ALL")
        setSelectedPriceRange("ALL")
        setSelectedAvailability("ALL")
    }



    const normalizedQuery = searchQuery.trim().toLowerCase()


    const hasActiveFilters =
        selectedHotelId !== "ALL" ||
        searchQuery.trim() !== "" ||
        selectedCategories.length > 0 ||
        selectedDietary !== "ALL" ||
        selectedPriceRange !== "ALL" ||
        selectedAvailability !== "ALL"


    // validates the search query    
    const filteredMenuList = menuList.filter((item) => {
        const priceInRupees = item.price / 100
        // price is not in model yet

        const matchesSearch = !normalizedQuery || (item.name ?? "").toLowerCase().includes(normalizedQuery)
            || (item.description ?? "").toLowerCase().includes(normalizedQuery)
            || (item.category?.name ?? "").toLowerCase().includes(normalizedQuery)

        const matchesCatgory = selectedCategories.length === 0 || selectedCategories.includes(item.category?.name)

        const matchesDietary = selectedDietary === "ALL" || item.isVeg === selectedDietary

        const matchesPrice =
            selectedPriceRange === "ALL" ||
            (selectedPriceRange === "UNDER_100" && priceInRupees < 100) ||
            (selectedPriceRange === "100_200" && priceInRupees >= 100 && priceInRupees <= 200) ||
            (selectedPriceRange === "200_300" && priceInRupees > 200 && priceInRupees <= 300) ||
            (selectedPriceRange === "ABOVE_300" && priceInRupees > 300)

        const matchesAvailability =
            selectedAvailability === "ALL" ||
            (selectedAvailability === "AVAILABLE" && item.isAvailable) ||
            (selectedAvailability === "UNAVAILABLE" && !item.isAvailable) ||
            (selectedAvailability === "NEW" && item.newListing)

        return (
            matchesSearch &&
            matchesCatgory &&
            matchesDietary &&
            matchesPrice &&
            matchesAvailability
        )
    })

    useEffect(() => {
        let active = true;
        const fetchMenuItem = async () => {
            setLoading(true)
            setError("")
            try {
                const res = selectedHotelId === "ALL" ? await listMenuItems() : await listMenuItems(selectedHotelId)
                if (!active) return
                setMenuList(res?.menuItems ?? [])
            } catch (error) {
                if (!active) return
                setError(error?.response?.data?.message || error?.message || "Failed to fetch Hotels")
                setMenuList([])
            } finally {
                if (active) setLoading(false)
            }

        }
        fetchMenuItem()
        return () => {
            active = false
        }
    }, [selectedHotelId, refreshKey])

    const handleApproveSuggestion = async (item) => {
        if (actionLoading) return
        setActionLoading(true)
        setActionError("")
        try {
            await editMenuItem(item.id, { newListing: false })
            setRefreshKey((k) => k + 1)
        } catch (error) {
            setActionError(error?.response?.data?.mssage || error?.message || "Failed to approve suggestions")
        } finally {
            setActionLoading(false)
        }
    }

    const handleRejectSuggestions = async (item) => {
        if (actionLoading) return
        setActionLoading(true)
        setActionError("")
        try {
            await deleteMenuItem(item.id)
            setRefreshKey((k) => k + 1)
        } catch (error) {
            setActionError(error?.response?.data?.mssage || error?.message || "Failed to reject suggestions")
        } finally {
            setActionLoading(false)
        }
    }




    return (
        <div className='Menu-container flex h-full flex-col'>
            <div className="main-Container flex min-h-0 flex-1 flex-row items-stretch justify-between gap-4">
                <div className="flex h-full w-64 shrink-0 flex-col items-center gap-3 rounded-xl bg-white p-2.5">
                    <div className="flex w-full items-center justify-between rounded-lg bg-gray-100/80 px-3 py-2">
                        <span className="text-lg font-semibold text-gray-900">Filter</span>
                        {
                            hasActiveFilters && (
                                <button
                                    type="button"
                                    onClick={clearAllFilters}
                                    className="text-xs font-semibold text-[#d42e2e] hover:underline"
                                >Reset</button>
                            )
                        }

                    </div>
                    <div className="flex w-full flex-col gap-2 rounded-lg bg-gray-100 p-2.5">
                        <select
                            aria-label="Filter by hotel"
                            value={selectedHotelId}
                            onChange={(e) => {
                                setSelectedHotelId(e.target.value)
                                setSelectedCategories([])
                            }}
                            className="h-9 w-full rounded-lg border border-gray-200 bg-white px-2.5 text-sm font-medium text-gray-700 focus:border-[#d42e2e] focus:outline-none"
                        >
                            <option value="ALL">All Properties</option>
                            {hotels.map((hotel) => (
                                <option key={hotel.id} value={String(hotel.id)}>
                                    {hotel.name}
                                </option>
                            ))}
                        </select>
                        <div className="relative">
                            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Search dish or category..."
                                className="h-9 w-full rounded-lg border border-gray-200 bg-white pl-8 pr-2.5 text-sm text-gray-700 placeholder:text-gray-400 focus:border-[#d42e2e] focus:outline-none"
                            />
                        </div>
                    </div>

                    <div className="filter-container flex min-h-0 w-full flex-1 flex-col overflow-y-auto rounded-lg bg-gray-100 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
                        {filters.map((filter) => (
                            <div className="border-b border-gray-300 p-3.5 last:border-b-0" key={filter.title}>
                                <button
                                    type="button"
                                    onClick={() =>
                                        setIsOpen((prev) => ({
                                            ...prev,
                                            [filter.title]: !prev[filter.title]
                                        }))
                                    }
                                    className="flex w-full items-center justify-between text-sm font-semibold text-gray-800"
                                >
                                    <span>{filter.title}</span>
                                    <ChevronDown
                                        size={18}
                                        className={`transition-transform duration-200 ${isOpen[filter.title] ? "rotate-180" : ""
                                            }`}
                                    />
                                </button>

                                {isOpen[filter.title] && (
                                    <div className="mt-2.5 flex flex-col gap-2">
                                        {filter.options.map((option) => {
                                            const checked =
                                                filter.title === "Category"
                                                    ? option.value === "ALL"
                                                        ? selectedCategories.length === 0
                                                        : selectedCategories.includes(option.value)
                                                    : filter.title === "Dietary"
                                                        ? selectedDietary === option.value
                                                        : filter.title === "Price Range"
                                                            ? selectedPriceRange === option.value
                                                            : selectedAvailability === option.value


                                            const handleSelect = () => {
                                                if (filter.title === "Category")
                                                    toggleCategory(option.value)
                                                else if (filter.title === "Dietary")
                                                    setSelectedDietary(option.value)
                                                else if (filter.title === "Price Range")
                                                    setSelectedPriceRange(option.value)
                                                else setSelectedAvailability(option.value)
                                            }

                                            return (
                                                <label
                                                    key={option.value}
                                                    className="flex cursor-pointer items-center gap-2 text-sm text-gray-700"
                                                >
                                                    <input
                                                        type={filter.type === "multi" ? "checkbox" : "radio"}
                                                        name={filter.type === "single" ? filter.title : undefined}
                                                        checked={checked}
                                                        onChange={handleSelect}
                                                        className="size-4 shrink-0 cursor-pointer accent-[#d42e2e]"
                                                    />
                                                    <span className="truncate">{option.label}</span>

                                                </label>
                                            )

                                        })}

                                    </div>
                                )}
                            </div>
                        ))}
                    </div>

                </div>
                <div className="flex min-h-0 flex-1 flex-col rounded-xl bg-white p-2.5 gap-3">
                    <div className="header flex w-full shrink-0 flex-wrap items-center justify-between gap-2 rounded-lg bg-gray-100/80 px-4 py-2">
                        <h2 className="text-xl font-semibold text-gray-900">
                            Menu Items <span className="text-sm font-normal text-gray-500">({filteredMenuList.length})</span>
                        </h2>
                        <div className="flex flex-wrap items-center gap-2.5">
                            <button
                                type="button"
                                onClick={() => openModal("add")}
                                className="whitespace-nowrap rounded-lg bg-[#d42e2e] px-3 py-1.5 text-sm font-medium text-white hover:bg-[#b92525]"
                            >
                                + Add Item
                            </button>
                            <button
                                type="button"
                                className="whitespace-nowrap rounded-lg bg-[#d42e2e] px-3 py-1.5 text-sm font-medium text-white hover:bg-[#b92525]"
                            >
                                Edit Category
                            </button>
                            <button
                                type="button"
                                onClick={() => openModal("suggestions")}
                                className="whitespace-nowrap rounded-lg bg-[#d42e2e] px-3 py-1.5 text-sm font-medium text-white hover:bg-[#b92525]"
                            >
                                New Sugg&apos;s ({kitchenSuggestions.length})
                            </button>
                        </div>
                    </div>
                    <div className="min-h-0 flex-1 overflow-y-auto rounded-lg bg-gray-100 p-3 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
                        {loading ? (
                            <div className="flex h-full min-h-[200px] items-center justify-center text-sm text-gray-500">
                                Loading menu items...
                            </div>
                        ) : error ? (
                            <div className="flex h-full min-h-[200px] items-center justify-center text-sm text-red-600">
                                {error}
                            </div>
                        ) : filteredMenuList.length === 0 ? (
                            <div className="flex h-full min-h-[200px] items-center justify-center text-sm text-gray-500">
                                {menuList.length === 0
                                    ? "No menu items found."
                                    : "No menu items match your filters."}
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
                                {filteredMenuList.map((item) => (
                                    <div
                                        key={item.id}
                                        className="flex flex-col overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm"
                                    >
                                        <div className="relative h-44 w-full shrink-0 bg-gray-100">
                                            <img
                                                src={item.image || "/CholeBhature.jpg"}
                                                onError={(e) => {
                                                    e.currentTarget.onerror = null
                                                    e.currentTarget.src = "/CholeBhature.jpg"
                                                }}
                                                alt={item.name}
                                                className="h-full w-full object-cover object-center"
                                            />
                                            <span
                                                className={`absolute left-2.5 top-2.5 rounded-full px-2 py-0.5 text-[11px] font-semibold ${item.isVeg === "VEG"
                                                    ? "bg-emerald-100 text-emerald-700"
                                                    : "bg-rose-100 text-rose-700"
                                                    }`}
                                            >
                                                {item.isVeg === "VEG" ? "VEG" : "NON-VEG"}
                                            </span>
                                            {!item.isAvailable && (
                                                <span className="absolute right-2.5 top-2.5 rounded-full bg-gray-900/80 px-2 py-0.5 text-[11px] font-semibold text-white">
                                                    Unavailable
                                                </span>
                                            )}
                                        </div>

                                        <div className="flex flex-1 flex-col justify-between p-3">
                                            <div>
                                                <div className="flex items-start justify-between gap-2">
                                                    <h3 className="truncate text-base font-semibold text-gray-900">
                                                        {item.name}
                                                    </h3>
                                                    {item.newListing && (
                                                        <span className="shrink-0 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-800">
                                                            NEW
                                                        </span>
                                                    )}
                                                </div>
                                                <p className="mt-0.5 text-xs font-medium text-gray-500">
                                                    {item.category?.name ?? "Uncategorized"}
                                                    {item.hotel?.name ? ` • ${item.hotel.name}` : ""}
                                                </p>
                                                <p className="mt-1 line-clamp-2 text-sm text-gray-600">
                                                    {item.description}
                                                </p>
                                            </div>

                                            <div className="mt-3">
                                                <div className="flex items-center justify-between">
                                                    <span
                                                        className={`text-xs font-semibold ${item.isAvailable ? "text-emerald-600" : "text-gray-400"
                                                            }`}
                                                    >
                                                        {item.isAvailable ? "Available" : "Out of stock"}
                                                    </span>
                                                    <span className="text-lg font-bold text-orange-600">
                                                        ₹{(item.price / 100).toFixed(0)}
                                                    </span>
                                                </div>

                                                <div className="mt-3 flex gap-2">
                                                    <button
                                                        type="button"
                                                        onClick={() => openModal("details", item)}
                                                        className="flex-1 rounded-lg bg-orange-100 py-2 text-sm font-medium text-orange-700 hover:bg-orange-200"
                                                    >
                                                        Details
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => openModal("edit", item)}
                                                        className="flex-1 rounded-lg bg-orange-500 py-2 text-sm font-medium text-white hover:bg-orange-600"
                                                    >
                                                        Edit
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
            {activeModal &&
                <div
                    onClick={closeModal}
                    className="flex fixed inset-0 z-50 items-center justify-center bg-black/45 p-4 backdrop-blur-sm">
                    <div
                        onClick={(e) => e.stopPropagation()}
                        className="flex max-h-[85vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-xl">
                        {/* Modal Header */}
                        <div className="flex shrink-0 items-center justify-between border-b border-gray-200 px-5 py-3.5">
                            <h3 className="text-lg font-semibold text-gray-900">
                                {activeModal === "add" && "Add New Menu Item"}
                                {activeModal === "edit" && `Edit: ${selectedItem?.name ?? "Item"}`}
                                {activeModal === "details" && (selectedItem?.name ?? "Item Details")}
                                {activeModal === "suggestions" && `Kitchen Suggestions (${kitchenSuggestions.length})`}
                            </h3>
                            <button
                                type="button"
                                onClick={closeModal}
                                aria-label="Close Modal"
                                className="rounded-lg p-1 text-gray-500 hover:bg-gray-100 hover:text-gray-800"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        {/* Modal Body */}
                        <div className="min-h-0 flex-1 overflow-y-auto p-5 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
                            {actionError && (
                                <div className="mb-5 rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
                                    {actionError}
                                </div>
                            )}

                            {activeModal === "suggestions" && (
                                kitchenSuggestions.length === 0 ? (
                                    <div className="py-10 text-center text-sm text-gray-500">No New dish suggestions from the kitchen right now.</div>
                                ) : (
                                    <div className="flex flex-col gap-3">
                                        {kitchenSuggestions.map((item) => (
                                            <div
                                                key={item.id}
                                                className="flex flex-col gap-3 rounded-xl border border-gray-200 bg-gray-50/70 p-3 sm:flex-row sm:items-center">
                                                <img src={item.image || "//CholeBhature.jpg"}
                                                    alt={item.name}
                                                    onError={(e) => {
                                                        e.currentTarget.onerror = null
                                                        e.currentTarget.src = "/CholeBhature.jpg"
                                                    }}
                                                    className="h-16 w-full shrink-0 rounded-lg object-cover sm:w-20"
                                                />
                                                <div className="min-w-0 flex-1">
                                                    <div className="flex items-center gap-2">
                                                        <h4 className="truncate text-sm font-semibold text-gray-900">
                                                            {item.name}
                                                        </h4>
                                                        <span
                                                            className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${item.isVeg === "VEG"
                                                                ? "bg-emerald-100 text-emerald-700"
                                                                : "bg-rose-100 text-rose-700"
                                                                }`}
                                                        >
                                                            {item.isVeg === "VEG" ? "VEG" : "NON-VEG"}
                                                        </span>
                                                    </div>
                                                    <p className="text-xs text-gray-500">
                                                        {item.category?.name ?? "Uncategorized"}
                                                        {item.hotel?.name ? ` • ${item.hotel.name}` : ""}
                                                        {" • "}
                                                        <span
                                                            className="font-semibold text-orange-600"
                                                        >  ₹{(item.price / 100).toFixed(0)}</span>
                                                    </p>
                                                    <p className="mt-1 line-clamp-2 text-xs text-gray-600">{item.description}</p>
                                                </div>
                                                <div className="flex shrink-0 items-center gap-2 sm:flex-col sm:items-stretch">
                                                    <button
                                                        type="button"
                                                        disabled={actionLoading}
                                                        onClick={() => handleApproveSuggestion(item)}
                                                        className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
                                                    >Approve
                                                    </button>
                                                    <button
                                                        type="button"
                                                        disabled={actionLoading}
                                                        onClick={() => openModal("edit", item)}
                                                        className="rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-100 disabled:opacity-60"
                                                    >
                                                        Edit
                                                    </button>
                                                    <button
                                                        type="button"
                                                        disabled={actionLoading}
                                                        className="rounded-lg bg-rose-100 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-200 disabled:opacity-60"
                                                    >
                                                        Remove
                                                    </button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )
                            )}
                            {activeModal === "details" && (
                                <p className="text-sm text-gray-500"> Phase 3 details go here...</p>
                            )}
                            {activeModal === "edit" && (
                                <p className="text-sm text-gray-500">Phase 3 edit form goes here...</p>
                            )}
                            {activeModal === "add" && (
                                <p className="text-sm text-gray-500">Phase 4 add form goes here...</p>
                            )}
                        </div>
                    </div>
                </div>
            }
        </div >
    )
}

export default MenuPage
