import { Link } from "react-router";

const Unauthorized = () => {
    return (
        <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#111115] text-white">
            <h1 className="text-4xl font-bold text-[#7853e3]">403</h1>

            <p className="text-zinc-300">You don't have permission to access this page.</p>

            <Link
                to="/login"
                className="rounded-lg bg-[#7853e3] px-5 py-2 text-white hover:bg-[#623fd1]"
            >
                Back to Login
            </Link>
        </div>
    );
};

export default Unauthorized;