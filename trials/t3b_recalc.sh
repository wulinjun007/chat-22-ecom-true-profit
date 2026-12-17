#!/usr/bin/env bash
# t3b：用 LibreOffice 无界面重算 exceljs 生成的 xlsx，读出公式结果，和 lib/core.js 对拍。运行：bash trials/t3b_recalc.sh
set -e; cd "$(dirname "$0")"; T=$(mktemp -d)
timeout 120 soffice --headless -env:UserInstallation=file://$T/u --convert-to xlsx --outdir $T/o "out/利润模型.xlsx" >/dev/null 2>&1
/usr/bin/python3 - "$T/o/利润模型.xlsx" <<'PY'
import openpyxl, json, sys
ws = openpyxl.load_workbook(sys.argv[1], data_only=True)["单品利润模型"]
r = {ws.cell(i,1).value: ws.cell(i,2).value for i in range(17, 27)}
out = {"有效收入": r["有效收入"], "平台费用": round(r["平台费用"],2), "净利润": round(r["净利润"],2), "保本退货率": round(r["保本退货率 %（再售 0、按成交额计广告时）"],2)}
json.dump(out, open("t3b_result.json","w"), ensure_ascii=False); print(json.dumps(out, ensure_ascii=False))
PY
rm -rf "$T"
