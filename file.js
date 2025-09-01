const productName = document.getElementById('productName');
const productPrice = document.getElementById('productPrice');
const productCategory = document.getElementById('productCategory');
const productDescription = document.getElementById('productDescription');
const productImage = document.getElementById('productImage');
const addBtn = document.getElementById('addBtn');
const updateBtn = document.getElementById('updateBtn');
const resetBtn = document.getElementById('resetBtn');
const tableBody = document.getElementById('tableBody');
const productSearchInput = document.getElementById('productSearchInput');
const searchButton = document.getElementById('searchButton');
const categoryFilter = document.getElementById('categoryFilter');
const sortBy = document.getElementById('sortBy');
const productsCount = document.getElementById('productsCount');
const emptyState = document.getElementById('emptyState');
const imagePreview = document.getElementById('imagePreview');
const previewImg = document.getElementById('previewImg');
const removeImage = document.getElementById('removeImage');
const toastNotification = document.getElementById('toastNotification');

let productsData = [];
let currentIndex = 0;
let currentBase64Image = '';
let toast; // Bootstrap toast instance

document.addEventListener('DOMContentLoaded', function() {
    loadProductsFromStorage();
    displayProducts();
    initializeEventListeners();
    initializeBootstrapComponents();
});

function initializeBootstrapComponents() {
    toast = new bootstrap.Toast(toastNotification);
    
    const tooltipTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="tooltip"]'));
    tooltipTriggerList.map(function (tooltipTriggerEl) {
        return new bootstrap.Tooltip(tooltipTriggerEl);
    });
}

function initializeEventListeners() {
    addBtn.addEventListener('click', addProduct);
    
    updateBtn.addEventListener('click', updateProduct);
    
    resetBtn.addEventListener('click', resetForm);
    
    productSearchInput.addEventListener('input', searchProducts);
    searchButton.addEventListener('click', searchProducts);
    
    categoryFilter.addEventListener('change', searchProducts);
    
    sortBy.addEventListener('change', searchProducts);
    
    productImage.addEventListener('change', previewProductImage);
    
    removeImage.addEventListener('click', removeProductImage);
    
    const navLinks = document.querySelectorAll('.navbar .nav-link');
    navLinks.forEach(link => {
        link.addEventListener('click', function() {
            navLinks.forEach(l => l.classList.remove('active'));
            this.classList.add('active');
        });
    });
}

function previewProductImage(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    const validImageTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    if (!validImageTypes.includes(file.type)) {
        showToast('Invalid image format', 'Please select a valid image file (JPEG, PNG, GIF, WEBP)', 'error');
        productImage.value = '';
        return;
    }
    
    const maxSize = 2 * 1024 * 1024; 
    if (file.size > maxSize) {
        showToast('File too large', 'Please select an image less than 2MB in size', 'error');
        productImage.value = '';
        return;
    }
    
    const reader = new FileReader();
    reader.onload = function() {
        currentBase64Image = reader.result;
        previewImg.src = currentBase64Image;
        imagePreview.classList.remove('d-none');
    };
    reader.readAsDataURL(file);
}

function removeProductImage() {
    currentBase64Image = '';
    productImage.value = '';
    imagePreview.classList.add('d-none');
}

function addProduct() {
    if (!validateForm()) return;
    
    const product = {
        id: Date.now(),
        name: productName.value,
        price: productPrice.value,
        category: productCategory.value,
        description: productDescription.value,
        image: currentBase64Image
    };
    
    productsData.push(product);
    
    localStorage.setItem('products', JSON.stringify(productsData));
    
    displayProducts();
    resetForm();
    
    showToast('Success', 'Product added successfully', 'success');
    
    document.getElementById('productsList').scrollIntoView({ behavior: 'smooth' });
}

function updateProduct() {
    if (!validateForm()) return;
    
    productsData[currentIndex].name = productName.value;
    productsData[currentIndex].price = productPrice.value;
    productsData[currentIndex].category = productCategory.value;
    productsData[currentIndex].description = productDescription.value;
    
    if (currentBase64Image) {
        productsData[currentIndex].image = currentBase64Image;
    }
    
    localStorage.setItem('products', JSON.stringify(productsData));
    
    displayProducts();
    resetForm();
    
    showToast('Updated', 'Product updated successfully', 'success');
}

