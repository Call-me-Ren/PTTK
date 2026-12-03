"""
build_slides.py — Sinh bộ Slide Bảo vệ Đồ án 8 (13 slides, 16:9 widescreen)
Thư mục đầu ra: bao-ve/Slide_Bao_Ve_Nhom8.pptx
Thiết kế theo bảng màu SGU Hotel PMS: Navy (#0F172A), Primary Blue (#1D4ED8), Light Canvas (#F8FAFC).
"""

import os
from pathlib import Path
from PIL import Image
from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from pptx.enum.shapes import MSO_SHAPE

ROOT = Path(__file__).resolve().parent.parent
OUT_DIR = Path(__file__).resolve().parent
OUT_PPTX = OUT_DIR / "Slide_Bao_Ve_Nhom8.pptx"

# Palette SGU Hotel PMS
NAVY = RGBColor(15, 23, 42)        # #0F172A
DARK_BLUE = RGBColor(30, 58, 138)  # #1E3A8A
PRIMARY = RGBColor(29, 78, 216)    # #1D4ED8
SOFT_BLUE = RGBColor(239, 246, 255)# #EFF6FF
BORDER_BLUE = RGBColor(191, 219, 254) # #BFDBFE
BG_LIGHT = RGBColor(248, 250, 252) # #F8FAFC
WHITE = RGBColor(255, 255, 255)
TEXT_MAIN = RGBColor(15, 23, 42)   # #0F172A
TEXT_SUB = RGBColor(71, 85, 105)   # #475569
TEXT_MUTED = RGBColor(100, 116, 139) # #64748B
BORDER = RGBColor(226, 232, 240)   # #E2E8F0

GREEN = RGBColor(16, 185, 129)     # #10B981
GREEN_BG = RGBColor(236, 253, 245)
GREEN_TEXT = RGBColor(4, 120, 87)
AMBER = RGBColor(245, 158, 11)     # #F59E0B
AMBER_BG = RGBColor(255, 251, 235)
AMBER_TEXT = RGBColor(180, 83, 9)
PURPLE = RGBColor(139, 92, 246)    # #8B5CF6
RED = RGBColor(239, 68, 68)        # #EF4444

FONT_NAME = "Segoe UI"


def set_bg(slide, color):
    bg = slide.background
    fill = bg.fill
    fill.solid()
    fill.fore_color.rgb = color


def add_rect(slide, left, top, width, height, fill_color=WHITE, line_color=None, line_pt=1, rounded=False):
    shape_type = MSO_SHAPE.ROUNDED_RECTANGLE if rounded else MSO_SHAPE.RECTANGLE
    shp = slide.shapes.add_shape(shape_type, Inches(left), Inches(top), Inches(width), Inches(height))
    if rounded:
        try:
            shp.adjustments[0] = 0.04
        except Exception:
            pass
    shp.fill.solid()
    shp.fill.fore_color.rgb = fill_color
    if line_color:
        shp.line.color.rgb = line_color
        shp.line.width = Pt(line_pt)
    else:
        shp.line.fill.background()
    return shp


def add_textbox(slide, left, top, width, height, text="", size=13, bold=False, color=TEXT_MAIN, align=PP_ALIGN.LEFT, valign=MSO_ANCHOR.TOP):
    tb = slide.shapes.add_textbox(Inches(left), Inches(top), Inches(width), Inches(height))
    tf = tb.text_frame
    tf.word_wrap = True
    tf.vertical_anchor = valign
    tf.margin_left = Inches(0.04)
    tf.margin_right = Inches(0.04)
    tf.margin_top = Inches(0.02)
    tf.margin_bottom = Inches(0.02)
    if text:
        p = tf.paragraphs[0]
        p.alignment = align
        r = p.add_run()
        r.text = text
        r.font.name = FONT_NAME
        r.font.size = Pt(size)
        r.font.bold = bold
        r.font.color.rgb = color
    return tb


def add_bullets(tf, items, size=12.5, space_after=6, color=TEXT_MAIN):
    """items: list of (bold_prefix, normal_text) or plain str"""
    for idx, item in enumerate(items):
        p = tf.paragraphs[0] if idx == 0 else tf.add_paragraph()
        p.space_after = Pt(space_after)
        p.line_spacing = 1.18
        if isinstance(item, tuple):
            prefix, body = item
            r0 = p.add_run()
            r0.text = "• " + prefix + " "
            r0.font.name = FONT_NAME
            r0.font.size = Pt(size)
            r0.font.bold = True
            r0.font.color.rgb = NAVY

            r1 = p.add_run()
            r1.text = body
            r1.font.name = FONT_NAME
            r1.font.size = Pt(size)
            r1.font.bold = False
            r1.font.color.rgb = color
        else:
            r = p.add_run()
            r.text = "• " + item
            r.font.name = FONT_NAME
            r.font.size = Pt(size)
            r.font.color.rgb = color


