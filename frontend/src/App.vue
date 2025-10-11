<template>
  <v-app>
    <!-- Main application bar -->
    <v-app-bar color="#E85D4A" elevation="4" prominent>
      <template v-slot:prepend>
        <v-icon size="40" class="ml-2">mdi-account-group-outline</v-icon>
      </template>
      
      <v-toolbar-title class="text-white font-weight-bold text-h5">
        User Management Dashboard
      </v-toolbar-title>
      
      <v-spacer></v-spacer>
      
      <!-- Action buttons -->
      <v-btn
        color="white"
        variant="outlined"
        :loading="fetchLoading"
        @click="fetchUsersFromAPI"
        class="mr-2"
        prepend-icon="mdi-download"
      >
        Fetch 1000 Users
      </v-btn>
      
      <v-btn
        color="white"
        variant="elevated"
        @click="openAddDialog"
        class="mr-2"
        prepend-icon="mdi-account-plus"
      >
        Add New User
      </v-btn>

      <v-menu>
        <template v-slot:activator="{ props }">
          <v-btn
            color="white"
            variant="text"
            icon="mdi-dots-vertical"
            v-bind="props"
          ></v-btn>
        </template>
        <v-list>
          <v-list-item @click="exportData('csv')" prepend-icon="mdi-file-delimited">
            <v-list-item-title>Export as CSV</v-list-item-title>
          </v-list-item>
          <v-list-item @click="exportData('json')" prepend-icon="mdi-code-json">
            <v-list-item-title>Export as JSON</v-list-item-title>
          </v-list-item>
          <v-list-item @click="refreshStats" prepend-icon="mdi-refresh">
            <v-list-item-title>Refresh Stats</v-list-item-title>
          </v-list-item>
        </v-list>
      </v-menu>
    </v-app-bar>

    <!-- Main content area -->
    <v-main style="background-color: #f5f5f5;">
      <v-container fluid class="pa-6">
        <!-- Statistics Dashboard -->
        <v-row class="mb-4">
          <v-col cols="12" md="3">
            <v-card elevation="3" class="stat-card" color="primary">
              <v-card-text class="text-center">
                <v-icon size="50" color="white" class="mb-2">mdi-account-group</v-icon>
                <div class="text-h3 font-weight-bold text-white">{{ stats.total }}</div>
                <div class="text-subtitle-1 text-white">Total Users</div>
              </v-card-text>
            </v-card>
          </v-col>
          
          <v-col cols="12" md="3">
            <v-card elevation="3" class="stat-card" color="success">
              <v-card-text class="text-center">
                <v-icon size="50" color="white" class="mb-2">mdi-city</v-icon>
                <div class="text-h3 font-weight-bold text-white">{{ stats.topCities.length }}</div>
                <div class="text-subtitle-1 text-white">Unique Cities</div>
              </v-card-text>
            </v-card>
          </v-col>
          
          <v-col cols="12" md="3">
            <v-card elevation="3" class="stat-card" color="info">
              <v-card-text class="text-center">
                <v-icon size="50" color="white" class="mb-2">mdi-earth</v-icon>
                <div class="text-h3 font-weight-bold text-white">{{ stats.topCountries.length }}</div>
                <div class="text-subtitle-1 text-white">Countries</div>
              </v-card-text>
            </v-card>
          </v-col>
          
          <v-col cols="12" md="3">
            <v-card elevation="3" class="stat-card" color="warning">
              <v-card-text class="text-center">
                <v-icon size="50" color="white" class="mb-2">mdi-check-circle</v-icon>
                <div class="text-h3 font-weight-bold text-white">{{ selectedUsers.length }}</div>
                <div class="text-subtitle-1 text-white">Selected</div>
              </v-card-text>
            </v-card>
          </v-col>
        </v-row>

        <!-- Charts Row -->
        <v-row class="mb-4" v-if="stats.topCities.length > 0">
          <v-col cols="12" md="6">
            <v-card elevation="3">
              <v-card-title class="bg-grey-lighten-4">
                <v-icon color="#E85D4A" class="mr-2">mdi-chart-bar</v-icon>
                Top 10 Cities
              </v-card-title>
              <v-card-text>
                <div class="chart-container">
                  <div
                    v-for="city in stats.topCities"
                    :key="city.city"
                    class="chart-bar-item"
                  >
                    <div class="chart-label">{{ city.city }}</div>
                    <div class="chart-bar-wrapper">
                      <div
                        class="chart-bar"
                        :style="{
                          width: `${(city.count / stats.topCities[0].count) * 100}%`
                        }"
                      ></div>
                      <span class="chart-value">{{ city.count }}</span>
                    </div>
                  </div>
                </div>
              </v-card-text>
            </v-card>
          </v-col>

          <v-col cols="12" md="6">
            <v-card elevation="3">
              <v-card-title class="bg-grey-lighten-4">
                <v-icon color="#E85D4A" class="mr-2">mdi-chart-pie</v-icon>
                Top Countries
              </v-card-title>
              <v-card-text>
                <div class="chart-container">
                  <div
                    v-for="country in stats.topCountries"
                    :key="country.country"
                    class="chart-bar-item"
                  >
                    <div class="chart-label">{{ country.country }}</div>
                    <div class="chart-bar-wrapper">
                      <div
                        class="chart-bar chart-bar-secondary"
                        :style="{
                          width: `${(country.count / stats.topCountries[0].count) * 100}%`
                        }"
                      ></div>
                      <span class="chart-value">{{ country.count }}</span>
                    </div>
                  </div>
                </div>
              </v-card-text>
            </v-card>
          </v-col>
        </v-row>

        <!-- Users data table -->
        <v-card elevation="3">
          <v-card-title class="bg-grey-lighten-4">
            <v-row class="align-center">
              <v-col cols="12" md="4">
                <v-text-field
                  v-model="search"
                  prepend-inner-icon="mdi-magnify"
                  label="Search by name or email..."
                  single-line
                  hide-details
                  variant="outlined"
                  density="compact"
                  clearable
                ></v-text-field>
              </v-col>
              
              <v-col cols="12" md="3">
                <v-select
                  v-model="filterCity"
                  :items="cities"
                  label="Filter by City"
                  variant="outlined"
                  density="compact"
                  hide-details
                  clearable
                  prepend-inner-icon="mdi-city"
                ></v-select>
              </v-col>
              
              <v-col cols="12" md="3">
                <v-select
                  v-model="filterCountry"
                  :items="countries"
                  label="Filter by Country"
                  variant="outlined"
                  density="compact"
                  hide-details
                  clearable
                  prepend-inner-icon="mdi-earth"
                ></v-select>
              </v-col>

              <v-col cols="12" md="2" class="text-right">
                <v-btn
                  v-if="selectedUsers.length > 0"
                  color="error"
                  variant="elevated"
                  @click="openBulkDeleteDialog"
                  prepend-icon="mdi-delete-sweep"
                >
                  Delete ({{ selectedUsers.length }})
                </v-btn>
              </v-col>
            </v-row>
          </v-card-title>

          <v-data-table
            v-model="selectedUsers"
            :headers="headers"
            :items="filteredUsers"
            :search="search"
            :loading="tableLoading"
            :items-per-page="25"
            show-select
            item-value="uuid"
            class="elevation-0"
          >
            <!-- Custom name column with avatar -->
            <template v-slot:item.name="{ item }">
              <div class="d-flex align-center py-2">
                <v-avatar size="40" class="mr-3">
                  <v-img :src="item.picture" :alt="item.name"></v-img>
                </v-avatar>
                <div>
                  <div class="font-weight-medium">{{ item.name }}</div>
                  <div class="text-caption text-grey">{{ item.email }}</div>
                </div>
              </div>
            </template>

            <!-- Location column -->
            <template v-slot:item.location="{ item }">
              <div>
                <div class="font-weight-medium">{{ item.city }}</div>
                <div class="text-caption text-grey">{{ item.country }}</div>
              </div>
            </template>

            <!-- Phone column -->
            <template v-slot:item.phone="{ item }">
              <v-chip size="small" variant="outlined" prepend-icon="mdi-phone">
                {{ item.phone }}
              </v-chip>
            </template>

            <!-- Actions column -->
            <template v-slot:item.actions="{ item }">
              <v-btn
                icon
                size="small"
                color="#E85D4A"
                variant="text"
                @click="openEditDialog(item)"
              >
                <v-icon>mdi-pencil</v-icon>
                <v-tooltip activator="parent" location="top">Edit</v-tooltip>
              </v-btn>
              <v-btn
                icon
                size="small"
                color="error"
                variant="text"
                @click="openDeleteDialog(item)"
              >
                <v-icon>mdi-delete</v-icon>
                <v-tooltip activator="parent" location="top">Delete</v-tooltip>
              </v-btn>
            </template>

            <!-- Loading state -->
            <template v-slot:loading>
              <v-skeleton-loader type="table-row@10"></v-skeleton-loader>
            </template>

            <!-- No data state -->
            <template v-slot:no-data>
              <div class="text-center pa-10">
                <v-icon size="80" color="grey-lighten-1">mdi-account-off</v-icon>
                <div class="text-h6 text-grey mt-4">No users found</div>
                <div class="text-caption text-grey">Click "Fetch 1000 Users" to populate the database</div>
              </div>
            </template>
          </v-data-table>
        </v-card>
      </v-container>
    </v-main>

    <!-- Add/Edit User Dialog -->
    <v-dialog v-model="userDialog" max-width="600px" persistent>
      <v-card>
        <v-card-title class="text-h5 bg-primary text-white">
          <v-icon class="mr-2">{{ isEditMode ? 'mdi-pencil' : 'mdi-account-plus' }}</v-icon>
          {{ isEditMode ? 'Edit User' : 'Add New User' }}
        </v-card-title>
        
        <v-card-text class="pt-6">
          <v-form ref="userForm" v-model="formValid">
            <v-text-field
              v-model="editedUser.name"
              label="Full Name *"
              variant="outlined"
              density="comfortable"
              prepend-inner-icon="mdi-account"
              :rules="[rules.required, rules.minLength(3)]"
              counter
              maxlength="50"
            ></v-text-field>

            <v-text-field
              v-model="editedUser.email"
              label="Email Address *"
              variant="outlined"
              density="comfortable"
              prepend-inner-icon="mdi-email"
              :rules="[rules.required, rules.email]"
              type="email"
              class="mt-3"
            ></v-text-field>

            <v-row class="mt-0">
              <v-col cols="12" md="6">
                <v-text-field
                  v-model="editedUser.city"
                  label="City *"
                  variant="outlined"
                  density="comfortable"
                  prepend-inner-icon="mdi-city"
                  :rules="[rules.required]"
                ></v-text-field>
              </v-col>
              
              <v-col cols="12" md="6">
                <v-text-field
                  v-model="editedUser.country"
                  label="Country"
                  variant="outlined"
                  density="comfortable"
                  prepend-inner-icon="mdi-earth"
                ></v-text-field>
              </v-col>
            </v-row>

            <v-text-field
              v-model="editedUser.phone"
              label="Phone Number"
              variant="outlined"
              density="comfortable"
              prepend-inner-icon="mdi-phone"
              :rules="[rules.phone]"
            ></v-text-field>

            <v-alert
              v-if="formError"
              type="error"
              variant="tonal"
              closable
              @click:close="formError = ''"
              class="mt-3"
            >
              {{ formError }}
            </v-alert>
          </v-form>
        </v-card-text>

        <v-card-actions class="px-6 pb-6">
          <v-spacer></v-spacer>
          <v-btn
            color="grey"
            variant="text"
            @click="closeUserDialog"
            :disabled="saveLoading"
          >
            Cancel
          </v-btn>
          <v-btn
            color="primary"
            variant="elevated"
            @click="saveUser"
            :loading="saveLoading"
            :disabled="!formValid"
          >
            {{ isEditMode ? 'Update' : 'Create' }}
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- Delete Confirmation Dialog -->
    <v-dialog v-model="deleteDialog" max-width="450px">
      <v-card>
        <v-card-title class="text-h5 bg-error text-white">
          <v-icon class="mr-2">mdi-alert-circle</v-icon>
          Confirm Delete
        </v-card-title>
        <v-card-text class="pt-6">
          <div class="text-center">
            <v-icon size="80" color="error">mdi-delete-alert</v-icon>
            <div class="text-h6 mt-4">Are you sure you want to delete?</div>
            <div class="text-subtitle-1 mt-2">
              <strong>{{ userToDelete?.name }}</strong>
            </div>
            <v-alert type="warning" variant="tonal" class="mt-4 text-left">
              This action cannot be undone. The user data will be permanently removed from the database.
            </v-alert>
          </div>
        </v-card-text>
        <v-card-actions class="px-6 pb-6">
          <v-spacer></v-spacer>
          <v-btn
            color="grey"
            variant="text"
            @click="closeDeleteDialog"
            :disabled="deleteLoading"
          >
            Cancel
          </v-btn>
          <v-btn
            color="error"
            variant="elevated"
            @click="deleteUser"
            :loading="deleteLoading"
          >
            Delete User
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- Bulk Delete Dialog -->
    <v-dialog v-model="bulkDeleteDialog" max-width="500px">
      <v-card>
        <v-card-title class="text-h5 bg-error text-white">
          <v-icon class="mr-2">mdi-delete-sweep</v-icon>
          Bulk Delete Confirmation
        </v-card-title>
        <v-card-text class="pt-6">
          <div class="text-center">
            <v-icon size="80" color="error">mdi-alert-octagon</v-icon>
            <div class="text-h6 mt-4">Delete {{ selectedUsers.length }} selected users?</div>
            <v-alert type="error" variant="tonal" class="mt-4 text-left">
              <strong>Warning:</strong> This will permanently delete {{ selectedUsers.length }} users from the database. This action cannot be undone.
            </v-alert>
          </div>
        </v-card-text>
        <v-card-actions class="px-6 pb-6">
          <v-spacer></v-spacer>
          <v-btn
            color="grey"
            variant="text"
            @click="closeBulkDeleteDialog"
            :disabled="bulkDeleteLoading"
          >
            Cancel
          </v-btn>
          <v-btn
            color="error"
            variant="elevated"
            @click="bulkDeleteUsers"
            :loading="bulkDeleteLoading"
          >
            Delete All
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- Snackbar for notifications -->
    <v-snackbar
      v-model="snackbar"
      :color="snackbarColor"
      :timeout="4000"
      location="top right"
      multi-line
    >
      <div class="d-flex align-center">
        <v-icon class="mr-3">
          {{ snackbarColor === 'success' ? 'mdi-check-circle' : 'mdi-alert-circle' }}
        </v-icon>
        <span>{{ snackbarText }}</span>
      </div>
      <template v-slot:actions>
        <v-btn
          variant="text"
          @click="snackbar = false"
          icon="mdi-close"
        ></v-btn>
      </template>
    </v-snackbar>
  </v-app>
