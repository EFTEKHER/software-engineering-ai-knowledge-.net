const r = String.raw;
export default {
  basic: [
["What is MLOps? · MLOps কী","MLOps is everything that keeps a model working for real users: data, training, testing, release and watching.","আসল user-এর জন্য model চালু রাখার সব কাজই MLOps: data, training, test, release ও নজর রাখা।","Cooking one good meal is easy. Running a restaurant every day is MLOps.","একদিন ভালো রান্না সহজ। রোজ restaurant চালানোই MLOps।",r`cycle = ["collect data", "train", "test", "release", "watch", "learn from mistakes"]
for i, step in enumerate(cycle):
    print(step, "->", cycle[(i + 1) % len(cycle)])`,"Thinking the job is done when the notebook works.","Notebook চললেই কাজ শেষ ভাবা।","What changes over time even if the code does not?","Code না বদলালেও সময়ের সাথে কী বদলায়?","The data, because the world changes.","Data, কারণ দুনিয়া বদলায়।"],
["From notebook to script · Notebook থেকে script","Put the steps into functions in a file. Then anyone can run the training with one command.","ধাপগুলো file-এ function করে রাখুন। তখন যে কেউ এক command-এ training চালাতে পারে।","Your rough notes become a clean recipe that others can follow.","খসড়া নোট পরিষ্কার রেসিপি হয়, অন্যরাও মানতে পারে।",r`import argparse
from sklearn.datasets import load_wine
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split

def load():
    return train_test_split(*load_wine(return_X_y=True), random_state=0)

def train(X, y, trees):
    return RandomForestClassifier(trees, random_state=0).fit(X, y)

def main(args=None):
    p = argparse.ArgumentParser()
    p.add_argument("--trees", type=int, default=100)
    options = p.parse_args(args)
    X_train, X_test, y_train, y_test = load()
    model = train(X_train, y_train, options.trees)
    print("trees", options.trees, "accuracy", round(model.score(X_test, y_test), 3))

main(["--trees", "50"])      # same as: python train.py --trees 50`,"Running cells out of order. It works today and fails tomorrow.","Cell এলোমেলো চালানো। আজ চলে, কাল চলে না।","When is a notebook still good?","Notebook কখন ভালো?","For exploring and for charts.","খোঁজাখুঁজি ও chart-এর জন্য।"],
["Same result every time · একই ফল পাওয়া","Fix the random seed, write down the versions, and keep the data version. Then you can repeat the result.","Random seed ঠিক রাখুন, version লিখুন, data-র version রাখুন। তাহলে একই ফল আবার পাবেন।","A recipe that says 'some salt' never tastes the same twice.","'একটু লবণ' লেখা রেসিপি দুবার এক রকম হয় না।",r`import hashlib
import json
import numpy as np

def run(seed):
    return np.random.default_rng(seed).normal(size=3).round(3).tolist()

print("same seed:", run(42) == run(42), "| other seed:", run(42) == run(7))

data = "id,amount\n1,100\n2,200\n"
note = {"seed": 42, "data": hashlib.sha256(data.encode()).hexdigest()[:10], "sklearn": "1.9"}
print(json.dumps(note))
changed = data.replace("200", "201")
print("data changed?", hashlib.sha256(changed.encode()).hexdigest()[:10] != note["data"])`,"Writing over data.csv. Nobody can train the old model again.","data.csv-র উপরে লেখা। আগের model আর বানানো যায় না।","Which tool keeps versions of big data files?","বড় data file-এর version কোন tool রাখে?","DVC.","DVC।"],
["Settings in one file · এক file-এ setting","Keep numbers and paths in a config file, not inside the code. Check them when the program starts.","সংখ্যা ও path config file-এ রাখুন, code-এর ভেতরে নয়। Program শুরুতেই যাচাই করুন।","All the switches are on one board by the door.","সব switch দরজার পাশে এক board-এ।",r`import json
from pydantic import BaseModel, Field, ValidationError

class Config(BaseModel):
    trees: int = Field(gt=0, le=1000)
    test_size: float = Field(gt=0, lt=1)
    data_path: str

good = json.loads('{"trees": 200, "test_size": 0.2, "data_path": "data/v3.csv"}')
print(Config(**good))

try:
    Config(trees=-5, test_size=0.2, data_path="x.csv")
except ValidationError as e:
    print("stopped early:", e.errors()[0]["loc"], e.errors()[0]["msg"])`,"Putting passwords in the config file in Git. Use environment variables.","Git-এর config file-এ password রাখা। Environment variable নিন।","Why check at the start?","শুরুতেই যাচাই কেন?","It fails in one second, not after three hours.","তিন ঘণ্টা পরে নয়, এক সেকেন্ডেই ধরা পড়ে।"],
  ],
  mid: [
["Check the data first · আগে data যাচাই","Before training, check the columns, the types, the limits and the empty cells. Stop if something is wrong.","Training-এর আগে column, type, সীমা ও খালি ঘর দেখুন। ভুল থাকলে থামুন।","The cook smells the fish before cooking it.","রাঁধুনি রান্নার আগে মাছ শুঁকে দেখেন।",r`import pandas as pd

rules = {"age": (0, 120), "income": (0, 10_000_000)}

def problems(df):
    found = [f"missing column {c}" for c in rules if c not in df]
    for col, (low, high) in rules.items():
        if col in df:
            bad = int((~df[col].dropna().between(low, high)).sum())
            empty = df[col].isna().mean()
            if bad:
                found.append(f"{col}: {bad} values out of range")
            if empty > 0.1:
                found.append(f"{col}: {empty:.0%} empty")
    return found

today = pd.DataFrame({"age": [25, 230, 41], "income": [30000, None, 52000]})
print(problems(today) or "data is fine")`,"Fixing bad data silently. Write down what you changed.","খারাপ data চুপচাপ ঠিক করা। কী বদলালেন লিখে রাখুন।","Name a tool for this.","এর জন্য একটি tool?","Pandera or Great Expectations.","Pandera বা Great Expectations।"],
["Track your experiments · পরীক্ষার হিসাব রাখা","Save the settings, the data version and the score of every run. Then you know what worked.","প্রতি run-এর setting, data-র version ও score রাখুন। তখন জানেন কোনটি কাজ করেছে।","A scientist writes in a notebook after every try.","বিজ্ঞানী প্রতি চেষ্টার পর খাতায় লেখেন।",r`# pip install mlflow   then run: mlflow ui
import mlflow
import mlflow.sklearn
from sklearn.datasets import load_wine
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import cross_val_score

X, y = load_wine(return_X_y=True)
mlflow.set_experiment("wine")

for depth in [2, 4, 8]:
    with mlflow.start_run(run_name=f"depth-{depth}"):
        model = RandomForestClassifier(max_depth=depth, random_state=0)
        score = cross_val_score(model, X, y, cv=5).mean()
        mlflow.log_params({"max_depth": depth, "data": "wine-v1"})
        mlflow.log_metric("accuracy", score)
        mlflow.sklearn.log_model(model.fit(X, y), name="model")`,"File names like model_final_v2_really_final.pkl.","model_final_v2_really_final.pkl ধরনের নাম।","What is the smallest useful tracker?","সবচেয়ে ছোট কাজের tracker?","A CSV file with one row for each run.","প্রতি run-এ এক সারির CSV file।",{norun:true,note:["Open the page that mlflow ui prints to compare your runs. Weights & Biases is another popular tool.","mlflow ui যে ঠিকানা দেয় সেখানে run-গুলো তুলনা করুন। Weights & Biases-ও জনপ্রিয়।"]}],
["Model registry · Model-এর তালিকা","A registry keeps every model version and says which one is live. Going back takes one step.","Registry প্রতি model-এর version রাখে ও কোনটি live তা বলে। এক ধাপেই আগেরটিতে ফেরা যায়।","The library card shows which edition of the book is on the shelf.","Library-র কার্ড বলে বইয়ের কোন সংস্করণ তাকে আছে।",r`class Registry:
    def __init__(self):
        self.models, self.live, self.history = {}, None, []

    def add(self, version, score):
        self.models[version] = score

    def promote(self, version, min_gain=0.005):
        old = self.models.get(self.live, 0)
        if self.models[version] < old + min_gain:
            return f"{version} refused: not better than {self.live}"
        self.history.append(self.live)
        self.live = version
        return f"{version} is live"

    def go_back(self):
        self.live = self.history.pop()
        return f"back to {self.live}"

reg = Registry()
reg.add("v1", 0.81); reg.add("v2", 0.812); reg.add("v3", 0.84)
for v in ["v1", "v2", "v3"]:
    print(reg.promote(v))
print(reg.go_back())`,"Deleting the old model on release day.","Release-এর দিনই পুরোনো model মুছে ফেলা।","What must be stored with a model?","Model-এর সাথে কী রাখবেন?","Its data version, settings, score and code version.","Data-র version, setting, score ও code-এর version।"],
["Test your ML code · ML code test","Test the cleaning code, the shape of the output, and a few answers that must never change.","পরিষ্কারের code, output-এর shape, আর কখনো বদলানো উচিত নয় এমন কিছু উত্তর test করুন।","Before the flight, the pilot goes through the same short list.","ওড়ার আগে pilot একই ছোট তালিকা মিলান।",r`import numpy as np
from sklearn.linear_model import LinearRegression

model = LinearRegression().fit([[500, 2], [800, 3], [1200, 4]], [30, 48, 72])   # size, rooms

def test_shape():
    assert model.predict([[600, 2], [900, 3]]).shape == (2,)

def test_bigger_flat_costs_more():
    small, big = model.predict([[700, 3], [1100, 3]])
    assert big > small

def test_known_case():
    assert abs(model.predict([[800, 3]])[0] - 48) < 5

for test in [test_shape, test_bigger_flat_costs_more, test_known_case]:
    test()
    print("ok", test.__name__)`,"Testing only the total score. It can hide a bad result for one group.","শুধু মোট score দেখা। একটি দলের খারাপ ফল লুকিয়ে যায়।","What is a slice test?","Slice test কী?","The score for one group, such as one city.","একটি দলের score, যেমন এক শহরের।"],
["Serve with FastAPI · FastAPI দিয়ে চালানো","An API lets an app send data and get the model's answer. FastAPI also checks the input for you.","API দিয়ে app data পাঠায় ও model-এর উত্তর পায়। FastAPI input-ও যাচাই করে।","A window at the bank: you give the form, and you get the answer.","Bank-এর জানালা: form দেন, উত্তর পান।",r`from fastapi import FastAPI
from fastapi.testclient import TestClient
from pydantic import BaseModel, Field
from sklearn.datasets import load_iris
from sklearn.linear_model import LogisticRegression

iris = load_iris()
model = LogisticRegression(max_iter=500).fit(iris.data, iris.target)   # load once, not per request
app = FastAPI()

class Flower(BaseModel):
    values: list[float] = Field(min_length=4, max_length=4)

@app.get("/health")
def health():
    return {"ok": True, "version": "1.0"}

@app.post("/predict")
def predict(f: Flower):
    chance = model.predict_proba([f.values])[0]
    return {"name": str(iris.target_names[chance.argmax()]), "chance": round(float(chance.max()), 2)}

client = TestClient(app)
print(client.post("/predict", json={"values": [5.1, 3.5, 1.4, 0.2]}).json())
print("bad input ->", client.post("/predict", json={"values": [1]}).status_code)`,"Loading the model inside predict. Every request becomes slow.","predict-এর ভেতরে model load করা। প্রতি request ধীর হয়।","How do you start it on your computer?","নিজের computer-এ কীভাবে চালাবেন?","uvicorn app:app --reload","uvicorn app:app --reload",{noTry:true}],
["Pack it with Docker · Docker-এ ভরা","Docker packs the code, the libraries and Python together, so it runs the same everywhere.","Docker code, library ও Python একসাথে প্যাক করে, তাই সব জায়গায় একইভাবে চলে।","A lunch box: whatever the office kitchen has, your lunch is the same.","টিফিন বক্স: অফিসের রান্নাঘরে যাই থাকুক, খাবার একই।",r`# Dockerfile
FROM python:3.12-slim
WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY app.py model.joblib ./

RUN useradd --create-home runner
USER runner

EXPOSE 8000
CMD ["uvicorn", "app:app", "--host", "0.0.0.0", "--port", "8000"]

# Build and run
# docker build -t flower-api:1.0 .
# docker run -p 8000:8000 flower-api:1.0`,"Copying the code before requirements.txt. Every small change installs everything again.","requirements.txt-এর আগে code কপি করা। ছোট বদলেও সব আবার install হয়।","Why USER runner?","USER runner কেন?","So the app does not run as root.","যাতে app root হিসেবে না চলে।",{lang:"dockerfile"}],
  ],
  adv: [
["Automatic checks (CI/CD) · নিজে নিজে যাচাই","On every push, a robot runs the tests, trains a small model and stops the release if the score is low.","প্রতি push-এ robot test চালায়, ছোট model train করে, score কম হলে release আটকায়।","A gate that opens only if your ticket is valid.","টিকিট ঠিক হলে তবেই গেট খোলে।",r`# .github/workflows/ml.yml
name: ml
on: [push]
permissions:
  contents: read
jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v5
        with:
          python-version: "3.12"
          cache: pip
      - run: pip install -r requirements.txt
      - run: pytest tests/
      - run: python train.py --sample 2000 --out metrics.json
      - name: Stop if the model is weak
        run: |
          python - <<'PY'
          import json
          score = json.load(open("metrics.json"))["auc"]
          assert score >= 0.75, f"AUC {score} is too low"
          PY`,"Doing the full 6-hour training on every push. Use a small sample.","প্রতি push-এ ৬ ঘণ্টার পুরো training। ছোট sample নিন।","What should happen after the checks pass?","যাচাই ঠিক হলে কী হবে?","Build the Docker image and release it to a test place first.","Docker image বানিয়ে আগে test জায়গায় release।",{lang:"yaml"}],
["Pipelines and schedules · কাজের ধারা","A pipeline runs the steps in order, tries again after a failure, and starts by itself at night.","Pipeline ধাপগুলো ক্রমে চালায়, ব্যর্থ হলে আবার চেষ্টা করে, রাতে নিজেই শুরু হয়।","Dominoes: each one falls only after the one before it.","Domino: আগেরটি পড়লে তবেই পরেরটি পড়ে।",r`def run(steps, retries=2):
    done = {}
    for name, needs, work in steps:
        if not all(done.get(n) for n in needs):
            print("skip ", name)
            continue
        for attempt in range(1, retries + 2):
            try:
                work()
                done[name] = True
                print("done ", name, f"(try {attempt})")
                break
            except Exception as e:
                print("error", name, "-", e)

tries = {"n": 0}
def shaky():
    tries["n"] += 1
    if tries["n"] == 1:
        raise RuntimeError("network")

def broken():
    raise ValueError("bad rows")

run([("load", [], shaky), ("check", ["load"], lambda: None),
     ("train", ["check"], broken), ("release", ["train"], lambda: None)])`,"Steps that double the data when they run twice. Make each step safe to repeat.","দুবার চললে data দ্বিগুণ হয় এমন ধাপ। প্রতি ধাপ আবার চালানোর মতো নিরাপদ করুন।","Name two real tools.","দুটি আসল tool-এর নাম?","Airflow and Prefect.","Airflow ও Prefect।"],
["Watch for drift · Data বদলাচ্ছে কি না","Drift means new data no longer looks like the training data. PSI measures it: above 0.2 is a warning.","Drift মানে নতুন data আর training data-র মতো নয়। PSI তা মাপে: 0.2-এর বেশি হলে সতর্ক হোন।","The customers of your tea shop slowly become coffee drinkers.","চায়ের দোকানের ক্রেতারা ধীরে ধীরে coffee খেতে শুরু করেন।",r`import numpy as np
rng = np.random.default_rng(0)

def psi(old, new, bins=10):
    edges = np.quantile(old, np.linspace(0, 1, bins + 1))[1:-1]
    share = lambda x: np.clip(np.bincount(np.digitize(x, edges), minlength=bins) / len(x), 1e-4, None)
    a, b = share(old), share(new)
    return float(((b - a) * np.log(b / a)).sum())

train = rng.normal(50, 10, 5000)
weeks = {"week 1": rng.normal(50, 10, 1000), "week 2": rng.normal(53, 10, 1000),
         "week 3": rng.normal(60, 12, 1000)}
for name, data in weeks.items():
    v = psi(train, data)
    print(name, round(v, 3), "ALARM" if v > 0.2 else "look" if v > 0.1 else "ok")`,"Retraining at every alarm. First check that the data is not simply broken.","প্রতি alarm-এ আবার training। আগে দেখুন data নষ্ট কি না।","Data drift or concept drift: prices rise and old rules fail?","দাম বেড়ে পুরোনো নিয়ম আর খাটে না: data drift না concept drift?","Concept drift.","Concept drift।"],
["Logs and alarms · Log ও alarm","Save each request: time, version, input summary, answer and how long it took. Alarm on what users feel.","প্রতি request রাখুন: সময়, version, input-এর সারাংশ, উত্তর, কত সময়। User যা টের পায় তাতে alarm দিন।","The car shows a red light before the engine stops.","ইঞ্জিন থামার আগেই গাড়িতে লাল বাতি জ্বলে।",r`import json
import numpy as np

rng = np.random.default_rng(0)
logs = [{"ms": float(m), "ok": bool(o), "version": "1.2"}
        for m, o in zip(rng.gamma(2, 40, 1000), rng.random(1000) > 0.03)]
print(json.dumps({**logs[0], "ms": round(logs[0]["ms"], 1)}))

ms = [x["ms"] for x in logs]
p50, p95 = np.percentile(ms, [50, 95])
errors = 1 - np.mean([x["ok"] for x in logs])
print(f"middle {p50:.0f} ms | slowest 5% over {p95:.0f} ms | errors {errors:.1%}")
if errors > 0.02:
    print("ALARM: too many errors")`,"Watching only the average time. The slowest 5% are the angry users.","শুধু গড় সময় দেখা। সবচেয়ে ধীর ৫%-ই রাগী user।","May you log names and phone numbers?","নাম ও phone log করা যাবে?","No. Keep private data out of logs.","না। ব্যক্তিগত তথ্য log-এ রাখবেন না।"],
["Safe release · নিরাপদ release","Shadow: the new model runs but nobody sees it. Canary: a few users get it. Then everyone.","Shadow: নতুন model চলে, কেউ দেখে না। Canary: অল্প user পায়। তারপর সবাই।","Put one toe in the water before you jump.","ঝাঁপ দেওয়ার আগে পায়ের আঙুল ডুবিয়ে দেখুন।",r`import hashlib

def group(user_id, percent_new):
    number = int(hashlib.md5(str(user_id).encode()).hexdigest(), 16) % 100
    return "new" if number < percent_new else "old"

users = range(10_000)
for percent in [5, 50]:
    share = sum(group(u, percent) == "new" for u in users) / 10_000
    print(percent, "% planned ->", f"{share:.1%} got the new model")

print("same user, same model:", len({group(42, 5) for _ in range(100)}) == 1)
stay = all(group(u, 50) == "new" for u in users if group(u, 5) == "new")
print("early users stay on new:", stay)`,"Releasing on Thursday evening before the weekend.","সাপ্তাহিক ছুটির আগের সন্ধ্যায় release।","Why use a hash and not random?","random নয়, hash কেন?","The same user always gets the same model.","একই user সবসময় একই model পায়।"],
["When to retrain · কখন আবার শেখাবেন","Retrain on a schedule, when the score drops, or when there is enough new data. Always compare with the live model.","নির্দিষ্ট সময় পর, score কমলে, বা যথেষ্ট নতুন data হলে আবার শেখান। সবসময় live model-এর সাথে তুলনা করুন।","You buy a new map when the roads have changed, not every morning.","রাস্তা বদলালে নতুন মানচিত্র কেনেন, রোজ সকালে নয়।",r`def should_retrain(days, score, start_score, new_rows):
    if new_rows < 1000:
        return "no: not enough new data"
    if score < start_score - 0.03:
        return "yes: the score dropped"
    if days > 30:
        return "yes: 30 days passed"
    return "no: all good"

print(should_retrain(10, 0.84, 0.85, 5000))
print(should_retrain(10, 0.80, 0.85, 5000))
print(should_retrain(45, 0.85, 0.85, 5000))
print(should_retrain(45, 0.70, 0.85, 200))

live, new = 0.84, 0.83
print("release the new one?", new > live)`,"Training on answers the model itself caused. If it blocks a loan, you never see the result.","Model নিজে যে ফল তৈরি করেছে তা দিয়ে শেখানো। Loan আটকালে আসল ফল আর জানা যায় না।","Real answers come after 60 days. What do you watch until then?","আসল উত্তর ৬০ দিন পরে আসে। ততদিন কী দেখবেন?","Drift in the inputs and in the predictions.","Input ও prediction-এর drift।"],
["Feature store · Feature store","One place that keeps the features, so training and the live app use exactly the same numbers.","Feature রাখার এক জায়গা, যাতে training ও live app হুবহু একই সংখ্যা ব্যবহার করে।","One kitchen makes the sauce for all the branches.","এক রান্নাঘরেই সব শাখার sauce তৈরি হয়।",r`import pandas as pd

features = pd.DataFrame({"user": [1, 1, 1], "orders_30d": [2, 5, 9],
                         "at": pd.to_datetime(["2026-01-01", "2026-02-01", "2026-03-01"])})
labels = pd.DataFrame({"user": [1, 1], "left": [0, 1],
                       "at": pd.to_datetime(["2026-01-20", "2026-02-15"])})

# take the last value known BEFORE each label, never a later one
train = pd.merge_asof(labels.sort_values("at"), features.sort_values("at"), on="at", by="user")
print(train)
print("live value now:", features.sort_values("at").iloc[-1]["orders_30d"])`,"Joining today's value to an old label. That is a look into the future.","পুরোনো label-এর সাথে আজকের মান জোড়া। এটি ভবিষ্যৎ দেখা।","Does a small team need one?","ছোট team-এর কি লাগে?","Usually not. One shared function is enough.","সাধারণত না। একটি সাধারণ function-ই যথেষ্ট।"],
  ],
  job: [
["The whole path in one project · পুরো পথ এক project-এ","Build one small project that has every part. It says more than ten notebooks.","সব অংশসহ একটি ছোট project বানান। দশটি notebook-এর চেয়ে বেশি বলে।","One small house with a roof, water and light is better than ten walls.","দশটি দেয়ালের চেয়ে ছাদ, পানি ও আলোসহ একটি ছোট ঘর ভালো।",r`churn-service/
  data/                 kept by DVC, not in Git
  src/
    check_data.py       stops on bad data
    train.py            reads config.yaml, logs to MLflow
    app.py              FastAPI: /predict and /health
    watch.py            daily drift report
  tests/
    test_data.py
    test_model.py
    test_api.py
  config.yaml
  Dockerfile
  requirements.txt
  .github/workflows/ml.yml
  README.md             problem, result, picture, how to run

# How to run
# 1. pip install -r requirements.txt
# 2. python src/check_data.py && python src/train.py
# 3. pytest
# 4. docker build -t churn . && docker run -p 8000:8000 churn`,"Adding Kubernetes to a project with one user.","এক user-এর project-এ Kubernetes যোগ করা।","What should the README show first?","README-তে আগে কী থাকবে?","The problem, the result and one picture.","সমস্যা, ফল ও একটি ছবি।",{lang:"text"}],
["When the model breaks · Model নষ্ট হলে","First stop the harm: go back to the old model. Then find the cause. Then write it down.","আগে ক্ষতি থামান: পুরোনো model-এ ফিরুন। তারপর কারণ খুঁজুন। তারপর লিখে রাখুন।","Turn off the tap first, then look for the hole, then mop the floor.","আগে কল বন্ধ, তারপর ফুটো খোঁজা, তারপর মেঝে মোছা।",r`plan = [
    ("0-5 min", "Is it real? How many users feel it?"),
    ("5-15 min", "Go back to the last good model"),
    ("15-60 min", "What changed? data, code, model, traffic"),
    ("same day", "Tell the team in simple words"),
    ("this week", "Write what happened and add one new check"),
]
for when, what in plan:
    print(f"{when:<11}{what}")`,"Fixing the live model by hand and telling nobody.","হাতে live model ঠিক করে কাউকে না বলা।","The API is fine but the answers are strange. Look where first?","API ঠিক, উত্তর অদ্ভুত। আগে কোথায় দেখবেন?","The input data.","Input data।"],
["Cost and size · খরচ","Count the cost of one prediction. Batch work at night is cheaper than answering live.","এক prediction-এর খরচ হিসাব করুন। Live উত্তরের চেয়ে রাতে একসাথে করা সস্তা।","One bus for 40 people is cheaper than 40 taxis.","৪০ taxi-র চেয়ে ৪০ জনের এক bus সস্তা।",r`import math

def live(per_second, per_machine, taka_per_hour):
    machines = max(2, math.ceil(per_second * 1.3 / per_machine))   # 30% spare, at least 2
    return machines, machines * taka_per_hour * 24 * 30

machines, month = live(per_second=60, per_machine=25, taka_per_hour=12)
print(machines, "machines:", month, "taka a month")
print("per 1000 answers:", round(month / (60 * 86400 * 30) * 1000, 3), "taka")

night = 2 * 60 * 30          # 2 hours a night at 60 taka an hour
print("same job as a nightly batch:", night, "taka a month")`,"Using a GPU for a small tree model. A CPU is enough.","ছোট tree model-এ GPU নেওয়া। CPU-ই যথেষ্ট।","When must it be live?","কখন live লাগবেই?","When the answer depends on this moment, such as fraud.","উত্তর এই মুহূর্তের উপর নির্ভর করলে, যেমন fraud।"],
["Interview practice · Interview অনুশীলন","They will ask: how do you release, how do you know it broke, and how do you go back?","জিজ্ঞেস করবে: কীভাবে release করেন, নষ্ট হলে কীভাবে জানেন, কীভাবে ফেরেন?","A pilot must know how to land, not only how to take off.","Pilot-কে শুধু ওড়া নয়, নামাও জানতে হয়।",r`cards = {
    "Good offline, bad live?": "Different cleaning steps, leakage, or drift.",
    "Batch or live?": "Batch if the answer can wait. Live if it cannot.",
    "How do you test a model?": "Data checks, unit tests, score per group, then canary.",
    "What do you monitor?": "Errors, speed, input drift, then real results.",
    "CI for ML is different because?": "Code, data and model can all change.",
}
for q, a in cards.items():
    print("Q:", q)
    print("A:", a)`,"Listing tool names without saying what problem they solve.","কোন সমস্যা মেটায় না বলে শুধু tool-এর নাম বলা।","Design a fraud system in one sentence.","এক বাক্যে fraud system বলুন।","Fast model at payment time, rules as backup, people check doubtful cases, and retrain weekly.","Payment-এর সময় দ্রুত model, backup-এ নিয়ম, সন্দেহজনকগুলো মানুষ দেখে, সপ্তাহে retrain।"],
  ],
};
