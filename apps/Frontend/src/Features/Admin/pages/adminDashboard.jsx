// import AdminSidebar from "../components/AdminSidebar"
// import MainSection from "../components/MainSection"
// import Navbar from "../components/Navbar"

const AdminDashboard = () => {
    return (
        <div className="flex min-h-full flex-col gap-5">
            <div className="statics-card grid shrink-0 grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
                <div className="h-[160px] rounded-2xl bg-white p-5"></div>
                <div className="h-[160px] rounded-2xl bg-white p-5"></div>
                <div className="h-[160px] rounded-2xl bg-white p-5"></div>
                <div className="h-[160px] rounded-2xl bg-white p-5"></div>
            </div>

            <div className="stat-container2 grid min-h-0 flex-1 grid-cols-1 gap-5 lg:grid-cols-12">
                <div className="flex min-h-0 flex-col gap-5 lg:col-span-8">
                    <div className="hotel-list shrink-0 rounded-2xl bg-white p-5">hotel Matrix</div>
                    <div className="hotel-list min-h-[340px] flex-1 rounded-2xl bg-white p-5">hotel Matrix</div>
                </div>
                <div className="min-h-[340px] rounded-2xl bg-white p-5 lg:col-span-4"></div>
            </div>
        </div>


    )
}

export default AdminDashboard
