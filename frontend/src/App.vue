<template>
  <v-app>
    <!-- Main application bar -->
    <v-app-bar color="#E85D4A" elevation="2">
      <v-toolbar-title class="text-white font-weight-bold">
        User Management Dashboard
      </v-toolbar-title>
      <v-spacer></v-spacer>
      
      <!-- Fetch users button -->
      <v-btn
        color="white"
        variant="outlined"
        :loading="fetchLoading"
        @click="fetchUsersFromAPI"
        class="mr-2"
      >
        <v-icon left>mdi-download</v-icon>
        Fetch 1000 Users
      </v-btn>
    </v-app-bar>

    <!-- Main content area -->
    <v-main style="background-color: #f7f7f7;">
      <v-container fluid class="pa-6">
        <!-- Statistics card -->
        <v-card class="mb-4" elevation="2">
          <v-card-text>
            <div class="d-flex align-center">
              <v-icon size="40" color="#E85D4A" class="mr-3">mdi-account-group</v-icon>
              <div>
                <div class="text-h4 font-weight-bold">{{ users.length }}</div>
                <div class="text-subtitle-2 text-grey">Total Users in Database</div>
              </div>
            </div>
          </v-card-text>
        </v-card>

        <!-- Users data table -->
        <v-card elevation="2">
          <v-card-title>
            <v-text-field
              v-model="search"
              append-inner-icon="mdi-magnify"
              label="Search users..."
              single-line
              hide-details
              variant="outlined"
              density="compact"
              class="mb-3"
            ></v-text-field>
          </v-card-title>

          <v-data-table
            :headers="headers"
            :items="users"
            :search="search"
            :loading="tableLoading"
            :items-per-page="25"
            class="elevation-0"
          >
            <!-- Actions column with edit and delete buttons -->
            <template v-slot:item.actions="{ item }">
              <v-btn
                icon
                size="small"
                color="#E85D4A"
                variant="text"
                @click="openEditDialog(item)"
              >
                <v-icon>mdi-pencil</v-icon>
              </v-btn>
              <v-btn
                icon
                size="small"
                color="error"
                variant="text"
                @click="openDeleteDialog(item)"
              >
                <v-icon>mdi-delete</v-icon>
              </v-btn>
            </template>

            <!-- Loading state -->
            <template v-slot:loading>
              <v-skeleton-loader type="table-row@10"></v-skeleton-loader>
            </template>
          </v-data-table>
        </v-card>
      </v-container>
    </v-main>

    <!-- Edit User Dialog -->
    <v-dialog v-model="editDialog" max-width="500px">
      <v-card>
        <v-card-title class="text-h5" style="background-color: #E85D4A; color: white;">
          Edit User
        </v-card-title>
        <v-card-text class="pt-4">
          <v-text-field
            v-model="editedUser.name"
            label="Name"
            variant="outlined"
            density="comfortable"
            prepend-inner-icon="mdi-account"
          ></v-text-field>
          <v-text-field
            v-model="editedUser.email"
            label="Email"
            variant="outlined"
            density="comfortable"
            prepend-inner-icon="mdi-email"
            class="mt-2"
          ></v-text-field>
          <v-text-field
            v-model="editedUser.city"
            label="City"
            variant="outlined"
            density="comfortable"
            prepend-inner-icon="mdi-city"
            class="mt-2"
          ></v-text-field>
        </v-card-text>
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn color="grey" variant="text" @click="closeEditDialog">
            Cancel
          </v-btn>
          <v-btn color="#E85D4A" variant="elevated" @click="saveUser" :loading="saveLoading">
            Save
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- Delete Confirmation Dialog -->
    <v-dialog v-model="deleteDialog" max-width="400px">
      <v-card>
        <v-card-title class="text-h5">Confirm Delete</v-card-title>
        <v-card-text>
          Are you sure you want to delete <strong>{{ userToDelete?.name }}</strong>?
          This action cannot be undone.
        </v-card-text>
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn color="grey" variant="text" @click="closeDeleteDialog">
            Cancel
          </v-btn>
          <v-btn color="error" variant="elevated" @click="deleteUser" :loading="deleteLoading">
            Delete
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- Snackbar for notifications -->
    <v-snackbar
      v-model="snackbar"
      :color="snackbarColor"
      :timeout="3000"
      location="top"
    >
      {{ snackbarText }}
    </v-snackbar>
  </v-app>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import axios from 'axios';