</template>

<script setup>
import { ref, onMounted, computed, watch } from 'vue';
import axios from 'axios';

// Backend API base URL
const API_BASE = 'http://localhost:3000';

// Table configuration
const headers = [
  { title: 'User', value: 'name', sortable: true },
  { title: 'Location', value: 'location', sortable: false },
  { title: 'Phone', value: 'phone', sortable: true },
  { title: 'Actions', value: 'actions', sortable: false, align: 'center', width: '120' }
];

// Data state
const users = ref([]);
const selectedUsers = ref([]);
const search = ref('');
const filterCity = ref(null);
const filterCountry = ref(null);
const cities = ref([]);
const countries = ref([]);

// Statistics
const stats = ref({
  total: 0,
  topCities: [],
  topCountries: [],
  emailDomains: []
});

// Loading states
const tableLoading = ref(false);
const fetchLoading = ref(false);
const saveLoading = ref(false);
const deleteLoading = ref(false);
const bulkDeleteLoading = ref(false);

// Dialog state
const userDialog = ref(false);
const deleteDialog = ref(false);
const bulkDeleteDialog = ref(false);
const isEditMode = ref(false);
const editedUser = ref({});
const userToDelete = ref(null);

// Form validation
const userForm = ref(null);
const formValid = ref(false);
const formError = ref('');

