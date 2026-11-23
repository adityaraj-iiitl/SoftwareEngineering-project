from docx import Document


path = "project-documentation/Karunam_Updated_SRS.docx"
document = Document(path)

paragraphs = list(document.paragraphs)
for table in document.tables:
    for row in table.rows:
        for cell in row.cells:
            paragraphs.extend(cell.paragraphs)

print("paragraphs:", len(document.paragraphs))
print("tables:", len(document.tables))
print("sections:", len(document.sections))
print("heading_1:", sum(p.style.name == "Heading 1" for p in document.paragraphs))
print("heading_2:", sum(p.style.name == "Heading 2" for p in document.paragraphs))
print("heading_3:", sum(p.style.name == "Heading 3" for p in document.paragraphs))
print("normal_font:", document.styles["Normal"].font.name)
print("normal_size:", document.styles["Normal"].font.size.pt)
print("raw_bold_markers:", sum("**" in p.text for p in paragraphs))
print("raw_hash_headings:", sum(p.text.startswith("#") for p in paragraphs))
print("raw_backticks:", sum(chr(96) in p.text for p in paragraphs))
print("monospace_runs:", sum(r.font.name == "Courier New" for p in paragraphs for r in p.runs))
print("bold_runs:", sum(bool(r.bold) for p in paragraphs for r in p.runs))
print("italic_runs:", sum(bool(r.italic) for p in paragraphs for r in p.runs))
print("top_margin_inches:", document.sections[0].top_margin.inches)
print("bottom_margin_inches:", document.sections[0].bottom_margin.inches)
print("left_margin_inches:", document.sections[0].left_margin.inches)
print("right_margin_inches:", document.sections[0].right_margin.inches)