// Backend API base URL
const API_BASE = 'http://localhost:3000';

// Table configuration
const headers = [
  { title: 'Name', value: 'name', sortable: true },
  { title: 'Email', value: 'email', sortable: true },
  { title: 'City', value: 'city', sortable: true },
  { title: 'Actions', value: 'actions', sortable: false, align: 'center' }
];

// Data state
const users = ref([]);
const search = ref('');
const tableLoading = ref(false);
const fetchLoading = ref(false);
const saveLoading = ref(false);
const deleteLoading = ref(false);

// Dialog state
const editDialog = ref(false);
const deleteDialog = ref(false);
const editedUser = ref({});
const userToDelete = ref(null);

// Snackbar state
const snackbar = ref(false);
const snackbarText = ref('');
const snackbarColor = ref('success');

// Function to show notification
const showNotification = (message, color = 'success') => {
  snackbarText.value = message;
  snackbarColor.value = color;
  snackbar.value = true;
};

// Function to get all users from backend
const getAllUsers = async () => {
  try {
    tableLoading.value = true;
    const response = await axios.get(`${API_BASE}/api/users`);
    users.value = response.data.data;
  } catch (error) {
    console.error('Error fetching users:', error);
    showNotification('Failed to load users', 'error');
  } finally {
    tableLoading.value = false;
  }
};

// Function to fetch 1000 users from RandomUser API
const fetchUsersFromAPI = async () => {
  try {
    fetchLoading.value = true;
    const response = await axios.post(`${API_BASE}/api/users/fetch`);
    showNotification(response.data.message, 'success');
    // Refresh the table after fetching
    await getAllUsers();
  } catch (error) {
    console.error('Error fetching users from API:', error);
    showNotification('Failed to fetch users from API', 'error');
  } finally {
    fetchLoading.value = false;
  }
};

// Function to open edit dialog
const openEditDialog = (user) => {
  editedUser.value = { ...user };
  editDialog.value = true;
};

// Function to close edit dialog
const closeEditDialog = () => {
  editDialog.value = false;
  editedUser.value = {};
};

// Function to save edited user
const saveUser = async () => {
  try {
    saveLoading.value = true;
    await axios.put(
      `${API_BASE}/api/users/${editedUser.value.uuid}`,
      {
        name: editedUser.value.name,
        email: editedUser.value.email,
        city: editedUser.value.city
      }
    );
    showNotification('User updated successfully', 'success');
    closeEditDialog();
    await getAllUsers();
  } catch (error) {
    console.error('Error updating user:', error);
    showNotification('Failed to update user', 'error');
  } finally {
    saveLoading.value = false;
  }
};

// Function to open delete confirmation dialog
const openDeleteDialog = (user) => {
  userToDelete.value = user;
  deleteDialog.value = true;
};

// Function to close delete dialog
const closeDeleteDialog = () => {
  deleteDialog.value = false;
  userToDelete.value = null;
};

// Function to delete user
const deleteUser = async () => { 
  try {
    deleteLoading.value = true;
    await axios.delete(`${API_BASE}/api/users/${userToDelete.value.uuid}`);
    showNotification('User deleted successfully', 'success');
    closeDeleteDialog();
    await getAllUsers();
  } catch (error) {
    console.error('Error deleting user:', error);
    showNotification('Failed to delete user', 'error');
  } finally {
    deleteLoading.value = false;
  }
};

// Load users when component mounts
onMounted(() => {
  getAllUsers();
});
</script>

<style scoped>
/* Custom styling for Nua brand theme */
.v-toolbar-title {
  font-size: 1.25rem;
}

.v-card {
  border-radius: 8px;
}

/* Make table header stand out */
:deep(.v-data-table-header) {
  background-color: #f5f5f5;
}

/* Add hover effect to table rows */
:deep(.v-data-table tbody tr:hover)  {
  background-color: #fafafa !important;
}
</style>