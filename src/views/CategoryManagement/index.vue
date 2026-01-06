<template>
    <div>
        <!-- Header -->
        <div class="d-flex justify-content-between mb-3">
            <h3>Category Management</h3>
            <button class="btn btn-primary" @click="openAdd">+ Add</button>
        </div>

        <!-- Search -->
        <div class="mb-3">
            <input
                v-model="search"
                @input="onSearch"
                class="form-control"
                placeholder="Search category..."
            />
        </div>

        <!-- Table -->
        <table class="table table-bordered">
            <thead class="table-dark">
            <tr>
                <th style="width:60px">#</th>
                <th>Name</th>
                <th>Description</th>
                <th style="width:160px">Action</th>
            </tr>
            </thead>
            <tbody>
            <tr v-if="loading">
                <td colspan="4" class="text-center">Loading...</td>
            </tr>
            <tr v-else-if="categories.length === 0">
                <td colspan="4" class="text-center text-muted">No data</td>
            </tr>
            <tr v-for="(c, i) in categories" :key="c._id">
                <td>{{ (page - 1) * limit + i + 1 }}</td>
                <td>{{ c.name }}</td>
                <td>{{ c.description }}</td>
                <td>
                    <button class="btn btn-sm btn-warning me-2" @click="openEdit(c)">
                        Edit
                    </button>
                    <button class="btn btn-sm btn-danger" @click="remove(c._id)">
                        Delete
                    </button>
                </td>
            </tr>
            </tbody>
        </table>

        <!-- Pagination -->
        <nav class="d-flex justify-content-end">
            <ul class="pagination">
                <li class="page-item" :class="{ disabled: page === 1 }">
                    <button class="page-link" @click="changePage(page - 1)">Prev</button>
                </li>
                <li class="page-item disabled">
                    <span class="page-link">{{ page }} / {{ totalPages }}</span>
                </li>
                <li class="page-item" :class="{ disabled: page === totalPages }">
                    <button class="page-link" @click="changePage(page + 1)">Next</button>
                </li>
            </ul>
        </nav>

        <!-- Modal -->
        <div class="modal fade" ref="modalRef" tabindex="-1">
            <div class="modal-dialog">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title">
                            {{ isEdit ? 'Edit' : 'Add' }} Category
                        </h5>
                        <button class="btn-close" data-bs-dismiss="modal"></button>
                    </div>

                    <div class="modal-body">
                        <div class="mb-2">
                            <label class="form-label">Name</label>
                            <input v-model="form.name" class="form-control" />
                        </div>

                        <div class="mb-2">
                            <label class="form-label">Description</label>
                            <textarea v-model="form.description" class="form-control" />
                        </div>
                    </div>

                    <div class="modal-footer">
                        <button class="btn btn-secondary" data-bs-dismiss="modal">
                            Cancel
                        </button>
                        <button class="btn btn-primary" @click="save">
                            Save
                        </button>
                    </div>
                </div>
            </div>
        </div>

    </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { Modal } from 'bootstrap'
import {
    getCategories,
    createCategory,
    updateCategory,
    deleteCategory
} from '@/services/categoryService'

const categories = ref([])
const loading = ref(false)

const search = ref('')
const page = ref(1)
const limit = ref(5)
const totalPages = ref(1)

const modalRef = ref(null)
let modal

const isEdit = ref(false)
const form = ref({
    _id: null,
    name: '',
    description: ''
})

onMounted(async () => {
    modal = new Modal(modalRef.value)
    await fetchCategories()
})

const fetchCategories = async () => {
    loading.value = true
    const res = await getCategories({
        search: search.value,
        page: page.value,
        limit: limit.value
    })
    categories.value = res.data.categories
    totalPages.value = res.data.totalPages
    loading.value = false
}

const onSearch = () => {
    page.value = 1
    fetchCategories()
}

const changePage = (p) => {
    if (p < 1 || p > totalPages.value) return
    page.value = p
    fetchCategories()
}

const openAdd = () => {
    isEdit.value = false
    form.value = { _id: null, name: '', description: '' }
    modal.show()
}

const openEdit = (c) => {
    isEdit.value = true
    form.value = { ...c }
    modal.show()
}

const save = async () => {
    if (!form.value.name.trim()) return alert('Name is required')
    if (!form.value.description.trim()) return alert('Description is required')

    if (isEdit.value) {
        await updateCategory(form.value._id, form.value)
    } else {
        await createCategory(form.value)
    }

    await fetchCategories()
    modal.hide()
}

const remove = async (id) => {
    if (!confirm('Delete this category?')) return
    await deleteCategory(id)
    fetchCategories()
}
</script>