function deleteProduct(index) {
    if (!confirm('Are you sure you want to delete this product?')) return;
    
    productsData.splice(index, 1);
    displayProducts();
    localStorage.setItem('products', JSON.stringify(productsData));

}

function displayProducts() {
    if (productsData.length === 0) {
        emptyState.style.display = 'table-row';
    } else {
        emptyState.style.display = 'none';
    }
    
    productsCount.textContent = productsData.length;
    
    if (productSearchInput.value === '' && categoryFilter.value === '' && sortBy.value === '') {
        renderProductsTable(productsData);
    } else {
        searchProducts();
    }
}

function searchProducts() {
    const searchTerm = productSearchInput.value.toLowerCase();
    const selectedCategory = categoryFilter.value;
    const sortOption = sortBy.value;
    
    let filteredProducts = productsData.filter(product => {
        const matchesSearch = product.name.toLowerCase().includes(searchTerm) || 
        product.description.toLowerCase().includes(searchTerm);
        
        const matchesCategory = selectedCategory === '' || product.category === selectedCategory;
        
        return matchesSearch && matchesCategory;
    });
    
    // Sort products
    if (sortOption) {
        filteredProducts = sortProducts(filteredProducts, sortOption);
    }
    
    // Render filtered products
    renderProductsTable(filteredProducts);
    
    // Update UI based on results
    if (filteredProducts.length === 0 && productsData.length > 0) {
        // Show no results message
        tableBody.innerHTML = `
            <tr>
                <td colspan="8" class="text-center py-4">
                    <div class="empty-state">
                        <i class="fas fa-search fa-3x mb-3 text-muted"></i>
                        <h5 class="text-muted">No matching products found</h5>
                        <p class="text-muted">Try adjusting your search or filter criteria</p>
                        <button class="btn btn-sm btn-outline-primary" onclick="resetFilters()">
                            <i class="fas fa-undo me-1"></i> Reset Filters
                        </button>
                    </div>
                </td>
            </tr>
        `;
    }
}

// Reset search filters
function resetFilters() {
    productSearchInput.value = '';
    categoryFilter.value = '';
    sortBy.value = '';
    displayProducts();
}

// Sort products based on selected option
function sortProducts(products, sortOption) {
    switch (sortOption) {
        case 'nameAsc':
            return [...products].sort((a, b) => a.name.localeCompare(b.name));
        case 'nameDesc':
            return [...products].sort((a, b) => b.name.localeCompare(a.name));
        case 'priceAsc':
            return [...products].sort((a, b) => parseFloat(a.price) - parseFloat(b.price));
        case 'priceDesc':
            return [...products].sort((a, b) => parseFloat(b.price) - parseFloat(a.price));
        default:
            return products;
    }
}

// Render products in the table
function renderProductsTable(products) {
    let html = '';
    
    if (products.length === 0) {
        // إذا لم توجد منتجات، عرض رسالة
        console.log("لا توجد منتجات لعرضها");
        return;
    }
    
    console.log("عرض المنتجات:", products.length);
    
    products.forEach((product, index) => {
        html += `
            <tr>
                <td class="ps-3">${index + 1}</td>
                <td>${product.name || product.productName || ''}</td>
                <td><span class="badge bg-success rounded-pill px-3 py-2">$${parseFloat(product.price || product.productPrice || 0).toFixed(2)}</span></td>
                <td><span class="badge bg-primary rounded-pill px-3 py-2">${product.category || product.productCategory || ''}</span></td>
                <td>${(product.description || product.productDescription || '').length > 30 ? (product.description || product.productDescription || '').substring(0, 30) + '...' : (product.description || product.productDescription || '')}</td>
                <td>
                    ${product.image || product.productImage ? 
                        `<img src="${product.image || (imageDataStore && imageDataStore[product.productImage]) || product.productImage}" class="img-thumbnail" style="height: 50px; width: 50px; object-fit: cover; cursor: pointer" 
                        onerror="this.src='https://via.placeholder.com/50?text=Error'" data-bs-toggle="tooltip" title="انقر لعرض الصورة كاملة" onclick="showFullImage('${product.image || (imageDataStore && imageDataStore[product.productImage]) || product.productImage}', '${product.name || product.productName || ''}')">` : 
                        '<span class="text-muted"><i class="fas fa-image"></i> لا توجد صورة</span>'}
                </td>
                <td class="text-center">
                    <button onclick="getProductInfo(${productsData.indexOf(product)})" class="btn btn-sm btn-warning">
                        <i class="fas fa-edit"></i>
                    </button>
                </td>
                <td class="text-center">
                    <button onclick="deleteProduct(${productsData.indexOf(product)})" class="btn btn-sm btn-danger">
                        <i class="fas fa-trash-alt"></i>
                    </button>
                </td>
            </tr>
        `;
    });
    
    tableBody.innerHTML = html;
    
    // إعادة تهيئة tooltips للمحتوى الديناميكي
    const tooltipTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="tooltip"]'));
    tooltipTriggerList.map(function (tooltipTriggerEl) {
        return new bootstrap.Tooltip(tooltipTriggerEl);
    });
}

