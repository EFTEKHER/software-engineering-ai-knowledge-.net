const r = String.raw;
export default {
  basic: [
["Kinds of data · Data-র ধরন","Some data is numbers, such as height. Some is groups, such as city. The kind decides which method you use.","কিছু data সংখ্যা, যেমন উচ্চতা। কিছু দল, যেমন শহর। কোন পদ্ধতি নেবেন তা ধরনের উপর নির্ভর করে।","You can find the average price of mangoes. You cannot find the average colour.","আমের গড় দাম বের করা যায়। গড় রং বের করা যায় না।",r`import pandas as pd

df = pd.DataFrame({
    "height": [160, 172, 168, 175],
    "city": ["Dhaka", "Khulna", "Dhaka", "Sylhet"],
})
print(df["height"].mean())
print(df["city"].value_counts())`,"Taking the average of codes, such as postcodes. They look like numbers but are names.","Postcode-এর মতো code-এর গড় করা। দেখতে সংখ্যা, আসলে নাম।","Is a phone number a number for statistics?","Statistics-এ phone number কি সংখ্যা?","No. It is a label.","না, এটি একটি পরিচয়।"],
["Mean, median, mode · গড়, মধ্যমা, প্রচুরক","Mean is the average. Median is the middle value. Mode is the most common value.","Mean হলো গড়। Median হলো মাঝের মান। Mode হলো সবচেয়ে বেশি আসা মান।","One rich man enters a tea shop. The mean income jumps, but the median hardly moves.","চায়ের দোকানে এক ধনী ঢুকলেন। গড় আয় লাফিয়ে বাড়ে, median প্রায় একই থাকে।",r`import statistics as st

salary = [20, 22, 25, 25, 30]
print("mean", st.mean(salary))
print("median", st.median(salary))
print("mode", st.mode(salary))

salary.append(500)
print("new mean", round(st.mean(salary), 1))
print("new median", st.median(salary))`,"Reporting only the mean when a few values are huge. Show the median too.","কয়েকটি মান বিশাল হলেও শুধু গড় বলা। Median-ও দেখান।","Which is better for house prices?","বাড়ির দামের জন্য কোনটি ভালো?","Median, because a few very costly houses pull the mean up.","Median, কারণ কয়েকটি খুব দামি বাড়ি গড় বাড়িয়ে দেয়।"],
["Spread: variance and SD · ছড়ানো কতটা","Standard deviation (SD) tells how far values usually are from the mean. Small SD means the values are close together.","Standard deviation (SD) বলে মানগুলো গড় থেকে সাধারণত কত দূরে। SD ছোট মানে মানগুলো কাছাকাছি।","Two buses take 30 minutes on average. One takes 29 to 31, the other 10 to 50. You trust the first.","দুই বাসের গড় ৩০ মিনিট। একটি ২৯-৩১, আরেকটি ১০-৫০ মিনিট নেয়। প্রথমটিকে ভরসা করেন।",r`import numpy as np

bus_a = np.array([29, 30, 31, 30])
bus_b = np.array([10, 50, 20, 40])

for name, x in [("A", bus_a), ("B", bus_b)]:
    print(name, x.mean(), round(x.std(ddof=1), 2), round(x.var(ddof=1), 2))`,"Forgetting ddof=1 for a sample. NumPy uses ddof=0 by default; pandas uses 1.","Sample-এ ddof=1 না দেওয়া। NumPy-তে default 0, pandas-এ 1।","What is SD if all values are equal?","সব মান এক হলে SD কত?","0","0"],
["Percentiles and outliers · Percentile ও অস্বাভাবিক মান","The 90th percentile is the value that 90% of the data is at or below. Outliers are values far away from the rest.","90th percentile মানে ৯০% data এই মানের সমান বা নিচে। Outlier হলো বাকিদের থেকে অনেক দূরের মান।","In a class photo, the very tall student is easy to notice.","ক্লাসের ছবিতে খুব লম্বা ছাত্রটি সহজেই চোখে পড়ে।",r`import numpy as np

x = np.array([12, 14, 15, 15, 16, 18, 60])
q1, q3 = np.percentile(x, [25, 75])
iqr = q3 - q1
low, high = q1 - 1.5 * iqr, q3 + 1.5 * iqr

print("Q1", q1, "Q3", q3, "IQR", iqr)
print("normal range", low, "to", high)
print("outliers", x[(x < low) | (x > high)])`,"Deleting every outlier. First ask why it is there; it may be the most important row.","সব outlier মুছে ফেলা। আগে জানুন কেন আছে, এটিই সবচেয়ে জরুরি সারি হতে পারে।","What is another name for the 50th percentile?","50th percentile-এর আরেক নাম কী?","The median.","Median।"],
["Probability · সম্ভাবনা","Probability is a number from 0 to 1. 0 means never and 1 means always.","Probability হলো 0 থেকে 1-এর একটি সংখ্যা। 0 মানে কখনো না, 1 মানে সবসময়।","Toss a coin a few times and anything can happen. Toss it thousands of times and heads come close to half.","কয়েন কয়েকবার ছুড়লে যা খুশি আসে। হাজারবার ছুড়লে head প্রায় অর্ধেক হয়।",r`import numpy as np
rng = np.random.default_rng(0)

for n in [10, 100, 100_000]:
    heads = rng.integers(0, 2, n).mean()
    print(n, "tosses -> heads", round(float(heads), 3))

two_sixes = (1 / 6) * (1 / 6)
print("two sixes:", round(two_sixes, 4))`,"Thinking tails is 'due' after five heads. The coin has no memory.","পাঁচবার head-এর পর tail 'আসবেই' ভাবা। কয়েনের কোনো স্মৃতি নেই।","Rain has a 0.3 chance. What is the chance of no rain?","বৃষ্টির সম্ভাবনা 0.3। না হওয়ার সম্ভাবনা কত?","0.7","0.7"],
  ],
  mid: [
["Bayes' rule · Bayes-এর নিয়ম","Bayes' rule changes your belief when you get new facts. It starts from how common the thing is.","নতুন তথ্য পেলে Bayes-এর নিয়ম আপনার ধারণা বদলায়। শুরু হয় জিনিসটি কতটা সাধারণ তা দিয়ে।","A rare illness: even with a good test, most positive results can still be healthy people.","বিরল রোগ: ভালো test-এও positive আসা বেশিরভাগ মানুষ সুস্থ হতে পারে।",r`sick = 0.01          # 1% are sick
test_if_sick = 0.95  # test finds 95% of them
test_if_ok = 0.05    # 5% false alarms

positive = sick * test_if_sick + (1 - sick) * test_if_ok
answer = sick * test_if_sick / positive
print("chance of a positive test:", round(positive, 4))
print("really sick if positive:", round(answer, 3))`,"Saying '95% accurate test, so 95% sick'. You must also count how rare the illness is.","'Test ৯৫% ঠিক, তাই ৯৫% অসুস্থ' বলা। রোগটি কত বিরল তাও ধরতে হয়।","If the illness is more common, does the answer go up?","রোগ বেশি সাধারণ হলে উত্তর কি বাড়ে?","Yes.","হ্যাঁ।"],
["Normal curve and z-score · Normal curve ও z-score","Many things make a bell shape: most values near the middle, few at the ends. A z-score says how many SDs a value is from the mean.","অনেক কিছুর আকার ঘণ্টার মতো: বেশিরভাগ মাঝে, অল্প দুই পাশে। z-score বলে মানটি গড় থেকে কত SD দূরে।","Most people have middle height. Very short and very tall people are few.","বেশিরভাগ মানুষ মাঝারি লম্বা। খুব খাটো ও খুব লম্বা মানুষ কম।",r`import numpy as np
import matplotlib.pyplot as plt
from scipy import stats

mean, sd = 165, 7
print("z for 179:", (179 - mean) / sd)
print("taller than 179:", round(stats.norm.sf(179, mean, sd), 4))
for k in [1, 2, 3]:
    share = stats.norm.cdf(k) - stats.norm.cdf(-k)
    print("within", k, "SD:", round(float(share), 3))

x = np.linspace(140, 190, 200)
plt.plot(x, stats.norm.pdf(x, mean, sd))
plt.axvline(179, linestyle="--")
plt.title("Height (cm)")
plt.show()`,"Assuming all data is bell shaped. Income is not. Draw a histogram first.","সব data ঘণ্টার মতো ভাবা। আয় তেমন নয়। আগে histogram আঁকুন।","About how much data is within 2 SD?","2 SD-র ভেতরে প্রায় কত data থাকে?","About 95%.","প্রায় ৯৫%।"],
["Binomial and Poisson · Binomial ও Poisson","Binomial counts successes in a fixed number of tries. Poisson counts events in a fixed time.","Binomial নির্দিষ্ট চেষ্টায় কয়বার সফল তা গোনে। Poisson নির্দিষ্ট সময়ে কয়টি ঘটনা তা গোনে।","Binomial: how many of 10 penalty kicks go in. Poisson: how many customers come in one hour.","Binomial: ১০টি penalty-তে কয়টি গোল। Poisson: এক ঘণ্টায় কয়জন ক্রেতা।",r`from scipy import stats

# 10 kicks, 0.7 chance each
print("exactly 8 goals:", round(stats.binom.pmf(8, 10, 0.7), 3))
print("8 or more:", round(stats.binom.sf(7, 10, 0.7), 3))

# about 4 customers per hour
print("no customer:", round(stats.poisson.pmf(0, 4), 3))
print("more than 6:", round(stats.poisson.sf(6, 4), 3))`,"Using sf(8) for '8 or more'. sf means strictly more, so use sf(7).","'৮ বা বেশি'-র জন্য sf(8) দেওয়া। sf মানে তার চেয়ে বেশি, তাই sf(7) দিন।","Emails per day: binomial or Poisson?","দিনে কয়টি email: binomial না Poisson?","Poisson.","Poisson।"],
["Samples and the CLT · Sample ও CLT","You cannot ask everyone, so you ask a sample. The averages of many samples make a bell shape, even if the data does not.","সবাইকে জিজ্ঞেস করা যায় না, তাই কিছু মানুষকে (sample) করেন। অনেক sample-এর গড় ঘণ্টার আকার নেয়, মূল data তেমন না হলেও।","You taste one spoon to know the whole pot of curry. Stir it first.","এক চামচ চেখে পুরো হাঁড়ির স্বাদ বোঝেন। আগে নেড়ে নিন।",r`import numpy as np
rng = np.random.default_rng(1)

people = rng.exponential(scale=30, size=100_000)
print("true mean", round(people.mean(), 1))

for n in [5, 50, 500]:
    means = [rng.choice(people, n).mean() for _ in range(2000)]
    print("n =", n, "-> averages spread by", round(np.std(means), 2))`,"Asking only your friends. A big sample that is not random is still wrong.","শুধু বন্ধুদের জিজ্ঞেস করা। বড় হলেও random না হলে sample ভুল।","To halve the spread, how much bigger must n be?","Spread অর্ধেক করতে n কত গুণ লাগবে?","4 times.","৪ গুণ।"],
["Confidence interval · কতটা নিশ্চিত","Do not give one number; give a range. A 95% method catches the true value about 95 times out of 100.","একটি সংখ্যা নয়, একটি সীমা দিন। ৯৫% পদ্ধতি ১০০ বারে প্রায় ৯৫ বার আসল মান ধরে।","Instead of 'the guest comes at 5', you say 'between 4:45 and 5:15'.","'অতিথি ৫টায় আসবে' না বলে 'পৌনে ৫টা থেকে সোয়া ৫টা' বলেন।",r`import numpy as np
from scipy import stats

minutes = np.array([32, 28, 35, 30, 27, 33, 31, 29, 36, 30])
mean = minutes.mean()
se = stats.sem(minutes)
low, high = stats.t.interval(0.95, len(minutes) - 1, mean, se)

print("mean", mean)
print("95% CI", round(low, 1), "to", round(high, 1))`,"Saying 'there is a 95% chance the true mean is in this one range'. The 95% is about the method.","'আসল গড় এই সীমায় থাকার সম্ভাবনা ৯৫%' বলা। ৯৫% কথাটি পদ্ধতির, এই একটি সীমার নয়।","More data makes the range wider or narrower?","বেশি data হলে সীমা বাড়ে না কমে?","Narrower.","কমে।"],
  ],
  adv: [
["Hypothesis test and p-value · p-value","Start by saying 'there is no difference'. The p-value tells how surprising your data is if that were true. Small means surprising.","শুরুতে ধরুন 'কোনো পার্থক্য নেই'। p-value বলে তা সত্য হলে আপনার data কতটা অবাক করা। ছোট মানে খুব অবাক করা।","A friend says his coin is fair, but it gives 9 heads in 10. You begin to doubt him.","বন্ধু বলে কয়েন ঠিক আছে, কিন্তু ১০ বারে ৯ বার head। আপনার সন্দেহ হয়।",r`from scipy import stats

for heads in [6, 9]:
    p = stats.binomtest(heads, 10, 0.5).pvalue
    print(heads, "heads: p =", round(p, 3),
          "-> doubt it" if p < 0.05 else "-> could be luck")`,"Saying p = 0.03 means '3% chance that there is no difference'. It does not.","p = 0.03 মানে 'পার্থক্য না থাকার সম্ভাবনা ৩%' বলা। তা নয়।","If p = 0.4, did you prove there is no difference?","p = 0.4 হলে কি প্রমাণ হলো পার্থক্য নেই?","No. You only did not find enough proof.","না। শুধু যথেষ্ট প্রমাণ পাননি।"],
["t-test · দুই গড়ের তুলনা","A t-test compares two averages. It tells you if the gap is bigger than normal luck.","t-test দুই গড় তুলনা করে। ফারাকটি সাধারণ ভাগ্যের চেয়ে বেশি কি না বলে।","Two teachers, two classes. Is one class really better, or was it a lucky day?","দুই শিক্ষক, দুই ক্লাস। একটি সত্যিই ভালো, নাকি সেদিন ভাগ্য ভালো ছিল?",r`import numpy as np
from scipy import stats

class_a = np.array([62, 70, 68, 75, 66, 71, 69, 73])
class_b = np.array([74, 79, 72, 81, 77, 75, 80, 76])

res = stats.ttest_ind(class_a, class_b, equal_var=False)
print("means", class_a.mean(), class_b.mean())
print("p-value", round(res.pvalue, 4))

before, after = np.array([80, 85, 78, 90]), np.array([76, 80, 75, 86])
print("paired p", round(stats.ttest_rel(before, after).pvalue, 4))`,"Using ttest_ind for before/after of the same people. Use ttest_rel.","একই মানুষের আগে-পরের data-য় ttest_ind দেওয়া। ttest_rel দিন।","Why equal_var=False?","equal_var=False কেন?","It stays correct when the two groups have a different spread.","দুই দলের ছড়ানো আলাদা হলেও এটি ঠিক থাকে।"],
["Chi-square test · দলের সম্পর্ক","Chi-square checks if two groups of labels are linked, such as gender and product choice.","Chi-square দেখে দুই ধরনের দল সম্পর্কিত কি না, যেমন লিঙ্গ ও পণ্যের পছন্দ।","Do tea lovers and coffee lovers sit in different rooms, or is it by chance?","চা-প্রেমী ও coffee-প্রেমীরা কি আলাদা ঘরে বসে, নাকি এমনিই?",r`import pandas as pd
from scipy import stats

table = pd.DataFrame({"tea": [60, 30], "coffee": [40, 70]},
                     index=["village", "city"])
chi2, p, dof, expected = stats.chi2_contingency(table)

print(table)
print("p-value", round(p, 6))
print("expected if no link:")
print(expected)`,"Giving it percentages. It needs real counts.","শতাংশ দেওয়া। এতে আসল গণনা লাগে।","What if an expected count is under 5?","Expected সংখ্যা ৫-এর কম হলে?","Use Fisher's exact test for a small 2x2 table.","ছোট 2x2 table-এ Fisher's exact test নিন।"],
["ANOVA · তিন বা বেশি দল","ANOVA compares three or more averages in one test. It says some group is different, not which one.","ANOVA একবারে তিন বা বেশি গড় তুলনা করে। কোনো একটি আলাদা বলে, কোনটি তা বলে না।","The smoke alarm says there is a fire somewhere. You still have to find the room.","Smoke alarm বলে কোথাও আগুন। কোন ঘরে তা খুঁজতে হয়।",r`from scipy import stats

shop_a = [20, 22, 19, 21, 20]
shop_b = [21, 20, 22, 21, 19]
shop_c = [27, 29, 26, 28, 30]

print("ANOVA p =", round(stats.f_oneway(shop_a, shop_b, shop_c).pvalue, 6))

result = stats.tukey_hsd(shop_a, shop_b, shop_c)
print("A vs B p =", round(result.pvalue[0][1], 3))
print("A vs C p =", round(result.pvalue[0][2], 5))`,"Doing many t-tests instead. More tests mean more false alarms.","তার বদলে অনেক t-test করা। যত test, তত মিথ্যা alarm।","What does Tukey do?","Tukey কী করে?","It finds which pairs are different.","কোন কোন জোড়া আলাদা তা বের করে।"],
["Correlation is not cause · সম্পর্ক মানেই কারণ নয়","Correlation goes from -1 to 1 and shows if two things move together. It does not show that one causes the other.","Correlation -1 থেকে 1, দেখায় দুটি জিনিস একসাথে বাড়ে-কমে কি না। একটি অন্যটির কারণ, তা বলে না।","Ice cream sales and drowning both rise in summer. Ice cream does not drown people; the heat is behind both.","গরমে ice cream বিক্রি ও ডুবে যাওয়া দুটোই বাড়ে। কারণ ice cream নয়, গরম।",r`import numpy as np
rng = np.random.default_rng(3)

heat = rng.normal(30, 4, 300)
ice_cream = heat * 5 + rng.normal(0, 8, 300)
swimming = heat * 2 + rng.normal(0, 4, 300)
print("looks linked:", round(np.corrcoef(ice_cream, swimming)[0, 1], 2))

# remove the effect of heat from both
a = ice_cream - np.polyval(np.polyfit(heat, ice_cream, 1), heat)
b = swimming - np.polyval(np.polyfit(heat, swimming, 1), heat)
print("after removing heat:", round(np.corrcoef(a, b)[0, 1], 2))`,"Looking only at the number. Always draw the points too.","শুধু সংখ্যা দেখা। সবসময় বিন্দুগুলো এঁকেও দেখুন।","Correlation is 0. Are the two surely not linked?","Correlation 0। দুটি কি নিশ্চিত সম্পর্কহীন?","No. They may have a curved link.","না। বাঁকা সম্পর্ক থাকতে পারে।"],
["Linear regression · সরল রেখার হিসাব","Regression draws the best straight line through the points. The slope says how much y changes when x goes up by 1.","Regression বিন্দুগুলোর মাঝ দিয়ে সেরা সোজা রেখা টানে। Slope বলে x এক বাড়লে y কত বদলায়।","Each extra hour of study adds about the same number of marks.","প্রতি বাড়তি ঘণ্টা পড়ায় প্রায় একই পরিমাণ নম্বর বাড়ে।",r`import numpy as np
import matplotlib.pyplot as plt
from scipy import stats

hours = np.array([1, 2, 3, 4, 5, 6, 7, 8])
marks = np.array([35, 42, 50, 53, 61, 66, 74, 79])

fit = stats.linregress(hours, marks)
print("marks =", round(fit.intercept, 1), "+", round(fit.slope, 2), "* hours")
print("R squared", round(fit.rvalue ** 2, 3))
print("9 hours ->", round(fit.intercept + fit.slope * 9, 1))

plt.scatter(hours, marks)
plt.plot(hours, fit.intercept + fit.slope * hours)
plt.xlabel("hours"); plt.ylabel("marks")
plt.show()`,"Using the line far outside your data. 30 hours will not give 200 marks.","Data-র অনেক বাইরে রেখা ব্যবহার করা। ৩০ ঘণ্টায় ২০০ নম্বর হয় না।","What does R squared = 0.9 mean?","R squared = 0.9 মানে কী?","The line explains 90% of the changes in y.","y-এর ৯০% ওঠানামা রেখাটি বোঝাতে পারে।"],
  ],
  job: [
["A/B test · A/B test","Show version A to some users and B to others, at random. Then check if the gap is real.","কিছু user-কে A, কিছু user-কে B দেখান, random ভাবে। তারপর দেখুন ফারাকটি আসল কি না।","A shop tries two signboards on different days, chosen by coin, and counts customers.","দোকান কয়েন ছুড়ে ঠিক করা দিনে দুই signboard লাগায় ও ক্রেতা গোনে।",r`import numpy as np
from statsmodels.stats.proportion import proportions_ztest, confint_proportions_2indep

buy = np.array([200, 260])      # A, B
users = np.array([4000, 4000])

rate = buy / users
z, p = proportions_ztest(buy, users)
low, high = confint_proportions_2indep(buy[1], users[1], buy[0], users[0])

print("rates", rate)
print("p-value", round(p, 4))
print("gain between", round(low * 100, 2), "and", round(high * 100, 2), "points")`,"Stopping the test as soon as p goes under 0.05. Choose the end date before you start.","p 0.05-এর নিচে নামলেই test থামানো। শুরুর আগেই শেষের তারিখ ঠিক করুন।","Is a real but tiny gain always worth it?","আসল কিন্তু খুব ছোট লাভ কি সবসময় কাজের?","No. Compare it with the cost.","না। খরচের সাথে তুলনা করুন।"],
["Sample size and power · কত মানুষ লাগবে","Before a test, work out how many users you need. Too few, and you will miss a real change.","Test-এর আগে হিসাব করুন কত user লাগবে। কম হলে আসল পরিবর্তনও ধরা পড়বে না।","You cannot hear a whisper in a noisy market. You need more ears or a louder voice.","হট্টগোলের বাজারে ফিসফিস শোনা যায় না। বেশি কান বা জোরে আওয়াজ লাগে।",r`from statsmodels.stats.power import NormalIndPower
from statsmodels.stats.proportion import proportion_effectsize
import math

for new in [0.06, 0.055]:
    effect = proportion_effectsize(new, 0.05)
    n = NormalIndPower().solve_power(effect, alpha=0.05, power=0.8)
    print("5% ->", new, "needs", math.ceil(n), "users per group")`,"Choosing the size after seeing the result.","ফল দেখে তারপর সংখ্যা ঠিক করা।","Smaller change to find: more users or fewer?","ছোট পরিবর্তন ধরতে user বেশি না কম?","Many more.","অনেক বেশি।"],
["Bootstrap · Bootstrap","Pick from your own data again and again to see how much an answer can move. It works for medians and other hard cases.","নিজের data থেকে বারবার বেছে দেখুন উত্তর কতটা নড়ে। Median-এর মতো কঠিন ক্ষেত্রেও চলে।","Pull names from a hat, put each one back, and pull again, many times.","টুপি থেকে নাম তুলে আবার ভেতরে রাখেন, বারবার তোলেন।",r`import numpy as np
rng = np.random.default_rng(0)

delivery = np.array([22, 25, 27, 30, 31, 33, 35, 41, 58, 90])
medians = [np.median(rng.choice(delivery, len(delivery))) for _ in range(10_000)]
low, high = np.percentile(medians, [2.5, 97.5])

print("median", np.median(delivery))
print("95% range", low, "to", high)`,"Picking without putting back. It must be with replacement (the default in choice).","ফেরত না রেখে বাছা। ফেরত রেখে বাছতে হবে (choice-এর default)।","Does bootstrap fix a bad sample?","খারাপ sample কি bootstrap ঠিক করে?","No.","না।"],
["Choosing the right test · কোন test কখন","Ask three things: what kind of data, how many groups, and are they the same people?","তিনটি প্রশ্ন করুন: data কোন ধরনের, কয়টি দল, আর একই মানুষ কি না?","A doctor asks a few questions first and then picks the medicine.","ডাক্তার আগে কয়েকটি প্রশ্ন করেন, তারপর ওষুধ বাছেন।",r`def pick_test(data, groups, same_people=False):
    if data == "label":
        return "chi-square"
    if groups == 2:
        return "paired t-test" if same_people else "Welch t-test"
    if groups > 2:
        return "repeated ANOVA" if same_people else "ANOVA"
    return "one-sample t-test"

print(pick_test("label", 2))
print(pick_test("number", 2))
print(pick_test("number", 2, same_people=True))
print(pick_test("number", 4))`,"Running every test and showing only the one with a small p-value.","সব test চালিয়ে শুধু ছোট p-value-রটি দেখানো।","Interview: explain p-value to a manager.","Interview: manager-কে p-value বোঝান।","If nothing had really changed, a gap this big would be this rare.","সত্যিই কিছু না বদলালে এত বড় ফারাক এতটাই বিরল হতো।"],
  ],
};
