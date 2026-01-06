<template>
    <div class="d-flex vh-100">
        <aside class="sidebar bg-dark text-white p-3">
            <h5 class="mb-4">My App</h5>
            <ul class="nav nav-pills flex-column gap-2">
                <li class="nav-item">
                    <RouterLink
                        to="/categories"
                        class="nav-link text-white"
                        active-class="active"
                    >
                        Categories
                    </RouterLink>
                </li>
                <li class="nav-item">
                    <RouterLink
                        to="/products"
                        class="nav-link text-white"
                        active-class="active"
                    >
                        Products
                    </RouterLink>
                </li>
            </ul>
        </aside>

        <main class="flex-fill p-4 bg-light overflow-auto">
            <RouterView />
        </main>
    </div>
</template>

<script setup>
import { RouterView, RouterLink } from 'vue-router'
</script>

<style scoped>
.sidebar {
    width: 220px;
}
</style>
