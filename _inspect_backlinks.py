from openpyxl import load_workbook
from pathlib import Path

path = Path(r"C:\Users\Administrator\Desktop\400实测外链-出海SEO独立站-最新.xlsx")
print("exists:", path.exists(), "size:", path.stat().st_size if path.exists() else None)
wb = load_workbook(path, data_only=True, read_only=True)
print("sheets:", wb.sheetnames)
for ws in wb.worksheets:
    print("\n===", ws.title, "===")
    print("max_row:", ws.max_row, "max_col:", ws.max_column)
    for i, row in enumerate(ws.iter_rows(min_row=1, max_row=min(ws.max_row, 15), values_only=True), 1):
        print(i, [str(v)[:80] if v is not None else "" for v in row])
