<template>
    <div class="order-register">
        <!-- Phần header -->
        <div class="header-section">
            <div class="header-left">
                <h2 class="section-title">📝 Đăng ký đơn hàng</h2>
            </div>
            <div class="header-right">
                <Outbutton @close="$emit('back-to-list')" />
            </div>
        </div>

        <div class="actions-container">
            <!-- Khu vực tìm kiếm -->
            <div class="search-section">
                <!-- Ẩn thanh tìm kiếm cũ -->
                <!-- <div class="search-container">
                    <input v-model="searchQuery" @keyup.enter="searchProducts" type="text" placeholder="Nhập tên nguyên liệu"
                        class="search-input" />
                    <button @click="searchProducts" class="search-btn">Tìm kiếm</button>
                </div> -->
            </div>
            <div class="right-actions">
                <!-- <button class="recent-order-btn" @click="loadRecentOrder">
                    📋 Tải đơn hàng gần đây
                </button> -->
                <button @click="isMaterialModalVisible = true" class="search-btn">🔍 &nbsp;&nbsp;Tìm kiếm nguyên liệu</button>
                <button class="recent-order-btn" @click="loadOrderTemplate">
                    📄&nbsp;&nbsp; Tải mẫu đơn hàng
                </button>
            </div>
        </div>

        <!-- Bảng danh sách đơn hàng -->
        <div class="table-section">
            <div class="table-header">
                <span class="total-info">Tổng {{ orderList.length }} mục</span>
                <span class="total-amount">Tổng tiền: {{ formatPrice(totalAmount) }}₫</span>
            </div>

            <div class="product-table">
                <div class="product-table-header">
                    <div class="col col-no">No.</div>
                    <div class="col col-code">Mã nguyên liệu</div>
                    <div class="col col-name">Tên nguyên liệu</div>
                    <div class="col col-price">Đơn giá</div>
                    <div class="col col-quantity">Số lượng</div>
                    <div class="col col-unit">Đơn vị</div>
                    <!-- <div class="col col-spec">Quy cách</div> -->
                    <div class="col col-group">Phân loại</div>
                    <div class="col col-type">Phân nhóm</div>
                    <div class="col col-attr">Thuộc tính</div>
                    <div class="col col-amount">Thành tiền</div>
                    <div class="col col-supplier">Nhà cung cấp</div>
                    <div class="col col-delete">Xóa</div>
                </div>
                <div class="product-table-body">
                    <div v-if="orderList.length === 0" class="empty-message">
                        Vui lòng tìm kiếm và thêm nguyên liệu cần đặt hàng
                    </div>
                    <div v-for="(item, index) in orderList" :key="item.id" class="product-row">
                        <div class="col col-no">{{ index + 1 }}</div>
                        <div class="col col-code">{{ item.code }}</div>
                        <div class="col col-name">{{ item.name }}</div>
                        <div class="col col-price">{{ formatPrice(item.sale_price) }}</div>
                        <div class="col col-quantity">
                            <input v-model.number="item.quantity" @input="updateAmount(item)" type="number" min="1"
                                class="quantity-input" />
                        </div>
                        <div class="col col-unit">{{ item.unit }}</div>
                        <!-- <div class="col col-spec">{{ item.spec }}</div> -->
                        <div class="col col-group"><span :class="getTagClass('group')">{{ getProductGroupName(item.productGroupId) }}</span></div>
                        <div class="col col-type"><span :class="getTagClass('type')">{{ getProductTypeName(item.productTypeId) }}</span></div>
                        <div class="col col-attr"><span :class="getTagClass('attr')">{{ getProductAttributeName(item.productAttributeId) }}</span></div>
                        <div class="col col-amount">{{ formatPrice(item.totalAmount) }}</div>
                        <div class="col col-supplier">{{ item.supplierName }}</div>
                        <div class="col col-delete">
                            <button @click="removeFromOrderList(index)" class="remove-btn">
                                ❌
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <!-- Nút đăng ký đơn hàng -->
        <div class="action-section">
            <button @click="openConfirmModal" :disabled="orderList.length === 0 || isSubmitting" class="submit-btn">
                {{ isSubmitting ? 'Đang đăng ký...' : 'Đăng ký đơn hàng' }}
            </button>
        </div>

        <!-- Modal xác nhận đăng ký đơn hàng (thiết kế lại) -->
        <div v-if="isConfirmModalVisible" class="modal-overlay" @click.self="closeConfirmModal">
            <div class="modal-content confirm-modal">
                <div class="modal-header-confirm">
                    <span class="modal-icon">🛒</span>
                    <span class="modal-title-confirm">Đăng ký đơn hàng</span>
                    <button class="modal-close-btn" @click="closeConfirmModal">&times;</button>
                </div>
                <div class="modal-message-box">
                    <span>Bạn có muốn đăng ký đơn hàng này?</span>
                </div>
                <div class="modal-actions-confirm">
                    <button class="btn-cancel" @click="closeConfirmModal">Hủy</button>
                    <button class="btn-confirm" @click="confirmSubmitOrder">Xác nhận</button>
                </div>
            </div>
        </div>

        <!-- Overlay đang tải -->
        <div v-if="isLoading" class="loading-overlay">
            <div class="loading-spinner"></div>
        </div>

        <!-- Modal mẫu đơn hàng -->
        <OrderTemplateModal 
            :isVisible="isTemplateModalVisible" 
            @close="isTemplateModalVisible = false"
            @select-template="handleSelectTemplate"
        />
        <!-- Modal chọn nguyên liệu -->
        <MaterialSelectModal
            v-if="isMaterialModalVisible"
            :products="allProducts"
            :visible="isMaterialModalVisible"
            @close="isMaterialModalVisible = false"
            @register="(products) => { products.forEach(addToOrderList); isMaterialModalVisible = false; }"
        />
    </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useAuthStore } from "@/stores/auth.js"
