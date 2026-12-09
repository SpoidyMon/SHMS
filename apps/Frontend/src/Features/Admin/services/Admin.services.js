import { apiAdmin } from "../config/admin.config"

export async function createStaff({ username, email, mobileNo, role }) {
    try {
        const response = await apiAdmin.post("/create-staff", { username, email, mobileNo, role })
        return response.data
    } catch (error) {
        console.log("Error in apiAdmin createStaff " + error)
        throw error
    }

}

export async function listallstaff() {
    try {
        const response = await apiAdmin.get("/staff")
        return response.data
    } catch (error) {
        console.log("Error in apiAdmin List all staff " + error)
        throw error
    }
}

export async function deactivateUser({ email, id }) {
    try {
        const response = await apiAdmin.patch("/deactivate-staff", { email, id })
        return response.data
    } catch (error) {
        console.log("Error in apiAdmin Deactivate user" + error)
        throw error
    }
}

export async function deleteStaff({ email, id }) {
    try {
        const response = await apiAdmin.delete("/delete-staff", { email, id })
        return response.data
    } catch (error) {
        console.log("Error in apiAdmin Delete staff " + error)
        throw error
    }
}

//not addes yet
export async function updateStaff({ id, username, email, mobileNo, role }) {
    try {
        const payload = Object.fromEntries(
            Object.entries({ id, username, email, mobileNo, role })
                .filter(([key, value]) => value !== undefined)
        )
        const response = await apiAdmin.patch("/update-staff", { payload })
        return response.data
    } catch (error) {
        console.log("Error in apiAdmin update staff " + error)
        throw error
    }
}
