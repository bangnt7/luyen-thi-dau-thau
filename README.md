# Luyện thi chứng chỉ đấu thầu

Ứng dụng web ôn luyện và thi thử trắc nghiệm, chạy trên điện thoại và máy tính. Không cần máy chủ riêng, không cần cài đặt.

## Chức năng

- **Luyện tập:** chấm ngay kèm căn cứ điều khoản, câu sai được nhắc lại, lịch ôn thưa dần.
- **Thẻ ghi nhớ:** tự nhớ đáp án trước khi lật.
- **Thi thử:** 60 câu trong 60 phút, hết giờ tự nộp, phân tích theo học phần và mức câu hỏi.
- **Sổ tay:** thời hạn, tỷ lệ, thẩm quyền, trình tự, kèm số câu để đối chiếu.
- **Tra cứu:** tìm trong 300 câu, gõ không dấu cũng được.

## Quy tắc thi thử

| Học phần | Mức 1 | Mức 2 | Mức 3 | Tổng |
|---|---:|---:|---:|---:|
| 1. Tổng quan Quy chế và các nguyên tắc chung | 6 | 1 | 0 | 7 |
| 2. Vai trò, trách nhiệm của các bên | 6 | 1 | 0 | 7 |
| 3. Lập, trình phê duyệt Kế hoạch lựa chọn nhà thầu | 8 | 1 | 1 | 10 |
| 4. Lập HSMT/HSYC/HSMCG | 6 | 2 | 1 | 9 |
| 5. Tiếp nhận, đánh giá HSDT/HSĐX/HSCG | 7 | 2 | 1 | 10 |
| 6. Thẩm định HSMT/HSYC/HSMCG và kết quả lựa chọn nhà thầu | 4 | 1 | 2 | 7 |
| 7. Xử lý tình huống và giải quyết kiến nghị | 5 | 4 | 1 | 10 |
| **Tổng** | **42** | **12** | **6** | **60** |

- Mỗi câu 1 điểm. Câu nhiều đáp án phải chọn đủ và đúng mới có điểm.
- Ngưỡng đạt 70%, tức 42/60 câu.
- Cùng số đề thì cùng câu hỏi. Ba đề liên tiếp 1-3, 4-6, 7-9 và tiếp theo không trùng câu nào.

## Đưa lên GitHub Pages

1. Trong kho mã, vào **Settings > Pages**.
2. Mục **Build and deployment**, chọn **Deploy from a branch**.
3. Chọn nhánh `main`, thư mục `/ (root)`, bấm **Save**.
4. Địa chỉ trang có dạng `https://<tên-tài-khoản>.github.io/<tên-kho>/`.

## Chạy thử trên máy

Mở thẳng `index.html` sẽ không tải được câu hỏi vì trình duyệt chặn đọc file. Hãy chạy qua một máy chủ nhỏ:

```
python -m http.server 8000
```

Sau đó mở http://localhost:8000.

## Cập nhật ngân hàng câu hỏi

```
pip install openpyxl
python cong-cu/cap_nhat_cau_hoi.py "Ngan hang cau hoi.xlsx"
```

Công cụ kiểm tra dữ liệu trước khi ghi `questions.json`. Nếu đổi số thứ tự câu, hãy sửa số câu tham chiếu trong `notes.js`.

## Các tệp

| Tệp | Nội dung |
|---|---|
| `index.html` | Giao diện |
| `app.js` | Luyện tập, sinh đề, chấm điểm, lưu tiến độ |
| `notes.js` | Dữ liệu sổ tay |
| `questions.json` | Ngân hàng câu hỏi |
| `cong-cu/cap_nhat_cau_hoi.py` | Chuyển Excel thành `questions.json` |

Khi chạy trên GitHub Pages, tiến độ học chỉ lưu trên trình duyệt của từng người.