import Outbutton from './button/Outbutton.vue'
import OrderTemplateModal from './OrderTemplateModal.vue'
import MaterialSelectModal from './MaterialSelectModal.vue'
import api from "@/lib/api"
import { useToast } from "@/composables/useToast"

const emit = defineEmits(['back-to-list'])
const auth = useAuthStore()
const toast = useToast();

// Quản lý trạng thái
const searchQuery = ref('')
const searchResults = ref([])
const orderList = ref([])
const isLoading = ref(false)
const isSubmitting = ref(false)
const isTemplateModalVisible = ref(false)
const isConfirmModalVisible = ref(false)
const isMaterialModalVisible = ref(false)
const allProducts = ref([]) // Thêm danh sách toàn bộ nguyên liệu

// Bộ đếm thời gian cho tìm kiếm debounce
let searchTimer = null

// Tải toàn bộ danh sách nguyên liệu (onMounted)
onMounted(async () => {
    try {
        const res = await api.get('/api/franchise/products/list')
        allProducts.value = res.data.filter(product => product.isActive)
    } catch (e) {
        toast.error('Không thể tải danh sách nguyên liệu.')
    }
    document.addEventListener('click', (e) => {
        if (!e.target.closest('.search-section')) {
            searchResults.value = []
        }
    })
})

// Tìm kiếm nguyên liệu (đã sửa)
const searchProducts = () => {
    if (!searchQuery.value.trim()) {
        // Nếu không có từ khóa tìm kiếm, hiển thị toàn bộ danh sách
        searchResults.value = allProducts.value
    } else {
        // Nếu có từ khóa, lọc theo tên hoặc mã
        const q = searchQuery.value.trim().toLowerCase()
        searchResults.value = allProducts.value.filter(
            p =>
                (p.name && p.name.toLowerCase().includes(q)) ||
                (p.code && p.code.toLowerCase().includes(q))
        )
    }
}

// Thêm vào danh sách đơn hàng (đã sửa: cập nhật số lượng)
const addToOrderList = (product) => {
    // Kiểm tra sản phẩm đã tồn tại trong danh sách chưa
    const existingItem = orderList.value.find(item => item.id === product.id)
    if (existingItem) {
        existingItem.quantity += product.quantity || 1
        updateAmount(existingItem)
        toast.error('Sản phẩm đã được thêm. Đã tăng số lượng.')
    } else {
        const orderItem = {
            ...product,
            quantity: product.quantity || 1,
            totalAmount: product.sale_price * (product.quantity || 1)
        }
        orderList.value.push(orderItem)
    }
}

// Xóa khỏi danh sách đơn hàng
const removeFromOrderList = (index) => {
    orderList.value.splice(index, 1)
}

// Cập nhật thành tiền
const updateAmount = (item) => {
    item.totalAmount = item.sale_price * item.quantity
}

// Tính tổng tiền
const totalAmount = computed(() => {
    return orderList.value.reduce((sum, item) => sum + item.totalAmount, 0)
})

