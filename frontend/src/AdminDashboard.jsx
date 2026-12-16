// src/AdminDashboard.jsx
import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from './hooks/useAuth.js';
import { useDemo } from './hooks/useDemo.js';
import { apiClient, getAuthConfig } from './lib/api.js';
import { matchesVietnameseSearch } from './lib/vietnamese.js';
import { formatVnd } from './lib/catalog.js';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import SimpleLayout from './layouts/SimpleLayout.jsx';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ToastContainer } from './Toast.jsx';
import {
  AlertCircle,
  Loader2,
  Plus,
  Edit2,
  Trash2,
  ChevronDown,
  FlaskConical,
  ArrowLeft,
} from 'lucide-react';

export default function AdminDashboard() {
  const { user, token, isAuthenticated } = useAuth();
  const { isDemoMode, isPublicDemo, canExitDemo, disableDemoMode } = useDemo();
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [toasts, setToasts] = useState([]);
  const [expandedOrder, setExpandedOrder] = useState(null);
  const [expandedCategory, setExpandedCategory] = useState(null);
  const [searchFeatured, setSearchFeatured] = useState('');

  // Form states
  const [newCategory, setNewCategory] = useState('');
  const [editingCategory, setEditingCategory] = useState(null);
  const [newProduct, setNewProduct] = useState({
    name: '',
    price: '',
    unit: '',
    category: '',
  });
  const [editingProduct, setEditingProduct] = useState(null);

  const showToast = useCallback((type, message) => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, type, message }]);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiClient.get('/orders/all', getAuthConfig(token));
      setOrders(res.data.orders || []);
    } catch {
      showToast('error', 'Lỗi khi tải đơn hàng');
    } finally {
      setLoading(false);
    }
  }, [token, showToast]);

  const fetchCategories = useCallback(async () => {
    try {
      const res = await apiClient.get('/categories');
      setCategories(res.data || []);
    } catch (err) {
      console.error('Lỗi khi tải danh mục:', err);
    }
  }, []);

  const fetchProducts = useCallback(async () => {
    try {
      const res = await apiClient.get('/products');
      setProducts(res.data || []);
    } catch (err) {
      console.error('Lỗi khi tải sản phẩm:', err);
    }
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.add('dark');

    return () => {
      const theme = localStorage.getItem('theme');
      if (theme !== 'dark') {
        root.classList.remove('dark');
      }
    };
  }, []);

  useEffect(() => {
    const loadAllData = async () => {
      if (isAuthenticated && user?.username === 'admin' && !isDemoMode) {
        setLoading(true);
        try {
          const [ordersRes, categoriesRes, productsRes] = await Promise.all([
            apiClient.get('/orders/all', getAuthConfig(token)),
            apiClient.get('/categories'),
            apiClient.get('/products'),
          ]);
          setOrders(ordersRes.data.orders || []);
          setCategories(categoriesRes.data || []);
          setProducts(productsRes.data || []);
        } catch (err) {
          console.error('Error loading admin data:', err);
          showToast('error', 'Không thể tải dữ liệu quản trị');
        } finally {
          setLoading(false);
        }
      }
    };
    loadAllData();
  }, [isAuthenticated, user?.username, token, isDemoMode, showToast]);

  if (isDemoMode) {
    return (
      <SimpleLayout>
        <div className="container mx-auto px-4 py-12 max-w-xl">
          <div className="rounded-3xl border border-border bg-card p-8 text-center space-y-4">
            <FlaskConical className="h-10 w-10 text-[#D95D22] mx-auto" />
            <h1 className="text-2xl font-bold text-foreground">
              Bảng điều khiển Quản trị
            </h1>
            <p className="text-sm text-muted-foreground">
              {isPublicDemo
                ? 'Các thao tác quản trị yêu cầu máy chủ thật và không khả dụng trong bản xem trước công khai chỉ đọc.'
                : 'Các thao tác quản trị yêu cầu kết nối máy chủ thật và bị tắt trong chế độ dữ liệu mẫu cục bộ.'}
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              {canExitDemo && (
                <Button type="button" onClick={disableDemoMode}>
                  Quay lại dữ liệu thật
                </Button>
              )}
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate('/')}
              >
                Về trang chủ
              </Button>
            </div>
          </div>
        </div>
      </SimpleLayout>
    );
  }

  if (!isAuthenticated || user?.username !== 'admin') {
    return (
      <SimpleLayout>
        <div className="container mx-auto p-4">
          <div className="text-center py-14 max-w-md mx-auto">
            <AlertCircle className="h-12 w-12 mx-auto text-destructive mb-4" />
            <h1 className="text-2xl font-bold mb-2">Không có quyền truy cập</h1>
            <p className="text-muted-foreground mb-5 text-sm">
              Chỉ quản trị viên mới có thể truy cập trang này.
            </p>
            <Button onClick={() => navigate('/')}>Quay về trang chủ</Button>
          </div>
        </div>
      </SimpleLayout>
    );
  }

  const authHeader = getAuthConfig(token);

  // Order management
  const handleUpdateOrderStatus = async (orderId, newStatus) => {
    try {
      const res = await apiClient.patch(
        `/orders/${orderId}/status`,
        { status: newStatus },
        authHeader,
      );
      if (res.data.success) {
        showToast('success', 'Cập nhật trạng thái thành công');
        fetchOrders();
      }
    } catch (err) {
      showToast(
        'error',
        err.response?.data?.error || 'Lỗi cập nhật trạng thái',
      );
    }
  };

  // Category management
  const handleAddCategory = async () => {
    if (!newCategory.trim()) return;
    try {
      const res = await apiClient.post(
        '/categories',
        { name: newCategory.trim() },
        authHeader,
      );
      if (res.data.success) {
        showToast('success', 'Thêm danh mục thành công');
        setNewCategory('');
        fetchCategories();
      }
    } catch (err) {
      showToast('error', err.response?.data?.error || 'Lỗi thêm danh mục');
    }
  };

  const handleDeleteCategory = async (categoryId) => {
    if (!window.confirm('Xác nhận xóa danh mục này?')) return;
    try {
      const res = await apiClient.delete(`/categories/${categoryId}`, authHeader);
      if (res.data.success) {
        showToast('success', 'Xóa danh mục thành công');
        fetchCategories();
      }
    } catch (err) {
      showToast('error', err.response?.data?.error || 'Lỗi xóa danh mục');
    }
  };

  const handleUpdateCategory = async (categoryId, newName) => {
    if (!newName.trim()) {
      showToast('error', 'Tên danh mục không được để trống');
      return;
    }
    try {
      const res = await apiClient.put(
        `/categories/${categoryId}`,
        { name: newName.trim() },
        authHeader,
      );
      if (res.data.success) {
        showToast('success', 'Cập nhật danh mục thành công');
        setEditingCategory(null);
        fetchCategories();
      }
    } catch (err) {
      showToast('error', err.response?.data?.error || 'Lỗi cập nhật danh mục');
    }
  };

  // Product management
  const handleAddProduct = async () => {
    if (
      !newProduct.name.trim() ||
      !newProduct.price ||
      !newProduct.unit.trim() ||
      !newProduct.category
    ) {
      showToast('error', 'Vui lòng điền đầy đủ thông tin');
      return;
    }

    try {
      const res = await apiClient.post(
        '/products',
        {
          name: newProduct.name.trim(),
          price: parseFloat(newProduct.price),
          unit: newProduct.unit.trim(),
          category: newProduct.category,
        },
        authHeader,
      );
      if (res.data.success) {
        showToast('success', 'Thêm sản phẩm thành công');
        setNewProduct({ name: '', price: '', unit: '', category: '' });
        fetchProducts();
      }
    } catch (err) {
      showToast('error', err.response?.data?.error || 'Lỗi thêm sản phẩm');
    }
  };

  const handleUpdateProduct = async () => {
    if (
      !editingProduct.name.trim() ||
      !editingProduct.price ||
      !editingProduct.unit.trim()
    ) {
      showToast('error', 'Vui lòng điền đầy đủ thông tin');
      return;
    }

    try {
      const res = await apiClient.put(
        `/products/${editingProduct._id}`,
        {
          name: editingProduct.name.trim(),
          price: parseFloat(editingProduct.price),
          unit: editingProduct.unit.trim(),
          category: editingProduct.category,
        },
        authHeader,
      );
      if (res.data.success) {
        showToast('success', 'Cập nhật sản phẩm thành công');
        setEditingProduct(null);
        fetchProducts();
      }
    } catch (err) {
      showToast('error', err.response?.data?.error || 'Lỗi cập nhật sản phẩm');
    }
  };

  const handleDeleteProduct = async (productId) => {
    if (!window.confirm('Xác nhận xóa sản phẩm này?')) return;
    try {
      const res = await apiClient.delete(`/products/${productId}`, authHeader);
      if (res.data.success) {
        showToast('success', 'Xóa sản phẩm thành công');
        fetchProducts();
      }
    } catch (err) {
      showToast('error', err.response?.data?.error || 'Lỗi xóa sản phẩm');
    }
  };

  const handleClearAllFeatured = async () => {
    const featuredProducts = products.filter((p) => p.isFeatured);
    if (featuredProducts.length === 0) {
      showToast('error', 'Không có sản phẩm khuyến mãi nào');
      return;
    }
    if (
      !window.confirm(
        `Xác nhận xóa tất cả ${featuredProducts.length} sản phẩm khỏi khuyến mãi?`,
      )
    )
      return;

    try {
      setLoading(true);
      const res = await apiClient.delete(
        '/products/featured/clear-all',
        authHeader,
      );
      if (res.data.success) {
        showToast('success', res.data.message);
        fetchProducts();
      }
    } catch (err) {
      showToast('error', err.response?.data?.error || 'Lỗi khi xóa khuyến mãi');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'ordered':
        return 'bg-[#1D3A2A] text-[#9BE2B7]';
      case 'pending':
        return 'bg-[#3A2517] text-[#F6B085]';
      case 'completed':
        return 'bg-[#1F5137] text-[#FAF6EE]';
      default:
        return 'bg-muted text-muted-foreground';
    }
  };

  const getStatusLabel = (status) => {
    switch (status) {
      case 'ordered':
        return 'Đã đặt';
      case 'pending':
        return 'Đang giao';
      case 'completed':
        return 'Hoàn thành';
      default:
        return status;
    }
  };

  return (
    <SimpleLayout>
      <div className="dark min-h-screen bg-background text-foreground">
        <div className="container mx-auto px-4 py-6">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-[#EB7A3F]">
                Quản trị GroMind
              </p>
              <h1 className="font-editorial text-2xl sm:text-3xl font-bold text-foreground">
                Bảng điều khiển Quản trị
              </h1>
            </div>
            <Button
              variant="outline"
              onClick={() => navigate('/')}
              className="rounded-full"
            >
              <ArrowLeft className="h-4 w-4 mr-1.5" />
              Quay về trang chủ
            </Button>
          </div>

          <ToastContainer toasts={toasts} onClose={removeToast} />

          <Tabs defaultValue="orders" className="w-full">
            <TabsList className="grid w-full grid-cols-3 mb-4">
              <TabsTrigger value="orders">Đơn hàng ({orders.length})</TabsTrigger>
              <TabsTrigger value="catalog">
                Danh mục &amp; Sản phẩm ({products.length})
              </TabsTrigger>
              <TabsTrigger value="featured">
                Khuyến mãi ({products.filter((p) => p.isFeatured).length})
              </TabsTrigger>
            </TabsList>

            {/* Orders Tab */}
            <TabsContent value="orders" className="space-y-4">
              <h2 className="text-xl font-semibold">Quản lý đơn hàng</h2>
              {loading ? (
                <div className="flex justify-center py-8">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              ) : orders.length === 0 ? (
                <p className="text-muted-foreground text-sm">
                  Không có đơn hàng nào.
                </p>
              ) : (
                <div className="space-y-3">
                  {orders.map((order) => (
                    <div
                      key={order._id}
                      className="border border-border bg-card rounded-2xl p-4"
                    >
                      <button
                        type="button"
                        aria-expanded={expandedOrder === order._id}
                        className="w-full flex justify-between items-center text-left cursor-pointer"
                        onClick={() =>
                          setExpandedOrder(
                            expandedOrder === order._id ? null : order._id,
                          )
                        }
                      >
                        <div className="flex-1">
                          <div className="font-semibold">
                            Đơn #{String(order._id).slice(-6).toUpperCase()}
                          </div>
                          <div className="text-sm text-muted-foreground">
                            Từ: {order.username || order.phone}
                          </div>
                          <div className="text-sm text-muted-foreground">
                            Tổng: {formatVnd(order.totalAmount)}
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <span
                            className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(
                              order.status,
                            )}`}
                          >
                            {getStatusLabel(order.status || 'ordered')}
                          </span>
                          <ChevronDown
                            className={`h-5 w-5 transition-transform ${
                              expandedOrder === order._id ? 'rotate-180' : ''
                            }`}
                          />
                        </div>
                      </button>

                      {expandedOrder === order._id && (
                        <div className="mt-4 space-y-3 border-t border-border pt-4">
                          <div>
                            <h4 className="font-semibold text-sm mb-2">
                              Chi tiết sản phẩm:
                            </h4>
                            <ul className="space-y-1 text-sm text-muted-foreground">
                              {order.items?.map((item, idx) => (
                                <li key={idx}>
                                  {item.name} ×{item.quantity} —{' '}
                                  {formatVnd(item.price)}
                                </li>
                              ))}
                            </ul>
                          </div>

                          <div>
                            <h4 className="font-semibold text-sm mb-1">
                              Địa chỉ giao hàng:
                            </h4>
                            <p className="text-sm text-muted-foreground">
                              {[
                                order.address?.houseNumber,
                                order.address?.street,
                                order.address?.ward,
                                order.address?.district,
                                order.address?.city,
                              ]
                                .filter(Boolean)
                                .join(', ')}
                            </p>
                            {order.phone && (
                              <p className="text-sm text-muted-foreground">
                                SĐT: {order.phone}
                              </p>
                            )}
                          </div>

                          <div className="pt-3 border-t border-border">
                            <p className="text-sm font-semibold mb-2">
                              Thay đổi trạng thái:
                            </p>
                            <div className="flex flex-wrap gap-2">
                              {[
                                { value: 'ordered', label: 'Đã đặt' },
                                { value: 'pending', label: 'Đang giao' },
                                { value: 'completed', label: 'Hoàn thành' },
                              ].map((s) => (
                                <Button
                                  key={s.value}
                                  type="button"
                                  size="sm"
                                  variant={
                                    order.status === s.value
                                      ? 'default'
                                      : 'outline'
                                  }
                                  onClick={() =>
                                    handleUpdateOrderStatus(order._id, s.value)
                                  }
                                >
                                  {s.label}
                                </Button>
                              ))}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </TabsContent>

            {/* Catalog Tab */}
            <TabsContent value="catalog" className="space-y-4">
              <h2 className="text-xl font-semibold">
                Quản lý Danh mục &amp; Sản phẩm
              </h2>

              <div className="border border-border rounded-2xl p-4 bg-card">
                <h3 className="font-semibold text-sm mb-3">Thêm danh mục mới</h3>
                <div className="flex gap-2">
                  <Input
                    placeholder="Tên danh mục mới"
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    className="flex-1 bg-background"
                  />
                  <Button
                    type="button"
                    onClick={handleAddCategory}
                    className="gap-1.5"
                  >
                    <Plus className="h-4 w-4" />
                    Thêm
                  </Button>
                </div>
              </div>

              <div className="space-y-3">
                {categories.map((cat) => (
                  <div
                    key={cat._id}
                    className="border border-border rounded-2xl overflow-hidden bg-card"
                  >
                    <div
                      className="p-3.5 bg-secondary/50 flex justify-between items-center cursor-pointer hover:bg-secondary/80"
                      onClick={() =>
                        setExpandedCategory(
                          expandedCategory === cat._id ? null : cat._id,
                        )
                      }
                    >
                      <div className="flex items-center gap-3 flex-1">
                        <ChevronDown
                          className={`h-5 w-5 transition-transform ${
                            expandedCategory === cat._id ? 'rotate-180' : ''
                          }`}
                        />
                        <span className="font-semibold">{cat.name}</span>
                        <span className="text-xs text-muted-foreground">
                          (
                          {
                            products.filter((p) => p.category === cat._id)
                              .length
                          }{' '}
                          sản phẩm)
                        </span>
                      </div>

                      <div
                        className="flex gap-2"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {editingCategory === cat._id ? (
                          <>
                            <Button
                              type="button"
                              size="sm"
                              onClick={() =>
                                handleUpdateCategory(cat._id, cat.name)
                              }
                            >
                              Lưu
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              onClick={() => setEditingCategory(null)}
                            >
                              Hủy
                            </Button>
                          </>
                        ) : (
                          <>
                            <Button
                              type="button"
                              size="sm"
                              variant="ghost"
                              aria-label={`Sửa danh mục ${cat.name}`}
                              onClick={() => setEditingCategory(cat._id)}
                            >
                              <Edit2 className="h-4 w-4" />
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              variant="ghost"
                              aria-label={`Xóa danh mục ${cat.name}`}
                              onClick={() => handleDeleteCategory(cat._id)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </>
                        )}
                      </div>
                    </div>

                    {editingCategory === cat._id && (
                      <div
                        className="p-3 border-t border-border flex gap-2"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <Input
                          value={cat.name}
                          onChange={(e) =>
                            setCategories(
                              categories.map((c) =>
                                c._id === cat._id
                                  ? { ...c, name: e.target.value }
                                  : c,
                              ),
                            )
                          }
                          className="flex-1 bg-background"
                          autoFocus
                        />
                      </div>
                    )}

                    {expandedCategory === cat._id && (
                      <div className="p-4 bg-background/60 space-y-3 border-t border-border">
                        {newProduct.category === cat._id ? (
                          <div className="p-3 border border-border rounded-xl space-y-2 bg-card">
                            <h4 className="font-semibold text-sm">
                              Thêm sản phẩm vào {cat.name}
                            </h4>
                            <Input
                              placeholder="Tên sản phẩm"
                              value={newProduct.name}
                              onChange={(e) =>
                                setNewProduct({
                                  ...newProduct,
                                  name: e.target.value,
                                })
                              }
                              className="bg-background"
                            />
                            <Input
                              placeholder="Giá"
                              type="number"
                              value={newProduct.price}
                              onChange={(e) =>
                                setNewProduct({
                                  ...newProduct,
                                  price: e.target.value,
                                })
                              }
                              className="bg-background"
                            />
                            <Input
                              placeholder="Đơn vị (ví dụ: kg, 500g, hộp)"
                              value={newProduct.unit}
                              onChange={(e) =>
                                setNewProduct({
                                  ...newProduct,
                                  unit: e.target.value,
                                })
                              }
                              className="bg-background"
                            />
                            <div className="flex gap-2">
                              <Button
                                type="button"
                                size="sm"
                                onClick={handleAddProduct}
                                className="flex-1"
                              >
                                Lưu
                              </Button>
                              <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                onClick={() =>
                                  setNewProduct({
                                    name: '',
                                    price: '',
                                    unit: '',
                                    category: '',
                                  })
                                }
                                className="flex-1"
                              >
                                Hủy
                              </Button>
                            </div>
                          </div>
                        ) : (
                          <Button
                            type="button"
                            size="sm"
                            className="w-full gap-2"
                            onClick={() =>
                              setNewProduct({
                                name: '',
                                price: '',
                                unit: '',
                                category: cat._id,
                              })
                            }
                          >
                            <Plus className="h-4 w-4" />
                            Thêm sản phẩm
                          </Button>
                        )}

                        <div className="space-y-2">
                          {products
                            .filter((p) => p.category === cat._id)
                            .map((prod) => (
                              <div
                                key={prod._id}
                                className="p-3 border border-border rounded-xl bg-card"
                              >
                                {editingProduct?._id === prod._id ? (
                                  <div className="space-y-2">
                                    <Input
                                      placeholder="Tên sản phẩm"
                                      value={editingProduct.name}
                                      onChange={(e) =>
                                        setEditingProduct({
                                          ...editingProduct,
                                          name: e.target.value,
                                        })
                                      }
                                      className="bg-background"
                                    />
                                    <Input
                                      placeholder="Giá"
                                      type="number"
                                      value={editingProduct.price}
                                      onChange={(e) =>
                                        setEditingProduct({
                                          ...editingProduct,
                                          price: e.target.value,
                                        })
                                      }
                                      className="bg-background"
                                    />
                                    <Input
                                      placeholder="Đơn vị"
                                      value={editingProduct.unit}
                                      onChange={(e) =>
                                        setEditingProduct({
                                          ...editingProduct,
                                          unit: e.target.value,
                                        })
                                      }
                                      className="bg-background"
                                    />
                                    <div className="flex gap-2">
                                      <Button
                                        type="button"
                                        size="sm"
                                        onClick={handleUpdateProduct}
                                        className="flex-1"
                                      >
                                        Lưu
                                      </Button>
                                      <Button
                                        type="button"
                                        size="sm"
                                        variant="outline"
                                        onClick={() => setEditingProduct(null)}
                                        className="flex-1"
                                      >
                                        Hủy
                                      </Button>
                                    </div>
                                  </div>
                                ) : (
                                  <div className="flex justify-between items-start gap-2">
                                    <div>
                                      <div className="font-semibold text-sm">
                                        {prod.name}
                                      </div>
                                      <div className="text-xs text-muted-foreground">
                                        {formatVnd(prod.price)} / {prod.unit}
                                      </div>
                                    </div>
                                    <div className="flex gap-1">
                                      <Button
                                        type="button"
                                        size="sm"
                                        variant="ghost"
                                        aria-label={`Sửa ${prod.name}`}
                                        className="h-7 w-7 p-0"
                                        onClick={() => setEditingProduct(prod)}
                                      >
                                        <Edit2 className="h-3.5 w-3.5" />
                                      </Button>
                                      <Button
                                        type="button"
                                        size="sm"
                                        variant="ghost"
                                        aria-label={`Xóa ${prod.name}`}
                                        className="h-7 w-7 p-0 text-destructive"
                                        onClick={() =>
                                          handleDeleteProduct(prod._id)
                                        }
                                      >
                                        <Trash2 className="h-3.5 w-3.5" />
                                      </Button>
                                    </div>
                                  </div>
                                )}
                              </div>
                            ))}
                        </div>

                        {products.filter((p) => p.category === cat._id)
                          .length === 0 && (
                          <p className="text-sm text-muted-foreground text-center py-4">
                            Chưa có sản phẩm nào
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </TabsContent>

            {/* Featured Products Tab */}
            <TabsContent value="featured" className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-xl font-semibold">
                  Quản lý Sản phẩm Khuyến mãi
                </h2>
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleClearAllFeatured}
                  disabled={
                    loading || products.filter((p) => p.isFeatured).length === 0
                  }
                  className="text-destructive border-destructive/50 hover:bg-destructive/10"
                >
                  Xóa hết khuyến mãi
                </Button>
              </div>
              <p className="text-sm text-muted-foreground">
                Gắn nổi bật và thiết lập % giảm giá thực tế hiển thị trên trang chủ.
              </p>

              <div className="space-y-3">
                {products
                  .filter((p) => p.isFeatured)
                  .map((prod, index) => (
                    <div
                      key={prod._id}
                      className="p-4 border border-border rounded-2xl bg-card space-y-3"
                    >
                      <div className="flex justify-between items-start gap-3">
                        <div className="flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <div className="font-semibold">{prod.name}</div>
                            {index < 8 && (
                              <span className="text-xs bg-primary/20 text-primary px-2 py-0.5 rounded-full font-medium">
                                Hiển thị trang chủ
                              </span>
                            )}
                          </div>
                          <div className="text-sm text-muted-foreground mt-1">
                            Giá gốc: {formatVnd(prod.price)} / {prod.unit}
                          </div>
                          {prod.discountPercent > 0 && (
                            <div className="text-sm font-semibold text-[#EB7A3F] mt-1">
                              Giá sau giảm:{' '}
                              {formatVnd(
                                Math.round(
                                  prod.price * (1 - prod.discountPercent / 100),
                                ),
                              )}
                              <span className="ml-2 text-xs bg-[#D95D22] text-white px-2 py-0.5 rounded-full">
                                -{prod.discountPercent}%
                              </span>
                            </div>
                          )}
                          {prod.discountEndTime && (
                            <div className="text-xs text-muted-foreground mt-1">
                              Kết thúc:{' '}
                              {new Date(prod.discountEndTime).toLocaleString(
                                'vi-VN',
                              )}
                            </div>
                          )}
                        </div>
                        <Button
                          type="button"
                          size="sm"
                          variant="destructive"
                          onClick={async () => {
                            try {
                              await apiClient.patch(
                                `/products/${prod._id}/featured`,
                                { isFeatured: false },
                                authHeader,
                              );
                              setProducts(
                                products.map((p) =>
                                  p._id === prod._id
                                    ? {
                                        ...p,
                                        isFeatured: false,
                                        discountPercent: 0,
                                        discountEndTime: null,
                                      }
                                    : p,
                                ),
                              );
                              showToast('success', 'Đã xóa khỏi khuyến mãi');
                            } catch {
                              showToast('error', 'Lỗi khi cập nhật');
                            }
                          }}
                        >
                          Xóa
                        </Button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-border">
                        <div>
                          <label className="text-xs font-medium mb-1 block">
                            % Giảm giá
                          </label>
                          <Input
                            type="number"
                            min="0"
                            max="100"
                            value={prod.discountPercent || 0}
                            onChange={(e) => {
                              const val = Math.min(
                                100,
                                Math.max(0, parseInt(e.target.value, 10) || 0),
                              );
                              setProducts(
                                products.map((p) =>
                                  p._id === prod._id
                                    ? { ...p, discountPercent: val }
                                    : p,
                                ),
                              );
                            }}
                            className="bg-background"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-xs font-medium mb-1 block">
                            Thời gian kết thúc
                          </label>
                          <div className="flex gap-2">
                            <input
                              type="date"
                              value={
                                prod.discountEndTime
                                  ? new Date(prod.discountEndTime)
                                      .toISOString()
                                      .split('T')[0]
                                  : ''
                              }
                              onChange={(e) => {
                                if (e.target.value) {
                                  const date = new Date(e.target.value);
                                  const currentTime = prod.discountEndTime
                                    ? new Date(prod.discountEndTime)
                                    : new Date();
                                  date.setHours(currentTime.getHours());
                                  date.setMinutes(currentTime.getMinutes());

                                  setProducts(
                                    products.map((p) =>
                                      p._id === prod._id
                                        ? { ...p, discountEndTime: date }
                                        : p,
                                    ),
                                  );
                                }
                              }}
                              className="flex-1 p-2 border border-border rounded-lg text-sm bg-background text-foreground"
                            />
                            <input
                              type="time"
                              value={
                                prod.discountEndTime
                                  ? (() => {
                                      const date = new Date(
                                        prod.discountEndTime,
                                      );
                                      const hh = String(
                                        date.getHours(),
                                      ).padStart(2, '0');
                                      const mm = String(
                                        date.getMinutes(),
                                      ).padStart(2, '0');
                                      return `${hh}:${mm}`;
                                    })()
                                  : ''
                              }
                              onChange={(e) => {
                                if (e.target.value) {
                                  const [hh, mm] = e.target.value.split(':');
                                  const currentDate = prod.discountEndTime
                                    ? new Date(prod.discountEndTime)
                                    : new Date();
                                  currentDate.setHours(parseInt(hh, 10));
                                  currentDate.setMinutes(parseInt(mm, 10));

                                  setProducts(
                                    products.map((p) =>
                                      p._id === prod._id
                                        ? { ...p, discountEndTime: currentDate }
                                        : p,
                                    ),
                                  );
                                }
                              }}
                              className="flex-1 p-2 border border-border rounded-lg text-sm bg-background text-foreground"
                            />
                          </div>
                        </div>
                      </div>

                      <Button
                        type="button"
                        size="sm"
                        className="w-full"
                        onClick={async () => {
                          try {
                            await apiClient.put(
                              `/products/${prod._id}`,
                              {
                                name: prod.name,
                                price: prod.price,
                                unit: prod.unit,
                                category: prod.category,
                                discountPercent: prod.discountPercent || 0,
                                discountEndTime: prod.discountEndTime || null,
                              },
                              authHeader,
                            );
                            showToast('success', 'Đã cập nhật giảm giá');
                          } catch {
                            showToast('error', 'Lỗi khi cập nhật');
                          }
                        }}
                      >
                        Lưu thay đổi
                      </Button>
                    </div>
                  ))}
              </div>

              {products.filter((p) => p.isFeatured).length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-4">
                  Chưa có sản phẩm khuyến mãi
                </p>
              )}

              <hr className="my-4 border-border" />
              <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                <h3 className="font-semibold">
                  Thêm sản phẩm khuyến mãi (
                  {products.filter((p) => p.isFeatured).length} đang chọn)
                </h3>
                <Input
                  placeholder="Tìm kiếm sản phẩm (hỗ trợ không dấu)..."
                  value={searchFeatured}
                  onChange={(e) => setSearchFeatured(e.target.value)}
                  className="max-w-xs bg-background"
                />
              </div>

              <div className="space-y-2">
                {products
                  .filter((p) => !p.isFeatured)
                  .filter((p) =>
                    matchesVietnameseSearch(p.name, searchFeatured),
                  )
                  .sort((a, b) => (a.name || '').localeCompare(b.name || '', 'vi'))
                  .map((prod) => (
                    <div
                      key={prod._id}
                      className="p-3 border border-border rounded-xl bg-card flex justify-between items-center gap-3"
                    >
                      <div>
                        <div className="font-semibold text-sm">{prod.name}</div>
                        <div className="text-xs text-muted-foreground">
                          {formatVnd(prod.price)} / {prod.unit}
                        </div>
                      </div>
                      <Button
                        type="button"
                        size="sm"
                        onClick={async () => {
                          try {
                            await apiClient.patch(
                              `/products/${prod._id}/featured`,
                              { isFeatured: true },
                              authHeader,
                            );
                            setProducts(
                              products.map((p) =>
                                p._id === prod._id
                                  ? { ...p, isFeatured: true }
                                  : p,
                              ),
                            );
                            showToast('success', 'Đã thêm vào khuyến mãi');
                          } catch {
                            showToast('error', 'Lỗi khi cập nhật');
                          }
                        }}
                      >
                        Thêm
                      </Button>
                    </div>
                  ))}
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </SimpleLayout>
  );
}
