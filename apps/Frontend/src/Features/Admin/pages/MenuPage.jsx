import { useEffect, useState } from "react"
import { ChevronDown } from "lucide-react"
import useAuth from "../../Auth/hooks/useAuth"
import { getOwnedHotels, listMenuItems } from "../services/Admin.services"


const MenuPage = () => {
    const { user } = useAuth()
    const [hotels, setHotels] = useState(user?.hotels ?? [])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState("")
    const [menuList, setMenuList] = useState([])

    const [selectedHotelId, setSelectedHotelId] = useState("ALL")
    const [refreshKey, setRefreshKey] = useState(0)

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


    const filters = [
        {
            title: "Category",
            options: [
                { label: "All" },
                { label: "Pasta" },
                { label: "Chicken" },
                { label: "Burgers" },
                { label: "Bakery" },
                { label: "Noodles" },
                { label: "Rice" },
                { label: "Seafood" },
                { label: "Desserts" },
                { label: "Pizza" },
                { label: "Beverages" },
                { label: "Others" },
            ],
        },
        {
            title: "Meal Times",
            options: [
                { label: "All" },
                { label: "Snack" },
                { label: "Dinner" },
                { label: "Breakfast" },
                { label: "Lunch" },
            ],
        },
        {
            title: "Price Range",
            options: [
                { label: "All" },
                { label: "₹50 - ₹100" },
                { label: "₹100 - ₹200" },
                { label: "₹200 - ₹300" },
                { label: "Above ₹300" },
            ],
        },
        {
            title: "Rating",
            options: [
                { label: "5", stars: "★★★★★" },
                { label: "4", stars: "★★★★" },
                { label: "3", stars: "★★★" },
                { label: "2", stars: "★★" },
                { label: "1", stars: "★" },
            ],
        },
    ]
    const [isOpen, setIsOpen] = useState(() =>
        Object.fromEntries(filters.map((filter) => [filter.title, false]))
    );



    return (
        <div className='Menu-container flex h-full flex-col'>
            <div className="d"></div>
            <div className="main-Container flex min-h-0 flex-1 flex-row items-stretch justify-between gap-4">
                <div className="flex h-full w-2/10 flex-col items-center rounded-xl bg-white p-2.5 gap-3">
                    <div className="title p-2 text-xl font-semibold text-left w-full pl-4 bg-gray-100/80 rounded-lg">Filter</div>
                    <div className="filter-container min-h-0 flex-1 overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden flex flex-col bg-gray-100 w-full rounded-lg">
                        {filters.map((filter) => (
                            <div key={filter.title} className="border-b p-4 border-gray-400">
                                <button
                                    type="button"
                                    onClick={() => setIsOpen((prev) => ({
                                        ...prev,
                                        [filter.title]: !prev[filter.title]
                                    }))}
                                    className="w-full flex justify-between items-center"
                                >
                                    <h3>{filter.title}</h3>
                                    <ChevronDown
                                        size={20}
                                        className={`transition-transform duration-300 ${isOpen[filter.title] ? "rotate-180" : ""
                                            }`}
                                    />
                                </button>
                                {isOpen[filter.title] && (
                                    <div
                                        className={`mt-3 grid gap-y-3 ${filter.title === "Rating" ? "grid-cols-1" : "grid-cols-2"
                                            }`}
                                    >
                                        {filter.options.map((option) => (
                                            <label
                                                key={option.label}
                                                className="flex cursor-pointer items-center gap-1.5"
                                            >
                                                <input
                                                    type="checkbox"
                                                    className="size-4 shrink-0 rounded accent-amber-500 cursor-pointer"
                                                />

                                                {option.stars ? (
                                                    <div className="flex items-center gap-1.5">
                                                        <span className="text-xl leading-none tracking-widest text-yellow-400">
                                                            {option.stars}
                                                        </span>
                                                        <span className="text-sm font-medium text-gray-800">
                                                            {option.label}
                                                        </span>
                                                    </div>
                                                ) : (
                                                    <span className="text-sm text-gray-800">{option.label}</span>
                                                )}
                                            </label>
                                        ))}
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
                <div className="flex min-h-0 flex-1 flex-col rounded-xl bg-white p-2.5 gap-3">
                    <div className="header flex w-full shrink-0 flex-wrap items-center justify-between gap-2 rounded-lg bg-gray-100/80 px-4 py-2">
                        <h2 className="text-xl font-semibold text-gray-900">Menu Items</h2>
                        <div className="flex flex-wrap items-center gap-2.5">
                            <button
                                type="button"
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
                                className="whitespace-nowrap rounded-lg bg-[#d42e2e] px-3 py-1.5 text-sm font-medium text-white hover:bg-[#b92525]"
                            >
                                New Sugg&apos;s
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
                        ) : menuList.length === 0 ? (
                            <div className="flex h-full min-h-[200px] items-center justify-center text-sm text-gray-500">
                                No menu items found.
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
                                {menuList.map((item) => (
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
                                                className={`absolute left-2.5 top-2.5 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                                                    item.isVeg === "VEG"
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
                                                        className={`text-xs font-semibold ${
                                                            item.isAvailable ? "text-emerald-600" : "text-gray-400"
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
                                                        className="flex-1 rounded-lg bg-orange-100 py-2 text-sm font-medium text-orange-700 hover:bg-orange-200"
                                                    >
                                                        Details
                                                    </button>
                                                    <button
                                                        type="button"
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

        </div >
    )
}

export default MenuPage
