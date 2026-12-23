const r = String.raw;
export default {
  basic: [
["What is machine learning? · Machine learning কী","In normal code you write the rules. In machine learning, the computer finds the rules from examples.","সাধারণ code-এ নিয়ম আপনি লেখেন। Machine learning-এ computer উদাহরণ দেখে নিজেই নিয়ম খোঁজে।","A child learns what a cat is by seeing many cats, not by reading a definition.","শিশু সংজ্ঞা পড়ে নয়, অনেক বিড়াল দেখে বিড়াল চেনে।",r`from sklearn.tree import DecisionTreeClassifier

# [weight in grams, skin: 0 = smooth, 1 = rough]
fruits = [[140, 0], [130, 0], [150, 1], [170, 1]]
names = ["apple", "apple", "orange", "orange"]

model = DecisionTreeClassifier(random_state=0)
model.fit(fruits, names)
print(model.predict([[160, 1], [135, 0]]))`,"Using ML when a simple rule works. 'Free delivery over 500' needs an if, not a model.","সহজ নিয়মেই চললে ML নেওয়া। '৫০০-র বেশি হলে free delivery'-তে if লাগে, model নয়।","What does fit do?","fit কী করে?","It learns from the examples.","উদাহরণ থেকে শেখে।"],
["Kinds of learning · শেখার ধরন","Supervised: the examples have answers. Unsupervised: no answers, find groups. Reinforcement: learn from rewards.","Supervised: উদাহরণের সাথে উত্তর থাকে। Unsupervised: উত্তর নেই, দল খোঁজে। Reinforcement: পুরস্কার থেকে শেখে।","A teacher with an answer key, a child sorting toys alone, and a dog learning with biscuits.","উত্তরসহ শিক্ষক, একা খেলনা ভাগ করা শিশু, আর biscuit পেয়ে শেখা কুকুর।",r`examples = {
    "Price of a flat": "supervised, regression (a number)",
    "Spam or not": "supervised, classification (a label)",
    "Customer groups": "unsupervised, clustering",
    "A robot learning to walk": "reinforcement",
}
for problem, kind in examples.items():
    print(f"{problem:<26}{kind}")`,"Mixing up regression and classification. Ask: is the answer a number or a label?","Regression ও classification গুলিয়ে ফেলা। ভাবুন: উত্তর সংখ্যা, না নাম?","Tomorrow's temperature: which kind?","কালকের তাপমাত্রা: কোন ধরন?","Regression.","Regression।"],
["Features and target · Feature ও target","Features (X) are what you know. The target (y) is what you want to guess.","Feature (X) হলো যা জানেন। Target (y) হলো যা অনুমান করতে চান।","To guess a mango's price you look at its size and colour. Those are features; the price is the target.","আমের দাম আন্দাজ করতে আকার ও রং দেখেন। এগুলো feature, দাম হলো target।",r`import pandas as pd

df = pd.DataFrame({"size": [650, 900, 1200], "rooms": [2, 3, 3],
                   "flat_id": [11, 12, 13], "price": [40, 58, 75]})

X = df[["size", "rooms"]]   # flat_id teaches nothing
y = df["price"]
print(X)
print("X shape", X.shape, "| y shape", y.shape)`,"Leaving the ID or the answer itself in X.","X-এ ID বা উত্তরটিই রেখে দেওয়া।","Why is X a table and y a single column?","X কেন table আর y এক column?","There are many facts but only one answer per row.","প্রতি সারিতে তথ্য অনেক, উত্তর একটিই।"],
["Train and test · Train ও test","Keep some data hidden from the model. Test on it to see if the model really learned.","কিছু data model থেকে লুকিয়ে রাখুন। তা দিয়ে পরীক্ষা করে দেখুন সত্যিই শিখেছে কি না।","If the exam uses the same questions as the homework, you only test memory.","Homework-এর প্রশ্নই পরীক্ষায় এলে শুধু মুখস্থ মাপা হয়।",r`from sklearn.datasets import load_breast_cancer
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier

X, y = load_breast_cancer(return_X_y=True)
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, stratify=y, random_state=42)

model = DecisionTreeClassifier(random_state=0).fit(X_train, y_train)
print("train", model.score(X_train, y_train))
print("test ", round(model.score(X_test, y_test), 3))`,"Looking at the test score many times and changing the model to fit it.","বারবার test score দেখে সেই মতো model বদলানো।","What does stratify=y do?","stratify=y কী করে?","It keeps the same mix of labels in both parts.","দুই ভাগেই label-এর অনুপাত একই রাখে।"],
["Linear regression · Linear regression","It guesses a number with a straight line: start value plus weight times each feature.","সোজা রেখা দিয়ে সংখ্যা অনুমান করে: শুরুর মান যোগ প্রতি feature গুণ তার ওজন।","Taxi fare: a starting price plus a price for each kilometre.","Taxi ভাড়া: শুরুর ভাড়া যোগ প্রতি কিলোমিটারের ভাড়া।",r`import numpy as np
from sklearn.linear_model import LinearRegression

km = np.array([[2], [5], [8], [10]])
fare = np.array([90, 150, 210, 250])

model = LinearRegression().fit(km, fare)
print("start price", round(model.intercept_, 1))
print("per km", round(model.coef_[0], 1))
print("7 km ->", round(model.predict([[7]])[0], 1))`,"Giving a flat list for X. It must be a table: [[2], [5]].","X-এ সোজা list দেওয়া। Table লাগে: [[2], [5]]।","What does a weight of 20 mean here?","এখানে ওজন 20 মানে কী?","Each extra km adds 20 to the fare.","প্রতি বাড়তি km-এ ভাড়া 20 বাড়ে।"],
["Logistic regression · Logistic regression","It guesses yes or no. It gives a chance from 0 to 1 and then you cut at 0.5.","হ্যাঁ বা না অনুমান করে। 0 থেকে 1 সম্ভাবনা দেয়, সাধারণত 0.5-এ ভাগ হয়।","The more hours you study, the higher the chance to pass, but it never goes over 100%.","যত পড়েন, পাশের সম্ভাবনা তত বাড়ে, তবে ১০০%-এর বেশি হয় না।",r`import numpy as np
from sklearn.linear_model import LogisticRegression

hours = np.array([[1], [2], [3], [4], [5], [6], [7], [8]])
passed = np.array([0, 0, 0, 1, 0, 1, 1, 1])

model = LogisticRegression().fit(hours, passed)
for h in [2, 4.5, 7]:
    print(h, "hours -> chance", round(model.predict_proba([[h]])[0, 1], 2))
print(model.predict([[7]]))`,"The name says 'regression', but it is used to choose a label.","নামে 'regression' থাকলেও এটি label বাছতে ব্যবহার হয়।","Must the cut always be 0.5?","সবসময় কি 0.5-এই ভাগ করতে হবে?","No. For an illness you may cut lower to miss fewer sick people.","না। রোগের ক্ষেত্রে কমিয়ে দিলে কম রোগী বাদ পড়ে।"],
["K nearest neighbours · KNN","To guess, it looks at the K closest examples and takes a vote.","অনুমান করতে সবচেয়ে কাছের K উদাহরণ দেখে ভোট নেয়।","You move to a new area and copy what your five nearest neighbours do.","নতুন এলাকায় গিয়ে কাছের পাঁচ প্রতিবেশী যা করে তাই করেন।",r`from sklearn.datasets import load_iris
from sklearn.model_selection import train_test_split
from sklearn.neighbors import KNeighborsClassifier

X, y = load_iris(return_X_y=True)
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.3, stratify=y, random_state=1)

for k in [1, 5, 50]:
    model = KNeighborsClassifier(k).fit(X_train, y_train)
    print("k =", k, "->", round(model.score(X_test, y_test), 3))`,"Not scaling. Salary in thousands hides age in tens.","Scale না করা। হাজারের বেতনের পাশে দশকের বয়স হারিয়ে যায়।","Why is a very big K bad?","K খুব বড় হলে সমস্যা কী?","Far points also vote, so small details are lost.","দূরের বিন্দুও ভোট দেয়, সূক্ষ্ম পার্থক্য হারায়।"],
  ],
  mid: [
["Confusion matrix · Confusion matrix","Accuracy can lie. Precision: when it says yes, how often is it right? Recall: of all real yes cases, how many did it find?","Accuracy ভুল বোঝাতে পারে। Precision: 'হ্যাঁ' বললে কতবার ঠিক। Recall: আসল 'হ্যাঁ'-র কতগুলো ধরেছে।","A fishing net: precision asks if you caught only fish. Recall asks if you caught all the fish.","মাছের জাল: precision দেখে শুধু মাছই উঠল কি না, recall দেখে সব মাছ উঠল কি না।",r`from sklearn.metrics import confusion_matrix, precision_score, recall_score, f1_score, accuracy_score

real = [1, 1, 1, 1, 0, 0, 0, 0, 0, 0]
said = [1, 1, 0, 0, 1, 0, 0, 0, 0, 0]

print(confusion_matrix(real, said))
print("accuracy ", accuracy_score(real, said))
print("precision", round(precision_score(real, said), 2))
print("recall   ", recall_score(real, said))
print("F1       ", round(f1_score(real, said), 2))`,"Using accuracy when 99% are 'no'. A model that always says no gets 99%.","৯৯% 'না' হলেও accuracy দেখা। সবসময় 'না' বললেও ৯৯% পায়।","Cancer check: precision or recall first?","Cancer পরীক্ষায় আগে precision না recall?","Recall: do not miss a sick person.","Recall: রোগী যেন বাদ না পড়ে।"],
["ROC, AUC and the threshold · ROC ও AUC","A model gives chances. The threshold turns them into yes or no. AUC tells how well it ranks, without choosing a threshold.","Model সম্ভাবনা দেয়। Threshold তা হ্যাঁ-না বানায়। AUC threshold ছাড়াই বলে কত ভালো সাজাতে পারে।","A smoke alarm has a dial. Too sensitive, and toast sets it off. Too low, and it misses a fire.","Smoke alarm-এর একটি dial আছে। বেশি হলে toast-এও বাজে, কম হলে আগুনও ধরে না।",r`from sklearn.datasets import make_classification
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import roc_auc_score, precision_score, recall_score
from sklearn.model_selection import train_test_split

X, y = make_classification(4000, weights=[0.9], class_sep=0.5, flip_y=0.04, random_state=2)
X_train, X_test, y_train, y_test = train_test_split(X, y, stratify=y, random_state=0)

chance = LogisticRegression().fit(X_train, y_train).predict_proba(X_test)[:, 1]
print("AUC", round(roc_auc_score(y_test, chance), 3))
for cut in [0.5, 0.2]:
    yes = chance >= cut
    print("cut", cut, "precision", round(precision_score(y_test, yes), 2),
          "recall", round(recall_score(y_test, yes), 2))`,"Giving roc_auc_score the 0/1 answers. Give it the chances.","roc_auc_score-এ 0/1 উত্তর দেওয়া। সম্ভাবনা দিন।","AUC = 0.5 means?","AUC = 0.5 মানে?","No better than guessing.","আন্দাজের চেয়ে ভালো নয়।"],
["Errors for numbers · সংখ্যার ভুল মাপা","MAE is the average miss. RMSE punishes big misses more. R squared compares you with always guessing the mean.","MAE হলো গড় ভুল। RMSE বড় ভুলকে বেশি শাস্তি দেয়। R squared সবসময় গড় বলার সাথে তুলনা করে।","Your bus is late by 5 minutes most days. One day it is 60 minutes late, and you remember that one.","বাস সাধারণত ৫ মিনিট দেরি করে। একদিন ৬০ মিনিট, সেদিনটিই মনে থাকে।",r`from sklearn.metrics import mean_absolute_error, root_mean_squared_error, r2_score

real = [100, 150, 200, 250]
good = [110, 140, 205, 245]
one_big_miss = [100, 150, 200, 190]

for name, guess in [("good", good), ("one big miss", one_big_miss)]:
    print(name, "| MAE", mean_absolute_error(real, guess),
          "| RMSE", round(root_mean_squared_error(real, guess), 1),
          "| R2", round(r2_score(real, guess), 3))`,"Reporting only R squared to a manager. Say 'we miss by about 8 taka'.","Manager-কে শুধু R squared বলা। বলুন 'প্রায় ৮ টাকা ভুল হয়'।","Can R squared be negative?","R squared কি ঋণাত্মক হতে পারে?","Yes, if the model is worse than guessing the mean.","হ্যাঁ, গড় বলার চেয়েও খারাপ হলে।"],
["Overfitting · মুখস্থ করা","An overfit model remembers the training data and fails on new data. An underfit model has not learned enough.","Overfit model training data মুখস্থ করে, নতুন data-য় ব্যর্থ। Underfit model যথেষ্ট শেখেনি।","One student learns the answers by heart. Another does not study. Both fail a new exam.","এক ছাত্র উত্তর মুখস্থ করে, আরেকজন পড়েই না। নতুন প্রশ্নে দুজনই ফেল।",r`from sklearn.datasets import make_classification
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier

X, y = make_classification(1000, n_features=20, n_informative=5, flip_y=0.15, random_state=0)
X_train, X_test, y_train, y_test = train_test_split(X, y, random_state=0)

for depth in [1, 4, None]:
    m = DecisionTreeClassifier(max_depth=depth, random_state=0).fit(X_train, y_train)
    print("depth", depth, "| train", round(m.score(X_train, y_train), 2),
          "| test", round(m.score(X_test, y_test), 2))`,"Being happy with a high training score.","Training score বেশি দেখে খুশি হওয়া।","Name two cures for overfitting.","Overfitting-এর দুটি সমাধান বলুন।","More data and a simpler model.","বেশি data ও সরল model।"],
["Cross-validation · Cross-validation","Cut the data into 5 parts. Each part is the test once. The average is a safer score.","Data ৫ ভাগ করুন। প্রতিটি ভাগ একবার test হয়। গড়টি বেশি ভরসার।","Five judges taste the cake, not only one.","একজন নয়, পাঁচ বিচারক cake চাখেন।",r`from sklearn.datasets import load_wine
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import StratifiedKFold, cross_val_score

X, y = load_wine(return_X_y=True)
folds = StratifiedKFold(5, shuffle=True, random_state=0)
scores = cross_val_score(RandomForestClassifier(random_state=0), X, y, cv=folds)

print(scores.round(2))
print("mean", round(scores.mean(), 3), "+/-", round(scores.std(), 3))`,"Mixing time. For daily sales, use TimeSeriesSplit so the past predicts the future.","সময় মিশিয়ে ফেলা। রোজের বিক্রিতে TimeSeriesSplit নিন, অতীত দিয়ে ভবিষ্যৎ।","Do you still need a final test set?","তবুও কি শেষ test set লাগে?","Yes, one you touch only once.","হ্যাঁ, যেটি একবারই ছোঁবেন।"],
["Scaling · Scale করা","Scaling puts all features on a similar size. Distance and weight-based models need it; trees do not.","Scaling সব feature-কে কাছাকাছি মাপে আনে। দূরত্ব বা ওজনের model-এ লাগে, tree-তে লাগে না।","You cannot compare 5 kg with 5 grams until both use the same unit.","৫ kg আর ৫ gram এক মাপে না আনলে তুলনা হয় না।",r`from sklearn.datasets import load_wine
from sklearn.model_selection import cross_val_score
from sklearn.neighbors import KNeighborsClassifier
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

X, y = load_wine(return_X_y=True)
raw = cross_val_score(KNeighborsClassifier(), X, y, cv=5).mean()
scaled = cross_val_score(make_pipeline(StandardScaler(), KNeighborsClassifier()), X, y, cv=5).mean()
print("without scaling", round(raw, 3))
print("with scaling   ", round(scaled, 3))`,"Scaling the whole data before splitting. The test set then leaks into training.","ভাগ করার আগেই পুরো data scale করা। Test-এর তথ্য training-এ ঢুকে যায়।","Does a random forest need scaling?","Random forest-এ কি scaling লাগে?","No.","না।"],
["Text columns to numbers · লেখা থেকে সংখ্যা","Models need numbers. One-hot makes one 0/1 column for each city or colour.","Model-এর সংখ্যা লাগে। One-hot প্রতি শহর বা রঙের জন্য একটি 0/1 column বানায়।","A form with tick boxes: Dhaka, Khulna, Sylhet. You tick one.","টিক দেওয়ার form: Dhaka, Khulna, Sylhet। একটিতে টিক।",r`import pandas as pd
from sklearn.preprocessing import OneHotEncoder, OrdinalEncoder

df = pd.DataFrame({"city": ["Dhaka", "Khulna", "Dhaka"], "size": ["S", "L", "M"]})

city = OneHotEncoder(sparse_output=False, handle_unknown="ignore").fit(df[["city"]])
print(city.get_feature_names_out())
print(city.transform(df[["city"]]))
print(city.transform(pd.DataFrame({"city": ["Bogura"]})))

size = OrdinalEncoder(categories=[["S", "M", "L"]])
print(size.fit_transform(df[["size"]]).ravel())`,"Numbering cities 1, 2, 3. The model thinks Sylhet is 'more' than Dhaka.","শহরকে 1, 2, 3 দেওয়া। Model ভাবে Sylhet, Dhaka-র চেয়ে 'বেশি'।","When is 1, 2, 3 fine?","1, 2, 3 কখন ঠিক?","When there is a real order, such as S, M, L.","আসল ক্রম থাকলে, যেমন S, M, L।"],
["Pipelines · Pipeline","A pipeline joins cleaning and the model into one object. The same steps run in training and in real use.","Pipeline পরিষ্কার করা ও model এক object-এ জোড়ে। Training ও আসল কাজে একই ধাপ চলে।","A car factory line: every car passes the same stations in the same order.","গাড়ির কারখানার লাইন: প্রতিটি গাড়ি একই ক্রমে একই ধাপ পার হয়।",r`import numpy as np
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler

df = pd.DataFrame({"age": [25, 40, np.nan, 52, 33, 61], "city": list("DKDSKD"),
                   "bought": [0, 1, 0, 1, 0, 1]})

prepare = ColumnTransformer([
    ("num", make_pipeline(SimpleImputer(strategy="median"), StandardScaler()), ["age"]),
    ("cat", OneHotEncoder(handle_unknown="ignore"), ["city"]),
])
model = make_pipeline(prepare, LogisticRegression())
model.fit(df[["age", "city"]], df["bought"])
print(model.predict(pd.DataFrame({"age": [58, np.nan], "city": ["D", "New"]})))`,"Cleaning by hand in a notebook and forgetting one step in the live app.","Notebook-এ হাতে পরিষ্কার করে live app-এ একটি ধাপ ভুলে যাওয়া।","What else does a pipeline prevent?","Pipeline আর কী ঠেকায়?","Leaking test data during cross-validation.","Cross-validation-এ test data ফাঁস হওয়া।"],
["Ridge and Lasso · Ridge ও Lasso","They keep the weights small so the model stays simple. Lasso can also turn useless features off.","ওজন ছোট রাখে, তাই model সরল থাকে। Lasso অকাজের feature বন্ধও করতে পারে।","Pack a small bag. You take only what you really need.","ছোট ব্যাগ গোছান। সত্যিই যা লাগে তাই নেন।",r`import numpy as np
from sklearn.linear_model import Lasso, LinearRegression, Ridge

rng = np.random.default_rng(0)
X = rng.normal(size=(40, 6))
y = 3 * X[:, 0] - 2 * X[:, 1] + rng.normal(0, 1, 40)   # only two features matter

for model in [LinearRegression(), Ridge(alpha=5), Lasso(alpha=0.3)]:
    print(f"{type(model).__name__:<18}", model.fit(X, y).coef_.round(2))`,"Not scaling first. The penalty is then unfair to features with small numbers.","আগে scale না করা। ছোট সংখ্যার feature-এর উপর শাস্তি অন্যায্য হয়।","What does a bigger alpha do?","alpha বড় হলে কী হয়?","Smaller weights and a simpler model.","ওজন ছোট, model সরল।"],
["Decision trees · Decision tree","A tree asks yes/no questions until it reaches an answer. You can read it like a flowchart.","Tree হ্যাঁ-না প্রশ্ন করতে করতে উত্তরে পৌঁছায়। Flowchart-এর মতো পড়া যায়।","The guessing game: Is it an animal? Does it fly? Is it a crow?","আন্দাজের খেলা: প্রাণী? ওড়ে? কাক?",r`from sklearn.datasets import load_iris
from sklearn.tree import DecisionTreeClassifier, export_text

iris = load_iris()
tree = DecisionTreeClassifier(max_depth=2, random_state=0).fit(iris.data, iris.target)
print(export_text(tree, feature_names=iris.feature_names))
print("score", round(tree.score(iris.data, iris.target), 3))`,"Letting it grow with no limit. It will remember every row.","সীমা ছাড়া বড় হতে দেওয়া। প্রতিটি সারি মুখস্থ করে ফেলে।","How do you stop a tree from growing too much?","Tree বেশি বড় হওয়া কীভাবে থামাবেন?","Set max_depth or min_samples_leaf.","max_depth বা min_samples_leaf দিন।"],
["Random forest · Random forest","Many trees, each trained on slightly different data, vote together. The group is better than one tree.","অনেক tree একটু আলাদা data-য় শিখে একসাথে ভোট দেয়। দল এক tree-র চেয়ে ভালো।","Ask 200 people to guess the number of sweets in a jar. The average is often close.","বয়ামে কয়টি মিষ্টি ২০০ জনকে জিজ্ঞেস করুন। গড় প্রায়ই কাছাকাছি।",r`from sklearn.datasets import load_breast_cancer
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import cross_val_score
from sklearn.tree import DecisionTreeClassifier

X, y = load_breast_cancer(return_X_y=True)
tree = cross_val_score(DecisionTreeClassifier(random_state=0), X, y, cv=5).mean()
forest = cross_val_score(RandomForestClassifier(200, random_state=0), X, y, cv=5).mean()
print("one tree  ", round(tree, 3))
print("200 trees ", round(forest, 3))`,"Thinking more trees cause overfitting. They mostly just take more time.","বেশি tree মানে overfitting ভাবা। সাধারণত শুধু সময় বেশি লাগে।","Why must the trees be different?","Tree-গুলো আলাদা হতে হবে কেন?","If all make the same mistake, voting does not help.","সবাই একই ভুল করলে ভোটে লাভ নেই।"],
  ],
  adv: [
["Gradient boosting · Gradient boosting","Trees are added one by one, and each new tree fixes the mistakes of the ones before. Very strong on tables.","একটি একটি tree যোগ হয়, নতুনটি আগেরগুলোর ভুল ঠিক করে। Table data-য় খুব শক্তিশালী।","You draw a face, look at the mistakes, correct a little, and look again.","মুখ আঁকেন, ভুল দেখেন, একটু ঠিক করেন, আবার দেখেন।",r`from sklearn.datasets import make_classification
from sklearn.ensemble import HistGradientBoostingClassifier, RandomForestClassifier
from sklearn.model_selection import cross_val_score

X, y = make_classification(4000, n_features=20, n_informative=10, random_state=0)
for model in [RandomForestClassifier(random_state=0),
              HistGradientBoostingClassifier(learning_rate=0.1, early_stopping=True, random_state=0)]:
    print(f"{type(model).__name__:<32}", round(cross_val_score(model, X, y, cv=3).mean(), 3))`,"A high learning rate with many trees. Use a small rate and early stopping.","বড় learning rate-এর সাথে অনেক tree। ছোট rate ও early stopping নিন।","Name two popular boosting libraries.","দুটি জনপ্রিয় boosting library বলুন।","XGBoost and LightGBM.","XGBoost ও LightGBM।"],
["Support vector machine · SVM","SVM finds the border with the widest gap between two groups. A kernel lets the border bend.","SVM দুই দলের মাঝে সবচেয়ে চওড়া ফাঁকের সীমারেখা খোঁজে। Kernel সেই রেখা বাঁকাতে দেয়।","Build a road between two villages, as wide as possible.","দুই গ্রামের মাঝে যত চওড়া সম্ভব রাস্তা বানান।",r`from sklearn.datasets import make_moons
from sklearn.model_selection import cross_val_score
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.svm import SVC

X, y = make_moons(400, noise=0.2, random_state=0)
for kernel in ["linear", "rbf"]:
    model = make_pipeline(StandardScaler(), SVC(kernel=kernel))
    print(kernel, round(cross_val_score(model, X, y, cv=5).mean(), 3))`,"Using it on a million rows. It becomes very slow.","দশ লাখ সারিতে ব্যবহার করা। খুব ধীর হয়ে যায়।","What are support vectors?","Support vector কী?","The points closest to the border.","সীমারেখার সবচেয়ে কাছের বিন্দু।"],
["Naive Bayes and text · লেখা চেনা","TF-IDF turns text into numbers: words that are special to a text get more weight. Naive Bayes then learns quickly.","TF-IDF লেখাকে সংখ্যা বানায়: বিশেষ শব্দের ওজন বেশি। Naive Bayes তা থেকে দ্রুত শেখে।","'Free prize' in a letter makes you think of a trick. 'Meeting' does not.","চিঠিতে 'ফ্রি পুরস্কার' দেখলে ফাঁদ মনে হয়, 'মিটিং' দেখলে নয়।",r`from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.naive_bayes import MultinomialNB
from sklearn.pipeline import make_pipeline

texts = ["win a free prize now", "free money click now", "claim your prize",
         "meeting at ten today", "please send the report", "lunch with the team today"]
labels = ["spam", "spam", "spam", "ok", "ok", "ok"]

model = make_pipeline(TfidfVectorizer(), MultinomialNB()).fit(texts, labels)
for t in ["free prize today", "send the meeting report"]:
    print(t, "->", model.predict([t])[0], model.predict_proba([t]).max().round(2))`,"Learning the word list from the test texts too. Keep it in the pipeline.","Test-এর লেখা থেকেও শব্দতালিকা শেখা। Pipeline-এ রাখুন।","Why 'naive'?","'naive' কেন?","It pretends that words do not depend on each other.","ধরে নেয় শব্দগুলো একে অন্যের উপর নির্ভর করে না।"],
["K-means groups · K-means","K-means puts similar points into K groups. There are no answers, only closeness.","K-means একই রকম বিন্দুকে K দলে রাখে। উত্তর নেই, শুধু কাছাকাছি থাকা।","Children on a field gather around the nearest of three teachers. The teachers then move to the middle of their group.","মাঠে তিনজন শিক্ষক। প্রতিটি শিশু সবচেয়ে কাছের শিক্ষকের কাছে যায়। তারপর শিক্ষক নিজের দলের মাঝখানে সরে আসেন।",r`from sklearn.cluster import KMeans
from sklearn.datasets import make_blobs
from sklearn.metrics import silhouette_score
import matplotlib.pyplot as plt

X, _ = make_blobs(300, centers=4, cluster_std=0.8, random_state=3)
for k in range(2, 7):
    labels = KMeans(k, n_init=10, random_state=0).fit_predict(X)
    print("k =", k, "silhouette", round(silhouette_score(X, labels), 3))

best = KMeans(4, n_init=10, random_state=0).fit(X)
plt.scatter(X[:, 0], X[:, 1], c=best.labels_, s=12)
plt.scatter(*best.cluster_centers_.T, c="red", marker="x", s=90)
plt.title("4 groups")
plt.show()`,"Believing the groups must be real. K-means always gives K groups, even in noise.","দলগুলো সত্যি আছেই ভাবা। এলোমেলো data-তেও K-means K দল দেয়।","A higher silhouette score is better or worse?","Silhouette score বেশি হলে ভালো না খারাপ?","Better.","ভালো।"],
["DBSCAN and hierarchy · DBSCAN","DBSCAN joins points that stand close together and marks lonely points as noise. You do not choose K.","DBSCAN কাছাকাছি বিন্দু জোড়ে, একা বিন্দুকে noise বলে। K দিতে হয় না।","At a fair, crowds are groups. A person alone in the field belongs to none.","মেলায় ভিড়গুলোই দল। মাঠে একা দাঁড়ানো মানুষ কোনো দলের নয়।",r`from sklearn.cluster import DBSCAN, AgglomerativeClustering, KMeans
from sklearn.datasets import make_moons
from sklearn.metrics import adjusted_rand_score

X, real = make_moons(300, noise=0.06, random_state=0)
print("k-means", round(adjusted_rand_score(real, KMeans(2, n_init=10, random_state=0).fit_predict(X)), 2))
print("DBSCAN ", round(adjusted_rand_score(real, DBSCAN(eps=0.2).fit_predict(X)), 2))
print("hierarchy", round(adjusted_rand_score(
    real, AgglomerativeClustering(2, linkage="single").fit_predict(X)), 2))`,"Leaving eps at its default. It depends on the scale of your data.","eps default রাখা। এটি data-র মাপের উপর নির্ভর করে।","What does the label -1 mean?","Label -1 মানে কী?","Noise.","Noise।"],
["PCA · PCA","PCA squeezes many columns into a few new ones and keeps most of the information.","PCA অনেক column চেপে অল্প কয়েকটি বানায়, বেশিরভাগ তথ্য রেখে।","A shadow is flat, but from the right side you still know it is a bicycle.","ছায়া চ্যাপ্টা, তবু ঠিক দিক থেকে দেখলে cycle চেনা যায়।",r`from sklearn.datasets import load_digits
from sklearn.decomposition import PCA
import matplotlib.pyplot as plt

X, y = load_digits(return_X_y=True)
pca = PCA(0.9).fit(X)
print("columns before", X.shape[1])
print("columns after ", pca.n_components_, "(keeps 90%)")

two = PCA(2).fit_transform(X)
plt.scatter(two[:, 0], two[:, 1], c=y, cmap="tab10", s=8)
plt.colorbar(label="digit")
plt.title("64 columns squeezed into 2")
plt.show()`,"Forgetting to scale columns with different units.","আলাদা এককের column scale না করা।","What do you lose?","কী হারান?","The new columns are hard to explain.","নতুন column বোঝানো কঠিন।"],
["Tuning settings · Setting ঠিক করা","Models have settings you choose, called hyperparameters. A search tries many and keeps the best.","Model-এর কিছু setting আপনি দেন, নাম hyperparameter। Search অনেকগুলো চেষ্টা করে সেরাটি রাখে।","You turn the radio dial slowly until the sound is clear.","শব্দ পরিষ্কার না হওয়া পর্যন্ত radio-র dial ঘোরান।",r`from scipy.stats import randint
from sklearn.datasets import load_breast_cancer
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import RandomizedSearchCV, train_test_split

X, y = load_breast_cancer(return_X_y=True)
X_train, X_test, y_train, y_test = train_test_split(X, y, stratify=y, random_state=0)

search = RandomizedSearchCV(
    RandomForestClassifier(n_estimators=100, random_state=0),
    {"max_depth": randint(2, 12), "min_samples_leaf": randint(1, 10)},
    n_iter=8, cv=3, random_state=0).fit(X_train, y_train)

print(search.best_params_)
print("cv  ", round(search.best_score_, 3))
print("test", round(search.score(X_test, y_test), 3))`,"Tuning for days to gain 0.1%. Better data often gains more.","০.১% বাড়াতে দিনের পর দিন tuning। ভালো data-য় প্রায়ই বেশি লাভ।","Grid or random search for many settings?","অনেক setting হলে grid না random search?","Random search.","Random search।"],
["Rare cases (imbalance) · বিরল ঘটনা","Fraud may be 1 in 100. Give the rare class more weight, and look at precision and recall, not accuracy.","প্রতারণা ১০০-তে ১টি হতে পারে। বিরল class-কে বেশি ওজন দিন, accuracy নয়, precision ও recall দেখুন।","Finding a needle in hay: 'there is only hay' is right 99% of the time and useless.","খড়ের গাদায় সুই: 'শুধু খড়' বললে ৯৯% ঠিক, কিন্তু অকাজের।",r`from sklearn.datasets import make_classification
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, precision_score, recall_score
from sklearn.model_selection import train_test_split

X, y = make_classification(10_000, weights=[0.98], flip_y=0, class_sep=0.7, random_state=1)
X_train, X_test, y_train, y_test = train_test_split(X, y, stratify=y, random_state=0)

for weight in [None, "balanced"]:
    said = LogisticRegression(class_weight=weight, max_iter=500).fit(X_train, y_train).predict(X_test)
    print(weight, "| accuracy", round(accuracy_score(y_test, said), 3),
          "| precision", round(precision_score(y_test, said, zero_division=0), 2),
          "| recall", round(recall_score(y_test, said), 2))`,"Copying rare rows before splitting. The same row lands in train and test.","ভাগ করার আগেই বিরল সারি কপি করা। একই সারি train ও test দুটোতেই যায়।","Is balanced always better?","balanced কি সবসময় ভালো?","No. It finds more fraud but gives more false alarms.","না। বেশি প্রতারণা ধরে, কিন্তু মিথ্যা alarm-ও বাড়ে।"],
["Why did it say that? · Model কেন এমন বলল","Permutation importance mixes up one column and sees how much the score drops. A big drop means the column matters.","Permutation importance এক column এলোমেলো করে দেখে score কত কমে। বেশি কমলে column-টি জরুরি।","Take out one spice and taste. Now you know what it did.","একটি মসলা বাদ দিয়ে চাখুন। তখন বোঝেন সেটির কাজ কী ছিল।",r`from sklearn.datasets import load_diabetes
from sklearn.ensemble import RandomForestRegressor
from sklearn.inspection import permutation_importance
from sklearn.model_selection import train_test_split

data = load_diabetes()
X_train, X_test, y_train, y_test = train_test_split(data.data, data.target, random_state=0)
model = RandomForestRegressor(random_state=0).fit(X_train, y_train)

result = permutation_importance(model, X_test, y_test, n_repeats=10, random_state=0)
order = result.importances_mean.argsort()[::-1]
for i in order[:4]:
    print(data.feature_names[i], round(result.importances_mean[i], 3))`,"Saying 'important' means 'cause'. It only means the model uses it.","'জরুরি' মানে 'কারণ' বলা। শুধু মানে model এটি ব্যবহার করে।","Which tool explains one single prediction?","একটি prediction বোঝায় কোন tool?","SHAP.","SHAP।"],
["Time series · সময়ের data","To guess tomorrow, use past values as features. Always train on the past and test on the future.","কালকেরটা অনুমান করতে আগের মানগুলো feature করুন। অতীতে train, ভবিষ্যতে test।","The tea seller knows that Fridays are busy, because the last Fridays were.","চাওয়ালা জানেন শুক্রবার ভিড়, কারণ আগের শুক্রবারগুলোতে ছিল।",r`import numpy as np
import pandas as pd
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error

rng = np.random.default_rng(0)
t = np.arange(200)
s = pd.Series(50 + 0.2 * t + 10 * np.sin(2 * np.pi * t / 7) + rng.normal(0, 2, 200))

df = pd.DataFrame({"y": s, "yesterday": s.shift(1), "last_week": s.shift(7)}).dropna()
train, test = df[:-30], df[-30:]
cols = ["yesterday", "last_week"]
model = LinearRegression().fit(train[cols], train["y"])

print("same as last week:", round(mean_absolute_error(test["y"], test["last_week"]), 2))
print("model            :", round(mean_absolute_error(test["y"], model.predict(test[cols])), 2))`,"Shuffling the rows. The model then sees the future.","সারি এলোমেলো করা। Model তখন ভবিষ্যৎ দেখে ফেলে।","Why compare with 'same as last week'?","'গত সপ্তাহের মতোই'-র সাথে তুলনা কেন?","If you cannot beat it, you do not need the model.","একে হারাতে না পারলে model দরকার নেই।"],
["Recommendations · পছন্দ সাজেস্ট করা","Find items that the same people like. If you like one, suggest the other.","একই মানুষ যেসব জিনিস পছন্দ করে সেগুলো খুঁজুন। একটি ভালো লাগলে অন্যটি দেখান।","'People who bought tea also bought biscuits.'","'যারা চা কিনেছে তারা biscuit-ও কিনেছে।'",r`import pandas as pd
from sklearn.metrics.pairwise import cosine_similarity

likes = pd.DataFrame(
    [[5, 4, 0, 0], [4, 5, 0, 1], [0, 0, 5, 4], [0, 1, 4, 5], [5, 0, 0, 0]],
    index=["Asha", "Rafi", "Nila", "Tanim", "Mim"],
    columns=["Tea", "Biscuit", "Burger", "Cola"])

sim = pd.DataFrame(cosine_similarity(likes.T), index=likes.columns, columns=likes.columns)
print(sim.round(2))

mim = likes.loc["Mim"]
score = sim.dot(mim)[mim == 0].sort_values(ascending=False)
print("for Mim:", score.index[0])`,"Always showing the most popular items. New and small items never get a chance.","সবসময় সবচেয়ে জনপ্রিয় জিনিস দেখানো। নতুন ও ছোট জিনিস সুযোগই পায় না।","What is the cold start problem?","Cold start সমস্যা কী?","A new user has no history to learn from.","নতুন user-এর কোনো ইতিহাস থাকে না।"],
["Finding odd cases · অস্বাভাবিক খোঁজা","Isolation Forest finds rows that are easy to separate from the rest. It needs no labels.","Isolation Forest এমন সারি খোঁজে যাদের বাকিদের থেকে সহজে আলাদা করা যায়। Label লাগে না।","In a flock of white ducks, the black one is spotted at once.","সাদা হাঁসের ঝাঁকে কালোটি সাথে সাথে চোখে পড়ে।",r`import numpy as np
from sklearn.ensemble import IsolationForest

rng = np.random.default_rng(0)
normal = rng.normal([500, 14], [100, 2], size=(300, 2))   # amount, hour
odd = np.array([[5000, 3], [450, 3], [4000, 15]])
X = np.vstack([normal, odd])

model = IsolationForest(contamination=0.01, random_state=0).fit(X)
for row, label in zip(odd, model.predict(odd)):
    print(row, "odd" if label == -1 else "normal")`,"Calling every odd row fraud. Let a person check it.","প্রতিটি অস্বাভাবিক সারিকে প্রতারণা বলা। মানুষকে যাচাই করতে দিন।","What does contamination mean?","contamination মানে কী?","The share of odd rows you expect.","কত ভাগ অস্বাভাবিক সারি আশা করেন।"],
  ],
  job: [
["Choosing a model · কোন model নেবেন","Start with something simple as a baseline. Move to a stronger model only if it clearly wins.","সহজ কিছু দিয়ে baseline বানান। স্পষ্ট জিতলে তবেই শক্তিশালী model নিন।","Try walking before you buy a car. The shop may be next door.","গাড়ি কেনার আগে হেঁটে দেখুন। দোকান হয়তো পাশেই।",r`from sklearn.datasets import load_breast_cancer
from sklearn.dummy import DummyClassifier
from sklearn.ensemble import HistGradientBoostingClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import cross_validate
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

X, y = load_breast_cancer(return_X_y=True)
models = {"always the most common": DummyClassifier(),
          "logistic regression": make_pipeline(StandardScaler(), LogisticRegression()),
          "boosting": HistGradientBoostingClassifier(random_state=0)}
for name, m in models.items():
    print(f"{name:<24}", round(cross_validate(m, X, y, cv=5)["test_score"].mean(), 3))`,"Starting with a neural network for a table of 500 rows.","৫০০ সারির table-এ neural network দিয়ে শুরু করা।","Table data: what is a good strong choice?","Table data-য় ভালো শক্তিশালী পছন্দ?","Gradient boosting.","Gradient boosting।"],
["Data leakage · Data leakage","Leakage means the model sees something it will not have in real life. The score looks great and then fails.","Leakage মানে model এমন কিছু দেখে ফেলে যা আসল কাজে থাকবে না। Score দারুণ দেখায়, পরে ব্যর্থ হয়।","You got full marks because you saw the question paper the night before.","আগের রাতে প্রশ্ন দেখে ফেলেছিলেন, তাই পুরো নম্বর।",r`import numpy as np
from sklearn.feature_selection import SelectKBest
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import cross_val_score
from sklearn.pipeline import make_pipeline

rng = np.random.default_rng(0)
X, y = rng.normal(size=(100, 3000)), rng.integers(0, 2, 100)   # pure noise!

wrong = cross_val_score(LogisticRegression(), SelectKBest(k=20).fit_transform(X, y), y, cv=5).mean()
right = cross_val_score(make_pipeline(SelectKBest(k=20), LogisticRegression()), X, y, cv=5).mean()
print("chosen before the split:", round(wrong, 2))
print("chosen inside the split:", round(right, 2))`,"Trusting a 99% score. First look for a leak.","৯৯% score বিশ্বাস করা। আগে leakage খুঁজুন।","To predict 'will leave', is 'closing date' a fair feature?","'চলে যাবে' অনুমানে 'account বন্ধের তারিখ' কি ঠিক feature?","No. It exists only after they leave.","না। এটি চলে যাওয়ার পরেই জানা যায়।"],
["Save and use a model · Model রাখা ও চালানো","Save the whole pipeline with joblib. Load it later and call predict.","পুরো pipeline joblib দিয়ে রাখুন। পরে load করে predict ডাকুন।","You freeze the cooked curry and heat it when guests come.","রান্না করা তরকারি freeze করেন, অতিথি এলে গরম করেন।",r`import joblib
from sklearn.datasets import load_iris
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

iris = load_iris()
model = make_pipeline(StandardScaler(), LogisticRegression()).fit(iris.data, iris.target)
joblib.dump({"model": model, "names": list(iris.target_names), "version": "1.0"}, "iris.joblib")

saved = joblib.load("iris.joblib")
answer = saved["model"].predict([[5.1, 3.5, 1.4, 0.2]])[0]
print(saved["names"][answer], "| version", saved["version"])`,"Opening a joblib file from a stranger. It can run harmful code.","অচেনা কারও joblib file খোলা। ক্ষতিকর code চলতে পারে।","Why save the library version too?","Library-র version-ও কেন রাখবেন?","Another version may load it wrongly or not at all.","অন্য version-এ ভুল খুলতে বা না-ও খুলতে পারে।"],
["Full project: who will leave? · পুরো project","A complete churn project: data, baseline, model, threshold chosen by money, and a clear result.","পুরো churn project: data, baseline, model, টাকার হিসাবে threshold, স্পষ্ট ফল।","The shop learns which regulars may stop coming, and calls them in time.","কোন নিয়মিত ক্রেতা আসা বন্ধ করতে পারে দোকান বোঝে, সময়মতো ফোন করে।",r`import numpy as np
import pandas as pd
from sklearn.ensemble import HistGradientBoostingClassifier
from sklearn.metrics import roc_auc_score
from sklearn.model_selection import cross_val_predict, train_test_split

rng = np.random.default_rng(0)
n = 4000
df = pd.DataFrame({"months": rng.integers(1, 60, n), "calls": rng.poisson(1.5, n),
                   "bill": rng.normal(500, 120, n)})
p = 1 / (1 + np.exp(-(-1.2 - 0.05 * df["months"] + 0.8 * df["calls"])))
df["left"] = rng.random(n) < p

X, y = df.drop(columns="left"), df["left"]
X_train, X_test, y_train, y_test = train_test_split(X, y, stratify=y, random_state=0)
model = HistGradientBoostingClassifier(max_depth=3, random_state=0)

def money(real, chance, cut):          # a call costs 50, a saved customer earns 400
    call = chance >= cut
    return (call & real).sum() * 400 * 0.3 - call.sum() * 50

inside = cross_val_predict(model, X_train, y_train, cv=5, method="predict_proba")[:, 1]
cut = max(np.arange(0.1, 0.9, 0.05), key=lambda c: money(y_train, inside, c))
chance = model.fit(X_train, y_train).predict_proba(X_test)[:, 1]

print("AUC", round(roc_auc_score(y_test, chance), 3))
print("best cut", round(cut, 2))
print("call everyone:", money(y_test, chance, 0), "taka")
print("use the model:", money(y_test, chance, cut), "taka")`,"Ending with 'AUC is 0.8'. Say what the company should do and what it earns.","'AUC 0.8' বলে শেষ করা। কোম্পানি কী করবে, কত লাভ, তা বলুন।","Why choose the cut on training data?","Cut training data-য় কেন ঠিক করলাম?","So the test money stays an honest number.","যাতে test-এর টাকার হিসাব সৎ থাকে।"],
["Interview practice · Interview অনুশীলন","Be ready to explain ideas in simple words and to defend each choice in your project.","ধারণা সহজ কথায় বোঝাতে ও project-এর প্রতিটি সিদ্ধান্তের কারণ বলতে তৈরি থাকুন।","If you can explain it to your grandmother, you really know it.","দাদিকে বোঝাতে পারলে সত্যিই জানেন।",r`cards = {
    "Bias and variance?": "Bias: too simple. Variance: changes too much with new data.",
    "Bagging or boosting?": "Bagging: trees side by side. Boosting: one after another.",
    "L1 or L2?": "L1 can make weights exactly zero. L2 only makes them small.",
    "Train 0.99, test 0.70?": "Overfitting: more data, simpler model, regularisation.",
    "Great offline, bad live?": "Look for leakage, data drift, or different cleaning steps.",
}
for question, answer in cards.items():
    print("Q:", question)
    print("A:", answer)`,"Naming a hard model you cannot explain.","বোঝাতে পারেন না এমন কঠিন model-এর নাম বলা।","How would you explain a random forest?","Random forest কীভাবে বোঝাবেন?","Many people guess, and we take the vote.","অনেকে আন্দাজ করে, আমরা ভোট নিই।"],
  ],
};
