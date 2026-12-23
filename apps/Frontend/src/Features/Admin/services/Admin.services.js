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
export async function getAllLogs(params = {}) {
    try {
        const response = await api.get("/api/admin/hotels/audit-logs", { params })
        return response.data
    } catch (error) {
        console.log("Error in api getAllLogs " + error)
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

export async function createHotel({ name }) {
    try {
        const response = await api.post("/api/admin/hotels", { name })
        return response.data
    } catch (error) {
        console.log("Error in api createHotel " + error)
        throw error
    }
}

export async function getHotelInfo(hotelId) {
    try {
        const response = await api.get(`/api/admin/hotels/${hotelId}`)
        return response.data
    } catch (error) {
        console.log("Error in api getHotelInfo " + error)
        throw error
    }
}

export async function updateHotelInfo(hotelId, payload) {
    try {
        const response = await api.patch(`/api/admin/hotels/${hotelId}`, payload)
        return response.data
    } catch (error) {
        console.log("Error in api updateHotelInfo " + error)
        throw error
    }
}

export async function createHotelStaff(hotelId, { username, email, mobileNo, role }) {
    try {
        const response = await api.post(`/api/admin/hotels/${hotelId}/staff`, { username, email, mobileNo, role })
        return response.data
    } catch (error) {
        console.log("Error in api createHotelStaff " + error)
        throw error
    }
}

export async function updateHotelStaff(hotelId, staffId, updateData) {
    try {
        const response = await api.patch(`/api/admin/hotels/${hotelId}/staff/${staffId}`, updateData)
        return response.data
    } catch (error) {
        console.log("Error in api updateHotelStaff " + error)
        throw error
    }
}

export async function deactivateHotelStaff(hotelId, staffId) {
    try {
        const response = await api.patch(`/api/admin/hotels/${hotelId}/staff/${staffId}/deactivate`)
        return response.data
    } catch (error) {
        console.log("Error in api deactivateHotelStaff " + error)
        throw error
    }
}

export async function deleteHotelStaff(hotelId, staffId) {
    try {
        const response = await api.delete(`/api/admin/hotels/${hotelId}/staff/${staffId}`)
        return response.data
    } catch (error) {
        console.log("Error in api deleteHotelStaff " + error)
        throw error
    }
}

export async function resendInviteEmail(email) {
    try {
        const response = await api.post("/api/admin/resend-inviteEmail", { email })
        return response.data
    } catch (error) {
        console.log("Error in api resendInviteEmail " + error)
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

//menu 

export async function createMenuItem(payload) {
    try {
        const response = await api.post(`/api/menu/createItem`, payload)
        return response.data
    } catch (error) {
        console.log("Error in api create Menu Item " + error)
        throw error
    }
}


export async function editMenuItem(id, payload) {
    try {
        const response = await api.put(`/api/menu/editItem/${id}`, payload)
        return response.data
    } catch (error) {
        console.log("Error in api Edit Menu Item " + error)
        throw error
    }
}


export async function toggleMenuAvailbility(id) {
    try {
        const response = await api.patch(`/api/menu/toggleIsAvail/${id}`)
        return response.data
    } catch (error) {
        console.log("Error in api toggleMenuAvailbility " + error)
        throw error
    }
}


export async function deleteMenuItem(id) {
    try {
        const response = await api.post(`/api/menu/deleteItem/${id}`)
        return response.data
    } catch (error) {
        console.log("Error in api deleteMenuItem " + error)
        throw error
    }
}


export async function listHotelCategories(hotelId, includeInactive = false) {
    try {
        const response = await api.get(`/api/admin/hotels/${hotelId}/categories`, {
            params: includeInactive ? { includeInactive: true } : undefined
        })
        return response.data
    } catch (error) {
        console.log("Error in api listHotelCategories " + error)
        throw error
    }
}

export async function createCategory(hotelId, { name }) {
    try {
        const response = await api.post(`/api/admin/hotels/${hotelId}/categories`, { name })
        return response.data
    } catch (error) {
        console.log("Error in api createCategory " + error)
        throw error
    }
}

export async function updateCategory(hotelId, categoryId, payload) {
    try {
        const response = await api.patch(`/api/admin/hotels/${hotelId}/categories/${categoryId}`, payload)
        return response.data
    } catch (error) {
        console.log("Error in api updateCategory " + error)
        throw error
    }
}

export async function reorderCategories(hotelId, orderedIds) {
    try {
        const response = await api.put(`/api/admin/hotels/${hotelId}/categories/order`, { orderedIds })
        return response.data
    } catch (error) {
        console.log("Error in api reorderCategories " + error)
        throw error
    }
}

export async function deleteCategory(hotelId, categoryId) {
    try {
        const response = await api.delete(`/api/admin/hotels/${hotelId}/categories/${categoryId}`)
        return response.data
    } catch (error) {
        console.log("Error in api deleteCategory " + error)
        throw error
    }
}

//tables
export async function createTable(payload) {
    try {
        const response = await api.post(`/api/admin/tables`,payload)
        return response.data
    } catch (error) {
        console.log("Error in api creatTable " + error)
        throw error
    }
}

export async function updatedTable(id,payload) {
    try {
        const response = await api.patch(`/api/admin/tables/${id}`,payload)
        return response.data
    } catch (error) {
        console.log("Error in api updateTable " + error)
        throw error
    }
}

export async function deactivateTable(id) {
    try {
        const response = await api.delete(`/api/admin/tables/${id}`)
        return response.data
    } catch (error) {
        console.log("Error in api deactivateTable " + error)
        throw error
    }
}


export async function getTableQrBlob(id) {
    try {
        const response = await api.get(`/api/admin/tables/${id}/qr`, {
    responseType: "blob",
})
        return response.data
    } catch (error) {
        console.log("Error in api getTableQrBlob " + error)
        throw error
    }
}

export async function rotateTableQr(id) {
    try {
        const response = await api.post(`/api/admin/tables/${id}/qr/rotate`)
        return response.data
    } catch (error) {
        console.log("Error in api rotateTableQr " + error)
        throw error
    }
}





