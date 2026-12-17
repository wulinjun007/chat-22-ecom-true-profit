# t1：用 DuckDB 的 SQL 复算对话示例，并扫一遍退货率 0–70%，找出亏损起点。运行：trials/.venv/bin/python trials/t1_duckdb.py
import duckdb, json, os
here = os.path.dirname(os.path.abspath(__file__))
con = duckdb.connect()
con.execute("""
create table p as select 100.0 price, 40.0 cost, 5.0 commission, 0.6 pay, 15.0 ads, 8.0 logistics;
create table grid as select r::double r from range(0, 71, 5) t(r);
""")
rows = con.execute("""
select r,
  round(price*(1-r/100) - cost - price*(1-r/100)*(commission+pay)/100 - price*ads/100 - logistics, 2) as net_ads_on_gmv,
  round(price*(1-r/100) - cost - price*(1-r/100)*(commission+pay)/100 - price*(1-r/100)*ads/100 - logistics, 2) as net_ads_on_eff
from p, grid order by r
""").fetchall()
be = con.execute("select round(100*(1 - (cost+price*ads/100+logistics)/(price*(1-(commission+pay)/100))),2) from p").fetchone()[0]
dy = con.execute("select 0.6+10+10 lo, 5+30+45 hi").fetchone()
rows = [(float(r), float(a), float(b)) for r, a, b in rows]
be = float(be); dy = [float(x) for x in dy]
out = {"duckdb": duckdb.__version__, "grid": [{"r": r, "net_gmv": a, "net_eff": b} for r, a, b in rows], "break_even_return": be, "douyin_sum": dy}
out["first_loss_step"] = next(r for r, a, b in rows if a < 0)
json.dump(out, open(os.path.join(here, "t1_result.json"), "w"), ensure_ascii=False, indent=1)
print(json.dumps({k: out[k] for k in ("duckdb", "first_loss_step", "break_even_return", "douyin_sum")}, ensure_ascii=False), rows[5])