// Đăng ký đơn hàng
const submitOrder = async () => {
    if (orderList.value.length === 0) {
        toast.error('Vui lòng thêm sản phẩm cần đặt hàng.')
        return
    }

    if (orderList.value.some(item => !item.id)) {
        toast.error('Có sản phẩm không hợp lệ trong danh sách đơn hàng. Vui lòng thử lại.');
        return;
    }

    if (!auth.franchiseId) {
        toast.error('Không tìm thấy thông tin cửa hàng.')
        return
    }

    isSubmitting.value = true
    try {
        const orderData = {
            franchiseId: auth.franchiseId,
            materials: orderList.value.map(item => ({
                productId: item.id,
                quantity: item.quantity
            }))
        }

        await api.post('/api/franchise/orders', orderData)
        toast.success('Đơn hàng đã được đăng ký thành công.')

        // Đặt lại danh sách đơn hàng
        orderList.value = []
        emit('back-to-list')

    } catch (error) {
        console.error('Lỗi đăng ký đơn hàng:', error)
        toast.error('Không thể đăng ký đơn hàng. Vui lòng thử lại.')
    } finally {
        isSubmitting.value = false
    }
}

// Tải đơn hàng gần đây (tạm thời)
const loadRecentOrder = () => {
    toast.error('Tính năng tải đơn hàng gần đây đang được phát triển.')
}

const loadOrderTemplate = () => {
    isTemplateModalVisible.value = true;
}

const handleSelectTemplate = async (templateId) => {
    isTemplateModalVisible.value = false;
    isLoading.value = true;
    try {
        const res = await api.get(`/api/franchise/orders/templates/${templateId}`);
        const templateProducts = res.data.products;

        const productPromises = templateProducts.map(async (p) => {
            try {
                const searchRes = await api.get(`/api/franchise/products/name/${encodeURIComponent(p.name)}`);
                const matchedProduct = searchRes.data.find(sp => sp.code === p.code);
                
                if (matchedProduct) {
                    return {
                        ...matchedProduct,
                        quantity: p.quantity,
                        totalAmount: matchedProduct.sale_price * p.quantity,
                    };
                }
                return null;
            } catch (searchError) {
                console.error(`Lỗi lấy thông tin chi tiết cho sản phẩm ${p.name}:`, searchError);
                return null;
            }
        });

        const fullProductDetails = (await Promise.all(productPromises)).filter(p => p !== null);

        if (fullProductDetails.length !== templateProducts.length) {
            toast.error('Không thể tải một số thông tin nguyên liệu. Vui lòng kiểm tra danh sách.');
        }

        orderList.value = fullProductDetails;
        toast.success('Đã tải mẫu thành công. Vui lòng kiểm tra danh sách đơn hàng.');

    } catch (error) {
        console.error(`Không thể lấy thông tin chi tiết mẫu có ID ${templateId}:`, error);
        toast.error('Không thể tải thông tin chi tiết mẫu đơn hàng.');
    } finally {
        isLoading.value = false;
    }
}

// Định dạng giá
const formatPrice = (price) => {
    return new Intl.NumberFormat('vi-VN').format(price)
}

// Dữ liệu phân loại tạm thời (thực tế nên lấy từ API)
const getProductGroupName = (id) => {
    const groups = { 1: 'Nhiệt độ thường', 2: 'Lạnh', 3: 'Đông lạnh', 4: 'Khác' }
    return groups[id] || 'Khác'
}

const getProductTypeName = (id) => {
    const types = { 1: 'Nguyên liệu thô', 2: 'Sản phẩm', 3: 'Đồ lưu trữ', 4: 'Vật dụng tiêu hao', 5: 'Thiết bị tiêu hao', 6: 'Quà tặng', 7: 'Khác' }
    return types[id] || 'Khác'
}

const getProductAttributeName = (id) => {
    const attributes = { 1: 'Thực phẩm tươi', 2: 'Thực phẩm đóng gói', 3: 'Phi thực phẩm' }
    return attributes[id] || 'Khác'
}

const getTagClass = (category) => {
    const baseClass = 'product-tag';
    const categoryMap = {
        'group': 'tag-blue',
        'type': 'tag-purple',
        'attr': 'tag-green'
    };
    return `${baseClass} ${categoryMap[category] || ''}`;
}

const openConfirmModal = () => { isConfirmModalVisible.value = true; };
const closeConfirmModal = () => { isConfirmModalVisible.value = false; };
const confirmSubmitOrder = async () => {
    closeConfirmModal();
    await submitOrder();
};
</script>

<style scoped>
.order-register {
    padding: 24px;
    background: #fff;
    border-radius: 8px;
    position: relative;
}

.header-section {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 24px;
    padding-bottom: 16px;
    border-bottom: 2px solid #f8f9fa;
}

.section-title {
    margin: 0;
    /* margin: -50px 0 0 -20px; */
    color: #212529;
    font-size: 18px;
    font-weight: 600;
}