// Show full image in modal
function showFullImage(imageSrc, productName) {
    // Create modal dynamically
    const modalHtml = `
        <div class="modal fade" id="imageModal" tabindex="-1" aria-hidden="true">
            <div class="modal-dialog modal-dialog-centered modal-lg">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title">${productName}</h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                    </div>
                    <div class="modal-body text-center">
                        <img src="${imageSrc}" class="img-fluid rounded" alt="${productName}">
                    </div>
                </div>
            </div>
        </div>
    `;
    
    // Add modal to body
    document.body.insertAdjacentHTML('beforeend', modalHtml);
    
    // Show modal
    const imageModal = new bootstrap.Modal(document.getElementById('imageModal'));
    imageModal.show();
    
    // Clean up modal after hide
    document.getElementById('imageModal').addEventListener('hidden.bs.modal', function() {
        document.getElementById('imageModal').remove();
    });
}

// Get product info for editing
function getProductInfo(index) {
    currentIndex = index;
    const product = productsData[index];
    
    // Fill form with product info
    productName.value = product.name;
    productPrice.value = product.price;
    productCategory.value = product.category;
    productDescription.value = product.description;
    
    // Show image preview if available
    if (product.image) {
        currentBase64Image = product.image;
        previewImg.src = product.image;
        imagePreview.classList.remove('d-none');
    } else {
        imagePreview.classList.add('d-none');
    }
    
    // Show update button and hide add button
    addBtn.style.display = 'none';
    updateBtn.style.display = 'inline-block';
    
    // Scroll to form
    document.getElementById('productForm').scrollIntoView({ behavior: 'smooth' });
}

// Reset form to initial state
function resetForm() {
    // Clear form inputs
    productName.value = '';
    productPrice.value = '';
    productCategory.value = '';
    productDescription.value = '';
    productImage.value = '';
    
    // Reset image preview
    currentBase64Image = '';
    imagePreview.classList.add('d-none');
    
    // Show add button and hide update button
    addBtn.style.display = 'inline-block';
    updateBtn.style.display = 'none';
}

// Form validation
function validateForm() {
    // Check for required fields
    if (productName.value === '') {
        showToast('Validation Error', 'Please enter the product name', 'error');
        productName.focus();
        return false;
    }
    
    if (productPrice.value === '') {
        showToast('Validation Error', 'Please enter the product price', 'error');
        productPrice.focus();
        return false;
    }
    
    if (parseFloat(productPrice.value) <= 0) {
        showToast('Validation Error', 'Product price must be greater than zero', 'error');
        productPrice.focus();
        return false;
    }
    
    if (productCategory.value === '') {
        showToast('Validation Error', 'Please enter the product category', 'error');
        productCategory.focus();
        return false;
    }
    
    if (productDescription.value === '') {
        showToast('Validation Error', 'Please enter the product description', 'error');
        productDescription.focus();
        return false;
    }
    
    return true;
}