// Validation rules
const rules = {
  required: value => !!value || 'This field is required',
  minLength: min => value => (value && value.length >= min) || `Minimum ${min} characters required`,
  email: value => {
    const pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return pattern.test(value) || 'Invalid email address';
  },
  phone: value => {
    if (!value) return true; // Optional field
    const pattern = /^[\d\s\-\+\(\)]+$/;
    return pattern.test(value) || 'Invalid phone number';
  }
};

// Snackbar state
const snackbar = ref(false);
const snackbarText = ref('');
const snackbarColor = ref('success');

// Computed property for filtered users
const filteredUsers = computed(() => {
  let filtered = users.value;

  if (filterCity.value) {
    filtered = filtered.filter(user => user.city === filterCity.value);
  }

  if (filterCountry.value) {
    filtered = filtered.filter(user => user.country === filterCountry.value);
  }

  return filtered;
});

// Watch for filter changes
watch([filterCity, filterCountry], () => {
  selectedUsers.value = [];
});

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
    selectedUsers.value = [];
  } catch (error) {
    console.error('Error fetching users:', error);
    showNotification('Failed to load users', 'error');
  } finally {
    tableLoading.value = false;
  }
};

// Function to get statistics
const getStats = async () => {
  try {
    const response = await axios.get(`${API_BASE}/api/users/stats`);
    stats.value = response.data.data;
  } catch (error) {
    console.error('Error fetching stats:', error);
  }
};

