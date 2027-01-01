"""Copies the finished videos to date-named files and builds the time sheet (xlsx) and the phone page (html)."""
import base64, datetime, html, json, os, shutil, subprocess, sys
from openpyxl import Workbook
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.worksheet.datavalidation import DataValidation
from openpyxl.formatting.rule import FormulaRule
sys.path.insert(0, 'upload')
from plan import PLAN
OUT = 'output/upload'; os.makedirs(OUT, exist_ok=True)
TIME = '7:00 PM'
SET_YT = 'Audience: No, it\'s not made for kids. Altered content: No (it is clearly animated). Visibility: Schedule, then pick this date and time.'
SET_IG = 'AI label: ON (Instagram asks for it when the voice is a realistic AI voice). Schedule: under More options, pick this date and time.'
rows, cards = [], []
for p in PLAN:
    f = f"{p['date']}_{p['file']}.mp4"; src = f"output/{p['src']}.mp4"
    if not os.path.exists(src): sys.exit('missing ' + src)
    shutil.copy(src, f'{OUT}/{f}')
    sec = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', src]))
    jpg = subprocess.check_output(['ffmpeg', '-loglevel', 'error', '-ss', str(p.get('thumb', .6)), '-i', src, '-frames:v', '1', '-vf', 'scale=360:-1', '-q:v', '5', '-f', 'mjpeg', '-'])
    d = datetime.date.fromisoformat(p['date'])
    rows.append((d, f, round(sec), p))
    cards.append(dict(day=d.strftime('%a'), date=f'{d.day} {d:%b}', file=f, sec=round(sec), name=p['name'], img='data:image/jpeg;base64,' + base64.b64encode(jpg).decode(), yt=p['yt'], desc=p['desc'], tags=p['tags'], ig=p['ig'], pin=p['pin'], id=p['date'], igDone=p.get('ig_done', False)))

wb = Workbook(); ws = wb.active; ws.title = 'Time sheet'
A = 'Arial'; head = PatternFill('solid', fgColor='10131A'); edge = Border(bottom=Side(style='thin', color='C9CED6'))
ws['A1'] = 'Warship series: upload time sheet'; ws['A1'].font = Font(name=A, size=16, bold=True)
ws['A2'] = f'Times are India time. {TIME} is a starting guess: change it once your app shows when your viewers are online. Change the two yellow columns to Done after you schedule each video.'
ws['A2'].font = Font(name=A, size=10)
H = [('Date', 13), ('Day', 8), ('Time', 10), ('File to upload', 40), ('Seconds', 9), ('Video', 26), ('YouTube title', 34), ('YouTube description', 58), ('YouTube tags', 44), ('YouTube settings', 38), ('Instagram caption with hashtags', 58), ('Instagram settings', 38), ('First comment (both apps)', 36), ('YouTube', 11), ('Instagram', 11)]
for c, (h, w) in enumerate(H, 1):
    x = ws.cell(4, c, h); x.font = Font(name=A, size=10, bold=True, color='FFFFFF'); x.fill = head; x.alignment = Alignment(vertical='center', wrap_text=True); ws.column_dimensions[x.column_letter].width = w
for r, (d, f, sec, p) in enumerate(rows, 5):
    for c, v in enumerate([d, f'=TEXT(A{r},"ddd")', TIME, f, sec, p['name'], p['yt'], p['desc'], p['tags'], SET_YT, p['ig'], 'Already posted. Do not post it again.' if p.get('ig_done') else SET_IG, p['pin'], 'To do', 'Done' if p.get('ig_done') else 'To do'], 1):
        x = ws.cell(r, c, v); x.font = Font(name=A, size=10, bold=c in (1, 4, 7)); x.alignment = Alignment(vertical='top', wrap_text=True); x.border = edge
        if c == 1: x.number_format = 'd mmm yyyy'
        if c > 13: x.fill = PatternFill('solid', fgColor='FFF6BF')
    ws.row_dimensions[r].height = 190
last = 4 + len(rows); dv = DataValidation(type='list', formula1='"To do,Done"'); ws.add_data_validation(dv); dv.add(f'N5:O{last}')
ws.conditional_formatting.add(f'N5:O{last}', FormulaRule(formula=['N5="Done"'], fill=PatternFill('solid', bgColor='BFE3CF')))
ws.freeze_panes = 'E5'; ws.row_dimensions[4].height = 30
ws.page_setup.orientation = 'landscape'; ws.page_setup.fitToWidth = 1; ws.page_setup.fitToHeight = 0; ws.sheet_properties.pageSetUpPr.fitToPage = True
wb.save(f'{OUT}/Time-Sheet.xlsx')
open(f'{OUT}/index.html', 'w').write(open('upload/page.html').read().replace('/*DATA*/[]', json.dumps(cards, ensure_ascii=False).replace('</', '<\\/')))
print(*[(r[1], r[2]) for r in rows], sep='\n')