// Load products from local storage
function loadProductsFromStorage() {
    const storedProducts = localStorage.getItem('products');
    if (storedProducts) {
        try {
            productsData = JSON.parse(storedProducts);
            
            // تحويل البيانات القديمة إلى النموذج الجديد إذا لزم الأمر
            productsData = productsData.map(product => {
                // إذا كان المنتج بالشكل القديم (يستخدم productName بدلا من name)
                if (product.productName && !product.name) {
                    return {
                        id: product.id || Date.now(),
                        name: product.productName,
                        price: product.productPrice,
                        category: product.productCategory,
                        description: product.productDescription,
                        image: product.productImage ? (imageDataStore && imageDataStore[product.productImage] ? imageDataStore[product.productImage] : product.productImage) : ''
                    };
                }
                // إذا كان المنتج بالفعل بالشكل الجديد
                return product;
            });
            
            console.log("تم تحميل المنتجات:", productsData.length);
        } catch (error) {
            console.error("خطأ في تحميل المنتجات:", error);
            productsData = [];
        }
    } else {
        console.log("لا توجد منتجات مخزنة");
    }
}

// Show toast notification
function showToast(title, message, type = 'info') {
    // Set toast icon based on type
    const iconClass = {
        'success': 'fas fa-check-circle text-success',
        'error': 'fas fa-exclamation-circle text-danger',
        'info': 'fas fa-info-circle text-info',
        'warning': 'fas fa-exclamation-triangle text-warning'
    };
    
    // Update toast content
    document.getElementById('toastTitle').textContent = title;
    document.getElementById('toastMessage').textContent = message;
    document.getElementById('toastIcon').className = iconClass[type];
    
    // Show toast
    toast.show();
}

// Export products to CSV
function exportToCSV() {
    if (productsData.length === 0) {
        showToast('Export Error', 'No products to export', 'error');
        return;
    }
    
    // Create CSV header
    let csv = 'Name,Price,Category,Description\n';
    
    // Add product data
    productsData.forEach(product => {
        // Escape commas and quotes in text fields
        const name = `"${product.name.replace(/"/g, '""')}"`;
        const description = `"${product.description.replace(/"/g, '""')}"`;
        const category = `"${product.category.replace(/"/g, '""')}"`;
        
        csv += `${name},${product.price},${category},${description}\n`;
    });
    
    // Create download link
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', 'products.csv');
    link.style.display = 'none';
    
    // Trigger download
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    showToast('Export Complete', `${productsData.length} products exported to CSV`, 'success');
}

// Import products from CSV
function importFromCSV(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    // Check file type
    if (file.type !== 'text/csv' && !file.name.endsWith('.csv')) {
        showToast('Import Error', 'Please select a valid CSV file', 'error');
        return;
    }
    
    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            const content = e.target.result;
            const lines = content.split('\n');
            
            // Skip header
            if (lines.length < 2) {
                showToast('Import Error', 'CSV file is empty or invalid', 'error');
                return;
            }
            
            // Parse each line
            const importedProducts = [];
            for (let i = 1; i < lines.length; i++) {
                if (!lines[i].trim()) continue;
                
                // Handle quoted fields with commas
                const regex = /(?:^|,)(?:"([^"]*(?:""[^"]*)*)"|([^,]*))/g;
                const fields = [];
                let match;
                
                while ((match = regex.exec(lines[i]))) {
                    fields.push(match[1] ? match[1].replace(/""/g, '"') : match[2]);
                }
                
                if (fields.length >= 4) {
                    importedProducts.push({
                        id: Date.now() + i,
                        name: fields[0],
                        price: fields[1],
                        category: fields[2],
                        description: fields[3],
                        image: ''
                    });
                }
            }
            
            // Add imported products
            if (importedProducts.length > 0) {
                productsData = [...productsData, ...importedProducts];
                localStorage.setItem('products', JSON.stringify(productsData));
                displayProducts();
                showToast('Import Complete', `${importedProducts.length} products imported successfully`, 'success');
            } else {
                showToast('Import Error', 'No valid products found in CSV', 'error');
            }
            
        } catch (error) {
            showToast('Import Error', 'Failed to parse CSV file', 'error');
            console.error(error);
        }
    };
    
    reader.readAsText(file);
}