// Sổ tay "Nội dung cần nhớ" toàn diện cho Chương 1, Chương 2, Chương 3 và Chương 4 / Đề tổng hợp cuối kỳ
window.STUDY_NOTES = [
  {
    chapter: 1,
    code: "CHƯƠNG 01",
    title: "Giới thiệu An toàn mạng",
    subtitle: "87 câu trắc nghiệm · 4 phần: Mô hình OSI & TCP/IP, 5 thuộc tính an toàn & Mô hình 3D, Phân tích rủi ro & Lollipop/Onion, Kế hoạch & Tổ chức bảo mật",
    slideUrl: "assets/materials/ATM-Chuong-1.pdf",
    bookUrl: "assets/materials/Baigiang-atm-2025.pdf",
    quickFacts: [
      { label: "Mô hình OSI", value: "7 tầng", hint: "3 Media + 4 Host" },
      { label: "Mô hình TCP/IP", value: "4 tầng", hint: "Tầng Internet: IP, ARP, ICMP, IGMP" },
      { label: "Header IPv4 / UDP", value: "20B / 8B", hint: "IPv4 = 20 bytes, UDP = 8 bytes" },
      { label: "Nâng cao an toàn", value: "5 bước", hint: "Assets → Risks → Protections → Tools → Priorities" },
      { label: "Kế hoạch / Vận hành", value: "7 bước / 7 nhóm", hint: "Vòng đời 4 giai đoạn, 5 loại thông tin, 9 vấn đề" },
      { label: "Công thức rủi ro", value: "ALE = SLE × ARO", hint: "Tổn thất năm = Tổn thất đơn × Tần suất năm" },
    ],
    sections: [
      {
        partId: "C1-P1",
        badge: "CHƯƠNG 1 · PHẦN 1 (CÂU 1–41)",
        title: "Mô hình OSI & Bộ giao thức TCP/IP",
        summary: "Nắm chắc tên viết tắt chuẩn, phân nhóm Media/Host Layer, từ khóa định nghĩa từng tầng trong Slide, chuẩn kết nối và kích thước Header.",
        tables: [
          {
            caption: "7 tầng mô hình OSI (từ thấp lên cao: Physical → Application)",
            headers: ["Tầng", "Nhóm", "Thiết bị / Đơn vị / Địa chỉ", "Từ khóa ăn điểm theo Slide & Giáo trình"],
            rows: [
              ["7. Application (Ứng dụng)", "Host Layer", "Chương trình ứng dụng", "Giao diện chính để người dùng tương tác với mạng thông qua chương trình ứng dụng."],
              ["6. Presentation (Trình diễn)", "Host Layer", "ASCII → EBCDIC", "Dịch mã ký tự ASCII sang EBCDIC; nén để giảm lượng dữ liệu truyền trên mạng; mã hóa/giải mã đảm bảo sự bảo mật."],
              ["5. Session (Phiên)", "Host Layer", "Hội thoại ứng dụng", "Kiểm soát phiên hội thoại giữa trình ứng dụng cục bộ và ở xa; hỗ trợ đơn công, bán song công, song công; Checkpointing giúp phục hồi nhanh khi lỗi."],
              ["4. Transport (Giao vận)", "Host Layer", "End-to-end (TCP/UDP · Port)", "Chuyển dữ liệu chuyên dụng giữa người dùng tại thiết bị đầu cuối; kiểm soát độ tin cậy; Header chứa Source/Dest Port. Các tầng trên 'Không phải' lo truyền tin cậy."],
              ["3. Network (Mạng)", "Media Layer", "Router · Địa chỉ Logic (IP)", "Định tuyến gói tin xuyên mạng mở rộng, làm cho liên mạng (internetworking) trở nên khả thi."],
              ["2. Data Link (Liên kết dữ liệu)", "Media Layer", "Switch · Địa chỉ vật lý MAC / LLC", "Cung cấp phương tiện có tính chức năng và quy trình để truyền dữ liệu giữa các thực thể mạng. ARP chuyển địa chỉ từ tầng Mạng (IP) sang Liên kết dữ liệu (MAC)."],
              ["1. Physical (Vật lý)", "Media Layer", "Tín hiệu điện, cáp", "Định nghĩa tất cả các đặc tả về điện và vật lý; chia sẻ hiệu quả tài nguyên truyền thông giữa nhiều người dùng."],
            ],
          },
          {
            caption: "Bộ giao thức TCP/IP (4 tầng) & Các chuẩn truy cập / Header",
            headers: ["Thành phần", "Nội dung cần nhớ chính xác", "Ghi chú đối chiếu"],
            rows: [
              ["Bản chất TCP/IP (chọn 3)", "1) Tập hợp giao thức truyền thông dùng trong Internet; 2) Dùng cho các hệ thống mạng máy tính tương tự; 3) Một mô hình khái niệm.", "KHÔNG chọn 'Một mô hình giao thức'."],
              ["4 tầng TCP/IP", "Host to Network → Internet (IP, ARP, ICMP, IGMP — định tuyến từ mạng nguồn đến mạng đích) → Transport (TCP, UDP — không phụ thuộc mạng tầng dưới) → Application (qua các tầng phía dưới).", "IP phục vụ nhiều 'giao thức tầng trên' (TCP, UDP)."],
              ["Chuẩn mạng truy cập", "Ethernet = mạng cục bộ · IEEE 802.11 = mạng WLAN · PPP = modem quay số (dial-up) · PPPoE = băng rộng (ADSL, cáp).", "Slide ghi nguyên văn Ethernet là 'cục bộ'."],
              ["Kích thước Header", "IPv4 Header cơ bản = 20 bytes (160 bits) · UDP Header = 8 bytes (4 trường × 16-bit).", "Chú ý đơn vị bytes vs bits!"],
            ],
          },
        ],
        traps: [
          "Tên đầy đủ chuẩn của OSI: Open Systems Interconnection Reference Model (có 's' ở Systems).",
          "Ethernet theo slide Chương 1 chọn 'cục bộ' (không chọn LAN khi có phương án 'cục bộ').",
          "Chế độ tầng Phiên (Session): Đơn công, Bán song công, Song công — KHÔNG chọn Đa công (multiplex).",
        ],
      },
      {
        partId: "C1-P2",
        badge: "CHƯƠNG 1 · PHẦN 2 (CÂU 42–59)",
        title: "Yêu cầu An toàn mạng & Mô hình bảo mật 3D",
        summary: "Phân biệt 5 thuộc tính an toàn thông tin (CIA + Xác thực + Truy vết) và vai trò, ví dụ, hệ quả khi thiếu từng chữ D trong mô hình 3D.",
        tables: [
          {
            caption: "5 yêu cầu / thuộc tính an toàn mạng cốt lõi",
            headers: ["Thuộc tính", "Từ khóa nhận diện nhanh", "Biện pháp / Cơ chế điển hình"],
            rows: [
              ["Bí mật (Confidentiality)", "Chỉ được TRUY CẬP bởi người dùng có thẩm quyền.", "Mã hóa dữ liệu, kiểm soát truy cập."],
              ["Toàn vẹn (Integrity)", "Chỉ được CHỈNH SỬA bởi người dùng có thẩm quyền.", "Hàm băm (Hash), chữ ký số, các ràng buộc toàn vẹn."],
              ["Sẵn dùng (Availability)", "Truy cập và sử dụng kịp thời, liên tục khi cần.", "Các chuỗi cân bằng tải (Load Balancing), dự phòng HA."],
              ["Xác thực (Authenticity)", "Nguồn gốc tin cậy, có thể xác minh được.", "Xác thực danh tính, chứng thư số."],
              ["Truy vết được (Accountability)", "Lưu trữ thông tin hoạt động để điều tra, truy vết, quy trách nhiệm.", "Ghi nhật ký hệ thống (Audit/Logging)."],
            ],
          },
          {
            caption: "Mô hình bảo mật 3D (3 phương thức có độ quan trọng NGANG NHAU và bổ sung cho nhau)",
            headers: ["Chữ D", "Vai trò cốt lõi", "Ví dụ trên Slide", "Hệ quả nếu BỎ QUA"],
            rows: [
              ["Defense (Phòng thủ)", "Ngăn chặn kẻ tấn công + giảm lạm dụng/tai nạn nội bộ; giảm KHẢ NĂNG xâm nhập các TÀI SẢN có giá trị.", "Tường lửa, khóa cửa, phân quyền.", "Mạng gặp bất kỳ mối đe dọa nào từ bên trong hoặc bên ngoài."],
              ["Deterrence (Răn đe)", "Không khuyến khích nỗ lực làm suy yếu mục tiêu, quy trình kinh doanh.", "Luật pháp, kỷ luật, nuôi chó dữ trông nhà.", "Dễ bị tổn thương bởi tấn công/lạm dụng nội bộ do nhân viên không tuân thủ nội quy."],
              ["Detection (Phát hiện)", "Cảnh báo người có trách nhiệm về vi phạm chính sách / phát hiện tội phạm đang diễn ra.", "Camera giám sát, cảm biến hồng ngoại, IDS.", "Người quản lý không bao giờ nhận thức được lỗi, lạm dụng tiếp diễn không kiểm soát."],
            ],
          },
        ],
        traps: [
          "An toàn mạng bảo vệ 3 thành phần: Dữ liệu, Phần cứng, Phần mềm (không có 'ứng dụng').",
          "Chính tả 3D: Defense – Deterrence – Detection (bẫy sai chính tả: 'Deferrence').",
        ],
      },
      {
        partId: "C1-P3",
        badge: "CHƯƠNG 1 · PHẦN 3 (CÂU 60–78)",
        title: "Nâng cao an toàn, Phân tích rủi ro & Mô hình phòng thủ",
        summary: "Thuộc lòng 5 bước nâng cao an toàn, Strategy vs Tactic, bộ 3 Threat–Vulnerability–Risk, công thức ALE và 2 mô hình Lollipop vs Onion.",
        bullets: [
          "5 bước nâng cao an toàn: (1) Assets — Cái gì cần bảo vệ? → (2) Risks — Đe dọa, lỗ hổng, rủi ro là gì? → (3) Protections — Xác định 'chính sách, tiến trình và kỹ thuật' → (4) Tools — Kết quả là '1 danh sách các bước thực hiện bảo vệ được thực thi' → (5) Priorities — Thứ tự thực hiện.",
          "Strategy (Chiến lược: chủ động / proactive, kiến trúc + chính sách cho 3D) vs Tactic (Chiến thuật: phản ứng / reactive, hoạt động hàng ngày).",
          "Phân tích rủi ro cung cấp phương tiện 'đo lường hiệu quả của' kiến trúc bảo mật tổng thể. Không thể đạt 100% an toàn, nhưng có thể 'quản lý được rủi ro' đối với tài sản.",
          "4 phương pháp đánh giá rủi ro: Detailed (Chi tiết) · Baseline (Đường cơ sở) · Informal (Không chính thức) · Combined (Kết hợp). Công thức: ALE = SLE × ARO.",
        ],
        tables: [
          {
            caption: "Threat – Vulnerability – Risk & Mô hình Lollipop vs Onion",
            headers: ["Khái niệm / Mô hình", "Định nghĩa chuẩn để chọn đáp án"],
            rows: [
              ["Đe dọa (Threat) — 6 khía cạnh", "Điều gì đó có thể xảy ra sai sót và gây thiệt hại cho các tài sản có giá trị."],
              ["Rủi ro (Risk)", "XÁC SUẤT xuất hiện một sự kiện không mong muốn khai thác lỗ hổng gây hậu quả cho tài sản."],
              ["Mô hình Lollipop (Kẹo mút)", "Mô hình PHÒNG THỦ phổ biến nhất = an toàn ngoại vi (perimeter security), thiết bị điển hình là TƯỜNG LỬA; bảo vệ các ĐỐI TƯỢNG giá trị. Đặc điểm: Vỏ cứng và giòn + Nhân mềm và dai."],
              ["Mô hình Onion (Chiều sâu)", "Thứ tự 5 lớp TỪ NGOÀI VÀO TRONG: Physical Security → Monitoring → Patching → Encryption → Access Control."],
              ["Tường lửa phần cứng chuyên dụng", "Dùng cho máy chủ và hệ thống mạng 'Để đảm bảo tốc độ lọc'."],
            ],
          },
        ],
        traps: [
          "Thứ tự Onion từ ngoài vào trong: Physical Security → Monitoring → Patching → Encryption → Access Control (đừng đảo Monitoring và Patching!).",
        ],
      },
      {
        partId: "C1-P4",
        badge: "CHƯƠNG 1 · PHẦN 4 (CÂU 79–87)",
        title: "Kế hoạch bảo mật & Tổ chức quản lý bảo mật",
        summary: "Nhớ bảng con số (7 - 7 - 4 - 5 - 9), phân tách nhiệm vụ chống 'siêu quản trị viên' và 6 vị trí nhân sự bảo mật.",
        tables: [
          {
            caption: "Bảng con số & danh mục bắt buộc nhớ ở Phần 4",
            headers: ["Hạng mục", "Con số", "Chi tiết chuẩn theo Giáo trình / Slide"],
            rows: [
              ["Kế hoạch bảo mật hệ thống", "7 bước", "Bước 2 tiêu biểu: 'Xác định giá trị từng tài sản và khả năng chúng bị khai thác để tính toán mức rủi ro'."],
              ["Nhóm trách nhiệm vận hành", "7 nhóm", "Owner, Admin, O/S, Application, Level 1, Level 2, Level 3."],
              ["Vòng đời bảo mật", "4 giai đoạn", "Thứ tự chuẩn: Assessment (Đánh giá) → Policies (Chính sách) → Hardening (Gia cố) → Audit (Kiểm toán)."],
              ["Phân loại thông tin", "5 loại", "Personal, Public, Confidential, Proprietary, Secret."],
              ["Vấn đề tổ chức & quản lý", "9 vấn đề", "Phân tách nhiệm vụ quản trị giúp tránh tình trạng 'siêu quản trị viên'. Đào tạo nhận thức giảm tấn công khai thác yếu tố 'người dùng'."],
              ["6 vị trí công việc bảo mật", "6 vị trí", "Security officer (giao tiếp điều hành, ngân sách, nhân sự), Facility security officer (phản hồi đầu tiên tại cơ sở), Security administrator (tường lửa, ACL, AV, lọc spam), Trưởng phòng bảo mật, Giám đốc bảo mật, Kiến trúc sư bảo mật."],
            ],
          },
        ],
        traps: [
          "Giao tiếp với nhóm điều hành = Security officer (Nhân viên bảo mật). Tuyến phản hồi đầu tiên khi có sự cố = Facility security officer.",
        ],
      },
    ],
  },
  {
    chapter: 2,
    code: "CHƯƠNG 02",
    title: "Các nguy cơ và lỗ hổng trong bảo mật mạng",
    subtitle: "91 câu trắc nghiệm · 3 phần: Cổng dịch vụ & HTTP/FTP/SMTP, Hệ thống DNS & Tấn công DNS, Giao thức TCP/ICMP, Định tuyến (RIP/OSPF/BGP) & Switch/Router",
    slideUrl: "assets/materials/ATM-Chuong-2.pdf",
    bookUrl: "assets/materials/Baigiang-atm-2025.pdf",
    quickFacts: [
      { label: "SMTP / SMTPS", value: "25 · 465 · 587", hint: "POP3=110, IMAP=143, SNMP=162, SMB=445" },
      { label: "DNS chuẩn", value: "UDP 53 · 12B", hint: "4 loại server, 8 bước, 12 loại bản ghi" },
      { label: "RIP tối đa", value: "15 hops", hint: "16 = unreachable; chống lặp bằng giới hạn số hop" },
      { label: "OSPF", value: "7 trạng thái", hint: "Thuật toán Dijkstra (Link State)" },
      { label: "ICMP Header", value: "Type·Code·Checksum", hint: "Báo lỗi mạng & kiểm tra kết nối (ping)" },
      { label: "Switch LAN", value: "LAN / MAC", hint: "Chế độ Full Duplex" },
    ],
    sections: [
      {
        partId: "C2-P1",
        badge: "CHƯƠNG 2 · PHẦN 1 (CÂU 1–38)",
        title: "Cổng dịch vụ, Giao thức HTTP, FTP & SMTP",
        summary: "Thuộc bảng cổng chuẩn, HTTP Host Header & Request Smuggling (CL/TE), đặc tả FTP/SFTP/FTPS và bảo mật Email.",
        tables: [
          {
            caption: "Bảng tra cứu nhanh Cổng dịch vụ chuẩn",
            headers: ["Giao thức", "Cổng chuẩn", "Ghi chú cốt lõi"],
            rows: [
              ["FTP", "TCP 21 & 20", "Chỉ chạy trên TCP; dùng NHIỀU kết nối. Cổng 21: truyền điều khiển / lệnh. Cổng 20: dữ liệu."],
              ["SSH / SFTP · Telnet", "22 · 23", "SFTP = SSH File Transfer Protocol. Telnet = 23."],
              ["SMTP / SMTPS", "25 · 465 · 587", "25 (không mã hóa); 465 & 587 (có bảo mật). Gửi mail dùng SMTP, tải mail về máy dùng POP3 (110) hoặc IMAP (143)."],
              ["DNS · DHCP", "UDP 53 · 67", "Truy vấn DNS chuẩn chạy trên UDP 53. DHCP = 67."],
              ["HTTP · HTTPS", "80 · 443", "Giao tiếp giữa máy chủ web và máy khách web."],
              ["SNMP · SMB", "162 · 445", "SNMP (Trap theo slide) = 162; SMB chia sẻ file = 445."],
            ],
          },
          {
            caption: "HTTP Host Header, Request Smuggling, FTP & Email",
            headers: ["Chủ đề", "Kiến thức trọng tâm & Biện pháp phòng vệ"],
            rows: [
              ["HTTP Host Header", "BẮT BUỘC trong YÊU CẦU (request) HTTP/1.1; nhận dạng thành phần trên MÁY CHỦ mà MÁY KHÁCH giao tiếp. Có 7 dạng khai thác. Phòng chống: hạn chế host trang nội bộ cùng MÁY CHỦ với trang công cộng; 'Bảo vệ URL tuyệt đối' = dùng URL lưu trong file cấu hình."],
              ["HTTP Request Smuggling", "Can thiệp 'việc xử lý chuỗi các yêu cầu' do MÁY CHỦ front-end và back-end bất đồng giữa Content-Length (số byte Body) và Transfer-Encoding (Body theo chunk, khối không kích thước rõ ràng). 3 cách chống: HTTP/2 nhất quán + Front-end CHUẨN HÓA + Back-end TỪ CHỐI request mơ hồ."],
              ["FTP & Giải pháp thay thế", "Dùng bộ giao thức TCP/IP; tường lửa cần mở cổng và 'hướng vận chuyển'. Thiếu tính TOÀN VẸN & không mã hóa → thay bằng SFTP, FTPS, FTP over HTTPS. Top phần mềm: FileZilla, Core FTP/WinSCP, OpenSSH/Bitvise, CrossFTP."],
              ["SMTP / ESMTP / SMTPS", "Máy chủ email cần bản ghi MX. ESMTP hỗ trợ dữ liệu PHỨC HỢP (MIME). Có 4 nguy cơ chính; Open Relay bị lợi dụng gửi spam. SMTPS mã hóa 'toàn bộ lưu lượng SMTP'. Xác thực miền gửi: Sender-ID, SPF, DKIM."],
            ],
          },
        ],
        traps: [
          "Chống Request Smuggling: Front-end CHUẨN HÓA, Back-end TỪ CHỐI (không chọn Front-end từ chối).",
          "Hai phương pháp xác định kết thúc request: Content-Length và Transfer-Encoding (không tích 'chunked').",
        ],
      },
      {
        partId: "C2-P2",
        badge: "CHƯƠNG 2 · PHẦN 2 (CÂU 39–64)",
        title: "Giao thức DNS, DNSSEC & Các dạng tấn công DNS",
        summary: "Nắm 4 loại DNS Server, các loại bản ghi (A, AAAA, NS, MX, PTR), 4 nhóm tấn công DNS và cách phòng chống từng loại.",
        tables: [
          {
            caption: "Kiến trúc DNS, Bản ghi Zone & 4 loại DNS Server",
            headers: ["Thành phần", "Nội dung chuẩn cần nhớ"],
            rows: [
              ["Định nghĩa & Thông số", "'Giao thức vận hành hệ thống tên miền'; ánh xạ tên miền sang IP 'vật lý' (theo chữ trên slide); mô hình CÂY (root → TLD → domain → subdomain); cổng chuẩn UDP 53; 8 bước truy vấn; 12 loại bản ghi; DNS Header = 12 bytes."],
              ["Các bản ghi hay hỏi", "A / AAAA: tên miền → IPv4/IPv6 · PTR: IP → tên miền (phân giải ngược) · NS: máy chủ tên miền có thẩm quyền (VD: ptit.edu.vn, type=NS, class=IN) · MX: máy chủ email."],
              ["4 loại DNS Server", "1) Primary: lưu & cho phép cập nhật Zone gốc · 2) Secondary: nhận cập nhật từ Primary, đảm bảo tính sẵn dùng · 3) Authoritative: trả lời truy vấn từ dữ liệu gốc của Zone · 4) Recursive & Caching: trung gian truy vấn hộ & lưu cache."],
              ["DNSSEC", "Dùng CHỮ KÝ SỐ để bảo đảm tính hợp lệ và toàn vẹn của các truy vấn DNS (Đúng)."],
            ],
          },
          {
            caption: "4 dạng tấn công DNS & Biện pháp phòng chống",
            headers: ["Dạng tấn công", "Đặc điểm & Phòng chống"],
            rows: [
              ["1. DNS Tunneling (Đường hầm)", "Mã hóa thông tin giao thức khác vào truy vấn/trả lời DNS nối máy nhiễm mã độc trong 'mạng' với C&C / đánh cắp dữ liệu. Lưu ý: Tường lửa thường KHÔNG chặn được DNS Tunneling (phải dùng IDS, phân tích payload, phát hiện bất thường)."],
              ["2. DNS Amplification (Khuếch đại — 2 dạng)", "Gồm DNS Amplification & DNS Reflection (DDoS): giả mạo IP nguồn thành IP nạn nhân, phản hồi lớn làm tê liệt nạn nhân. Chống: chặn truy vấn DNS từ mạng ngoài vào DNS cục bộ, giám sát lưu lượng DNS, dùng dịch vụ chống DDoS bên thứ 3."],
              ["3. DNS Flood (Ngập lụt)", "Botnet gửi lượng truy vấn khổng lồ làm đình trệ hệ thống DNS."],
              ["4. DNS Spoofing (Giả mạo — 2 dạng)", "Gồm DNS Spoofing & DNS Cache Poisoning (qua chiếm quyền DNS server hoặc MITM chèn trả lời giả vào cache). Chống: dùng DNSSEC, DNS cục bộ chỉ nhận truy vấn nội bộ, điều chỉnh TTL phù hợp."],
            ],
          },
        ],
        traps: [
          "Đâu KHÔNG phải cách chống DNS Tunneling? → 'Sử dụng tường lửa' (vì cổng 53 thường được tường lửa mở).",
          "Đâu KHÔNG phải mục đích của DNS Tunneling? → 'Gây ngập lụt máy chủ DNS' (đó là DNS Flood).",
        ],
      },
      {
        partId: "C2-P3",
        badge: "CHƯƠNG 2 · PHẦN 3 (CÂU 65–91)",
        title: "Giao thức TCP/ICMP, Định tuyến (RIP/OSPF/BGP) & Thiết bị mạng",
        summary: "Phân biệt các tấn công TCP, cấu trúc ICMP, phân loại IGP vs EGP, thông số RIP vs OSPF, 4 tấn công Router và tấn công Switch.",
        tables: [
          {
            caption: "Tấn công TCP, Giao thức ICMP & Thiết bị Switch",
            headers: ["Hạng mục", "Nội dung cốt lõi"],
            rows: [
              ["3 tấn công TCP điển hình", "1) SYN Flood: ngập lụt gói SYN mở kết nối (khai thác bắt tay 3 bước; chống bằng Tường lửa / SYN proxy) · 2) TCP Land Attack: DoS gửi gói giả mạo có IP nguồn = IP đích trên cùng 1 cổng · 3) TCP Sequence Number Prediction: dự đoán số thứ tự gói trong kết nối TCP."],
              ["ICMP", "Header gồm 3 trường: Type, Code, Checksum. Dùng bởi router để báo lỗi (dịch vụ/host/router có tồn tại không) và kiểm tra kết nối qua lệnh ping."],
              ["Switch & Tấn công Switch", "Kết nối máy tính trong mạng LAN; lọc & chuyển tiếp theo LAN / MAC; hoạt động ở chế độ Full Duplex. 4 tấn công Switch phổ biến: ARP Spoofing (dẫn tới MITM), DHCP Server Spoofing, MAC Flooding (CAM overflow), MAC Spoofing. (KHÔNG có 'MAC cache spoofing')."],
            ],
          },
          {
            caption: "Phân loại Giao thức định tuyến & 4 dạng tấn công Bộ định tuyến (Router)",
            headers: ["Nhóm / Giao thức", "Chi tiết bắt buộc nhớ"],
            rows: [
              ["IGP (Định tuyến trong mạng — 3 nhóm)", "1) Distance Vector: RIP, IGRP · 2) Link State: OSPF, IS-IS · 3) Hybrid: EIGRP."],
              ["EGP (Định tuyến ngoài mạng — 1 nhóm)", "Path Vector (Vector đường dẫn): tiêu biểu là BGP."],
              ["RIP vs OSPF", "RIP: dùng 'số hop' làm thước đo, tối đa 15 hops (16 = unreachable), chống vòng lặp bằng 'giới hạn số hop'. OSPF: dùng thuật toán Dijkstra, gồm 7 trạng thái theo thứ tự: Down → Init → 2-Way → Exstart → Exchange → Loading → Full."],
              ["4 tấn công Router", "1) PMA (Packet Mistreating Attacks): xử lý sai gói tin nhằm chèn mã độc · 2) RTP (Routing Table Poisoning): đầu độc bảng định tuyến · 3) HAR (Hit and Run): tấn công thử nghiệm / chớp nhoáng · 4) PA (Persistent Attacks): tấn công liên tục vào router."],
            ],
          },
        ],
        traps: [
          "Số hop tối đa của RIP là 15 (không chọn 16!).",
          "7 trạng thái OSPF: Down → Init → 2-Way → Exstart → Exchange → Loading → Full (2-Way đứng trước Exstart!).",
          "IGP có 3 nhóm (Distance Vector, Link State, Hybrid) — KHÔNG tích Path Vector vào IGP vì Path Vector (BGP) thuộc EGP.",
        ],
      },
    ],
  },
  {
    chapter: 3,
    code: "CHƯƠNG 03",
    title: "Các kỹ thuật tấn công mạng",
    subtitle: "54 câu trắc nghiệm · 3 phần: Ethical Hacking & Do thám (DNS/Google Hacking), Kỹ thuật Rà quét (6 kiểu Port Scan), Xâm nhập Wi-Fi & Kali Linux",
    slideUrl: "assets/materials/ATM-Chuong-3.pdf",
    bookUrl: "assets/materials/Baigiang-atm-2025.pdf",
    quickFacts: [
      { label: "Dạng Hack / Giai đoạn", value: "6 dạng / 6 bước", hint: "Recon → Scan → Gain → Maintain → Clear → Report" },
      { label: "Do thám / DNS Recon", value: "7 bước / 6 kỹ thuật", hint: "Footprinting, Scanning, Enumeration" },
      { label: "Rà quét / Quét cổng", value: "3 loại / 6 kỹ thuật", hint: "SYN, XMAS, FIN, TCP ngược, ACK..." },
      { label: "Xâm nhập / Wi-Fi", value: "5 nhóm / 8 bước", hint: "airmon → airodump → aireplay → aircrack" },
    ],
    sections: [
      {
        partId: "C3-P1",
        badge: "CHƯƠNG 3 · PHẦN 1 (CÂU 1–27)",
        title: "Khái quát Ethical Hacking, Do thám DNS & Máy tìm kiếm",
        summary: "Thuộc 6 giai đoạn Ethical Hacking, 7 bước do thám, bảng 5 công cụ Do thám DNS và các toán tử Google Hacking.",
        tables: [
          {
            caption: "6 giai đoạn Ethical Hacking & Khái niệm Do thám",
            headers: ["Giai đoạn / Khái niệm", "Đặc điểm nhận diện chuẩn"],
            rows: [
              ["1. Reconnaissance (Do thám)", "Tập các 'kỹ thuật và quá trình' bí mật thu thập thông tin mục tiêu (chủ động hoặc bị động) theo 7 bước. Gồm 3 quá trình: Footprinting, Scanning, Enumeration. Do thám chủ động tương tác trực tiếp → thông tin chính xác nhưng dễ lộ."],
              ["2. Scanning (Rà quét)", "Chủ động kiểm tra máy/mạng đích để tìm các lỗ hổng có thể khai thác (Nmap, Nessus...)."],
              ["3. Gaining Access (Giành truy cập)", "Đã xác định lỗ hổng và khai thác để xâm nhập vào hệ thống (công cụ tiêu biểu: Metasploit)."],
              ["4. Maintaining Access (Duy trì)", "Cài đặt backdoor / cửa hậu để tiếp tục truy cập hệ thống trong tương lai."],
              ["5. Clearing Tracks & 6. Reporting", "Xóa dấu vết và lập báo cáo kiểm thử xâm nhập."],
              ["Do thám DNS (6 kỹ thuật)", "Thu thập thông tin về các 'bản ghi' và 'máy chủ' đích; không ảnh hưởng đến 'địa chỉ IP' nào để tiết lộ thông tin của bất kỳ 'mạng' nào; chỉ thực hiện được với tổ chức 'không kiểm tra lưu lượng DNS'. (KHÔNG có kỹ thuật 'Zone moving')."],
            ],
          },
          {
            caption: "5 Công cụ Do thám DNS & Các máy tìm kiếm / Toán tử Google Dorking",
            headers: ["Công cụ / Toán tử", "Chức năng nguyên văn trên Slide & Giáo trình"],
            rows: [
              ["Nslookup", "Minh họa cho tra cứu ngược DNS (Reverse DNS lookup)."],
              ["Dig", "Cho phép thu thập thông tin DNS (tiện dụng hơn nslookup)."],
              ["DNSRecon", "Cho phép thu thập thông tin DNS và được phát triển bằng ngôn ngữ PYTHON."],
              ["DNSEnum & Fierce", "Liệt kê thông tin DNS và khám phá các khối địa chỉ IP không liên tục."],
              ["Maltego", "Thu thập thông tin tình báo (OSINT) và điều tra số."],
              ["3 máy tìm kiếm do thám", "Google (Google Hacking — tìm lỗ hổng trong 'cấu hình' hoặc 'mã'), Shodan (tự động dò quét và LƯU TRỮ thông tin thiết bị kết nối Internet rồi cho tìm kiếm), DuckDuckGo."],
              ["Toán tử tìm kiếm", "site: giới hạn trong 1 tên miền · related: tên miền liên quan · inurl: chứa từ khóa trong URL · allinurl: chứa cả URL · filetype: tìm phần mở rộng (.png, .php...) · * : wildcard tìm biến thể (+ ghép, - loại trừ, | OR)."],
            ],
          },
        ],
        traps: [
          "Chú ý chính tả: Footprinting, Scanning, Enumeration (bẫy sai: Emuneration, Fingerprint, Numeration).",
          "Máy tìm kiếm do thám chọn 3: Shodan, DuckDuckGo, Google Hacking (không tích 'Dorking' đứng lẻ ở câu 22).",
        ],
      },
      {
        partId: "C3-P2",
        badge: "CHƯƠNG 3 · PHẦN 2 (CÂU 28–40)",
        title: "Kỹ thuật Rà quét (Port Scanning & Nmap)",
        summary: "Bảng đối chiếu cờ gửi đi và gói phản hồi (Cổng Mở vs Cổng Đóng) của 6 kỹ thuật quét cổng — phần rất dễ nhầm RST với RST/ACK!",
        tables: [
          {
            caption: "Đối chiếu các kỹ thuật Quét cổng (3 dạng rà quét: Port, Network, Vulnerability · 6 kỹ thuật quét cổng)",
            headers: ["Kỹ thuật quét", "Gói gửi đi", "Phản hồi khi CỔNG MỞ", "Phản hồi khi CỔNG ĐÓNG"],
            rows: [
              ["SYNScan (-sS, bán mở)", "Gửi gói SYN, không hoàn tất kết nối (IDS ít ghi log).", "Trả về gói SYN/ACK", "Trả về gói RST"],
              ["XMASScan (-sX)", "Gửi gói bật 3 cờ: URG, FIN, PSH.", "Không có phản hồi", "Trả về gói RST/ACK"],
              ["FINScan (-sF)", "Gửi 1 gói chỉ chứa cờ FIN.", "Không có phản hồi", "Trả về gói RST/ACK"],
              ["Quét cờ TCP ngược", "Gửi gói có cờ (FIN, URG, PSH) hoặc không cờ (Null).", "Không có phản hồi", "Trả về gói RST (chú ý slide ghi RST!)"],
              ["Quét thăm dò cờ ACK", "Gửi gói thăm dò cờ ACK.", "KHÔNG xác định cổng mở/đóng!", "Dùng để tìm bộ luật tường lửa, xem tường lửa có trạng thái (stateful) không và cổng nào bị lọc."],
              ["Lệnh Nmap hay hỏi", "nmap -sU -v = UDP Scan · nmap -sC -v = Rà quét điểm yếu, lỗ hổng bảo mật dùng script ngầm định · Script Nmap quét CVE = Vulscan.", "Công cụ quét lỗ hổng Web OWASP = ZAP", "Công cụ quét lỗ hổng hệ thống hãng Tenable = Nessus."],
            ],
          },
        ],
        traps: [
          "So sánh kỹ phản hồi Cổng Đóng theo Slide: SYNScan & Quét cờ TCP ngược trả về 'RST', còn XMASScan & FINScan trả về 'RST/ACK'!",
          "Kỹ thuật duy nhất KHÔNG xác định cổng mở hay đóng mà dùng dò tường lửa stateful: Quét thăm dò cờ ACK.",
        ],
      },
      {
        partId: "C3-P3",
        badge: "CHƯƠNG 3 · PHẦN 3 (CÂU 41–54)",
        title: "Kỹ thuật Xâm nhập, Xâm nhập Wi-Fi (8 bước) & Bộ công cụ Kali Linux",
        summary: "Phân biệt chính xác chức năng 4 thành phần trong họ Aircrack-ng và các công cụ Fern Wifi Cracker, Kismet, Ettercap, Crack mật khẩu.",
        tables: [
          {
            caption: "Bộ công cụ Wireless Attacks & MITM / Password trên Kali Linux",
            headers: ["Công cụ", "Chức năng chuẩn xác để khoanh ngay"],
            rows: [
              ["Bộ aircrack-ng (tổng thể)", "Bộ công cụ cho phép phát hiện, giám sát, bắt gói và phá mật khẩu Wi-Fi."],
              ["1. airmon-ng", "Liệt kê các wifi interface & Giám sát mạng Wi-Fi (bật monitor mode)."],
              ["2. airodump-ng", "Bắt các gói trong lưu lượng Wi-Fi & bắt dữ liệu cần thiết (handshake) từ mạng cần giám sát."],
              ["3. aireplay-ng", "Phát lại frame, chèn dữ liệu & HỦY XÁC THỰC (deauth) các máy khách đang kết nối."],
              ["4. aircrack-ng (thành phần)", "Trực tiếp PHÁ MẬT KHẨU Wi-Fi (hỗ trợ WEP, WPA, WPA2)."],
              ["Fern Wifi Cracker", "Công cụ phá khóa mạng Wi-Fi WEP/WPA/WPA2 CÓ GIAO DIỆN ĐỒ HỌA (GUI)."],
              ["Kismet", "Công cụ phát hiện, giám sát và IDS cho giao tiếp không dây (Wi-Fi và Bluetooth)."],
              ["Ettercap", "Công cụ phân tích lưu lượng mạng có tính năng bổ sung (tấn công MITM)."],
              ["Crack mật khẩu vs Mã hóa", "Crack mật khẩu: John the Ripper, L0phtCrack, LC4. KHÔNG phải công cụ crack mật khẩu: VeraCrypt (mã hóa ổ đĩa)."],
            ],
          },
        ],
        traps: [
          "Quy trình xâm nhập Wi-Fi gồm 8 bước; nhóm kỹ thuật xâm nhập gồm 5 nhóm (Rà quét hệ thống KHÔNG phải là kỹ thuật xâm nhập!).",
          "Mẹo nhớ nhanh họ Aircrack: airMON = MONitor (giám sát) · airoDUMP = bắt gói · aiREPLAY = phát lại / hủy xác thực · airCRACK = phá mật khẩu.",
        ],
      },
    ],
  },
  {
    chapter: 4,
    code: "CHƯƠNG 04 & ĐỀ CUỐI KỲ",
    title: "Giải pháp Phòng ngừa & Tổng hợp Cuối kỳ (ATM_Final)",
    subtitle: "Tổng hợp kiến thức Chương 4 (Kế hoạch an toàn, Quản lý bản vá, Sao lưu, Proxy, An ninh vật lý, HĐH & Thiết bị) và các câu thực chiến trong đề cuối kỳ",
    slideUrl: "assets/materials/ATM-Chuong-4.pdf",
    bookUrl: "assets/materials/Baigiang-atm-2025.pdf",
    quickFacts: [
      { label: "3 loại Proxy", value: "Forward·Reverse·Anon", hint: "KHÔNG có Backward proxy" },
      { label: "Sao lưu nhanh/phục hồi chậm", value: "Incremental", hint: "Sao lưu là chủ động / định kỳ, tự động" },
      { label: "Thử nghiệm bản vá", value: "Testing", hint: "Vá lỗi phần mềm + cải tiến tính năng" },
      { label: "Mô hình HĐH cổ điển", value: "BLP · Biba · CW", hint: "Bell-LaPadula, Biba, Clark-Wilson" },
      { label: "OWASP Top 10 (2021)", value: "A02→A03→A04→A05", hint: "Crypto → Injection → Insecure Design → Misconfig" },
      { label: "Lỗ hổng vật lý", value: "4 đối tượng", hint: "Tòa nhà, tài liệu, hồ sơ, thiết bị" },
    ],
    sections: [
      {
        partId: "CF-P1",
        badge: "CHƯƠNG 4 & TỔNG HỢP CUỐI KỲ",
        title: "Trọng tâm Chương 4 & Các câu phân loại trong Đề cuối kỳ (ATM_Final)",
        summary: "Nắm trọn các khái niệm Chương 4 xuất hiện dày đặc trong đề thi cuối kỳ: Kế hoạch an toàn, Quản lý bản vá, Sao lưu, Proxy, Bảo mật HĐH/Di động/Người dùng và OWASP.",
        tables: [
          {
            caption: "Kiến thức cốt lõi Chương 4 xuất hiện trong Đề tổng hợp cuối kỳ",
            headers: ["Chủ đề Chương 4", "Từ khóa & Đáp án chuẩn theo Giáo trình"],
            rows: [
              ["Kế hoạch an toàn (Security Plan)", "Tài liệu văn bản đảm bảo tính 'Toàn vẹn' của hoạt động và tính 'Bảo mật' của tài sản quan trọng (nguyên văn Slide C4 tr.4 & Giáo trình tr.102). Các framework cung cấp các 'mô hình chuẩn'. Bước Đánh giá công nghệ nhằm chủ động 'giảm thiểu rủi ro'. Thành phần chuẩn ghi là 'Hỗ trợ và vận hành dữ liệu' (bẫy sai: 'Hỗ trợ và vận hành')."],
              ["Best practices phòng thủ mạng", "Gồm: Tường lửa, Mã hóa, Bảo mật ứng dụng, Sao lưu hệ thống, Bảo mật vật lý, Gia cố HĐH, Cập nhật bản vá, Xây dựng KẾ HOẠCH bảo mật hệ thống (bẫy sai: 'Xây dựng chiến lược bảo mật hệ thống')."],
              ["Quản lý bản vá (Patch Management)", "Khắc phục lỗ hổng trong thành phần 'phần mềm' và còn dùng để 'cải tiến tính năng'. Thử nghiệm bản vá trên hệ thống mẫu/phạm vi hẹp thuộc giai đoạn 'Testing'."],
              ["Sao lưu dữ liệu (Backup)", "Là phương pháp 'chủ động', cần thực hiện 'định kỳ, tự động'. Loại sao lưu NHANH nhưng khôi phục CHẬM là 'Incremental' (sao lưu tăng dần)."],
              ["Máy chủ Proxy", "3 loại hợp lệ: Forward proxy, Reverse proxy, Anonymous proxy. (KHÔNG có 'Backward proxy')."],
              ["Lỗ hổng vật lý & Người dùng & Di động", "Lỗ hổng vật lý tồn tại ở 4 đối tượng: 'Tòa nhà, tài liệu, hồ sơ, thiết bị'. Đe dọa thường gặp nhất với người dùng: 'Phishing'. Bảo mật di động: 'Tách biệt không gian làm việc của các ứng dụng' (sandbox)."],
              ["Bảo mật Hệ điều hành & Web", "Bell-LaPadula, Biba, Clark-Wilson là các mô hình đảm bảo an toàn 'Cổ điển' cho HĐH. Thứ tự OWASP Top 10 2021 (A02→A05): Cryptographic Failures → Injection → Insecure Design → Security Misconfiguration."],
            ],
          },
        ],
        traps: [
          "Thứ tự OWASP Top 10 2021: Cryptographic Failures (A02) đứng TRƯỚC Injection (A03) → Insecure Design (A04) → Security Misconfiguration (A05)!",
          "Incremental Backup = sao lưu nhanh, khôi phục chậm.",
          "Best practices phòng thủ mạng: 'Xây dựng KẾ HOẠCH bảo mật hệ thống' là đúng; câu ghi 'Xây dựng CHIẾN LƯỢC bảo mật hệ thống' là đáp án SAI cần chọn khi đề hỏi 'Đâu KHÔNG phải...'.",
        ],
      },
    ],
  },
];