.header-right {
    display: flex;
    gap: 15px;
}

.list-btn {
    background: #f8f9fa;
    color: #212529;
    border: 1px solid #dee2e6;
    padding: 6px 13px;
    border-radius: 6px;
    cursor: pointer;
    font-size: 13px;
    font-weight: 500;
    transition: background-color 0.2s;
}

.list-btn:hover {
    background: #e9ecef;
}

.actions-container {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin-bottom: 24px;
}

.right-actions {
    display: flex;
    gap: 8px;
}

.recent-order-btn {
    padding: 7px 13px;
    border-radius: 6px;
    border: 1px solid #e0e0e0;
    background: #fff;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
    transition: background 0.15s, color 0.15s, border 0.15s;
    display: flex;
    align-items: center;
    gap: 5px;
    color: #1976d2;
    border-color: #bbdefb;
}

.recent-order-btn:hover {
    background: #f5faff;
}

.search-section {
    position: relative;
    /* margin-bottom: 24px; */ /* đã chuyển vào actions-container */
}

.search-container {
    display: flex;
    gap: 8px;
    max-width: 400px;
}

.search-bar input {
    flex: 1;
    padding: 8px 25px;
    border: 1px solid #ddd;
    border-radius: 6px;
    font-size: 14px;
}

.search-input:focus {
    outline: none;
    border-color: #4066fa;
    box-shadow: 0 0 0 2px rgba(64, 102, 250, 0.1);
}

.search-btn {
    padding: 7px 13px;
    border-radius: 6px;
    border: 1px solid #e0e0e0;
    background: #fff;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
    transition: background 0.15s, color 0.15s, border 0.15s;
    display: flex;
    align-items: center;
    gap: 5px;
    color: #1976d2;
    border-color: #bbdefb;
}

.search-btn:hover {
    background: #f5faff;
}

.search-results {
    position: absolute;
    top: 100%;
    left: 0;
    right: 0;
    max-width: 400px;
    background: white;
    border: 1px solid #ddd;
    border-radius: 6px;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
    z-index: 1000;
    max-height: 300px;
    overflow-y: auto;
}

.search-result-item {
    padding: 12px;
    border-bottom: 1px solid #f1f3f4;
    cursor: pointer;
    display: flex;
    justify-content: space-between;
    align-items: center;
    transition: background-color 0.2s;
}

.search-result-item:hover {
    background: #f8f9fa;
}

.search-result-item:last-child {
    border-bottom: none;
}

.product-info {
    display: flex;
    flex-direction: column;
    gap: 4px;
}

.product-code {
    font-size: 12px;
    color: #6c757d;
    font-family: monospace;
}

.product-name {
    font-size: 14px;
    font-weight: 500;
    color: #212529;
}

.product-spec {
    font-size: 12px;
    color: #6c757d;
}

.product-price {
    font-size: 14px;
    font-weight: 600;
    color: #4066fa;
}

.table-section {
    margin-bottom: 24px;
}

.table-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 12px;
    padding: 0 4px;
}

.total-info {
    font-size: 14px;
    color: #6c757d;
}

.total-amount {
    font-size: 15px;
    font-weight: 700;
    color: #4066fa;
}

.product-table {
    border: 1px solid #eef0f4;
    border-radius: 8px;
    overflow: hidden;
}

.product-table-header, .product-row {
    display: flex;
    align-items: center;
    padding: 0 16px;
}

.product-table-header {
    background: #f8f9fa;
    color: #495057;
    font-size: 13px;
    font-weight: 500;
    height: 48px;
    border-bottom: 1px solid #eef0f4;
}

.product-table-body .product-row {
    border-bottom: 1px solid #eef0f4;
}

.product-table-body .product-row:last-child {
    border-bottom: none;
}

.product-row {
    height: 64px;
    font-size: 14px;
    background: #fff;
}

.product-row:hover {
    background: #f8f9fa;
}

.col {
    text-align: center;
    padding: 0 8px;
    white-space: nowrap;
}

.col-no       { flex-basis: 4%; text-align: left;}
.col-code     { flex-basis: 8%; }
.col-name     { flex-basis: 15%; }
.col-price    { flex-basis: 8%; text-align: center;}
.col-quantity { flex-basis: 9%; text-align: center;}
.col-unit     { flex-basis: 9%; text-align: center;}
/* .col-spec     { flex-basis: 8%; } */
.col-group    { flex-basis: 9%; text-align: center;}
.col-type     { flex-basis: 9%; text-align: center;}
.col-attr     { flex-basis: 9%; text-align: center;}
.col-amount   { flex-basis: 10%; font-weight: 500; }
.col-supplier { flex-basis: 10%; }
.col-delete   { flex-basis: 6%; }

