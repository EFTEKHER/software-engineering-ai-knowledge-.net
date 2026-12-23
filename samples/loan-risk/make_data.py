"""Made-up loans with a hidden rule. Real loans are secret, so never put them into Git.   python make_data.py 20000 1 > loans.csv"""
import math, random, sys
n, seed = int(sys.argv[1]), int(sys.argv[2]); r = random.Random(seed)
print("work,income,wants,months,olddebt,late,failed")
for _ in range(n):
    work = r.choices(["job", "shop", "farm"], [5, 3, 2])[0]
    income = round(max(8, r.lognormvariate(3.7, 0.5)))
    wants = round(income * r.uniform(1, 15)); months = r.choice([6, 12, 24, 36]); debt = round(income * max(0, r.gauss(2, 3))); late = min(12, int(r.expovariate(0.9)))
    pressure = (wants / months + debt / 24) / income                       # what share of the income goes away each month?
    z = -4.2 + 3.2 * pressure + 0.55 * late + (0.5 if work != "job" and months > 24 else 0)
    print(work, "" if r.random() < 0.005 else income, wants, months, debt, late, "true" if r.random() < 1 / (1 + math.exp(-z)) else "false", sep=",")
