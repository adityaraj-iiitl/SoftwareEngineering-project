import re
from pathlib import Path

from docx import Document
from docx.enum.section import WD_SECTION_START
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_CELL_VERTICAL_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_BREAK, WD_LINE_SPACING
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Inches, Pt, RGBColor


ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "documentation" / "SRS.md"
OUTPUT = ROOT / "project-documentation" / "Karunam_Updated_SRS.docx"

NAVY = "14213D"
INDIGO = "4F46E5"
SLATE = "334155"
PALE_BLUE = "EEF2F7"
WHITE = "FFFFFF"


def set_cell_shading(cell, fill):
    tc_pr = cell._tc.get_or_add_tcPr()
    shd = OxmlElement("w:shd")
    shd.set(qn("w:fill"), fill)
    tc_pr.append(shd)


def set_repeat_table_header(row):
    tr_pr = row._tr.get_or_add_trPr()
    tbl_header = OxmlElement("w:tblHeader")
    tbl_header.set(qn("w:val"), "true")
    tr_pr.append(tbl_header)


def add_page_number(section):
    footer = section.footer
    p = footer.paragraphs[0]
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r = p.add_run("Page ")
    r.font.name = "Calibri"
    r.font.size = Pt(9)
    r.font.color.rgb = RGBColor(100, 116, 139)

    begin = OxmlElement("w:fldChar")
    begin.set(qn("w:fldCharType"), "begin")
    instr = OxmlElement("w:instrText")
    instr.set(qn("xml:space"), "preserve")
    instr.text = " PAGE "
    end = OxmlElement("w:fldChar")
    end.set(qn("w:fldCharType"), "end")
    r._r.extend([begin, instr, end])


def set_margins(section):
    section.top_margin = Inches(0.72)
    section.bottom_margin = Inches(0.72)
    section.left_margin = Inches(0.78)
    section.right_margin = Inches(0.78)
    section.header_distance = Inches(0.3)
    section.footer_distance = Inches(0.35)


def configure_styles(doc):
    styles = doc.styles

    normal = styles["Normal"]
    normal.font.name = "Calibri"
    normal.font.size = Pt(10.5)
    normal.font.color.rgb = RGBColor.from_string(SLATE)
    normal.paragraph_format.alignment = WD_ALIGN_PARAGRAPH.LEFT
    normal.paragraph_format.space_after = Pt(6)
    normal.paragraph_format.line_spacing_rule = WD_LINE_SPACING.MULTIPLE
    normal.paragraph_format.line_spacing = 1.12

    for name, size, color, before, after in [
        ("Heading 1", 18, NAVY, 16, 8),
        ("Heading 2", 14, INDIGO, 12, 5),
        ("Heading 3", 12, SLATE, 9, 4),
    ]:
        style = styles[name]
        style.font.name = "Calibri"
        style.font.size = Pt(size)
        style.font.bold = True
        style.font.color.rgb = RGBColor.from_string(color)
        style.paragraph_format.keep_with_next = True
        style.paragraph_format.keep_together = True
        style.paragraph_format.page_break_before = name == "Heading 1"
        style.paragraph_format.space_before = Pt(before)
        style.paragraph_format.space_after = Pt(after)

    styles["List Bullet"].font.name = "Calibri"
    styles["List Bullet"].font.size = Pt(10.5)
    styles["List Bullet"].paragraph_format.space_after = Pt(3)
    styles["List Bullet"].paragraph_format.line_spacing = 1.08

    styles["List Number"].font.name = "Calibri"
    styles["List Number"].font.size = Pt(10.5)
    styles["List Number"].paragraph_format.space_after = Pt(3)
    styles["List Number"].paragraph_format.line_spacing = 1.08


def add_header(section):
    header = section.header
    p = header.paragraphs[0]
    p.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    r = p.add_run("KARUNAM  |  SOFTWARE REQUIREMENTS SPECIFICATION")
    r.font.name = "Calibri"
    r.font.size = Pt(8)
    r.font.bold = True
    r.font.color.rgb = RGBColor.from_string(INDIGO)

    p_pr = p._p.get_or_add_pPr()
    borders = OxmlElement("w:pBdr")
    bottom = OxmlElement("w:bottom")
    bottom.set(qn("w:val"), "single")
    bottom.set(qn("w:sz"), "6")
    bottom.set(qn("w:space"), "4")
    bottom.set(qn("w:color"), "CBD5E1")
    borders.append(bottom)
    p_pr.append(borders)


