# BÀI LÀM – ĐÁNH GIÁ NĂNG LỰC FRONTEND (K24)

- **Mã đề:** 02
- **Họ tên:Bùi Tuấn Giang
- **Lớp: K24-HCM-CNTT1
- **Link repository:** https://github.com/AIappliacation/HCM-K24-CNTT1_DevOps_DanhGiaNangLuc
- **Hệ điều hành (Windows/macOS):** Windows
- **Mã commit P2 đã nộp trước phút 90 (gõ `git log --oneline -1`):** `f825f98` – P2: Hoan thanh muc 4.2 qua API
- **Phiên bản Node.js (gõ `node -v`):** `v22.22.3`

## 4.1. Giao diện danh sách sản phẩm

> Pha 1 – mức AI-0 (không dùng AI).

> Chấm trực tiếp trên mã nguồn thư mục booknest_admin. Đánh dấu `[x]` vào các mục đã làm để tự kiểm tra.

- [x] 4.1.1. Bố cục trang
- [x] 4.1.2. Bảng sản phẩm
- [x] 4.1.3. Định dạng dữ liệu
- [x] 4.1.4. Hiển thị trên điện thoại

## 4.2. Thêm, sửa, xoá sản phẩm qua API

> Pha 1 – mức AI-0 (không dùng AI).

> Chấm trực tiếp trên mã nguồn thư mục booknest_admin.

- [x] 4.2.1. Tải danh sách
- [x] 4.2.2. Form thêm sản phẩm
- [x] 4.2.3. Gửi form
- [x] 4.2.4. Sửa sản phẩm
- [x] 4.2.5. Xoá sản phẩm

## 4.3. Tìm kiếm, lọc và phân trang

> Pha 2 – mức AI-2 (được dùng AI, ghi nhật ký ở Mục 4.3.5).

> Mục 4.3.1 đến 4.3.3 và ý c của Mục 4.3.4 chấm trực tiếp trên mã nguồn.

- [x] 4.3.1. Tìm kiếm và lọc
- [ ] 4.3.2. Phân trang
- [ ] 4.3.3. Đồng bộ URL

### 4.3.4. Phản biện mã do AI sinh

> Không thực hiện mục 4.3.4 theo phạm vi đã chọn.

### 4.3.5. Nhật ký dùng AI (giữ – sửa – loại bỏ)

> Ghi ít nhất 2 lần dùng AI có ảnh hưởng đến mã nộp. Không dùng AI trong Pha 2 thì xoá bảng và ghi "Không sử dụng AI trong Pha 2".

Nhật ký chỉ ghi nội dung thuộc Pha 2. Các câu lệnh dưới đây được dựng lại theo mã nguồn hiện có, không phải bản chép lịch sử hội thoại. Bằng chứng là kết quả đối chiếu mã; chưa chạy lại ứng dụng để kiểm chứng hành vi.

| Lần | Câu lệnh chính gửi cho AI (dựng lại) | Đoạn mã hoặc ý AI đưa ra (file) | Quyết định (giữ/sửa/loại bỏ) | Lý do | Bằng chứng kiểm chứng |
|---|---|---|---|---|---|
| 1 | “Làm ô tìm kiếm sản phẩm theo tên hoặc SKU bằng tham số q. Chỉ gọi API khi người dùng ngừng gõ 500ms, xoá bộ đếm cũ khi gõ tiếp.” | Tách `searchInput` và `filters.q`; dùng `setTimeout` 500ms để cập nhật từ khoá đã `trim()`, dùng `clearTimeout` trong cleanup (`src/pages/ProductsPage.jsx`). | Giữ | Đáp ứng phần debounce của mục 4.3.1, hạn chế gửi yêu cầu trong lúc người dùng đang gõ. | Đối chiếu mã: ô có `data-testid="search-input"`; timer là 500ms; yêu cầu GET `/products` lấy `q` từ `filters`. Chưa chạy thử hoặc đếm request khi gõ nhanh. |
| 2 | “Bổ sung lọc theo danh mục lấy từ API và trạng thái; có lựa chọn Tất cả, Đang phát hành, Ngừng phát hành; kết hợp bộ lọc với từ khoá tìm kiếm.” | Gọi GET `/categories`; cập nhật `filters.category`, `filters.status`; gửi đồng thời `q`, `category`, `status` trong request danh sách (`src/pages/ProductsPage.jsx`). | Giữ | Đáp ứng phần lọc của mục 4.3.1; lấy danh mục từ API và giữ các điều kiện còn lại khi thay đổi một bộ lọc. | Đối chiếu mã: có `category-filter`, `status-filter`; lựa chọn Tất cả có giá trị rỗng, trạng thái có giá trị `active`/`inactive`. Request hiện cố định `page: 1`, `limit: 8`; chưa có chức năng chuyển trang để kiểm chứng thao tác quay về trang 1. |
| 3 | “Rà soát việc tải danh sách khi đổi từ khoá hoặc bộ lọc: huỷ request cũ bằng AbortController, đồng thời giữ trạng thái đang tải, lỗi, rỗng và nút thử lại.” | Truyền `controller.signal` vào Axios; gọi `controller.abort()` trong cleanup, kiểm tra `signal.aborted` trước khi cập nhật trạng thái; giữ các nhánh hiển thị loading/error/empty (`src/pages/ProductsPage.jsx`). | Giữ cách huỷ request; sửa cách tích hợp vào trang hiện tại | Hạn chế phản hồi cũ ghi đè kết quả mới và giữ các trạng thái giao diện khi bổ sung tìm kiếm/lọc. | Đối chiếu mã: effect phụ thuộc `filters`, `reloadKey`; cleanup huỷ request; có `loading`, `error-message`, `empty-state`, `retry-button`. Hook gốc `src/ai/useProductSearch_ai.js` chưa được tích hợp và chưa có hook sửa trong `src/hooks/`; chưa thực hiện hoặc xác nhận hoàn thành mục 4.3.4. |

## Ghi chú (không tính điểm)

Phạm vi đã làm: 4.1, 4.2 và 4.3.1. Chưa làm 4.3.2–4.3.4.