def add_header(slide, title, subtitle, slide_num, total_slides=13, tag="NHÓM 8 • SGU HOTEL PMS"):
    set_bg(slide, BG_LIGHT)
    # Top accent bar
    add_rect(slide, 0, 0, 13.333, 0.08, fill_color=PRIMARY)
    # Header white band
    add_rect(slide, 0, 0.08, 13.333, 1.02, fill_color=WHITE, line_color=BORDER, line_pt=0.75)

    # Tag pill
    pill = add_rect(slide, 0.55, 0.20, 2.55, 0.24, fill_color=SOFT_BLUE, line_color=BORDER_BLUE, line_pt=0.75, rounded=True)
    tf_p = pill.text_frame
    tf_p.margin_left = tf_p.margin_right = tf_p.margin_top = tf_p.margin_bottom = 0
    tf_p.vertical_anchor = MSO_ANCHOR.MIDDLE
    p_p = tf_p.paragraphs[0]
    p_p.alignment = PP_ALIGN.CENTER
    r_p = p_p.add_run()
    r_p.text = tag
    r_p.font.name = FONT_NAME
    r_p.font.size = Pt(9.5)
    r_p.font.bold = True
    r_p.font.color.rgb = PRIMARY

    # Title
    add_textbox(slide, 0.55, 0.45, 11.4, 0.38, title, size=21, bold=True, color=NAVY)
    # Subtitle
    add_textbox(slide, 0.55, 0.81, 11.4, 0.26, subtitle, size=11.5, bold=False, color=TEXT_SUB)

    # Slide number badge top-right
    num_box = add_rect(slide, 12.15, 0.24, 0.65, 0.30, fill_color=BG_LIGHT, line_color=BORDER, line_pt=0.75, rounded=True)
    tf_n = num_box.text_frame
    tf_n.vertical_anchor = MSO_ANCHOR.MIDDLE
    p_n = tf_n.paragraphs[0]
    p_n.alignment = PP_ALIGN.CENTER
    r_n = p_n.add_run()
    r_n.text = f"{slide_num:02d}/{total_slides:02d}"
    r_n.font.name = FONT_NAME
    r_n.font.size = Pt(10)
    r_n.font.bold = True
    r_n.font.color.rgb = TEXT_SUB

    # Footer bar
    add_textbox(
        slide,
        0.55,
        7.16,
        12.2,
        0.26,
        "Đồ án 8: Hệ thống Đặt phòng & Quản lý Khách sạn  |  Phân tích Thiết kế Hướng đối tượng (841111) — Đại học Sài Gòn",
        size=9.5,
        color=TEXT_MUTED,
    )


def add_card(slide, left, top, width, height, title=None, accent_color=PRIMARY):
    card = add_rect(slide, left, top, width, height, fill_color=WHITE, line_color=BORDER, line_pt=1, rounded=True)
    if title:
        # Left accent strip on card header
        add_rect(slide, left + 0.16, top + 0.16, 0.06, 0.26, fill_color=accent_color)
        add_textbox(slide, left + 0.28, top + 0.14, width - 0.45, 0.30, title, size=14, bold=True, color=NAVY)
    return card


def add_image_fit(slide, rel_path, left, top, max_w, max_h, caption=None):
    img_path = ROOT / rel_path
    if not img_path.exists():
        add_rect(slide, left, top, max_w, max_h, fill_color=SOFT_BLUE, line_color=BORDER_BLUE, rounded=True)
        add_textbox(slide, left + 0.2, top + max_h / 2 - 0.2, max_w - 0.4, 0.4, f"[Thiếu ảnh: {rel_path}]", size=11, color=TEXT_SUB, align=PP_ALIGN.CENTER)
        return

    with Image.open(img_path) as im:
        iw, ih = im.size

    cap_h = 0.26 if caption else 0.0
    avail_h = max_h - cap_h
    ratio = min(max_w / iw, avail_h / ih)
    w = iw * ratio
    h = ih * ratio
    x = left + (max_w - w) / 2
    y = top + (avail_h - h) / 2

    slide.shapes.add_picture(str(img_path), Inches(x), Inches(y), width=Inches(w), height=Inches(h))
    if caption:
        add_textbox(slide, left, top + avail_h + 0.03, max_w, 0.24, caption, size=9.5, color=TEXT_MUTED, align=PP_ALIGN.CENTER)


def style_table_cell(cell, text, size=11, bold=False, color=TEXT_MAIN, bg=None, align=PP_ALIGN.LEFT):
    if bg:
        cell.fill.solid()
        cell.fill.fore_color.rgb = bg
    cell.vertical_anchor = MSO_ANCHOR.MIDDLE
    cell.margin_left = Inches(0.08)
    cell.margin_right = Inches(0.08)
    cell.margin_top = Inches(0.05)
    cell.margin_bottom = Inches(0.05)
    tf = cell.text_frame
    tf.word_wrap = True
    p = tf.paragraphs[0]
    p.alignment = align
    r = p.add_run()
    r.text = text
    r.font.name = FONT_NAME
    r.font.size = Pt(size)
    r.font.bold = bold
    r.font.color.rgb = color