def add_inline(paragraph, text):
    """
    Parse common Markdown inline constructs without altering visible source text.
    """
    pattern = re.compile(
        r"(\[([^\]]+)\]\(([^)]+)\)|"
        r"(`[^`]+`|"
        r"\*\*[^*]+\*\*|"
        r"__[^_]+__|"
        r"\*[^*\n]+\*|"
        r"_[^_\n]+_)"
        r")"
    )

    endpoint_pattern = re.compile(r"(\/api\/[A-Za-z0-9_\-{}<>:.\/]+)")
    pos = 0

    for match in pattern.finditer(text):
        prefix = text[pos:match.start()]
        add_plain_with_endpoints(paragraph, prefix, endpoint_pattern)

        token = match.group(0)
        if token.startswith("[") and "](" in token:
            link_match = re.match(r"\[([^\]]+)\]\(([^)]+)\)", token)
            if link_match:
                label, target = link_match.groups()
                add_hyperlink(paragraph, label, target)
            pos = match.end()
            continue

        if token.startswith("`") and token.endswith("`"):
            run = paragraph.add_run(token[1:-1])
            run.font.name = "Courier New"
            run.font.size = Pt(9)
            run.font.color.rgb = RGBColor.from_string(SLATE)
            run._element.rPr.rFonts.set(qn("w:eastAsia"), "Courier New")
        else:
            if token.startswith("**") or token.startswith("__"):
                run = paragraph.add_run(token[2:-2])
                run.bold = True
            elif token.startswith("*") or token.startswith("_"):
                run = paragraph.add_run(token[1:-1])
                run.italic = True

        pos = match.end()

    add_plain_with_endpoints(paragraph, text[pos:], endpoint_pattern)


def add_plain_with_endpoints(paragraph, text, endpoint_pattern):
    pos = 0
    for match in endpoint_pattern.finditer(text):
        if match.start() > pos:
            paragraph.add_run(text[pos:match.start()])
        run = paragraph.add_run(match.group(0))
        run.font.name = "Courier New"
        run.font.size = Pt(9)
        run.font.color.rgb = RGBColor.from_string(SLATE)
        run._element.rPr.rFonts.set(qn("w:eastAsia"), "Courier New")
        pos = match.end()
    if pos < len(text):
        paragraph.add_run(text[pos:])


def add_hyperlink(paragraph, text, url):
    relationship_id = paragraph.part.relate_to(
        url,
        "http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink",
        is_external=True,
    )
    hyperlink = OxmlElement("w:hyperlink")
    hyperlink.set(qn("r:id"), relationship_id)
    run = OxmlElement("w:r")
    r_pr = OxmlElement("w:rPr")
    color = OxmlElement("w:color")
    color.set(qn("w:val"), INDIGO)
    underline = OxmlElement("w:u")
    underline.set(qn("w:val"), "single")
    r_pr.append(color)
    r_pr.append(underline)
    run.append(r_pr)
    text_element = OxmlElement("w:t")
    text_element.text = text
    run.append(text_element)
    hyperlink.append(run)
    paragraph._p.append(hyperlink)


def split_table_row(line):
    stripped = line.strip().strip("|")
    return [cell.strip() for cell in stripped.split("|")]


def is_table_separator(line):
    cells = split_table_row(line)
    return bool(cells) and all(re.fullmatch(r":?-{3,}:?", cell.strip()) for cell in cells)


def add_markdown_table(doc, header_line, separator_line, rows):
    headers = split_table_row(header_line)
    table = doc.add_table(rows=1, cols=len(headers))
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    table.style = "Table Grid"
    table.autofit = True

    header_row = table.rows[0]
    set_repeat_table_header(header_row)
    for i, header in enumerate(headers):
        cell = header_row.cells[i]
        set_cell_shading(cell, NAVY)
        cell.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.CENTER
        p = cell.paragraphs[0]
        p.paragraph_format.space_after = Pt(0)
        add_inline(p, header)
        for run in p.runs:
            run.font.name = "Calibri"
            run.font.size = Pt(9)
            run.font.bold = True
            run.font.color.rgb = RGBColor(255, 255, 255)

    for ridx, row_line in enumerate(rows):
        values = split_table_row(row_line)
        if not values:
            continue
        if len(values) < len(headers):
            values.extend([""] * (len(headers) - len(values)))
        if len(values) > len(headers):
            values = values[:len(headers)]
        row = table.add_row()
        for i, value in enumerate(values):
            cell = row.cells[i]
            cell.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.CENTER
            if ridx % 2:
                set_cell_shading(cell, PALE_BLUE)
            p = cell.paragraphs[0]
            p.paragraph_format.space_after = Pt(0)
            p.paragraph_format.line_spacing = 1.05
            add_inline(p, value)
            for run in p.runs:
                run.font.name = "Calibri"
                run.font.size = Pt(8.5)

    doc.add_paragraph()


def add_toc_field(doc):
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.LEFT
    run = p.add_run()
    begin = OxmlElement("w:fldChar")
    begin.set(qn("w:fldCharType"), "begin")
    instr = OxmlElement("w:instrText")
    instr.set(qn("xml:space"), "preserve")
    instr.text = ' TOC \\o "1-3" \\h \\z \\u '
    separate = OxmlElement("w:fldChar")
    separate.set(qn("w:fldCharType"), "separate")
    placeholder = OxmlElement("w:t")
    placeholder.text = "Right-click and update the table of contents."
    end = OxmlElement("w:fldChar")
    end.set(qn("w:fldCharType"), "end")
    run._r.extend([begin, instr, separate, placeholder, end])


