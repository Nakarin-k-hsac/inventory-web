<template>
    <div>
        <div class="d-flex justify-content-between mb-3">
            <h3>Product Management</h3>
            <button class="btn btn-primary" @click="openAdd">+ Add</button>
        </div>

        <div class="mb-3">
            <input
                v-model="search"
                @input="onSearch"
                class="form-control"
                placeholder="Search product..."
            />
        </div>

        <table class="table table-bordered">
            <thead class="table-dark">
            <tr>
                <th>#</th>
                <th>Name</th>
                <th>Price</th>
                <th>Category</th>
                <th style="width:160px">Action</th>
            </tr>
            </thead>
            <tbody>
            <tr v-if="loading">
                <td colspan="5" class="text-center">Loading...</td>
            </tr>
            <tr v-else-if="products.length === 0">
                <td colspan="5" class="text-center text-muted">No data</td>
            </tr>
            <tr v-for="(p,i) in products" :key="p._id">
                <td>{{ (page-1)*limit + i + 1 }}</td>
                <td>{{ p.name }}</td>
                <td>{{ p.price }}</td>
                <td>{{ p.categoryId?.name || '-' }}</td>
                <td>
                    <button class="btn btn-sm btn-warning me-2" @click="openEdit(p)">Edit</button>
                    <button class="btn btn-sm btn-danger" @click="remove(p._id)">Delete</button>
                </td>
            </tr>
            </tbody>
        </table>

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

        <div class="modal fade" ref="modalRef" tabindex="-1">
            <div class="modal-dialog">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title">{{ isEdit ? 'Edit' : 'Add' }} Product</h5>
                        <button class="btn-close" data-bs-dismiss="modal"></button>
                    </div>

                    <div class="modal-body">
                        <div class="mb-2">
                            <label class="form-label">Name</label>
                            <input v-model="form.name" class="form-control" />
                        </div>

                        <div class="mb-2">
                            <label class="form-label">Price</label>
                            <input type="number" v-model.number="form.price" class="form-control" />
                        </div>

                        <div class="mb-2">
                            <label class="form-label">Category</label>
                            <select v-model="form.categoryId" class="form-select">
                                <option value="">-- Select Category --</option>
                                <option v-for="c in categories" :key="c._id" :value="c._id">
                                    {{ c.name }}
                                </option>
                            </select>
                        </div>
                    </div>

                    <div class="modal-footer">
                        <button class="btn btn-secondary" data-bs-dismiss="modal">Cancel</button>
                        <button class="btn btn-primary" @click="save">Save</button>
                    </div>
                </div>
            </div>
        </div>

    </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { Modal } from 'bootstrap'
import { getProducts, createProduct, updateProduct, deleteProduct } from '@/services/productService'
import { getCategories } from '@/services/categoryService.js'

const products = ref([])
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
    price: 0,
    categoryId: ''
})

onMounted(async () => {
    modal = new Modal(modalRef.value)
    await fetchCategories()
    await fetchProducts()
})

const fetchProducts = async () => {
    loading.value = true
    const res = await getProducts({
        search: search.value,
        page: page.value,
        limit: limit.value
    })
    products.value = res.data.products
    totalPages.value = res.data.totalPages
    loading.value = false
}

const fetchCategories = async () => {
    const res = await getCategories()
    categories.value = res.data.categories
}

const openAdd = () => {
    isEdit.value = false
    form.value = { _id: null, name: '', price: 0, categoryId: '' }
    modal.show()
}

const openEdit = (p) => {
    isEdit.value = true
    form.value = {
        _id: p._id,
        name: p.name,
        price: p.price,
        categoryId: p.categoryId?._id || ''
    }
    modal.show()
}

const save = async () => {
    if (!form.value.name.trim()) return alert('Name required')
    if (form.value.price <= 0) return alert('Price must be > 0')
    if (!form.value.categoryId) return alert('Category required')

    const payload = {
        name: form.value.name,
        price: form.value.price,
        categoryId: form.value.categoryId
    }

    if (isEdit.value) {
        await updateProduct(form.value._id, payload)
    } else {
        await createProduct(payload)
    }

    await fetchProducts()
    modal.hide()
}

const remove = async (id) => {
    if (!confirm('Delete?')) return
    await deleteProduct(id)
    fetchProducts()
}

const onSearch = () => {
    page.value = 1
    fetchProducts()
}

const changePage = (p) => {
    if (p < 1 || p > totalPages.value) return
    page.value = p
    fetchProducts()
}
</script>