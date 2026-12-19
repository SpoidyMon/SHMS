import { useEffect, useState } from "react"
import { ArrowDown, ArrowUp, ChevronDown, Plus, Search, Trash2, X } from "lucide-react"
import useAuth from "../../Auth/hooks/useAuth"
import {
    createCategory,
    createMenuItem,
    deleteCategory,
    deleteMenuItem,
    editMenuItem,
    getOwnedHotels,
    listHotelCategories,
    listMenuItems,
    reorderCategories,
    toggleMenuAvailbility,
    updateCategory,
} from "../services/Admin.services"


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
    const [editForm, setEditForm] = useState({
        price: "",
        description: "",
        image: "",
        newListing: false,
    })
    const [confirmDelete, setConfirmDelete] = useState(false)
    const [addForm, setAddForm] = useState({
        hotelId: "",
        categoryId: "",
        name: "",
        description: "",
        price: "",
        image: "/CholeBhature.jpg",
        isVeg: "VEG",
        newListing: false,
    })
    const [addCategories, setAddCategories] = useState([])
    const [categoriesLoading, setCategoriesLoading] = useState(false)
    const [categoryHotelId, setCategoryHotelId] = useState("")
    const [managedCategories, setManagedCategories] = useState([])
    const [managedCatsLoading, setManagedCatsLoading] = useState(false)
    const [categoryRefreshKey, setCategoryRefreshKey] = useState(0)
    const [newCategoryName, setNewCategoryName] = useState("")
    const [editingCategoryId, setEditingCategoryId] = useState(null)
    const [editingCategoryName, setEditingCategoryName] = useState("")

    const kitchenSuggestions = menuList.filter((item) => item.newListing)

    const openModal = (type, item = null) => {
        setSelectedItem(item)
        setActionError("")
        setConfirmDelete(false)
        if (type === "edit" && item) {
            setEditForm({
                price: String((item.price ?? 0) / 100),
                description: item.description ?? "",
                image: item.image ?? "",
                newListing: Boolean(item.newListing),
            })
        } else if (type === "add") {
            const defaultHotelId =
                selectedHotelId !== "ALL"
                    ? selectedHotelId
                    : hotels[0]?.id
                        ? String(hotels[0].id)
                        : ""
            setAddForm({
                hotelId: defaultHotelId,
                categoryId: "",
                name: "",
                description: "",
                price: "",
                image: "/CholeBhature.jpg",
                isVeg: "VEG",
                newListing: false,
            })
        } else if (type === "categories") {
            const defaultHotelId =
                selectedHotelId !== "ALL"
                    ? selectedHotelId
                    : hotels[0]?.id
                        ? String(hotels[0].id)
                        : ""
            setCategoryHotelId(defaultHotelId)
            setNewCategoryName("")
            setEditingCategoryId(null)
            setEditingCategoryName("")
        }
        setActiveModal(type)
    }

    const closeModal = () => {
        if (actionLoading) return
        setActiveModal(null)
        setSelectedItem(null)
        setActionError("")
        setConfirmDelete(false)
    }

    useEffect(() => {
        if (!activeModal) return
        const onkeyDown = (e) => {
            if (e.key === "Escape" && !actionLoading) {
                setActiveModal(null)
                setSelectedItem(null)
                setActionError("")
                setConfirmDelete(false)
            }
        }
        window.addEventListener("keydown", onkeyDown)

        return () => window.removeEventListener("keydown", onkeyDown)

    }, [activeModal, actionLoading])

    useEffect(() => {
        if (activeModal !== "add" || !addForm.hotelId) {
            return
        }
        let active = true
        const fetchCategories = async () => {
            setCategoriesLoading(true)
            try {
                const res = await listHotelCategories(addForm.hotelId)
                if (!active) return
                const cats = res?.categories ?? []
                setAddCategories(cats)
                setAddForm((prev) => ({
                    ...prev,
                    categoryId: cats.some((c) => String(c.id) === prev.categoryId)
                        ? prev.categoryId
                        : cats[0]?.id
                            ? String(cats[0].id)
                            : "",
                }))
            } catch (err) {
                if (!active) return
                setAddCategories([])
                setActionError(
                    err?.response?.data?.message || err?.message || "Failed to load categories"
                )
            } finally {
                if (active) setCategoriesLoading(false)
            }
        }
        fetchCategories()
        return () => {
            active = false
        }
    }, [activeModal, addForm.hotelId])

    useEffect(() => {
        if (activeModal !== "categories" || !categoryHotelId) {
            return
        }
        let active = true
        const fetchManagedCategories = async () => {
            setManagedCatsLoading(true)
            try {
                const res = await listHotelCategories(categoryHotelId, true)
                if (!active) return
                setManagedCategories(res?.categories ?? [])
            } catch (err) {
                if (!active) return
                setManagedCategories([])
                setActionError(
                    err?.response?.data?.message || err?.message || "Failed to load categories"
                )
            } finally {
                if (active) setManagedCatsLoading(false)
            }
        }
        fetchManagedCategories()
        return () => {
            active = false
        }
    }, [activeModal, categoryHotelId, categoryRefreshKey])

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
            setActionError(error?.response?.data?.message || error?.message || "Failed to approve suggestions")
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
            setActionError(error?.response?.data?.message || error?.message || "Failed to reject suggestions")
        } finally {
            setActionLoading(false)
        }
    }

        const handleEditSubmit = async (e) => {
        e.preventDefault()
        if (!selectedItem || actionLoading) return

        const priceNum = Number(editForm.price)
        if (!Number.isFinite(priceNum) || priceNum < 0) {
            setActionError("Please enter a valid non-negative price in ₹.")
            return
        }
        if (!editForm.description.trim() || !editForm.image.trim()) {
            setActionError("Description and image URL are required.")
            return
        }

        setActionLoading(true)
        setActionError("")
        try {
            await editMenuItem(selectedItem.id, {
                price: Math.round(priceNum * 100),
                description: editForm.description.trim(),
                image: editForm.image.trim(),
                newListing: editForm.newListing,
            })
            setRefreshKey((k) => k + 1)
            setActiveModal(null)
            setSelectedItem(null)
        } catch (err) {
            setActionError(
                err?.response?.data?.message || err?.message || "Failed to update menu item"
            )
        } finally {
            setActionLoading(false)
        }
    }

    const handleToggleAvailability = async (item) => {
        if (!item || actionLoading) return
        setActionLoading(true)
        setActionError("")
        try {
            const res = await toggleMenuAvailbility(item.id)
            if (res?.menuItem) {
                setSelectedItem((prev) =>
                    prev && prev.id === item.id ? { ...prev, ...res.menuItem } : prev
                )
            }
            setRefreshKey((k) => k + 1)
        } catch (err) {
            setActionError(
                err?.response?.data?.message || err?.message || "Failed to toggle availability"
            )
        } finally {
            setActionLoading(false)
        }
    }

    const handleDeleteItem = async () => {
        if (!selectedItem || actionLoading) return
        if (!confirmDelete) {
            setConfirmDelete(true)
            return
        }
        setActionLoading(true)
        setActionError("")
        try {
            await deleteMenuItem(selectedItem.id)
            setRefreshKey((k) => k + 1)
            setActiveModal(null)
            setSelectedItem(null)
            setConfirmDelete(false)
        } catch (err) {
            setActionError(
                err?.response?.data?.message || err?.message || "Failed to delete menu item"
            )
            setConfirmDelete(false)
        } finally {
            setActionLoading(false)
        }
    }

    const handleAddSubmit = async (e) => {
        e.preventDefault()
        if (actionLoading) return

        const priceNum = Number(addForm.price)
        if (!addForm.hotelId || !addForm.categoryId) {
            setActionError("Please select a property and category.")
            return
        }
        if (!addForm.name.trim() || !addForm.description.trim() || !addForm.image.trim()) {
            setActionError("Name, description, and image URL are required.")
            return
        }
        if (!Number.isFinite(priceNum) || priceNum < 0) {
            setActionError("Please enter a valid non-negative price in ₹.")
            return
        }

        setActionLoading(true)
        setActionError("")
        try {
            await createMenuItem({
                hotelId: Number(addForm.hotelId),
                categoryId: Number(addForm.categoryId),
                name: addForm.name.trim(),
                description: addForm.description.trim(),
                price: Math.round(priceNum * 100),
                image: addForm.image.trim(),
                isVeg: addForm.isVeg,
                newListing: addForm.newListing,
            })
            setRefreshKey((k) => k + 1)
            setActiveModal(null)
        } catch (err) {
            setActionError(
                err?.response?.data?.message || err?.message || "Failed to create menu item"
            )
        } finally {
            setActionLoading(false)
        }
    }

    const handleCreateCategory = async (e) => {
        e.preventDefault()
        if (actionLoading || !categoryHotelId) return
        const trimmed = newCategoryName.trim()
        if (!trimmed) {
            setActionError("Category name is required.")
            return
        }
        setActionLoading(true)
        setActionError("")
        try {
            await createCategory(categoryHotelId, { name: trimmed })
            setNewCategoryName("")
            setCategoryRefreshKey((k) => k + 1)
            setRefreshKey((k) => k + 1)
        } catch (err) {
            setActionError(
                err?.response?.data?.message || err?.message || "Failed to create category"
            )
        } finally {
            setActionLoading(false)
        }
    }

    const handleRenameCategory = async (catId) => {
        if (actionLoading || !categoryHotelId) return
        const trimmed = editingCategoryName.trim()
        if (!trimmed) {
            setActionError("Category name cannot be empty.")
            return
        }
        setActionLoading(true)
        setActionError("")
        try {
            await updateCategory(categoryHotelId, catId, { name: trimmed })
            setEditingCategoryId(null)
            setEditingCategoryName("")
            setCategoryRefreshKey((k) => k + 1)
            setRefreshKey((k) => k + 1)
        } catch (err) {
            setActionError(
                err?.response?.data?.message || err?.message || "Failed to rename category"
            )
        } finally {
            setActionLoading(false)
        }
    }

    const handleToggleCategoryActive = async (cat) => {
        if (actionLoading || !categoryHotelId) return
        setActionLoading(true)
        setActionError("")
        try {
            await updateCategory(categoryHotelId, cat.id, { isActive: !cat.isActive })
            setCategoryRefreshKey((k) => k + 1)
            setRefreshKey((k) => k + 1)
        } catch (err) {
            setActionError(
                err?.response?.data?.message || err?.message || "Failed to update category"
            )
        } finally {
            setActionLoading(false)
        }
    }

    const handleMoveCategory = async (index, direction) => {
        if (actionLoading || !categoryHotelId) return
        const targetIndex = index + direction
        if (targetIndex < 0 || targetIndex >= managedCategories.length) return

        const reordered = [...managedCategories]
        const [moved] = reordered.splice(index, 1)
        reordered.splice(targetIndex, 0, moved)

        setActionLoading(true)
        setActionError("")
        try {
            await reorderCategories(categoryHotelId, reordered.map((c) => c.id))
            setManagedCategories(reordered)
            setCategoryRefreshKey((k) => k + 1)
            setRefreshKey((k) => k + 1)
        } catch (err) {
            setActionError(
                err?.response?.data?.message || err?.message || "Failed to reorder categories"
            )
        } finally {
            setActionLoading(false)
        }
    }

    const handleDeleteCategory = async (cat) => {
        if (actionLoading || !categoryHotelId) return
        setActionLoading(true)
        setActionError("")
        try {
            await deleteCategory(categoryHotelId, cat.id)
            setCategoryRefreshKey((k) => k + 1)
            setRefreshKey((k) => k + 1)
        } catch (err) {
            setActionError(
                err?.response?.data?.message || err?.message || "Failed to delete category"
            )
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
                                onClick={() => openModal("categories")}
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
                                {activeModal === "categories" && "Manage Categories"}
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
                                                <img src={item.image || "/CholeBhature.jpg"}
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
                                                        onClick={() => handleRejectSuggestions(item)}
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
                            {activeModal === "details" && selectedItem && (
                                <div className="flex flex-col gap-4">
                                    <div className="relative h-52 w-full overflow-hidden rounded-xl bg-gray-100">
                                        <img
                                            src={selectedItem.image || "/CholeBhature.jpg"}
                                            onError={(e) => {
                                                e.currentTarget.onerror = null
                                                e.currentTarget.src = "/CholeBhature.jpg"
                                            }}
                                            alt={selectedItem.name}
                                            className="h-full w-full object-cover"
                                        />
                                        <span
                                            className={`absolute left-3 top-3 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                                                selectedItem.isVeg === "VEG"
                                                    ? "bg-emerald-100 text-emerald-700"
                                                    : "bg-rose-100 text-rose-700"
                                            }`}
                                        >
                                            {selectedItem.isVeg === "VEG" ? "VEG" : "NON-VEG"}
                                        </span>
                                        {selectedItem.newListing && (
                                            <span className="absolute right-3 top-3 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                                                NEW SUGGESTION
                                            </span>
                                        )}
                                    </div>

                                    <div className="flex items-start justify-between gap-3">
                                        <div>
                                            <h4 className="text-lg font-bold text-gray-900">
                                                {selectedItem.name}
                                            </h4>
                                            <p className="text-xs font-medium text-gray-500">
                                                {selectedItem.category?.name ?? "Uncategorized"}
                                                {selectedItem.hotel?.name ? ` • ${selectedItem.hotel.name}` : ""}
                                            </p>
                                        </div>
                                        <span className="text-2xl font-bold text-orange-600">
                                            ₹{(selectedItem.price / 100).toFixed(0)}
                                        </span>
                                    </div>

                                    <p className="rounded-xl bg-gray-50 p-3 text-sm text-gray-700">
                                        {selectedItem.description}
                                    </p>

                                    <div className="flex items-center justify-between rounded-xl border border-gray-200 px-3.5 py-2.5">
                                        <span className="text-sm font-medium text-gray-700">
                                            Status:{" "}
                                            <strong
                                                className={
                                                    selectedItem.isAvailable
                                                        ? "text-emerald-600"
                                                        : "text-rose-600"
                                                }
                                            >
                                                {selectedItem.isAvailable ? "Available" : "Unavailable"}
                                            </strong>
                                        </span>
                                        <button
                                            type="button"
                                            disabled={actionLoading}
                                            onClick={() => handleToggleAvailability(selectedItem)}
                                            className="rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-100 disabled:opacity-60"
                                        >
                                            {selectedItem.isAvailable ? "Mark Unavailable" : "Mark Available"}
                                        </button>
                                    </div>

                                    <div className="flex gap-2.5 pt-1">
                                        <button
                                            type="button"
                                            onClick={() => openModal("edit", selectedItem)}
                                            className="flex-1 rounded-lg bg-orange-500 py-2 text-sm font-semibold text-white hover:bg-orange-600"
                                        >
                                            Edit Item
                                        </button>
                                        <button
                                            type="button"
                                            onClick={closeModal}
                                            className="flex-1 rounded-lg border border-gray-200 bg-white py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50"
                                        >
                                            Close
                                        </button>
                                    </div>
                                </div>
                            )}

                            {activeModal === "edit" && selectedItem && (
                                <form onSubmit={handleEditSubmit} className="flex flex-col gap-3.5">
                                    <div className="flex items-center justify-between rounded-xl bg-gray-50 px-3.5 py-2.5">
                                        <div className="min-w-0">
                                            <p className="truncate text-sm font-semibold text-gray-900">
                                                {selectedItem.name}
                                            </p>
                                            <p className="text-xs text-gray-500">
                                                {selectedItem.category?.name ?? "Uncategorized"}
                                                {selectedItem.hotel?.name ? ` • ${selectedItem.hotel.name}` : ""}
                                            </p>
                                        </div>
                                        <span
                                            className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                                                selectedItem.isVeg === "VEG"
                                                    ? "bg-emerald-100 text-emerald-700"
                                                    : "bg-rose-100 text-rose-700"
                                            }`}
                                        >
                                            {selectedItem.isVeg}
                                        </span>
                                    </div>

                                    <div className="space-y-1">
                                        <label className="block text-xs font-semibold text-gray-700">
                                            Price (₹)
                                        </label>
                                        <input
                                            type="number"
                                            min="0"
                                            step="1"
                                            value={editForm.price}
                                            onChange={(e) =>
                                                setEditForm((prev) => ({ ...prev, price: e.target.value }))
                                            }
                                            className="h-9 w-full rounded-lg border border-gray-200 px-3 text-sm text-gray-800 focus:border-[#d42e2e] focus:outline-none"
                                        />
                                    </div>

                                    <div className="space-y-1">
                                        <label className="block text-xs font-semibold text-gray-700">
                                            Description
                                        </label>
                                        <textarea
                                            rows={3}
                                            value={editForm.description}
                                            onChange={(e) =>
                                                setEditForm((prev) => ({
                                                    ...prev,
                                                    description: e.target.value,
                                                }))
                                            }
                                            className="w-full rounded-lg border border-gray-200 p-2.5 text-sm text-gray-800 focus:border-[#d42e2e] focus:outline-none"
                                        />
                                    </div>

                                    <div className="space-y-1">
                                        <label className="block text-xs font-semibold text-gray-700">
                                            Image URL
                                        </label>
                                        <input
                                            type="text"
                                            value={editForm.image}
                                            onChange={(e) =>
                                                setEditForm((prev) => ({ ...prev, image: e.target.value }))
                                            }
                                            className="h-9 w-full rounded-lg border border-gray-200 px-3 text-sm text-gray-800 focus:border-[#d42e2e] focus:outline-none"
                                        />
                                    </div>

                                    <label className="flex cursor-pointer items-center justify-between rounded-xl border border-gray-200 bg-gray-50 px-3.5 py-2.5">
                                        <div>
                                            <p className="text-xs font-semibold text-gray-800">
                                                New Kitchen Suggestion
                                            </p>
                                            <p className="text-[11px] text-gray-500">
                                                Show this dish under New Sugg&apos;s
                                            </p>
                                        </div>
                                        <input
                                            type="checkbox"
                                            checked={editForm.newListing}
                                            onChange={(e) =>
                                                setEditForm((prev) => ({
                                                    ...prev,
                                                    newListing: e.target.checked,
                                                }))
                                            }
                                            className="size-4 accent-[#d42e2e]"
                                        />
                                    </label>

                                    <button
                                        type="submit"
                                        disabled={actionLoading}
                                        className="w-full rounded-lg bg-[#d42e2e] py-2 text-sm font-semibold text-white hover:bg-[#b92525] disabled:opacity-60"
                                    >
                                        {actionLoading ? "Saving..." : "Save Changes"}
                                    </button>

                                    <div className="grid grid-cols-2 gap-2.5">
                                        <button
                                            type="button"
                                            disabled={actionLoading}
                                            onClick={() => handleToggleAvailability(selectedItem)}
                                            className="rounded-lg border border-gray-200 bg-white py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-60"
                                        >
                                            {selectedItem.isAvailable ? "Mark Unavailable" : "Mark Available"}
                                        </button>
                                        <button
                                            type="button"
                                            disabled={actionLoading}
                                            onClick={handleDeleteItem}
                                            className="rounded-lg border border-rose-300 bg-rose-50 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100 disabled:opacity-60"
                                        >
                                            {confirmDelete ? "Confirm Delete" : "Delete Item"}
                                        </button>
                                    </div>
                                </form>
                            )}
                            {activeModal === "add" && (
                                <form onSubmit={handleAddSubmit} className="flex flex-col gap-3">
                                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                        <div className="space-y-1">
                                            <label className="block text-xs font-semibold text-gray-700">
                                                Property / Hotel
                                            </label>
                                            <select
                                                value={addForm.hotelId}
                                                onChange={(e) => {
                                                    const nextHotelId = e.target.value
                                                    if (!nextHotelId) setAddCategories([])
                                                    setAddForm((prev) => ({
                                                        ...prev,
                                                        hotelId: nextHotelId,
                                                        categoryId: "",
                                                    }))
                                                }}
                                                className="h-9 w-full rounded-lg border border-gray-200 px-2.5 text-sm text-gray-800 focus:border-[#d42e2e] focus:outline-none"
                                            >
                                                <option value="">Select property</option>
                                                {hotels.map((hotel) => (
                                                    <option key={hotel.id} value={String(hotel.id)}>
                                                        {hotel.name}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>

                                        <div className="space-y-1">
                                            <label className="block text-xs font-semibold text-gray-700">
                                                Category
                                            </label>
                                            <select
                                                disabled={!addForm.hotelId || categoriesLoading}
                                                value={addForm.categoryId}
                                                onChange={(e) =>
                                                    setAddForm((prev) => ({ ...prev, categoryId: e.target.value }))
                                                }
                                                className="h-9 w-full rounded-lg border border-gray-200 px-2.5 text-sm text-gray-800 focus:border-[#d42e2e] focus:outline-none disabled:bg-gray-100"
                                            >
                                                <option value="">
                                                    {categoriesLoading ? "Loading..." : "Select category"}
                                                </option>
                                                {addCategories.map((cat) => (
                                                    <option key={cat.id} value={String(cat.id)}>
                                                        {cat.name}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>
                                    </div>

                                    <div className="space-y-1">
                                        <label className="block text-xs font-semibold text-gray-700">
                                            Dish Name
                                        </label>
                                        <input
                                            type="text"
                                            placeholder="e.g. Paneer Tikka"
                                            value={addForm.name}
                                            onChange={(e) =>
                                                setAddForm((prev) => ({ ...prev, name: e.target.value }))
                                            }
                                            className="h-9 w-full rounded-lg border border-gray-200 px-3 text-sm text-gray-800 focus:border-[#d42e2e] focus:outline-none"
                                        />
                                    </div>

                                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                        <div className="space-y-1">
                                            <label className="block text-xs font-semibold text-gray-700">
                                                Price (₹)
                                            </label>
                                            <input
                                                type="number"
                                                min="0"
                                                step="1"
                                                placeholder="e.g. 220"
                                                value={addForm.price}
                                                onChange={(e) =>
                                                    setAddForm((prev) => ({ ...prev, price: e.target.value }))
                                                }
                                                className="h-9 w-full rounded-lg border border-gray-200 px-3 text-sm text-gray-800 focus:border-[#d42e2e] focus:outline-none"
                                            />
                                        </div>

                                        <div className="space-y-1">
                                            <label className="block text-xs font-semibold text-gray-700">
                                                Dietary Type
                                            </label>
                                            <select
                                                value={addForm.isVeg}
                                                onChange={(e) =>
                                                    setAddForm((prev) => ({ ...prev, isVeg: e.target.value }))
                                                }
                                                className="h-9 w-full rounded-lg border border-gray-200 px-2.5 text-sm text-gray-800 focus:border-[#d42e2e] focus:outline-none"
                                            >
                                                <option value="VEG">VEG</option>
                                                <option value="NONVEG">NON-VEG</option>
                                            </select>
                                        </div>
                                    </div>

                                    <div className="space-y-1">
                                        <label className="block text-xs font-semibold text-gray-700">
                                            Description
                                        </label>
                                        <textarea
                                            rows={3}
                                            placeholder="Short description of the dish..."
                                            value={addForm.description}
                                            onChange={(e) =>
                                                setAddForm((prev) => ({ ...prev, description: e.target.value }))
                                            }
                                            className="w-full rounded-lg border border-gray-200 p-2.5 text-sm text-gray-800 focus:border-[#d42e2e] focus:outline-none"
                                        />
                                    </div>

                                    <div className="space-y-1">
                                        <label className="block text-xs font-semibold text-gray-700">
                                            Image URL
                                        </label>
                                        <input
                                            type="text"
                                            value={addForm.image}
                                            onChange={(e) =>
                                                setAddForm((prev) => ({ ...prev, image: e.target.value }))
                                            }
                                            className="h-9 w-full rounded-lg border border-gray-200 px-3 text-sm text-gray-800 focus:border-[#d42e2e] focus:outline-none"
                                        />
                                    </div>

                                    <label className="flex cursor-pointer items-center justify-between rounded-xl border border-gray-200 bg-gray-50 px-3.5 py-2.5">
                                        <div>
                                            <p className="text-xs font-semibold text-gray-800">
                                                Mark as New Kitchen Suggestion
                                            </p>
                                            <p className="text-[11px] text-gray-500">
                                                Adds dish to New Sugg&apos;s as well
                                            </p>
                                        </div>
                                        <input
                                            type="checkbox"
                                            checked={addForm.newListing}
                                            onChange={(e) =>
                                                setAddForm((prev) => ({ ...prev, newListing: e.target.checked }))
                                            }
                                            className="size-4 accent-[#d42e2e]"
                                        />
                                    </label>

                                    <div className="flex gap-2.5 pt-1">
                                        <button
                                            type="submit"
                                            disabled={actionLoading}
                                            className="flex-1 rounded-lg bg-[#d42e2e] py-2 text-sm font-semibold text-white hover:bg-[#b92525] disabled:opacity-60"
                                        >
                                            {actionLoading ? "Adding..." : "Add Item"}
                                        </button>
                                        <button
                                            type="button"
                                            disabled={actionLoading}
                                            onClick={closeModal}
                                            className="flex-1 rounded-lg border border-gray-200 bg-white py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50"
                                        >
                                            Cancel
                                        </button>
                                    </div>
                                </form>
                            )}
                            {activeModal === "categories" && (
                                <div className="flex flex-col gap-3.5">
                                    <div className="space-y-1">
                                        <label className="block text-xs font-semibold text-gray-700">
                                            Property / Hotel
                                        </label>
                                        <select
                                            value={categoryHotelId}
                                            onChange={(e) => {
                                                setCategoryHotelId(e.target.value)
                                                if (!e.target.value) setManagedCategories([])
                                                setEditingCategoryId(null)
                                            }}
                                            className="h-9 w-full rounded-lg border border-gray-200 px-2.5 text-sm text-gray-800 focus:border-[#d42e2e] focus:outline-none"
                                        >
                                            <option value="">Select property</option>
                                            {hotels.map((hotel) => (
                                                <option key={hotel.id} value={String(hotel.id)}>
                                                    {hotel.name}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <form onSubmit={handleCreateCategory} className="flex gap-2">
                                        <input
                                            type="text"
                                            disabled={!categoryHotelId || actionLoading}
                                            value={newCategoryName}
                                            onChange={(e) => setNewCategoryName(e.target.value)}
                                            placeholder="New category name..."
                                            className="h-9 flex-1 rounded-lg border border-gray-200 px-3 text-sm text-gray-800 focus:border-[#d42e2e] focus:outline-none disabled:bg-gray-100"
                                        />
                                        <button
                                            type="submit"
                                            disabled={!categoryHotelId || actionLoading}
                                            className="inline-flex items-center gap-1 rounded-lg bg-[#d42e2e] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#b92525] disabled:opacity-60"
                                        >
                                            <Plus className="h-4 w-4" />
                                            Add
                                        </button>
                                    </form>

                                    {!categoryHotelId ? (
                                        <div className="py-8 text-center text-sm text-gray-500">
                                            Select a property to manage its categories.
                                        </div>
                                    ) : managedCatsLoading ? (
                                        <div className="py-8 text-center text-sm text-gray-500">
                                            Loading categories...
                                        </div>
                                    ) : managedCategories.length === 0 ? (
                                        <div className="py-8 text-center text-sm text-gray-500">
                                            No categories yet for this property.
                                        </div>
                                    ) : (
                                        <div className="flex flex-col gap-2">
                                            {managedCategories.map((cat, idx) => (
                                                <div
                                                    key={cat.id}
                                                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-gray-200 bg-gray-50/70 px-3 py-2"
                                                >
                                                    <div className="min-w-0 flex-1">
                                                        {editingCategoryId === cat.id ? (
                                                            <div className="flex items-center gap-1.5">
                                                                <input
                                                                    type="text"
                                                                    value={editingCategoryName}
                                                                    onChange={(e) => setEditingCategoryName(e.target.value)}
                                                                    className="h-8 flex-1 rounded-lg border border-gray-300 bg-white px-2 text-sm text-gray-800 focus:border-[#d42e2e] focus:outline-none"
                                                                />
                                                                <button
                                                                    type="button"
                                                                    disabled={actionLoading}
                                                                    onClick={() => handleRenameCategory(cat.id)}
                                                                    className="rounded-lg bg-[#d42e2e] px-2.5 py-1 text-xs font-semibold text-white hover:bg-[#b92525] disabled:opacity-60"
                                                                >
                                                                    Save
                                                                </button>
                                                                <button
                                                                    type="button"
                                                                    onClick={() => setEditingCategoryId(null)}
                                                                    className="rounded-lg border border-gray-200 bg-white px-2 py-1 text-xs font-medium text-gray-600 hover:bg-gray-100"
                                                                >
                                                                    Cancel
                                                                </button>
                                                            </div>
                                                        ) : (
                                                            <div className="flex items-center gap-2">
                                                                <span className="truncate text-sm font-semibold text-gray-800">
                                                                    {cat.name}
                                                                </span>
                                                                <span className="rounded-full bg-gray-200/80 px-2 py-0.5 text-[11px] font-medium text-gray-600">
                                                                    {cat.itemCount ?? 0} items
                                                                </span>
                                                                {!cat.isActive && (
                                                                    <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-800">
                                                                        Inactive
                                                                    </span>
                                                                )}
                                                            </div>
                                                        )}
                                                    </div>

                                                    {editingCategoryId !== cat.id && (
                                                        <div className="flex shrink-0 items-center gap-1">
                                                            <button
                                                                type="button"
                                                                disabled={actionLoading || idx === 0}
                                                                onClick={() => handleMoveCategory(idx, -1)}
                                                                aria-label={`Move ${cat.name} up`}
                                                                className="rounded-md p-1 text-gray-600 hover:bg-gray-200 disabled:opacity-30"
                                                            >
                                                                <ArrowUp className="h-3.5 w-3.5" />
                                                            </button>
                                                            <button
                                                                type="button"
                                                                disabled={actionLoading || idx === managedCategories.length - 1}
                                                                onClick={() => handleMoveCategory(idx, 1)}
                                                                aria-label={`Move ${cat.name} down`}
                                                                className="rounded-md p-1 text-gray-600 hover:bg-gray-200 disabled:opacity-30"
                                                            >
                                                                <ArrowDown className="h-3.5 w-3.5" />
                                                            </button>
                                                            <button
                                                                type="button"
                                                                disabled={actionLoading}
                                                                onClick={() => {
                                                                    setEditingCategoryId(cat.id)
                                                                    setEditingCategoryName(cat.name)
                                                                }}
                                                                className="rounded-md border border-gray-200 bg-white px-2 py-1 text-xs font-medium text-gray-700 hover:bg-gray-100"
                                                            >
                                                                Rename
                                                            </button>
                                                            <button
                                                                type="button"
                                                                disabled={actionLoading}
                                                                onClick={() => handleToggleCategoryActive(cat)}
                                                                className={`rounded-md px-2 py-1 text-xs font-medium ${
                                                                    cat.isActive
                                                                        ? "bg-amber-100 text-amber-800 hover:bg-amber-200"
                                                                        : "bg-emerald-100 text-emerald-700 hover:bg-emerald-200"
                                                                }`}
                                                            >
                                                                {cat.isActive ? "Deactivate" : "Activate"}
                                                            </button>
                                                            <button
                                                                type="button"
                                                                disabled={actionLoading}
                                                                onClick={() => handleDeleteCategory(cat)}
                                                                aria-label={`Delete ${cat.name}`}
                                                                className="rounded-md p-1 text-rose-600 hover:bg-rose-100 disabled:opacity-50"
                                                            >
                                                                <Trash2 className="h-3.5 w-3.5" />
                                                            </button>
                                                        </div>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            }
        </div >
    )
}

export default MenuPage
