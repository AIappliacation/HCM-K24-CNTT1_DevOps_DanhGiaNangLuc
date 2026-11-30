export default function ConfirmDialog({ product, loading, error, onCancel, onConfirm }) {
  if (!product) return null;

  return (
    <div className="dialog-backdrop">
      <section
        aria-labelledby="confirm-title"
        aria-modal="true"
        className="confirm-dialog"
        data-testid="confirm-dialog"
        role="dialog"
      >
        <h2 id="confirm-title">Xoá sản phẩm?</h2>
        <p>Bạn có chắc muốn xoá “{product.name}” không?</p>
        {error && <p className="field-error" role="alert">{error}</p>}
        <div className="dialog-actions">
          <button className="button button-secondary" data-testid="confirm-no" disabled={loading} onClick={onCancel} type="button">
            Huỷ
          </button>
          <button className="button button-danger" data-testid="confirm-yes" disabled={loading} onClick={onConfirm} type="button">
            {loading ? 'Đang xoá…' : 'Đồng ý'}
          </button>
        </div>
      </section>
    </div>
  );
}
