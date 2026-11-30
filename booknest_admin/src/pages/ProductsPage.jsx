import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import api from '../api/axiosClient.js';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import ProductTable from '../components/ProductTable.jsx';

const PAGE_SIZE = 8;

export default function ProductsPage() {
  const location = useLocation();
  const [searchInput, setSearchInput] = useState('');
  const [filters, setFilters] = useState({ q: '', category: '', status: '' });
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const [categories, setCategories] = useState([]);
  const [categoryError, setCategoryError] = useState('');
  const [categoryRetry, setCategoryRetry] = useState(0);
  const [deletingProduct, setDeletingProduct] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  const [toast, setToast] = useState(location.state?.toast || '');

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setFilters((current) => ({ ...current, q: searchInput.trim() }));
    }, 500);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    const controller = new AbortController();

    async function loadProducts() {
      setLoading(true);
      setError('');
      try {
        const response = await api.get('/products', {
          params: { ...filters, page: 1, limit: PAGE_SIZE },
          signal: controller.signal,
        });
        if (!Array.isArray(response.data?.data)) throw new Error('Dữ liệu danh sách sản phẩm không hợp lệ');
        if (!controller.signal.aborted) setProducts(response.data.data);
      } catch (requestError) {
        if (!controller.signal.aborted) {
          setError(requestError.response?.data?.message || requestError.message || 'Không thể tải danh sách sản phẩm');
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    loadProducts();
    return () => controller.abort();
  }, [filters, reloadKey]);

  useEffect(() => {
    const controller = new AbortController();

    async function loadCategories() {
      setCategoryError('');
      try {
        const response = await api.get('/categories', { signal: controller.signal });
        if (!Array.isArray(response.data)) throw new Error('Dữ liệu danh mục không hợp lệ');
        if (!controller.signal.aborted) setCategories(response.data);
      } catch (requestError) {
        if (!controller.signal.aborted) {
          setCategoryError(requestError.response?.data?.message || requestError.message || 'Không thể tải danh mục');
        }
      }
    }

    loadCategories();
    return () => controller.abort();
  }, [categoryRetry]);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => setToast(''), 3000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  async function confirmDelete() {
    if (!deletingProduct) return;
    setDeleting(true);
    setDeleteError('');
    try {
      await api.delete(`/products/${deletingProduct.id}`);
      setDeletingProduct(null);
      setToast('Đã xoá sản phẩm');
      setReloadKey((key) => key + 1);
    } catch (requestError) {
      setDeleteError(requestError.response?.data?.message || requestError.message || 'Không thể xoá sản phẩm');
    } finally {
      setDeleting(false);
    }
  }

  return (
    <>
      <header className="topbar">BookNest Admin</header>
      <main className="page-shell">
        <div className="page-heading">
          <h1>Sản phẩm</h1>
          <Link className="button button-primary" data-testid="add-button" to="/products/new">
            Thêm sản phẩm
          </Link>
        </div>

        <section aria-label="Tìm kiếm và lọc sản phẩm" className="filters">
          <input
            aria-label="Tìm theo tên hoặc SKU"
            className="field-control"
            data-testid="search-input"
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="Tìm theo tên hoặc SKU"
            type="search"
            value={searchInput}
          />
          <select
            aria-label="Lọc theo danh mục"
            className="field-control"
            data-testid="category-filter"
            onChange={(event) => setFilters((current) => ({ ...current, category: event.target.value }))}
            value={filters.category}
          >
            <option value="">Tất cả danh mục</option>
            {categories.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select>
          <select
            aria-label="Lọc theo trạng thái"
            className="field-control"
            data-testid="status-filter"
            onChange={(event) => setFilters((current) => ({ ...current, status: event.target.value }))}
            value={filters.status}
          >
            <option value="">Tất cả trạng thái</option>
            <option value="active">Đang phát hành</option>
            <option value="inactive">Ngừng phát hành</option>
          </select>
        </section>

        {categoryError && (
          <div className="error-panel" role="alert">
            <p>{categoryError}</p>
            <button className="button button-secondary" onClick={() => setCategoryRetry((n) => n + 1)} type="button">
              Thử lại danh mục
            </button>
          </div>
        )}

        {loading && <p className="loading-message" data-testid="loading" role="status">Đang tải sản phẩm…</p>}
        {!loading && error && (
          <div className="error-panel" data-testid="error-message" role="alert">
            <p>{error}</p>
            <button className="button button-secondary" data-testid="retry-button" onClick={() => setReloadKey((key) => key + 1)} type="button">
              Thử lại
            </button>
          </div>
        )}
        {!loading && !error && products.length === 0 && (
          <p className="empty-state" data-testid="empty-state" role="status">Không có sản phẩm nào phù hợp.</p>
        )}
        {!loading && !error && products.length > 0 && (
          <ProductTable
            onDelete={(product) => {
              setDeletingProduct(product);
              setDeleteError('');
            }}
            products={products}
          />
        )}
      </main>
      {toast && <div className="toast" role="status" data-testid="toast">{toast}</div>}
      <ConfirmDialog
        error={deleteError}
        loading={deleting}
        onCancel={() => setDeletingProduct(null)}
        onConfirm={confirmDelete}
        product={deletingProduct}
      />
    </>
  );
}
