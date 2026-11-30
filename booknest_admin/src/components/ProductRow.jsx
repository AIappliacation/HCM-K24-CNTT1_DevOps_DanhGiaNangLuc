import { Link } from 'react-router-dom';
import { categoryNames } from '../data/sample.js';

function formatPrice(price) {
  return `${Number(price).toLocaleString('vi-VN')} đ`;
}

export default function ProductRow({ product, onDelete }) {
  return (
    <tr data-testid="product-row">
      <td data-label="Tên">{product.name}</td>
      <td data-label="SKU">{product.sku}</td>
      <td data-label="Danh mục">{categoryNames[product.category] || product.category}</td>
      <td data-label="Giá">{formatPrice(product.price)}</td>
      <td data-label="Tồn kho">
        {product.stock === 0 ? <span className="stock-empty">Hết sạch</span> : product.stock}
      </td>
      <td data-label="Trạng thái">
        <span
          className={`status-badge ${product.status === 'active' ? 'status-active' : 'status-inactive'}`}
          data-testid="product-status"
        >
          {product.status === 'active' ? 'Đang phát hành' : 'Ngừng phát hành'}
        </span>
      </td>
      <td data-label="Thao tác">
        <div className="product-actions">
          <Link className="button button-secondary button-small" data-testid="edit-button" to={`/products/${product.id}/edit`}>
            Sửa
          </Link>
          <button
            className="button button-danger button-small"
            type="button"
            onClick={() => onDelete?.(product)}
            data-testid="delete-button"
          >
            Xoá
          </button>
        </div>
      </td>
    </tr>
  );
}