def build_deck():
    prs = Presentation()
    prs.slide_width = Inches(13.333)
    prs.slide_height = Inches(7.5)
    blank_layout = prs.slide_layouts[6]

    # =========================================================================
    # SLIDE 1: TITLE SLIDE
    # =========================================================================
    s1 = prs.slides.add_slide(blank_layout)
    set_bg(s1, NAVY)
    add_rect(s1, 0, 0, 0.18, 7.5, fill_color=PRIMARY)
    add_rect(s1, 9.6, 0, 3.733, 7.5, fill_color=DARK_BLUE)

    badge = add_rect(s1, 0.8, 1.15, 4.3, 0.36, fill_color=PRIMARY, rounded=True)
    tf_b = badge.text_frame
    tf_b.vertical_anchor = MSO_ANCHOR.MIDDLE
    p_b = tf_b.paragraphs[0]
    p_b.alignment = PP_ALIGN.CENTER
    r_b = p_b.add_run()
    r_b.text = "BẢO VỆ ĐỒ ÁN CUỐI KỲ  •  NHÓM 8"
    r_b.font.name = FONT_NAME
    r_b.font.size = Pt(11)
    r_b.font.bold = True
    r_b.font.color.rgb = WHITE

    add_textbox(
        s1, 0.8, 1.75, 8.4, 1.5,
        "HỆ THỐNG ĐẶT PHÒNG &\nQUẢN LÝ KHÁCH SẠN",
        size=36, bold=True, color=WHITE
    )
    add_textbox(
        s1, 0.8, 3.45, 8.3, 0.7,
        "Phân tích & Thiết kế Hướng đối tượng (841111) — Lớp Chiều Thứ 6\nKhoa Công nghệ Thông tin — Trường Đại học Sài Gòn (SGU)",
        size=15, color=BORDER_BLUE
    )

    # Highlight metrics on right panel
    stats = [
        ("20 Phòng", "4 tầng • 4 hạng phòng • 13 dịch vụ"),
        ("27 Sơ đồ UML", "Use Case • Activity • Sequence • Class • State"),
        ("17 Bảng SQLite", "Chống bán trùng 2 lớp • ACID Transaction"),
        ("70 / 70 Tests", "Web Demo 8 màn hình + Trang Khách"),
    ]
    for i, (big, sub) in enumerate(stats):
        y = 1.25 + i * 1.32
        add_rect(s1, 10.0, y, 2.9, 1.08, fill_color=NAVY, line_color=PRIMARY, line_pt=1, rounded=True)
        add_textbox(s1, 10.18, y + 0.14, 2.55, 0.38, big, size=18, bold=True, color=WHITE)
        add_textbox(s1, 10.18, y + 0.56, 2.55, 0.42, sub, size=10.5, color=BORDER_BLUE)

    add_textbox(
        s1, 0.8, 5.85, 8.4, 0.8,
        "Thành viên:  Đặng Phú Thành  •  Nguyễn Trí Cường  •  Võ Huỳnh Thanh Tâm  •  Nguyễn Hoài Quân  •  Lê Anh Kiệt\nThời gian thực hiện: 21/11/2026 – 05/12/2026",
        size=12.5, color=WHITE
    )

    # =========================================================================
    # SLIDE 2: NHÓM 8 & PHÂN CÔNG 5 CỤM USE CASE
    # =========================================================================
    s2 = prs.slides.add_slide(blank_layout)
    add_header(
        s2,
        "Giới thiệu Nhóm 8 & Phân công 5 Cụm Use Case",
        "Mỗi thành viên phụ trách xuyên suốt 01 cụm nghiệp vụ từ Khảo sát, UML, CSDL đến Web Demo",
        2
    )

    rows_s2 = [
        ["STT", "MSSV", "Thành viên", "Cụm Use Case Phụ trách", "Sản phẩm Trọng tâm"],
        ["1", "3124411275", "Đặng Phú Thành", "Cụm 1: Tìm phòng, Đặt phòng, KM & Hủy", "Ch.1, UC-01..02, SD-01/06, DateRange, Màn 1–2"],
        ["2", "3124411049", "Nguyễn Trí Cường", "Cụm 2: Lễ tân — Check-in, Đổi phòng, Room Rack", "UP, UC-03..04, AD-01 (4 làn), SD-02/04, SMD-02, Màn 3–4"],
        ["3", "3124411267", "Võ Huỳnh Thanh Tâm", "Cụm 3: Dịch vụ Folio, Check-out & Hóa đơn", "NFR ISO 25010, UC-05..06, SD-03/05, Payment, Màn 5–6"],
        ["4", "3124411249", "Nguyễn Hoài Quân", "Cụm 4: Buồng phòng (Housekeeping) & Khách", "Khảo sát, UC-07..08, AD-04, Room/SMD-01, Màn 7"],
        ["5", "3124411142", "Lê Anh Kiệt", "Cụm 5: Giá mùa, Báo cáo & Kiến trúc", "QloApps, UC-09..10, RatePlan/Season, Arch/Deploy, Màn 8"],
    ]
    tbl_shape = s2.shapes.add_table(6, 5, Inches(0.55), Inches(1.35), Inches(12.23), Inches(5.35))
    tbl = tbl_shape.table
    col_widths = [0.65, 1.35, 2.25, 3.85, 4.13]
    for ci, w in enumerate(col_widths):
        tbl.columns[ci].width = Inches(w)

    for ri, row in enumerate(rows_s2):
        for ci, val in enumerate(row):
            cell = tbl.cell(ri, ci)
            if ri == 0:
                style_table_cell(cell, val, size=11.5, bold=True, color=WHITE, bg=DARK_BLUE, align=PP_ALIGN.CENTER if ci < 2 else PP_ALIGN.LEFT)
            else:
                bg = WHITE if ri % 2 == 1 else BG_LIGHT
                align = PP_ALIGN.CENTER if ci < 2 else PP_ALIGN.LEFT
                style_table_cell(cell, val, size=11.5, bold=(ci == 2), color=NAVY if ci == 2 else TEXT_MAIN, bg=bg, align=align)

    # =========================================================================
    # SLIDE 3: BỐI CẢNH, KHẢO SÁT QLOAPPS & QUY TRÌNH UP
    # =========================================================================
    s3 = prs.slides.add_slide(blank_layout)
    add_header(
        s3,
        "Bối cảnh, Khảo sát QloApps & Quy trình Lặp và Tăng trưởng",
        "Giải quyết bài toán thực tế tại khách sạn vừa 20 phòng bán đa kênh (Website, OTA, Quầy lễ tân)",
        3
    )

    add_card(s3, 0.55, 1.32, 5.95, 5.55, "Bối cảnh & Kết quả Khảo sát Hiện trạng", PRIMARY)
    tb3_l = add_textbox(s3, 0.78, 1.85, 5.5, 4.8)
    add_bullets(tb3_l.text_frame, [
        ("Mô hình thực tế:", "20 phòng (P.101–P.403), 4 hạng phòng (Standard 600k, Superior 850k, Deluxe 1.2M, Family Suite 1.8M) và 13 dịch vụ."),
        ("3 Nỗi đau chính:", "Bán trùng phòng giữa Website, OTA và Quầy; lịch phòng phân mảnh; dễ sót hạn khai báo lưu trú Công an."),
        ("Khảo sát QloApps:", "Kế thừa cách tách Hạng phòng (RoomType) vs Phòng vật lý (Room), mã khuyến mãi và giá theo mùa."),
        ("Cải tiến bổ sung:", "Thêm Sơ đồ phòng theo ngày (Room Rack) và cảnh báo hạn khai báo lưu trú 23:00 / 08:00 theo Luật Cư trú."),
    ], size=12.5, space_after=10)

    add_card(s3, 6.80, 1.32, 5.98, 5.55, "Quy trình Lặp & Tăng trưởng (Unified Process — 3 Vòng)", GREEN)
    phases = [
        ("Vòng 1 — Khảo sát & Đặt phòng", "Khảo sát QloApps, xây dựng Use Case và giải quyết bài toán DateRange + đặt phòng trực tuyến.", SOFT_BLUE, PRIMARY),
        ("Vòng 2 — Lưu trú & Buồng phòng", "Hoàn thiện Lễ tân, Buồng phòng, Folio/Payment, Sơ đồ Lớp và 2 Sơ đồ Trạng thái độc lập.", GREEN_BG, GREEN_TEXT),
        ("Vòng 3 — Thiết kế & Web Demo", "Thiết kế CSDL 3NF chống bán trùng, 2 Adapter (OTA & Công an), 8 màn hình Admin & Trang Khách.", AMBER_BG, AMBER_TEXT),
    ]
    for idx, (ptitle, pbody, pbg, pcol) in enumerate(phases):
        py = 1.88 + idx * 1.48
        add_rect(s3, 7.05, py, 5.48, 1.28, fill_color=pbg, line_color=BORDER, line_pt=0.75, rounded=True)
        add_textbox(s3, 7.22, py + 0.12, 5.15, 0.30, ptitle, size=13, bold=True, color=pcol)
        add_textbox(s3, 7.22, py + 0.45, 5.15, 0.72, pbody, size=11.5, color=TEXT_MAIN)

    add_textbox(s3, 7.05, 6.32, 5.5, 0.40, "Lý do chọn thay Thác nước: Kiểm chứng sớm DateRange & chống bán trùng ngay từ Vòng 1.", size=11, bold=True, color=TEXT_SUB)

    # =========================================================================
    # SLIDE 4: QUY TẮC NGHIỆP VỤ & YÊU CẦU PHI CHỨC NĂNG
    # =========================================================================
    s4 = prs.slides.add_slide(blank_layout)
    add_header(
        s4,
        "12 Quy tắc Nghiệp vụ (BR) & Yêu cầu Phi chức năng (ISO 25010)",
        "Chuẩn hóa toàn bộ luật nghiệp vụ khách sạn và các chỉ số kỹ thuật kiểm chứng được",
        4
    )

    add_card(s4, 0.55, 1.32, 5.95, 5.55, "Quy tắc Nghiệp vụ Trọng tâm (BR-01 .. BR-12)", PRIMARY)
    tb4_l = add_textbox(s4, 0.78, 1.85, 5.5, 4.8)
    add_bullets(tb4_l.text_frame, [
        ("BR-01 & BR-02:", "Khoảng ngày nửa mở [a, b) giúp trả phòng 12:00 và nhận phòng 14:00 cùng ngày không trùng nhau. Booking giữ theo hạng phòng; Stay mới gán phòng cụ thể."),
        ("BR-03 .. BR-05:", "Đặt cọc 30%/100%, giữ chỗ 15 phút; Hủy phòng theo mốc >=7 ngày (0%), 3–6 ngày (50%), <3 ngày (100%); Quét No-show lúc 18:00."),
        ("BR-06 .. BR-09:", "Phụ thu nhận sớm / trả muộn (30% / 50% / 100%); Giá đêm = Giá gốc x Hệ số mùa x Hệ số cuối tuần; Tối đa 01 mã khuyến mãi."),
        ("BR-10 (Luật Cư trú):", "Khách đến trước 23:00 báo trước 23:00; đến từ 23:00 trở đi báo trước 08:00 sáng hôm sau."),
        ("BR-11 & BR-12:", "Chỉ gán phòng Trống sạch khi Check-in; chỉ cho Check-out khi số dư Folio = 0 VNĐ."),
    ], size=11.8, space_after=8)

    add_card(s4, 6.80, 1.32, 5.98, 5.55, "Yêu cầu Phi chức năng Đo kiểm chứng (NFR-01 .. NFR-07)", RED)
    tb4_r = add_textbox(s4, 7.03, 1.85, 5.5, 4.8)
    add_bullets(tb4_r.text_frame, [
        ("NFR-01 (Tin cậy — Trọng tâm):", "0% bán trùng phòng. Khóa ACID + kiểm thử tải 50 luồng đặt cùng 1 phòng cuối qua Web/OTA/Quầy -> đúng 1 thành công, 49 bị chặn."),
        ("NFR-02 (Hiệu năng):", "Tìm phòng & Room Rack <= 1,5 giây; Check-in/Check-out <= 2,0 giây; chịu tải 200 người dùng đồng thời."),
        ("NFR-03 (Sẵn sàng):", "Uptime >= 99,5%/năm; tự động hủy đơn giữ chỗ quá 15 phút trong <= 60 giây."),
        ("NFR-04 (Bảo mật):", "HTTPS TLS 1.2+, băm mật khẩu, phân quyền 5 vai trò (RBAC), lưu Audit Log."),
        ("NFR-05 .. NFR-07:", "Check-in <= 2 phút và <= 5 click; thêm kênh OTA mới không sửa code Domain; giao diện responsive."),
    ], size=11.8, space_after=10)

    # =========================================================================
    # SLIDE 5: USE CASE TỔNG QUÁT & LẬP LUẬN 3 QUAN HỆ
    # =========================================================================
    s5 = prs.slides.add_slide(blank_layout)
    add_header(
        s5,
        "Sơ đồ Use Case Tổng quát & Lập luận 3 Quan hệ UML 2.5.1",
        "Bao phủ 8 tác nhân (5 người dùng nội bộ/khách + 3 hệ thống ngoài) và 3 loại quan hệ chuẩn",
        5
    )

    add_card(s5, 0.55, 1.32, 5.35, 5.55, "Cấu trúc & Lập luận Quan hệ UML", PRIMARY)
    tb5 = add_textbox(s5, 0.78, 1.85, 4.9, 4.85)
    add_bullets(tb5.text_frame, [
        ("8 Tác nhân:", "Khách (Khách lẻ, Khách đoàn), Lễ tân, NV Buồng phòng, Kế toán, Quản lý + Cổng thanh toán, Kênh OTA, Cổng Lưu trú Công an."),
        ("<<include>> (Bắt buộc):", "Đặt phòng và Đổi phòng bắt buộc gọi Kiểm tra phòng trống để chống bán trùng. Không thể dùng <<extend>>."),
        ("<<extend>> (Tùy chọn):", "Áp dụng mã khuyến mãi mở rộng vào Đặt phòng khi khách có nhập mã. Không thể dùng <<include>> vì sẽ ép mọi đơn phải có mã."),
        ("Tổng quát hóa (is-a):", "Thanh toán <- Thanh toán thẻ, Chuyển khoản, Tiền mặt — dùng chung đầu vào/ra nhưng khác quy trình xử lý chi tiết."),
    ], size=12, space_after=10)

    add_card(s5, 6.10, 1.32, 6.68, 5.55)
    add_image_fit(s5, "uml/ch4_uc_tong_quat.png", 6.20, 1.42, 6.48, 5.35, "Sơ đồ Use Case Tổng quát (8 Tác nhân)")

    # =========================================================================
    # SLIDE 6: SƠ ĐỒ HOẠT ĐỘNG TRỌNG TÂM AD-01 (4 LÀN)
    # =========================================================================
    s6 = prs.slides.add_slide(blank_layout)
    add_header(
        s6,
        "Sơ đồ Hoạt động Trọng tâm AD-01 (4 Làn Phối hợp)",
        "Quy trình xuyên suốt từ Nhận phòng đến Trả phòng trên 4 làn: Khách – Lễ tân – Buồng phòng – Kế toán",
        6
    )

    add_card(s6, 0.55, 1.32, 4.55, 5.55, "Phối hợp 4 Bộ phận (Swimlanes)", PRIMARY)
    tb6 = add_textbox(s6, 0.78, 1.85, 4.1, 4.85)
    add_bullets(tb6.text_frame, [
        ("1. Khách:", "Đến nhận phòng, sử dụng dịch vụ phát sinh, yêu cầu trả phòng và thực hiện thanh toán."),
        ("2. Lễ tân:", "Kiểm tra Booking, gán phòng Trống sạch, gửi thông báo lưu trú Công an (23:00/08:00), đối soát Folio."),
        ("3. Buồng phòng:", "Ghi nhận Minibar/giặt là vào Folio, kiểm phòng lúc Check-out và dọn phòng Trống bẩn -> Đang dọn -> Trống sạch."),
        ("4. Kế toán:", "Đối soát thanh toán đa phương thức (Thẻ/CK/Tiền mặt) và xuất Hóa đơn VAT."),
    ], size=12, space_after=12)

    add_card(s6, 5.30, 1.32, 7.48, 5.55)
    add_image_fit(s6, "uml/ch4_activity_checkin_checkout.png", 5.40, 1.42, 7.28, 5.35, "AD-01: Quy trình Check-in -> Lưu trú -> Check-out (4 Swimlanes)")

    # =========================================================================
    # SLIDE 7: 3 SƠ ĐỒ TUẦN TỰ CỐT LÕI (SD-01, SD-02, SD-03)
    # =========================================================================
    s7 = prs.slides.add_slide(blank_layout)
    add_header(
        s7,
        "Ba Sơ đồ Tuần tự Cốt lõi (SD-01, SD-02, SD-03)",
        "100% tên lớp và phương thức khớp đồng bộ với Sơ đồ Lớp Chương 5",
        7
    )

    add_card(s7, 0.55, 1.32, 12.23, 4.25)
    add_image_fit(s7, "docs/assets/slide07_sd_core.png", 0.65, 1.40, 12.03, 4.08)

    sd_cards = [
        ("SD-01: Đặt phòng & Đặt cọc (Thành)", "RoomType.getAvailableCount(range) -> Booking -> Payment đặt cọc -> xác nhận giữ chỗ.", PRIMARY),
        ("SD-02: Nhận phòng & Lưu trú CA (Cường)", "Room.isAvailable(range) -> Stay.assignRoom() -> mở Folio -> gửi PoliceResidenceAdapter.", GREEN),
        ("SD-03: Trả phòng & Hóa đơn (Tâm)", "Folio.recalculateTotal() + phụ thu -> Payment đa hình -> xuất Invoice -> Room = Trống bẩn.", PURPLE),
    ]
    for idx, (stitle, sbody, scol) in enumerate(sd_cards):
        cx = 0.55 + idx * 4.14
        add_card(s7, cx, 5.72, 3.95, 1.25, stitle, scol)
        add_textbox(s7, cx + 0.22, 6.20, 3.55, 0.68, sbody, size=10.8, color=TEXT_SUB)

    # =========================================================================
    # SLIDE 8: SƠ ĐỒ LỚP PHÂN TÍCH & GRASP isAvailable(range)
    # =========================================================================
    s8 = prs.slides.add_slide(blank_layout)
    add_header(
        s8,
        "Sơ đồ Lớp Phân tích & Thảo luận GRASP isAvailable(range)",
        "17 lớp miền chuẩn hóa và phân định trách nhiệm kiểm tra phòng trống theo từng giai đoạn",
        8
    )

    add_card(s8, 0.55, 1.32, 5.55, 5.55, "Thiết kế Miền & Nguyên lý GRASP", PRIMARY)
    tb8 = add_textbox(s8, 0.78, 1.85, 5.1, 4.85)
    add_bullets(tb8.text_frame, [
        ("Tách RoomType và Room:", "Booking giữ theo hạng phòng (RoomType) để tránh phân mảnh lịch; Stay mới gán phòng vật lý (Room) khi Check-in."),
        ("DateRange [a, b):", "Kiểm tra chồng lấn bằng a1 < b2 && a2 < b1; tính số đêm = b - a."),
        ("Folio *-- FolioCharge (Composition):", "Chi tiết phí gắn chặt vòng đời Folio; Payment đa hình 3 phương thức."),
        ("GRASP Giai đoạn 1 (Đặt phòng):", "RoomType.getAvailableCount(range) là Information Expert vì nắm tổng phòng hoạt động và các Booking."),
        ("GRASP Giai đoạn 2 (Check-in / Đổi phòng):", "Room.isAvailable(range) là Information Expert vì biết trạng thái Trống sạch và lịch Stay thực tế."),
    ], size=11.8, space_after=8)

    add_card(s8, 6.30, 1.32, 6.48, 5.55)
    add_image_fit(s8, "uml/ch5_class_analysis.png", 6.40, 1.42, 6.28, 5.35, "Sơ đồ Lớp Mức Phân tích (17 Lớp Miền)")

    # =========================================================================
    # SLIDE 9: 2 SƠ ĐỒ TRẠNG THÁI ĐỘC LẬP (SMD-01 & SMD-02)
    # =========================================================================
    s9 = prs.slides.add_slide(blank_layout)
    add_header(
        s9,
        "Hai Sơ đồ Trạng thái Độc lập: Room (SMD-01) & Booking (SMD-02)",
        "Tách rời vòng đời vật lý của Phòng và vòng đời giao dịch của Đơn đặt phòng",
        9
    )

    add_card(s9, 0.55, 1.32, 5.95, 5.55, "SMD-01: Trạng thái Phòng (Room — Quân)", GREEN)
    add_image_fit(s9, "uml/ch5_state_room.png", 0.68, 1.82, 5.70, 4.10)
    add_textbox(s9, 0.75, 6.02, 5.55, 0.72, "Vòng lặp: Trống sạch -> Có khách -> Trống bẩn -> Đang dọn -> Trống sạch (+ Bảo trì; cấm chuyển thẳng Có khách -> Bảo trì).", size=11, color=TEXT_SUB)

    add_card(s9, 6.80, 1.32, 5.98, 5.55, "SMD-02: Trạng thái Đặt phòng (Booking — Cường)", PRIMARY)
    add_image_fit(s9, "uml/ch5_state_booking.png", 6.93, 1.82, 5.72, 4.10)
    add_textbox(s9, 7.00, 6.02, 5.55, 0.72, "Gồm 2 Time Event: quá 15 phút chưa cọc -> Đã hủy; quá 18:00 ngày đến chưa nhận phòng -> Không đến (No-show).", size=11, color=TEXT_SUB)

    # =========================================================================
    # SLIDE 10: THIẾT KẾ CSDL & CHỐNG BÁN TRÙNG 2 LỚP
    # =========================================================================
    s10 = prs.slides.add_slide(blank_layout)
    add_header(
        s10,
        "Thiết kế CSDL Chuẩn 3NF & Cơ chế Chống Bán Trùng (NFR-01)",
        "17 bảng quan hệ (16 bảng nghiệp vụ + bảng tài khoản khách) với Transaction ACID",
        10
    )

    add_card(s10, 0.55, 1.32, 5.75, 5.55, "Truy vấn Chồng lấn & Khóa 2 Lớp", RED)
    tb10 = add_textbox(s10, 0.78, 1.85, 5.3, 4.85)
    add_bullets(tb10.text_frame, [
        ("Cấu trúc 17 bảng 3NF:", "Nhóm Giá/Phòng (6), Nhóm Lưu trú/Công an (5), Nhóm Tài chính (5) và Tài khoản khách (1)."),
        ("SQL kiểm tra chồng lấn [a1, b1) và [a2, b2):", "Điều kiện chuẩn: req_in < b.check_out_date AND b.check_in_date < req_out."),
        ("Lớp 1 — Khóa cấp Hạng phòng:", "Khóa dòng trên room_types (FOR UPDATE / BEGIN IMMEDIATE) để tuần tự hóa 3 kênh Web/OTA/Quầy, tránh Phantom Read."),
        ("Lớp 2 — Khóa cấp Phòng vật lý:", "Ràng buộc chồng lấn khoảng ngày trên bảng stays (GiST / Trigger) chặn tuyệt đối 2 lượt ở trùng phòng."),
    ], size=12, space_after=10)

    add_card(s10, 6.50, 1.32, 6.28, 5.55)
    add_image_fit(s10, "uml/ch6_erd_database.png", 6.60, 1.42, 6.08, 5.35, "Lược đồ CSDL Quan hệ (Chuyển đổi từ Sơ đồ Lớp)")

    # =========================================================================
    # SLIDE 11: KIẾN TRÚC, 2 ADAPTER & TRIỂN KHAI
    # =========================================================================
    s11 = prs.slides.add_slide(blank_layout)
    add_header(
        s11,
        "Kiến trúc 3 Tầng, 2 Bộ Adapter & Sơ đồ Triển khai",
        "Bảo vệ lõi Domain trước thay đổi từ bên ngoài (Protected Variations & GoF Adapter)",
        11
    )

    add_card(s11, 0.55, 1.32, 5.95, 5.55, "Sơ đồ Thành phần & 2 Bộ Adapter (GoF)", PRIMARY)
    add_image_fit(s11, "uml/ch6_component.png", 0.68, 1.82, 5.70, 4.05)
    add_textbox(s11, 0.75, 5.98, 5.55, 0.76, "OtaChannelAdapter (Agoda/Booking.com) & PoliceResidenceAdapter (Cổng Công an) tách biệt qua Interface — thêm kênh OTA mới không sửa Domain.", size=11, color=TEXT_SUB)

    add_card(s11, 6.80, 1.32, 5.98, 5.55, "Sơ đồ Triển khai Hệ thống (Deployment)", DARK_BLUE)
    add_image_fit(s11, "uml/ch6_deployment.png", 6.93, 1.82, 5.72, 4.05)
    add_textbox(s11, 7.00, 5.98, 5.55, 0.76, "4 nút triển khai: Website Khách, Quầy Lễ tân/Tablet -> HTTPS TLS 1.2+ -> Máy chủ Ứng dụng & CSDL -> Kết nối Cổng thanh toán, OTA & Công an.", size=11, color=TEXT_SUB)

    # =========================================================================
    # SLIDE 12: TRÌNH DIỄN WEB DEMO (TRANG KHÁCH & ADMIN)
    # =========================================================================
    s12 = prs.slides.add_slide(blank_layout)
    add_header(
        s12,
        "Sản phẩm Web Demo Thực tế (Trang Khách & Cổng Quản lý)",
        "Chạy full-stack Node.js + SQLite (17 bảng) — Sẵn sàng trình diễn trực tiếp trên trình duyệt",
        12
    )

    add_card(s12, 0.55, 1.32, 5.95, 5.55, "Màn hình Trọng tâm: Room Rack 20 Phòng (Cường)", PRIMARY)
    add_image_fit(s12, "ui-mockups/man_hinh_3.png", 0.68, 1.82, 5.70, 4.10)
    add_textbox(s12, 0.75, 6.02, 5.55, 0.72, "Lịch lưới 7/10/14 ngày, 5 màu trạng thái SMD-01, thanh lưu trú [a, b) liền kề không chồng đè và thao tác nhanh <= 5 click.", size=11, color=TEXT_SUB)

    add_card(s12, 6.80, 1.32, 5.98, 5.55, "Trang Khách (/) & Thanh toán Hóa đơn VAT (Tâm)", GREEN)
    add_image_fit(s12, "ui-mockups/man_hinh_6.png", 6.93, 1.82, 5.72, 4.10)
    add_textbox(s12, 7.00, 6.02, 5.55, 0.72, "Đặt phòng trực tuyến có cọc/mã KM trên (/); đối soát Folio, phụ thu Early/Late, thanh toán 3 phương thức & xuất Hóa đơn VAT trên (/admin).", size=11, color=TEXT_SUB)

    # =========================================================================
    # SLIDE 13: KẾT LUẬN, ĐÁNH GIÁ NHÓM & CẢM ƠN
    # =========================================================================
    s13 = prs.slides.add_slide(blank_layout)
    add_header(
        s13,
        "Kết luận, Tự đánh giá Nhóm (CLO6) & Lời cảm ơn",
        "Hoàn thành đầy đủ 100% hồ sơ Phân tích Thiết kế & Bản Web Demo chạy thực tế",
        13
    )

    kpis = [
        ("27 Sơ đồ UML", "Use Case, Activity, Sequence, Class, State, ERD, Deploy", PRIMARY),
        ("17 Bảng SQLite", "Chuẩn 3NF, ACID + khóa chống bán trùng 2 lớp", GREEN),
        ("8 Màn hình + Web", "Trang Khách (/) & Trang Admin (/admin)", PURPLE),
        ("70 / 70 Tests", "Kiểm thử tự động Domain, SQLite & REST API", DARK_BLUE),
    ]
    for i, (kval, ksub, kcol) in enumerate(kpis):
        kx = 0.55 + i * 3.10
        add_card(s13, kx, 1.32, 2.93, 1.15, None, kcol)
        add_rect(s13, kx, 1.32, 2.93, 0.08, fill_color=kcol)
        add_textbox(s13, kx + 0.16, 1.48, 2.60, 0.38, kval, size=18, bold=True, color=kcol)
        add_textbox(s13, kx + 0.16, 1.88, 2.60, 0.48, ksub, size=10.5, color=TEXT_SUB)

    rows_s13 = [
        ["STT", "MSSV", "Thành viên", "Cụm Phụ trách", "Đóng góp", "Đánh giá CLO6"],
        ["1", "3124411275", "Đặng Phú Thành", "Cụm 1: Đặt phòng Online/OTA, KM & Hủy", "20%", "100% (Hoàn thành tốt)"],
        ["2", "3124411049", "Nguyễn Trí Cường", "Cụm 2: Check-in, Đổi phòng, Room Rack & CA", "20%", "100% (Hoàn thành tốt)"],
        ["3", "3124411267", "Võ Huỳnh Thanh Tâm", "Cụm 3: Folio, Check-out, Thanh toán & VAT", "20%", "100% (Hoàn thành tốt)"],
        ["4", "3124411249", "Nguyễn Hoài Quân", "Cụm 4: Buồng phòng (SMD-01) & Hồ sơ Khách", "20%", "100% (Hoàn thành tốt)"],
        ["5", "3124411142", "Lê Anh Kiệt", "Cụm 5: Giá mùa, Báo cáo & Kiến trúc", "20%", "100% (Hoàn thành tốt)"],
    ]
    tbl13 = s13.shapes.add_table(6, 6, Inches(0.55), Inches(2.68), Inches(12.23), Inches(3.45)).table
    w13 = [0.60, 1.30, 2.25, 4.38, 1.20, 2.50]
    for ci, w in enumerate(w13):
        tbl13.columns[ci].width = Inches(w)

    for ri, row in enumerate(rows_s13):
        for ci, val in enumerate(row):
            cell = tbl13.cell(ri, ci)
            if ri == 0:
                style_table_cell(cell, val, size=11, bold=True, color=WHITE, bg=DARK_BLUE, align=PP_ALIGN.CENTER if ci in (0, 1, 4, 5) else PP_ALIGN.LEFT)
            else:
                bg = WHITE if ri % 2 == 1 else BG_LIGHT
                align = PP_ALIGN.CENTER if ci in (0, 1, 4, 5) else PP_ALIGN.LEFT
                col = GREEN_TEXT if ci == 5 else (NAVY if ci == 2 else TEXT_MAIN)
                style_table_cell(cell, val, size=11, bold=(ci in (2, 4, 5)), color=col, bg=bg, align=align)

    banner = add_rect(s13, 0.55, 6.32, 12.23, 0.62, fill_color=DARK_BLUE, rounded=True)
    tf_end = banner.text_frame
    tf_end.vertical_anchor = MSO_ANCHOR.MIDDLE
    p_end = tf_end.paragraphs[0]
    p_end.alignment = PP_ALIGN.CENTER
    r_end = p_end.add_run()
    r_end.text = "Trân trọng cảm ơn Giảng viên & Hội đồng đã lắng nghe!  Nhóm 8 xin phép trình diễn Live Web Demo & Vấn đáp."
    r_end.font.name = FONT_NAME
    r_end.font.size = Pt(14)
    r_end.font.bold = True
    r_end.font.color.rgb = WHITE

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    prs.save(str(OUT_PPTX))
    print(f"Generated {OUT_PPTX} ({len(prs.slides)} slides)")


if __name__ == "__main__":
    build_deck()