// Function to get filter options
const getFilterOptions = async () => {
  try {
    const [citiesRes, countriesRes] = await Promise.all([
      axios.get(`${API_BASE}/api/users/cities`),
      axios.get(`${API_BASE}/api/users/countries`)
    ]);
    cities.value = citiesRes.data.data;
    countries.value = countriesRes.data.data;
  } catch (error) {
    console.error('Error fetching filter options:', error);
  }
};

// Function to refresh stats
const refreshStats = async () => {
  await getStats();
  showNotification('Statistics refreshed', 'success');
};

// Function to fetch 1000 users from RandomUser API
const fetchUsersFromAPI = async () => {
  try {
    fetchLoading.value = true;
    const response = await axios.post(`${API_BASE}/api/users/fetch`);
    showNotification(response.data.message, 'success');
    await Promise.all([getAllUsers(), getStats(), getFilterOptions()]);
  } catch (error) {
    console.error('Error fetching users from API:', error);
    showNotification('Failed to fetch users from API', 'error');
  } finally {
    fetchLoading.value = false;
  }
};

// Function to open add dialog
const openAddDialog = () => {
  isEditMode.value = false;
  editedUser.value = {
    name: '',
    email: '',
    city: '',
    country: '',
    phone: ''
  };
  formError.value = '';
  userDialog.value = true;
};

