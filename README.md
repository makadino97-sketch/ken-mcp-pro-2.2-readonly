# Ken MCP 2.2 – Public Read-only Text Core (Preview)

**Ken / Xuân Văn** · Vietnamese / English

Đây là bản trích lọc tham chiếu từ các hàm xử lý văn bản thuần của Ken MCP 2.2.0, với lớp MCP STDIO giới hạn được bổ sung cho bản công khai. **Bản mở rộng public 11 công cụ. Không phải bản Personal 93 công cụ, không phải bản Friends hay bản điều khiển PC.** Không có thông tin kết nối, khóa, địa chỉ máy, lịch sử hoặc cấu hình cá nhân.

## Công cụ
- `text_stats`: đếm ký tự, byte UTF-8, dòng trong chuỗi đầu vào.
- `text_number`: đánh số dòng chuỗi đầu vào.
- `text_diff`: so sánh hai chuỗi người dùng cung cấp.
- `text_find`: tìm dòng chứa literal.
- `text_excerpt`: trích đoạn theo số dòng.
- `text_sha256`: băm SHA-256 văn bản.
- `json_validate`, `json_format`, `json_outline`: kiểm tra, định dạng và mô tả JSON.
- `csv_summary`, `csv_preview`: tóm tắt và xem trước CSV được cung cấp.

Chỉ xử lý chuỗi truyền trực tiếp; không có quyền đọc/ghi tệp tùy ý, chạy lệnh, mạng, màn hình, chuột, bàn phím hoặc điều khiển hệ thống. Giới hạn 10.000 ký tự và 256 dòng mỗi chuỗi.

## Sử dụng cục bộ
Node.js 22.18+; không cần tải thư viện ngoài. Trong thư mục repo, chạy `npm test` để kiểm tra và `npm start` để khởi động giao thức STDIO cục bộ cho client MCP tương thích. Không mở cổng mạng. Bản này không phải dịch vụ HTTPS.


## Cài đặt và kết nối (Windows/macOS/Linux)

1. Cài Node.js 22.18 trở lên từ [Node.js](https://nodejs.org/en/download) nếu chưa có.
2. Tải repository từ nút **Code → Download ZIP** hoặc clone bằng Git: `git clone https://github.com/makadino97-sketch/ken-mcp-pro-2.2-readonly.git`, sau đó `cd ken-mcp-pro-2.2-readonly`.
3. Mở thư mục vừa tải, chạy `npm test`. Không cần npm install vì preview này không có dependency bên ngoài.
4. Trong MCP client hỗ trợ chạy server STDIO cục bộ, thêm một server với command `node` và đối số là đường dẫn tuyệt đối tới `src/server.ts` trong bản tải của chính bạn. Ví dụ cấu hình JSON chung (thay đường dẫn):

```json
{
  "mcpServers": {
    "ken-mcp-readonly-text": {
      "command": "node",
      "args": ["/absolute/path/to/ken-mcp-pro-2.2-readonly/src/server.ts"]
    }
  }
}
```

Từng client có định dạng cấu hình riêng. Chỉ các client có hỗ trợ STDIO cục bộ mới dùng trực tiếp bản này; đây không phải link MCP HTTPS để dán vào mọi AI web.

5. Sau khi kết nối, thử yêu cầu: “Đếm số dòng và byte UTF-8 của văn bản: Xin chào Ken”; hoặc “So sánh hai đoạn văn do tôi cung cấp”. Danh sách gồm 11 công cụ văn bản, JSON và CSV trên.

## Tên miền và link đăng ký

- Tải/công khai mã nguồn: https://github.com/new (dùng để tạo repo mới).
- Không cần đăng ký tên miền để dùng MCP STDIO.
- Nếu muốn một website tài liệu riêng, dùng GitHub Pages với [hướng dẫn domain riêng](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/about-custom-domains-and-github-pages). Có thể đăng ký domain do mình sở hữu tại [Cloudflare Registrar](https://www.cloudflare.com/domains/); tên miền thường mất phí đăng ký/gia hạn.
- Website tài liệu và MCP STDIO là hai thứ khác nhau. Bản này không triển khai dịch vụ MCP HTTPS, không làm cổng truy cập PC, không sử dụng domain hay token cá nhân của tác giả.

## English
A narrowly scoped reference preview, derived from the pure text utilities in Ken MCP 2.2. It accepts only supplied text and never uses desktop control, process execution, arbitrary filesystem access or a network listener. Node.js 22.18+ is needed. Run tests before use. Public preview is not the full Ken MCP product.

## Phạm vi phát hành
Các bộ phận chính của Ken Personal không thuộc bản này. Phần mã do chủ dự án sở hữu trong bản công khai này được cấp phép MIT; xem LICENSE và NOTICE. Đây vẫn là bản preview giới hạn, không phải bản phát hành sản phẩm Personal đầy đủ.
