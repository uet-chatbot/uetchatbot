
<div align="center">

<img src="./public/logo-uet.png" width="100" alt="UET Logo"/>

# UET CHATBOT — FRONTEND

**Trợ lý thông tin dành cho sinh viên UET**

![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![n8n](https://img.shields.io/badge/n8n-EA4B71?style=for-the-badge&logo=n8n&logoColor=white)
![GitHub Pages](https://img.shields.io/badge/GitHub_Pages-222222?style=for-the-badge&logo=github&logoColor=white)

[Website](https://uet-chatbot.github.io/uetchatbot/) · [GitHub Repository](https://github.com/uet-chatbot/uetchatbot)

</div>

---

## 1. Giới thiệu

UET Chatbot là hệ thống hỗ trợ sinh viên tra cứu thông tin
liên quan đến Trường Đại học Công nghệ – Đại học Quốc gia Hà Nội,
dựa trên nguồn dữ liệu Sổ tay sinh viên.

Phần Frontend được xây dựng bằng React và Tailwind CSS,
kết nối với hệ thống Backend trên n8n để tiếp nhận câu hỏi
và hiển thị câu trả lời từ hệ thống RAG.

Giao diện hướng đến sự đơn giản, dễ sử dụng và tương thích
với cả máy tính lẫn thiết bị di động.

## 2. Chức năng đã triển khai

- Gửi câu hỏi và nhận phản hồi từ Backend n8n.
- Tạo cuộc trò chuyện mới.
- Quản lý lịch sử trò chuyện.
- Đổi tên và xóa cuộc trò chuyện.
- Popup xác nhận trước khi xóa.
- Lưu lịch sử trên trình duyệt bằng LocalStorage.
- Chuyển đổi giao diện sáng và tối.
- Lưu tùy chọn giao diện.
- Hiển thị nội dung Markdown và bảng biểu.
- Sao chép câu trả lời.
- Hiệu ứng chờ phản hồi từ hệ thống.
- Xử lý lỗi kết nối Backend.
- Responsive trên máy tính và điện thoại.

## 3. Công nghệ sử dụng

| Công nghệ | Vai trò |
|---|---|
| React | Xây dựng giao diện |
| JavaScript | Xử lý logic Frontend |
| Vite | Phát triển và build ứng dụng |
| Tailwind CSS | Thiết kế giao diện |
| Lucide React | Hệ thống biểu tượng |
| React Markdown | Hiển thị nội dung Markdown |
| Remark GFM | Hỗ trợ bảng biểu và Markdown mở rộng |
| Fetch API | Giao tiếp với Backend |
| LocalStorage | Lưu lịch sử và tùy chọn giao diện |
| GitHub Pages | Hosting website |
| GitHub Actions | Tự động build và deploy |

## 4. Kiến trúc kết nối

```mermaid
flowchart TD
    U[Người dùng] <--> F[React Frontend]
    F <-->|HTTP / JSON| N[n8n Chat Trigger]
    N <--> A[AI Agent]
    A <--> G[Google Gemini]
    A <--> M[Conversation Memory]
    A <--> R[RAG - UET Handbook]
```

Frontend chịu trách nhiệm tiếp nhận câu hỏi, gửi yêu cầu
đến n8n và hiển thị kết quả.

Quá trình truy xuất dữ liệu, xử lý ngữ cảnh và tạo câu trả lời
được thực hiện tại Backend.

## 5. Cấu trúc thư mục

```text
uetchatbot/
├── .github/
│   └── workflows/
│       └── deploy.yml
├── public/
│   ├── logo-uet.jpg
│   └── favicon.png
├── src/
│   ├── assets/
│   ├── App.jsx
│   ├── App.css
│   ├── index.css
│   └── main.jsx
├── .gitignore
├── .oxlintrc.json
├── index.html
├── package.json
├── package-lock.json
├── vite.config.js
└── README.md
```

### Các file chính

| File | Chức năng |
|---|---|
| App.jsx | Giao diện, quản lý chat và kết nối n8n |
| index.css | CSS và định dạng Markdown |
| main.jsx | Điểm khởi chạy ứng dụng React |
| index.html | Cấu hình trang web và favicon |
| vite.config.js | Cấu hình Vite và đường dẫn deploy |
| package.json | Khai báo thư viện và lệnh chạy |
| package-lock.json | Đồng bộ phiên bản thư viện |
| deploy.yml | Tự động triển khai GitHub Pages |

## 6. Hướng dẫn cài đặt

### Yêu cầu môi trường

- Node.js phiên bản LTS tương thích với Vite.
- npm.
- Visual Studio Code hoặc trình soạn thảo tương đương.

### Bước 1: Mở dự án

Giải nén file source code và mở thư mục dự án bằng VS Code.

### Bước 2: Cài đặt thư viện

```bash
npm ci
```

### Bước 3: Khởi chạy ứng dụng

```bash
npm run dev
```

Truy cập đường dẫn được hiển thị trong Terminal.

Thông thường:

http://localhost:5173/uetchatbot/

### Bước 4: Build ứng dụng

```bash
npm run build
```

Bản build được tạo trong thư mục `dist`.

### Bước 5: Kiểm tra bản build

```bash
npm run preview
```

## 7. Kết nối Backend

Frontend kết nối trực tiếp với n8n thông qua Chat Trigger URL
được khai báo trong file `src/App.jsx`.

Dữ liệu gửi tới Backend có cấu trúc:

```json
{
  "action": "sendMessage",
  "sessionId": "conversation-id",
  "chatInput": "Nội dung câu hỏi"
}
```

Mỗi cuộc trò chuyện sử dụng một Session ID riêng để hỗ trợ
phân biệt ngữ cảnh giữa các phiên chat.

Để chatbot hoạt động, workflow n8n cần được Publish,
có dữ liệu truy xuất và cấu hình CORS phù hợp với địa chỉ
Frontend đang sử dụng.

## 8. Triển khai website

Website được triển khai trên GitHub Pages:

https://uet-chatbot.github.io/uetchatbot/

GitHub Actions tự động build và cập nhật website
khi source code được push lên nhánh `main`.

## 9. Phạm vi bàn giao

Gói source code bao gồm:

- Toàn bộ mã nguồn Frontend.
- Tài nguyên hình ảnh và logo.
- Cấu hình kết nối Backend.
- Danh sách và phiên bản thư viện.
- Cấu hình build và deploy.
- Tài liệu hướng dẫn cài đặt.

Các workflow n8n, dữ liệu Handbook và thông tin xác thực API
được quản lý riêng tại phần Backend.

Thư mục `node_modules` và `dist` không được đóng gói
vì có thể tạo lại bằng các lệnh npm.

## 10. Hạn chế hiện tại

- Hoạt động hỏi đáp phụ thuộc vào trạng thái của Backend n8n.
- Số lượt sử dụng phụ thuộc vào hạn mức dịch vụ và API.
- Lịch sử chat được lưu cục bộ, chưa đồng bộ giữa các thiết bị.
- Chưa triển khai cơ chế xác thực và giới hạn tần suất
  gửi yêu cầu ở cấp hệ thống.
- Chất lượng câu trả lời phụ thuộc vào dữ liệu Handbook
  và khả năng xử lý của Backend.

---

<div align="center">

**UET CHATBOT**

Frontend & Web Deployment

Developed by Team 6 Teamwork RCUET

</div>
