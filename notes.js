// Sổ tay ghi nhớ. Mỗi dòng: [giá trị, ý nghĩa, [số câu trong ngân hàng]].
// Toàn bộ rút từ đáp án đúng của ngân hàng câu hỏi; số câu là nguồn để đối chiếu.
const NOTES = {
  han: {
    name: 'Thời hạn',
    groups: [
      ['Chuẩn bị hồ sơ và mở thầu', [
        ['07 ngày làm việc', 'Thời gian chuẩn bị HSDT tối thiểu, đấu thầu trong nước', [119, 236]],
        ['14 ngày làm việc', 'Thời gian chuẩn bị HSDT tối thiểu, đấu thầu quốc tế', [119]],
        ['24 giờ', 'Thời gian chào giá trực tuyến tối thiểu, tính từ thời điểm bắt đầu chào giá', [119]],
        ['03 ngày làm việc', 'Tối thiểu từ khi sửa đổi HSMT đến ngày có thời điểm đóng thầu (đấu thầu trong nước)', [120]],
        ['03 ngày làm việc', 'Gia hạn đóng thầu tối thiểu khi không có hoặc chỉ có 01 nhà thầu nộp hồ sơ', [256, 257]],
        ['03 ngày', 'Đăng tải dự toán được duyệt sau KHLCNT, tối thiểu trước ngày có thời điểm đóng thầu', [253]],
        ['10 ngày', 'Mốc trước ngày mở thầu mà giá gói thầu được cập nhật nếu cần thiết', [74]],
        ['02 giờ', 'Mở thầu trong vòng bao lâu kể từ thời điểm đóng thầu', [128]],
        ['24 giờ', 'Đăng tải biên bản mở thầu kể từ thời điểm mở thầu', [128, 157]],
        ['9 giờ 00', 'Của ngày làm việc tiếp theo: gia hạn tối thiểu đến mốc này khi Hệ thống gặp sự cố và thời điểm đóng thầu mới rơi vào 17 giờ 30', [163]]
      ]],
      ['Hiệu lực hồ sơ và bảo đảm dự thầu', [
        ['180 ngày', 'Hiệu lực HSDT tối đa kể từ ngày đóng thầu', [246]],
        ['Cộng 30 ngày', 'Hiệu lực bảo đảm dự thầu = hiệu lực HSDT cộng thêm. Ví dụ HSDT 120 ngày thì bảo đảm 150 ngày', [140, 238]],
        ['14 ngày', 'Hoàn trả hoặc giải tỏa bảo đảm dự thầu khi nhà thầu từ chối gia hạn hiệu lực', [151]],
        ['05 ngày làm việc', 'Không đến hoặc từ chối thương thảo trong thời hạn này (trong nước) thì không được hoàn trả bảo đảm dự thầu', [141]],
        ['30 ngày', 'Gia hạn, khôi phục hiệu lực HSDT tối thiểu khi mời nhà thầu hạng hai vào hoàn thiện hợp đồng', [213]]
      ]],
      ['Đăng tải và chào lại giá', [
        ['05 ngày làm việc', 'Đăng tải KHLCNT, KQLCNT, quyết định hủy thầu kể từ ngày được phê duyệt', [157, 210]],
        ['10 ngày', 'Tối đa để chuẩn bị và nộp hồ sơ chào lại giá, tính từ ngày Chủ đầu tư gửi văn bản đề nghị', [259]],
        ['10 ngày', 'Tối đa để phê duyệt điều chỉnh giá gói thầu khi đàm phán giá theo khoản 9 Điều 36', [276]]
      ]],
      ['Kiến nghị', [
        ['Trước đóng thầu', 'Hạn gửi đơn kiến nghị về nội dung HSMT, HSMCG', [288, 297]],
        ['10 ngày', 'Hạn gửi đơn kiến nghị về KQLCNT, kể từ ngày KQLCNT được đăng tải', [289]],
        ['07 ngày làm việc', 'Chủ đầu tư giải quyết đơn, cả trước và sau khi có KQLCNT', [288, 300]],
        ['05 ngày làm việc', 'Hạn gửi tiếp lên Người có thẩm quyền nếu không đồng ý hoặc Chủ đầu tư không trả lời', [44, 290, 298]],
        ['07 ngày làm việc', 'Người có thẩm quyền giải quyết kiến nghị trước khi có thông báo KQLCNT', [298]],
        ['30 ngày', 'Người có thẩm quyền trả lời kiến nghị về KQLCNT', [44, 294]]
      ]],
      ['Kế hoạch và hợp đồng', [
        ['06 đến 12 tháng', 'Khoảng nhu cầu tổng thể làm căn cứ lập KHLCNT cho Mua sắm thường xuyên', [72]],
        ['12 tháng', 'Tham chiếu KQLCNT hàng hóa, dịch vụ tương tự: tối đa trước ngày trình KHLCNT', [89]],
        ['12 tháng', 'Thời gian tối đa để áp dụng mua sắm trực tiếp', [80]],
        ['36 tháng', 'Thời hạn tối đa của thỏa thuận khung; gia hạn không quá 24 tháng', [110]],
        ['05 năm', 'Tổng thời gian hợp đồng vận hành hạ tầng kỹ thuật gồm cả gia hạn; chỉ gia hạn một lần', [30]]
      ]],
      ['Xử lý vi phạm', [
        ['Tối thiểu 01 năm', 'Cấm tham gia: cung cấp hồ sơ, tài liệu giả mạo để được trúng thầu', [19]],
        ['Tối thiểu 02 năm', 'Cấm tham gia: gửi đơn thư tố cáo sai sự thật, ảnh hưởng uy tín Tập đoàn', [20]],
        ['06 tháng', 'Khóa chức năng chào giá trực tuyến khi trúng thầu mà từ chối thực hiện hợp đồng', [161]],
        ['01/11/2025', 'Ngày Quy chế LCNT (QĐ 12869) có hiệu lực thi hành', [1]]
      ]]
    ]
  },
  so: {
    name: 'Giá trị và tỷ lệ',
    groups: [
      ['Hạn mức tiền', [
        ['500 triệu đồng', 'Hạng mục Mua sắm thường xuyên, cho SXKD, cho KHCN không quá mức này được không hình thành gói thầu', [28]],
        ['50 triệu đồng', 'Hạng mục thuộc dự án đầu tư không quá mức này được không hình thành gói thầu', [29]],
        ['100 triệu đồng', 'Mỗi lần mua sắm không vượt mức này thì không cần ký hợp đồng', [31]]
      ]],
      ['Bảo đảm dự thầu, bảo đảm hợp đồng', [
        ['3% giá gói thầu', 'Bảo đảm dự thầu tối đa. Gói 08 tỷ thì không quá 240 triệu đồng', [139, 237]],
        ['100 đến 500 triệu', 'Bảo đảm thực hiện hợp đồng phù hợp với hợp đồng 05 tỷ, tức 2% đến 10%', [112]],
        ['Trên 10% đến 30%', 'Bảo đảm thực hiện hợp đồng khi có đơn giá thấp khác thường', [203]]
      ]],
      ['Tỷ lệ trong đánh giá', [
        ['70%', 'Điểm kỹ thuật tối thiểu không được thấp hơn, so với tổng số điểm', [145, 205]],
        ['70% đến 80%', 'Tỷ trọng điểm kỹ thuật của gói tư vấn khi kết hợp kỹ thuật và giá; điểm giá 20% đến 30%', [172]],
        ['Kỹ thuật 20%, giá 80%', 'Ví dụ tỷ trọng phù hợp cho gói hàng hóa phức tạp', [173]],
        ['30%', 'Số tiêu chí chi tiết được thêm mức "chấp nhận được", tối đa. 10 tiêu chí thì 03, 20 tiêu chí thì 06', [144, 239]]
      ]],
      ['Khối lượng và điều chỉnh', [
        ['150%', 'Khối lượng tối đa để áp dụng mua sắm trực tiếp', [80]],
        ['Từ 30% trở lên', 'Mức không được chuyển nhượng khi tự thực hiện gói thầu', [95]],
        ['Từ 20% trở lên', 'Đấu thầu trước, gói tư vấn: giá gói thầu tăng đến mức này thì không được bổ sung khối lượng để ký hợp đồng', [103]],
        ['1% giá gói thầu', 'Mức tối đa của vật tư thông dụng được bổ sung, thay thế khi chỉ có 01 nhà thầu (khoản 19.a Điều 36)', [260, 282]]
      ]],
      ['Số lượng tối thiểu, tối đa', [
        ['03 nhà thầu', 'Tối thiểu trong danh sách ngắn của đấu thầu hạn chế', [123]],
        ['03 loại tiền tệ', 'Tối đa cho đồng tiền dự thầu trong đấu thầu quốc tế', [85]],
        ['01 báo giá', 'Tối thiểu để xác định giá gói thầu; khuyến khích nhiều hơn và lấy trung bình', [75]]
      ]]
    ]
  }
};
// Vai trò: [ai, [[việc, [câu]]]]
const ROLES = [
  ['Người có thẩm quyền', [['Tổ chức lập và phê duyệt KHLCNT', [38]], ['Điều chỉnh nhiệm vụ, thẩm quyền của Chủ đầu tư', [45]], ['Quyết định hủy thầu khi HSMT không tuân thủ quy định', [40]], ['Giải quyết kiến nghị ở cấp thứ hai; có thể tạm dừng ký kết, thực hiện hợp đồng', [44, 292]], ['Cho phép tách phần không có nhà thầu đáp ứng thành gói riêng', [265]]]],
  ['Chủ đầu tư', [['Thành lập Tổ chuyên gia, Tổ thẩm định', [49, 53]], ['Phê duyệt danh sách ngắn, phương án đàm phán, danh sách đáp ứng kỹ thuật', [47, 52, 233]], ['Xử lý tình huống trong đấu thầu', [270]], ['Hủy thầu khi tất cả hồ sơ đều không đáp ứng', [41]], ['Giải quyết kiến nghị ở cấp thứ nhất', [43]], ['Thương thảo, hoàn thiện, ký kết hợp đồng', [46]]]],
  ['Tổ chuyên gia', [['Lập HSMT, HSYC, HSMCG và đánh giá HSDT, HSĐX, HSCG', [50]], ['Đề xuất phương án xử lý tình huống', [50]], ['Chỉnh sửa HSMT theo kiến nghị thẩm định', [223]]]],
  ['Tổ thẩm định', [['Kiểm tra sự phù hợp với Quy chế, lập Báo cáo thẩm định', [54, 218]], ['Đề nghị cơ quan chuyên môn cho ý kiến bằng văn bản', [55]], ['Nêu kiến nghị, không tự sửa HSMT', [223]]]],
  ['Đoàn đàm phán', [['Xây dựng Phương án đàm phán trình Chủ đầu tư', [52]], ['Lập Báo cáo kết quả đàm phán', [214]]]],
  ['Đơn vị sử dụng', [['Quản lý, vận hành sau tiếp nhận; phối hợp nghiệm thu', [60]], ['Ký hợp đồng, đơn đặt hàng theo thỏa thuận khung', [60]]]],
  ['Tổng Giám đốc Tập đoàn', [['Chấp nhận chủ trương lựa chọn nhà thầu trong trường hợp đặc biệt', [96]], ['Chấp thuận thay bằng hàng hóa khác do nhà sản xuất không giao được', [264]], ['Chấp thuận chủ trương với giải pháp nâng cao chất lượng (khoản 20 Điều 36)', [268]]]],
  ['Ban Đầu tư - Xây dựng', [['Đầu mối tiếp nhận, kiểm tra, đề xuất xử lý vi phạm', [21]], ['Chủ trì danh sách nhà thầu chiến lược', [65]], ['Giải quyết kiến nghị về đề thi, đáp án, kết quả thi', [69]]]],
  ['Các Ban chuyên môn', [['Chủ trì danh sách hãng sản xuất chiến lược', [64]]]],
  ['Học viện Viettel', [['Đào tạo, thi và cấp chứng chỉ', [66]]]]
];
// Trình tự: lấy nguyên văn đáp án đúng, tách theo dấu →
const FLOWS = [['Vị trí của lựa chọn nhà thầu trong mua sắm', 6], ['Đấu thầu rộng rãi, một giai đoạn một túi hồ sơ', 121], ['Đàm phán trực tiếp', 130], ['Đánh giá HSDT theo Quy trình 01', 189], ['Ký hợp đồng trực tiếp', 32]];
// Bảng ghép: [tên, khi nào dùng, tiêu chí, [câu]]
const METHODS = [
  ['Giá thấp nhất', 'Tư vấn đơn giản, quy trình rõ ràng; HSĐX và HSCG', 'Giá sau sửa lỗi, hiệu chỉnh, trừ giảm giá thấp nhất', [167, 168, 174]],
  ['Giá đánh giá', 'So cả chi phí vận hành, bảo dưỡng trong vòng đời', 'Giá đánh giá thấp nhất', [170, 180, 183]],
  ['Giá cố định', 'Gói đơn giản, giá không được vượt giá gói thầu', 'Điểm kỹ thuật cao nhất', [175, 182, 183]],
  ['Kết hợp kỹ thuật và giá', 'Gói phức tạp mà hai phương pháp giá có thể không bảo đảm chất lượng', 'Điểm tổng hợp cao nhất', [179, 181, 183]],
  ['Dựa trên kỹ thuật', 'Tư vấn kỹ thuật cao, đặc thù; công nghệ chiến lược', 'Điểm kỹ thuật cao nhất', [169, 178, 183]]
];
const CONTRACTS = [
  ['Trọn gói', 'Giá không đổi suốt thời gian thực hiện; thanh toán không cần xác nhận khối lượng chi tiết', [107]],
  ['Đơn giá cố định', 'Rõ chủng loại, chưa rõ số lượng; thời gian ngắn, ít biến động giá', [108]],
  ['Đơn giá điều chỉnh', 'Giá quyết toán dựa trên giá do cơ quan thuộc Bộ Quốc phòng phê duyệt', [115]],
  ['Theo thời gian', 'Sửa chữa, bảo trì máy móc; tình trạng khẩn cấp', [109]],
  ['Theo kết quả đầu ra', 'Dịch vụ thanh toán theo kết quả nghiệm thu về chất lượng, số lượng', [109]],
  ['Theo tỷ lệ phần trăm', 'Bảo hiểm công trình', [109]]
];
const ABBR = [['LCNT', 'Lựa chọn nhà thầu'], ['KHLCNT', 'Kế hoạch lựa chọn nhà thầu'], ['KQLCNT', 'Kết quả lựa chọn nhà thầu'], ['HSMT / HSDT', 'Hồ sơ mời thầu / Hồ sơ dự thầu'], ['HSYC / HSĐX', 'Hồ sơ yêu cầu / Hồ sơ đề xuất (chỉ định thầu, đặt hàng, giao nhiệm vụ)'], ['HSMCG / HSCG', 'Hồ sơ mời chào giá / Hồ sơ chào giá (chào giá trực tuyến)'], ['HSMQT', 'Hồ sơ mời quan tâm'], ['HSĐXKT / HSĐXTC', 'Hồ sơ đề xuất về kỹ thuật / về tài chính (hai túi hồ sơ)'], ['A-HSMT, A-HSDT', 'Hồ sơ trên Cổng thầu Viettel'], ['E-HSMT', 'Hồ sơ mời thầu trên Mạng đấu thầu quốc gia'], ['SXKD / KHCN / QPAN', 'Sản xuất kinh doanh / Khoa học và công nghệ / Quốc phòng, an ninh']];