// Function to open edit dialog
const openEditDialog = (user) => {
  isEditMode.value = true;
  editedUser.value = { ...user };
  formError.value = '';
  userDialog.value = true;
};

// Function to close user dialog
const closeUserDialog = () => {
  userDialog.value = false;
  editedUser.value = {};
  formError.value = '';
  if (userForm.value) {
    userForm.value.reset();
  }
};

// Function to save user (create or update)
const saveUser = async () => {
  if (!userForm.value) return;
  
  const { valid } = await userForm.value.validate();
  if (!valid) return;

  try {
    saveLoading.value = true;
    formError.value = '';

    if (isEditMode.value) {
      // Update existing user
      await axios.put(
        `${API_BASE}/api/users/${editedUser.value.uuid}`,
        {
          name: editedUser.value.name,
          email: editedUser.value.email,
          city: editedUser.value.city,
          country: editedUser.value.country,
          phone: editedUser.value.phone
        }
      );
      showNotification('User updated successfully', 'success');
    } else {
      // Create new user
      await axios.post(`${API_BASE}/api/users`, {
        name: editedUser.value.name,
        email: editedUser.value.email,
        city: editedUser.value.city,
        country: editedUser.value.country,
        phone: editedUser.value.phone
      });
      showNotification('User created successfully', 'success');
    }

    closeUserDialog();
    await Promise.all([getAllUsers(), getStats(), getFilterOptions()]);
  } catch (error) {
    console.error('Error saving user:', error);
    if (error.response?.data?.message) {
      formError.value = error.response.data.message;
    } else {
      showNotification('Failed to save user', 'error');
    }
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
    await Promise.all([getAllUsers(), getStats(), getFilterOptions()]);
  } catch (error) {
    console.error('Error deleting user:', error);
    showNotification('Failed to delete user', 'error');
  } finally {
    deleteLoading.value = false;
  }
};