def generate_docx():
    text = SOURCE.read_text(encoding="utf-8")
    lines = text.splitlines()

    doc = Document()
    section = doc.sections[0]
    set_margins(section)
    add_header(section)
    add_page_number(section)
    configure_styles(doc)

    i = 0
    heading_count = 0
    in_fence = False
    fence_lines = []
    first_heading = True

    while i < len(lines):
        line = lines[i]
        stripped = line.strip()

        if stripped.startswith("```"):
            if in_fence:
                code = "\n".join(fence_lines)
                p = doc.add_paragraph()
                p.style = doc.styles["Normal"]
                p.paragraph_format.left_indent = Inches(0.18)
                p.paragraph_format.right_indent = Inches(0.18)
                p.paragraph_format.space_before = Pt(4)
                p.paragraph_format.space_after = Pt(6)
                p.paragraph_format.line_spacing = 1.0
                r = p.add_run(code)
                r.font.name = "Courier New"
                r.font.size = Pt(8.5)
                r._element.rPr.rFonts.set(qn("w:eastAsia"), "Courier New")
                run_pr = r._element.get_or_add_rPr()
                shading = OxmlElement("w:shd")
                shading.set(qn("w:fill"), "F3F4F6")
                run_pr.append(shading)
                in_fence = False
                fence_lines = []
            else:
                in_fence = True
                fence_lines = []
            i += 1
            continue

        if in_fence:
            fence_lines.append(line)
            i += 1
            continue

        if not stripped:
            i += 1
            continue

        if re.fullmatch(r"-{3,}|_{3,}|={3,}", stripped):
            i += 1
            continue

        heading_match = re.match(r"^(#{1,6})\s+(.*)$", stripped)
        if heading_match:
            level = len(heading_match.group(1))
            heading_text = heading_match.group(2)
            if level <= 3:
                style_name = f"Heading {level}"
                p = doc.add_heading(heading_text, level=level)
                p.style = doc.styles[style_name]
                if level == 1 and heading_count > 0:
                    p.paragraph_format.page_break_before = False
                heading_count += 1
            else:
                p = doc.add_paragraph()
                p.paragraph_format.keep_with_next = True
                r = p.add_run(heading_text)
                r.bold = True
                r.font.name = "Calibri"
                r.font.size = Pt(11)
                r.font.color.rgb = RGBColor.from_string(SLATE)
            i += 1
            continue

        if (
            "|" in stripped
            and i + 1 < len(lines)
            and "|" in lines[i + 1]
            and is_table_separator(lines[i + 1])
        ):
            header_line = line
            i += 2
            rows = []
            while i < len(lines):
                row = lines[i].strip()
                if "|" not in row or not row:
                    break
                rows.append(row)
                i += 1
            add_markdown_table(doc, header_line, lines[i - len(rows) - 2] if rows else header_line, rows)
            continue

        bullet_match = re.match(r"^[-+*]\s+(.*)$", line)
        if bullet_match:
            p = doc.add_paragraph(style="List Bullet")
            add_inline(p, bullet_match.group(1))
            i += 1
            continue

        number_match = re.match(r"^(\d+)[.)]\s+(.*)$", line)
        if number_match:
            p = doc.add_paragraph(style="List Number")
            add_inline(p, number_match.group(2))
            i += 1
            continue

        blockquote_match = re.match(r"^>\s?(.*)$", line)
        if blockquote_match:
            p = doc.add_paragraph()
            p.paragraph_format.left_indent = Inches(0.35)
            p.paragraph_format.right_indent = Inches(0.15)
            p.paragraph_format.space_before = Pt(3)
            p.paragraph_format.space_after = Pt(6)
            r = p.add_run(blockquote_match.group(1))
            r.italic = True
            r.font.name = "Calibri"
            i += 1
            continue

        paragraph_lines = [stripped]
        i += 1
        while i < len(lines):
            next_line = lines[i].strip()
            if not next_line:
                break
            if re.match(r"^(#{1,6})\s+", next_line):
                break
            if re.match(r"^[-+*]\s+", next_line):
                break
            if re.match(r"^\d+[.)]\s+", next_line):
                break
            if "|" in next_line and i + 1 < len(lines) and is_table_separator(lines[i + 1]):
                break
            if next_line.startswith("```"):
                break
            if re.fullmatch(r"-{3,}|_{3,}|={3,}", next_line):
                break
            paragraph_lines.append(next_line)
            i += 1

        p = doc.add_paragraph()
        add_inline(p, " ".join(paragraph_lines))

    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    doc.save(OUTPUT)
    print(OUTPUT)


if __name__ == "__main__":
    generate_docx()
