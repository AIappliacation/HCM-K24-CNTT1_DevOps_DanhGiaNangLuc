import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api from '../api/axiosClient.js';

const EMPTY_FORM = {
  name: '',
  sku: '',
  category: '',
  price: '',
  stock: '',
  status: 'active',
};

function validateForm(form, categories) {
  const errors = {};
  const name = form.name.trim();

  if (name.length < 3 || name.length > 100) errors.name = 'Tên phải từ 3 đến 100 ký tự.';
  if (!/^[A-Z]{2}-\d{5}$/.test(form.sku)) errors.sku = 'SKU có dạng AB-12345 (2 chữ in hoa, dấu gạch ngang, 5 chữ số).';
  if (!categories.some((category) => category.id === form.category)) errors.category = 'Vui lòng chọn danh mục.';

  const price = Number(form.price);
  if (form.price === '' || !Number.isFinite(price) || price <= 0) errors.price = 'Giá phải là số lớn hơn 0.';

  const stock = Number(form.stock);
  if (form.stock === '' || !Number.isInteger(stock) || stock < 0) errors.stock = 'Tồn kho phải là số nguyên không âm.';

  if (!['active', 'inactive'].includes(form.status)) errors.status = 'Trạng thái không hợp lệ.';
  return errors;
}

export default function ProductFormPage() {
  const { id } = useParams();
  const isEditing = Boolean(id);
  const navigate = useNavigate();
  const [form, setForm] = useState(EMPTY_FORM);
  const [categories, setCategories] = useState([]);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [loading, setLoading] = useState(isEditing);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function loadFormData() {
      setLoadError('');
      try {
        const categoryResponse = await api.get('/categories', { signal: controller.signal });
        if (!Array.isArray(categoryResponse.data)) throw new Error('Dữ liệu danh mục không hợp lệ');
        setCategories(categoryResponse.data);

        if (isEditing) {
          setLoading(true);
          const productResponse = await api.get(`/products/${id}`, { signal: controller.signal });
          setForm({
            name: productResponse.data.name || '',
            sku: productResponse.data.sku || '',
            category: productResponse.data.category || '',
            price: String(productResponse.data.price ?? ''),
            stock: String(productResponse.data.stock ?? ''),
            status: productResponse.data.status || 'active',
          });
        } else {
          setForm((current) => ({ ...current, category: current.category || categoryResponse.data[0]?.id || '' }));
        }
      } catch (requestError) {
        if (!controller.signal.aborted) {
          setLoadError(requestError.response?.data?.message || requestError.message || 'Không thể tải dữ liệu biểu mẫu');
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    loadFormData();
    return () => controller.abort();
  }, [id, isEditing, retryKey]);

  function changeField(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: '' }));
    setFormError('');
  }

  async function submitForm(event) {
    event.preventDefault();
    const validationErrors = validateForm(form, categories);
    setErrors(validationErrors);
    setFormError('');
    if (Object.keys(validationErrors).length > 0) return;

    setSaving(true);
    try {
      const payload = {
        ...form,
        name: form.name.trim(),
        price: Number(form.price),
        stock: Number(form.stock),
      };
      if (isEditing) {
        await api.put(`/products/${id}`, payload);
      } else {
        await api.post('/products', payload);
      }
      navigate('/products', {
        state: { toast: isEditing ? 'Đã cập nhật sản phẩm' : 'Đã thêm sản phẩm' },
      });
    } catch (requestError) {
      const field = requestError.response?.data?.field;
      const message = requestError.response?.data?.message || requestError.message || 'Không thể lưu sản phẩm';
      if (field && Object.prototype.hasOwnProperty.call(EMPTY_FORM, field)) {
        setErrors((current) => ({ ...current, [field]: message }));
      } else {
        setFormError(message);
      }
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <>
        <header className="topbar">BookNest Admin</header>
        <main className="page-shell"><p className="loading-message" role="status">Đang tải sản phẩm…</p></main>
      </>
    );
  }

  if (loadError) {
    return (
      <>
        <header className="topbar">BookNest Admin</header>
        <main className="page-shell">
          <div className="error-panel" role="alert">
            <p>{loadError}</p>
            <button className="button button-secondary" onClick={() => setRetryKey((key) => key + 1)} type="button">
              Thử lại
            </button>
            <Link className="button button-secondary" to="/products">Về danh sách</Link>
          </div>
        </main>
      </>
    );
  }

  return (
    <>
      <header className="topbar">BookNest Admin</header>
      <main className="page-shell">
        <div className="page-heading">
          <h1>{isEditing ? 'Sửa sản phẩm' : 'Thêm sản phẩm'}</h1>
        </div>
        <section className="form-card">
          <form className="product-form" data-testid="product-form" noValidate onSubmit={submitForm}>
            {formError && <p className="form-error" role="alert">{formError}</p>}
            <div className="form-field">
              <label htmlFor="name">Tên sản phẩm</label>
              <input autoComplete="off" className="field-control" id="name" maxLength={100} name="name" onChange={changeField} value={form.name} />
              {errors.name && <p className="field-error" id="field-error-name">{errors.name}</p>}
            </div>
            <div className="form-field">
              <label htmlFor="sku">SKU</label>
              <input autoComplete="off" className="field-control" id="sku" maxLength={8} name="sku" onChange={changeField} placeholder="AB-12345" value={form.sku} />
              {errors.sku && <p className="field-error" id="field-error-sku">{errors.sku}</p>}
            </div>
            <div className="form-field">
              <label htmlFor="category">Danh mục</label>
              <select className="field-control" id="category" name="category" onChange={changeField} value={form.category}>
                <option value="">Chọn danh mục</option>
                {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
              </select>
              {errors.category && <p className="field-error" id="field-error-category">{errors.category}</p>}
            </div>
            <div className="form-field">
              <label htmlFor="price">Giá (đ)</label>
              <input className="field-control" id="price" min="0" name="price" onChange={changeField} type="number" value={form.price} />
              {errors.price && <p className="field-error" id="field-error-price">{errors.price}</p>}
            </div>
            <div className="form-field">
              <label htmlFor="stock">Tồn kho</label>
              <input className="field-control" id="stock" min="0" name="stock" onChange={changeField} step="1" type="number" value={form.stock} />
              {errors.stock && <p className="field-error" id="field-error-stock">{errors.stock}</p>}
            </div>
            <div className="form-field">
              <label htmlFor="status">Trạng thái</label>
              <select className="field-control" id="status" name="status" onChange={changeField} value={form.status}>
                <option value="active">Đang phát hành</option>
                <option value="inactive">Ngừng phát hành</option>
              </select>
              {errors.status && <p className="field-error" id="field-error-status">{errors.status}</p>}
            </div>
            <div className="form-actions">
              <button className="button button-primary" data-testid="submit-button" disabled={saving} type="submit">
                {saving ? 'Đang lưu…' : 'Lưu'}
              </button>
              <button className="button button-secondary" disabled={saving} onClick={() => navigate('/products')} type="button">
                Huỷ
              </button>
            </div>
          </form>
        </section>
      </main>
    </>
  );
}
