import { api } from "../../../lib/axios"

export async function createStaff({ username, email, mobileNo, role }) {
    try {
        const response = await api.post("/api/admin/create-staff", { username, email, mobileNo, role })
        return response.data
    } catch (error) {
        console.log("Error in api createStaff " + error)
        throw error
    }

}

export async function listallstaff() {
    try {
        const response = await api.get("/api/admin/staff")
        return response.data
    } catch (error) {
        console.log("Error in api List all staff " + error)
        throw error
    }
}

export async function deactivateUser({ email, id }) {
    try {
        const response = await api.patch(`/api/admin/deactivate-staff`, { email, id })
        return response.data
    } catch (error) {
        console.log("Error in api Deactivate user" + error)
        throw error
    }
}

export async function deleteStaff({ email, id }) {
    try {
        const response = await api.delete(`/api/admin/delete-staff`, { data: { email, id } })
        return response.data
    } catch (error) {
        console.log("Error in api Delete staff " + error)
        throw error
    }
}

//not addes yet
export async function updateStaff({ id, ...updateData }) {
    try {
        const response = await api.patch(`/api/admin/update-staff/${id}`, updateData)
        return response.data
    } catch (error) {
        console.log("Error in api update staff " + error)
        throw error
    }
}


//get all audit logs for a the crnt owner
export async function getAllLogs() {
    try {
        const response = await api.get(`/api/admin/hotels/audit-logs`)
        return response.data
    } catch (error) {
        console.log("Error in api update staff " + error)
        throw error
    }
}

export async function listAllTables(hotelId) {
    try {
        const response = await api.get("/api/admin/tables", {
            params: hotelId ? { hotelId } : undefined
        })
        return response.data
    } catch (error) {
        console.log("Error in api listAllTables " + error)
        throw error
    }
}

export async function listMenuItems(hotelId) {
    try {
        const response = await api.get("/api/menu", {
            params: hotelId ? { hotelId } : undefined
        })
        return response.data
    } catch (error) {
        console.log("Error in api listMenuItems " + error)
        throw error
    }
}

export async function getOwnedHotels() {
    try {
        const response = await api.get("/api/admin/hotels")
        return response.data
    } catch (error) {
        console.log("Error in api getOwnedHotels " + error)
        throw error
    }
}

export async function listHotelStaff(hotelId) {
    try {
        const response = await api.get(`/api/admin/hotels/${hotelId}/staff`)
        return response.data
    } catch (error) {
        console.log("Error in api listHotelStaff " + error)
        throw error
    }
}