// Function to open bulk delete dialog
const openBulkDeleteDialog = () => {
  bulkDeleteDialog.value = true;
};

// Function to close bulk delete dialog
const closeBulkDeleteDialog = () => {
  bulkDeleteDialog.value = false;
};

// Function to bulk delete users
const bulkDeleteUsers = async () => {
  try {
    bulkDeleteLoading.value = true;
    await axios.post(`${API_BASE}/api/users/bulk-delete`, {
      uuids: selectedUsers.value
    });
    showNotification(`Successfully deleted ${selectedUsers.value.length} users`, 'success');
    closeBulkDeleteDialog();
    await Promise.all([getAllUsers(), getStats(), getFilterOptions()]);
  } catch (error) {
    console.error('Error bulk deleting users:', error);
    showNotification('Failed to delete users', 'error');
  } finally {
    bulkDeleteLoading.value = false;
  }
};

// Function to export data
const exportData = (format) => {
  const dataToExport = filteredUsers.value;
  
  if (dataToExport.length === 0) {
    showNotification('No data to export', 'warning');
    return;
  }

  if (format === 'csv') {
    // Export as CSV
    const headers = ['Name', 'Email', 'City', 'Country', 'Phone'];
    const csvContent = [
      headers.join(','),
      ...dataToExport.map(user => 
        [user.name, user.email, user.city, user.country, user.phone]
          .map(field => `"${field}"`)
          .join(',')
      )
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `users_export_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    
    showNotification('Data exported as CSV', 'success');
  } else if (format === 'json') {
    // Export as JSON
    const jsonContent = JSON.stringify(dataToExport, null, 2);
    const blob = new Blob([jsonContent], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `users_export_${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
    
    showNotification('Data exported as JSON', 'success');
  }
};

// Load data when component mounts
onMounted(async () => {
  await Promise.all([getAllUsers(), getStats(), getFilterOptions()]);
});
</script>

<style scoped>
/* Custom styling for enhanced theme */
.v-toolbar-title {
  font-size: 1.5rem;
}

.v-card {
  border-radius: 12px;
}

.stat-card {
  transition: transform 0.2s, box-shadow 0.2s;
  border-radius: 12px;
}

.stat-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15) !important;
}

/* Chart styling */
.chart-container {
  padding: 16px 0;
}

.chart-bar-item {
  margin-bottom: 12px;
}

.chart-label {
  font-size: 0.875rem;
  font-weight: 500;
  margin-bottom: 4px;
  color: #424242;
}

.chart-bar-wrapper {
  position: relative;
  display: flex;
  align-items: center;
}

.chart-bar {
  height: 24px;
  background: linear-gradient(90deg, #E85D4A 0%, #ff8a75 100%);
  border-radius: 4px;
  transition: width 0.5s ease;
  min-width: 40px;
}

.chart-bar-secondary {
  background: linear-gradient(90deg, #4CAF50 0%, #81C784 100%);
}

.chart-value {
  margin-left: 8px;
  font-weight: 600;
  font-size: 0.875rem;
  color: #E85D4A;
}

/* Table header styling */
:deep(.v-data-table-header) {
  background-color: #f5f5f5;
  font-weight: 600;
}

/* Table row hover effect */
:deep(.v-data-table tbody tr:hover) {
  background-color: #fafafa !important;
}

/* Custom scrollbar */
:deep(.v-data-table__wrapper) {
  scrollbar-width: thin;
  scrollbar-color: #E85D4A #f5f5f5;
}

:deep(.v-data-table__wrapper::-webkit-scrollbar) {
  width: 8px;
  height: 8px;
}

:deep(.v-data-table__wrapper::-webkit-scrollbar-track) {
  background: #f5f5f5;
}

:deep(.v-data-table__wrapper::-webkit-scrollbar-thumb) {
  background: #E85D4A;
  border-radius: 4px;
}

:deep(.v-data-table__wrapper::-webkit-scrollbar-thumb:hover) {
  background: #d04d3a;
}

/* Dialog animations */
.v-dialog {
  border-radius: 12px;
}

/* Smooth transitions */
* {
  transition: all 0.2s ease;
}
</style>