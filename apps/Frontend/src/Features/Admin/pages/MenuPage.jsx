

const MenuPage = () => {

    const filters = [
        {
            title: "Category",
            options: [
                { label: "All" },
                { label: "Pasta" },
                { label: "Chicken" },
                { label: "Burgers" },
                { label: "Beef" },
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
                { label: "$5 - $10" },
                { label: "$10 - $20" },
                { label: "$20 - $30" },
                { label: "Above $30" },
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


    return (
        <div className='Menu-container flex h-full flex-col'>
            <div className="main-Container flex min-h-0 flex-1 flex-row items-stretch justify-between gap-4">
                <div className="flex h-full w-2/10 flex-col items-center rounded-xl bg-white p-2.5 gap-3">
                    <div className="title p-2 text-xl font-semibold text-left w-full pl-4 bg-gray-100/80 rounded-lg">Filter</div>
                    <div className="filter-container h-full flex flex-col bg-amber-600 w-full rounded-lg"></div>
                </div>
                <div className="flex h-full w-8/10 flex-col items-center rounded-xl bg-white p-2.5 gap-3">
                    <div className="title p-2 text-xl font-semibold text-left w-full pl-4 bg-gray-100/80 rounded-lg">Menu Items</div>
                    <div className="filter-container h-full flex flex-col bg-amber-600 w-full rounded-lg"></div>
                </div>
            </div>

        </div>
    )
}

export default MenuPage