.product-tag {
    display: inline-block;
    padding: 4px 12px;
    border-radius: 16px;
    font-size: 12px;
    font-weight: 500;
}

.tag-blue { background-color: #e6f0ff; color: #4066fa; }
.tag-purple { background-color: #f3e8ff; color: #9333ea; }
.tag-green { background-color: #e6f9ed; color: #16a34a; }

.empty-message {
    text-align: center;
    color: #6c757d;
    padding: 40px;
}

.quantity-input {
    width: 60px;
    padding: 4px 8px;
    border: 1px solid #ddd;
    border-radius: 4px;
    text-align: center;
}

.quantity-input:focus {
    outline: none;
    border-color: #4066fa;
}

.remove-btn {
    background: none;
    border: none;
    cursor: pointer;
    font-size: 16px;
    padding: 4px;
    border-radius: 4px;
    transition: background-color 0.2s;
}

.remove-btn:hover {
    background: #f8f9fa;
}

.action-section {
    display: flex;
    justify-content: center;
    padding-top: 24px;
    border-top: 1px solid #e9ecef;
}

.submit-btn {
    background: #4066fa;
    color: white;
    border: none;
    padding: 8px 20px;
    border-radius: 6px;
    cursor: pointer;
    font-size: 14px;
    font-weight: 600;
    transition: background-color 0.2s;
}

.submit-btn:hover:not(:disabled) {
    background: #3553cc;
}

.submit-btn:disabled {
    background: #6c757d;
    cursor: not-allowed;
}

.loading-overlay {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(255, 255, 255, 0.8);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1000;
}

.loading-spinner {
    width: 40px;
    height: 40px;
    border: 3px solid #f3f3f3;
    border-top: 3px solid #4066fa;
    border-radius: 50%;
    animation: spin 1s linear infinite;
}

@keyframes spin {
    0% {
        transform: rotate(0deg);
    }

    100% {
        transform: rotate(360deg);
    }
}

@media (max-width: 1200px) {
    .order-table {
        font-size: 12px;
    }

    .order-table th,
    .order-table td {
        padding: 8px 4px;
    }
}

/* Xóa hoặc comment các style cho bảng cũ */
.table-container, .order-table {
    display: none;
}

.modal-overlay {
    position: fixed;
    top: 0;
    left: 0;
    width: 100vw;
    height: 100vh;
    background: rgba(0,0,0,0.18);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 2000;
}

.modal-content.confirm-modal {
    background: #fff;
    border-radius: 16px;
    padding: 0 0 18px 0;
    min-width: 330px;
    box-shadow: 0 4px 24px rgba(0,0,0,0.13);
    display: flex;
    flex-direction: column;
    align-items: center;
    position: relative;
}

.modal-header-confirm {
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: flex-start;
    gap: 8px;
    padding: 22px 18px 0 18px;
    position: relative;
}

.modal-icon {
    font-size: 1.4rem;
    color: #4066fa;
    margin-right: 4px;
}

.modal-title-confirm {
    font-size: 1rem;
    font-weight: 700;
    color: #4066fa;
}

.modal-close-btn {
    position: absolute;
    right: 24px;
    top: 28px;
    background: none;
    border: none;
    font-size: 1.7rem;
    color: #888;
    cursor: pointer;
    padding: 0;
    line-height: 1;
}

/* Thông báo bên trong modal */
.modal-message-box {
    background: #eaf3ff;
    color: #234;
    border-radius: 10px;
    padding: 16px 12px;
    margin: 18px 18px 0 18px;
    font-size: 0.9rem;
    text-align: center;
    width: calc(100% - 36px);
}

.modal-actions-confirm {
    display: flex;
    gap: 12px;
    justify-content: flex-end;
    margin-top: 24px;
    width: 100%;
    padding-right: 18px;
}

.btn-cancel {
    background: #f5f5f5;
    color: #333;
    border: none;
    border-radius: 10px;
    padding: 8px 22px;
    font-size: 0.8rem;
    font-weight: 500;
    cursor: pointer;
    transition: background 0.2s;
}

.btn-cancel:hover {
    background: #e0e0e0;
}

.btn-confirm {
    background: #4066fa;
    color: #fff;
    border: none;
    border-radius: 10px;
    padding: 8px 22px;
    font-size: 0.8rem;
    font-weight: 700;
    cursor: pointer;
    transition: background 0.2s;
}

.btn-confirm:hover {
    background: #2746b6;
}
</style>