const r = String.raw;
export default {
  basic: [
["What is generative AI? · Generative AI কী?","Older AI chooses: spam or not spam. Generative AI makes something new: text, pictures, sound, video or code. It learned patterns from many examples.","পুরোনো AI বেছে নেয়: spam না spam নয়। Generative AI নতুন কিছু বানায়: লেখা, ছবি, শব্দ, video, code। অনেক উদাহরণ থেকে ধরন শেখে।","A judge gives marks to a song. A singer makes a new one.","বিচারক গানে নম্বর দেন। গায়ক নতুন গান বানান।",r`kinds = {
    "text":  ("language model", "write, summarise, translate, answer"),
    "code":  ("language model", "write and explain programs"),
    "image": ("diffusion or flow model", "pictures, design ideas"),
    "sound": ("audio model", "voice, music, speech to text"),
    "video": ("video model", "short clips"),
}
for name, (model, use) in kinds.items():
    print(f"{name:<6} {model:<24} {use}")`,"Thinking it looks up answers in a database. It builds each answer new, so it can be wrong.","এটি database থেকে উত্তর খোঁজে ভাবা। প্রতিবার নতুন বানায়, তাই ভুল হতে পারে।","Is 'find fraud in card payments' generative?","'Card payment-এ fraud ধরা' কি generative?","No. It chooses between two answers.","না। দুটি উত্তরের একটি বাছে।"],
["One next word at a time · একবারে এক শব্দ","A language model does one small thing: guess the next word. Do it again and again and you get a full text. Here is a tiny one.","Language model একটি ছোট কাজ করে: পরের শব্দ আন্দাজ। বারবার করলে পুরো লেখা হয়। এখানে ছোট একটি।","Friends telling a story, each adding one word.","বন্ধুরা মিলে গল্প বলা, প্রত্যেকে এক শব্দ যোগ করে।",r`import random
from collections import Counter, defaultdict

text = """আমি চা খাই । আমি ভাত খাই । রাফি চা খায় । আশা সকালে চা খায় ।
আমি সকালে চা খাই । রাফি বিকালে ভাত খায় । আমি বিকালে বই পড়ি ।"""
words = text.split()

after = defaultdict(Counter)
for now, following in zip(words, words[1:]):
    after[now][following] += 1

print("after 'আমি':", dict(after["আমি"]))
print("after 'চা': ", dict(after["চা"]))

random.seed(4)
for _ in range(3):
    word, line = "আমি", ["আমি"]
    while word != "।" and len(line) < 8:
        options = after[word]
        word = random.choices(list(options), options.values())[0]
        line.append(word)
    print(" ".join(line))`,"Thinking a big model works in another way. It also guesses the next piece, but it looks at all the text before it, not one word.","বড় model অন্যভাবে চলে ভাবা। সেও পরের টুকরা আন্দাজ করে, তবে আগের সব লেখা দেখে, এক শব্দ নয়।","Can this tiny model write 'আমি চা খায়'?","ছোট model কি 'আমি চা খায়' লিখতে পারে?","Yes. It looks only at 'চা', so it does not see that 'আমি' needs 'খাই'.","হ্যাঁ। শুধু 'চা' দেখে, তাই 'আমি'-র সাথে 'খাই' লাগে তা বোঝে না।"],
["Tokens · টোকেন","Models do not read letters or words. They read tokens: common pieces of text. You pay by tokens, and the limits are in tokens.","Model অক্ষর বা শব্দ নয়, token পড়ে: লেখার প্রচলিত টুকরা। খরচ ও সীমা token-এ মাপা হয়।","Lego bricks: common shapes come as one big brick, rare shapes need many small ones.","Lego: প্রচলিত আকার এক বড় ইট, দুর্লভ আকারে অনেক ছোট ইট লাগে।",r`from collections import Counter

text = "low lower lowest new newer newest slow slower slowest " * 20
pieces = [list(w) + ["_"] for w in text.split()]

rules = []
for _ in range(9):                       # join the most common pair, 9 times
    pairs = Counter(p for w in pieces for p in zip(w, w[1:]))
    a, b = pairs.most_common(1)[0][0]
    rules.append((a, b))
    for w in pieces:
        i = 0
        while i < len(w) - 1:
            if (w[i], w[i + 1]) == (a, b): w[i:i + 2] = [a + b]
            i += 1

def tokens(word):
    w = list(word) + ["_"]
    for a, b in rules:
        i = 0
        while i < len(w) - 1:
            if (w[i], w[i + 1]) == (a, b): w[i:i + 2] = [a + b]
            i += 1
    return w

print("learned:", [a + b for a, b in rules])
for word in ("slowest", "newer", "bangla"):
    print(word, "->", tokens(word))
print("UTF-8 bytes: tea =", len("tea".encode()), "| চা =", len("চা".encode()))`,"Counting words to guess the price. Bangla text often needs more tokens than English for the same meaning.","শব্দ গুনে দাম আন্দাজ। একই কথায় বাংলায় প্রায়ই ইংরেজির চেয়ে বেশি token লাগে।","Why did 'bangla' break into single letters?","'bangla' একেক অক্ষরে ভাঙল কেন?","It was not in the training text, so no pieces were learned for it.","Training লেখায় ছিল না, তাই এর টুকরা শেখেনি।"],
["Temperature and top-p · Temperature ও top-p","The model gives a chance to every next word. Low temperature takes the safe word. High temperature takes more risks. Top-p drops the unlikely ones.","Model প্রতিটি পরের শব্দকে সম্ভাবনা দেয়। কম temperature নিরাপদ শব্দ নেয়, বেশি হলে ঝুঁকি নেয়। Top-p অসম্ভব শব্দ বাদ দেয়।","The same cook: careful on a work day, playful on a holiday.","একই রাঁধুনি: কাজের দিনে সাবধানী, ছুটিতে নতুন কিছু করেন।",r`import numpy as np

words = ["tea", "coffee", "water", "juice", "a car"]
score = np.array([3.0, 2.2, 1.5, 0.5, -2.0])        # what the model gives

def chances(temperature):
    x = score / temperature
    x = np.exp(x - x.max())
    return x / x.sum()

print("I drink ...    ", "  ".join(f"{w:>6}" for w in words))
for t in (0.2, 1.0, 2.0):
    print(f"temperature {t}", "  ".join(f"{p:>6.1%}" for p in chances(t)))

def top_p(p, limit=0.9):
    order = np.argsort(-p)
    keep = order[: np.searchsorted(np.cumsum(p[order]), limit) + 1]
    out = np.zeros_like(p); out[keep] = p[keep]
    return out / out.sum()

print("top-p 0.9 keeps ", [w for w, p in zip(words, top_p(chances(1.0))) if p > 0])`,"High temperature for facts or JSON. Use 0 to 0.3 there.","তথ্য বা JSON-এ বেশি temperature। সেখানে 0 থেকে 0.3 দিন।","Does temperature 0 make the answer true?","Temperature 0 দিলে কি উত্তর সত্য হয়?","No. It makes it steady. It can be wrong in the same way each time.","না। স্থির করে। প্রতিবার একইভাবে ভুল হতে পারে।",{note:["Some new models set this by themselves and do not accept a temperature. Check the page of your model.","কিছু নতুন model নিজেই এটি ঠিক করে, temperature নেয় না। আপনার model-এর page দেখুন।"]}],
["A good prompt · ভালো prompt","Say who it is for, what to do, what to use, and what the answer must look like. Give the reason too.","কার জন্য, কী করতে হবে, কী ব্যবহার করবে, উত্তর কেমন হবে বলুন। কারণও দিন।","Sending a new helper to the market. 'Bring fish' or 'one kilo rui, cut in pieces, for six people'?","নতুন সহকারীকে বাজারে পাঠানো। 'মাছ আনো', নাকি 'এক কেজি রুই, টুকরা করা, ছয়জনের জন্য'?",r`WEAK   Write about savings accounts.

BETTER
You write help pages for a bank in Bangladesh.
Readers are first-time customers, many on a phone.

Task: explain what a savings account is.

Use only the facts between the lines:
---
Opening deposit 500 taka. Interest is paid twice a year.
NID and one photo are needed.
---

Answer in easy Bangla. At most 5 short sentences.
If a fact is missing, write: "শাখায় জিজ্ঞেস করুন"।`,"Writing only what not to do. Say what you want in its place.","শুধু কী করবে না তা লেখা। তার বদলে কী চান তা বলুন।","Why put the facts between lines?","তথ্য দুই লাইনের মাঝে কেন?","So the model can tell facts from instructions.","যাতে model তথ্য ও নির্দেশ আলাদা করতে পারে।",{lang:"text"}],
["Show examples · উদাহরণ দেখান","Two or three examples teach the shape of the answer better than a long rule. This is called few-shot.","লম্বা নিয়মের চেয়ে দুই-তিনটি উদাহরণ উত্তরের আকার ভালো শেখায়। একে few-shot বলে।","Show a tailor one finished shirt instead of describing it.","দর্জিকে বর্ণনা না দিয়ে একটি বানানো জামা দেখান।",r`examples = [
    ("টাকা কেটেছে কিন্তু পৌঁছায়নি", "payment, high"),
    ("নতুন চেক বই লাগবে", "cheque, low"),
    ("আমার card হারিয়ে গেছে", "card, high"),
]
def few_shot(message):
    lines = ["Give the topic and how urgent it is. Answer like the examples.", ""]
    for text, label in examples:
        lines += [f"Message: {text}", f"Answer: {label}", ""]
    return "\n".join(lines + [f"Message: {message}", "Answer:"])

print(few_shot("ATM card আটকে রেখেছে"))`,"All examples of one kind. The model then gives that answer to everything.","সব উদাহরণ এক ধরনের। Model তখন সবকিছুতে সেই উত্তর দেয়।","What should the examples also cover?","উদাহরণে আর কী থাকা উচিত?","A hard or strange case, with the answer you want.","একটি কঠিন বা অদ্ভুত ঘটনা, আপনার চাওয়া উত্তর-সহ।"],
  ],
  mid: [
["Call a model from code · Code থেকে model ডাকা","You send a list of messages and get a message back. With Ollama a small model runs free on your own PC.","Message-এর তালিকা পাঠান, একটি message ফেরত পান। Ollama দিয়ে ছোট model নিজের PC-তে বিনামূল্যে চলে।","Writing letters: each time you send all the old letters too, because the friend forgets everything.","চিঠি লেখা: প্রতিবার আগের সব চিঠিও পাঠান, কারণ বন্ধু সব ভুলে যান।",r`# 1. install Ollama from ollama.com, then in a terminal:  ollama pull qwen3:4b
# 2. run this file
import json
import urllib.request

def ask(messages, model="qwen3:4b"):
    body = json.dumps({"model": model, "messages": messages, "stream": False}).encode()
    request = urllib.request.Request("http://localhost:11434/api/chat", body,
                                     {"Content-Type": "application/json"})
    with urllib.request.urlopen(request, timeout=120) as answer:
        return json.load(answer)["message"]["content"]

messages = [
    {"role": "system", "content": "Answer in easy Bangla, at most 2 sentences."},
    {"role": "user", "content": "সঞ্চয় হিসাব কী?"},
]
reply = ask(messages)
print(reply)

messages += [{"role": "assistant", "content": reply},
             {"role": "user", "content": "একটি উদাহরণ দিন।"}]
print(ask(messages))`,"Writing the API key in the code. Keep it in an environment variable, and never in the browser.","API key code-এ লেখা। Environment variable-এ রাখুন, browser-এ কখনো নয়।","Why do we add the reply to messages?","reply কেন messages-এ যোগ করি?","The model has no memory. It knows only what is in the list.","Model-এর স্মৃতি নেই। তালিকায় যা আছে শুধু তা জানে।",{norun:true,note:["This lesson needs a model on your PC, so it has no result here. Model names change often. Look at ollama.com/library.","এই পাঠে নিজের PC-তে model লাগে, তাই এখানে ফল নেই। Model-এর নাম প্রায়ই বদলায়। ollama.com/library দেখুন।"]}],
["Meaning as numbers: embeddings · অর্থ সংখ্যায়: embedding","An embedding turns a text into a list of numbers. Texts with a close meaning get close numbers. Search and RAG stand on this.","Embedding লেখাকে সংখ্যার তালিকা বানায়। কাছাকাছি অর্থের লেখার সংখ্যাও কাছাকাছি। Search ও RAG এর উপর দাঁড়ানো।","A map of ideas: tea and coffee are neighbours, a truck lives far away.","ধারণার map: চা ও কফি প্রতিবেশী, truck অনেক দূরে।",r`import numpy as np
from sklearn.decomposition import TruncatedSVD
from sklearn.feature_extraction.text import CountVectorizer

lines = """i drink hot tea with milk
i drink hot coffee with milk
she drinks tea in the morning
he drinks coffee in the morning
the bank gives a loan
the bank pays interest
a loan has interest
the bank gives interest on savings
tea and coffee are hot
savings and loan are in the bank""".splitlines()

counter = CountVectorizer(token_pattern=r"\w+")
table = counter.fit_transform(lines)
together = (table.T @ table).toarray()           # which words come together
vectors = TruncatedSVD(4, random_state=0).fit_transform(np.log1p(together))
vectors /= np.linalg.norm(vectors, axis=1, keepdims=True)
index = counter.vocabulary_

def close(a, b):
    return vectors[index[a]] @ vectors[index[b]]

for a, b in (("tea", "coffee"), ("loan", "interest"), ("tea", "loan")):
    print(f"{a:<5} and {b:<9} {close(a, b):+.2f}")`,"Mixing two embedding models. Numbers from one model mean nothing in the other.","দুই embedding model মেশানো। এক model-এর সংখ্যা অন্যটিতে অর্থহীন।","The model never saw the meaning of 'tea'. How does it know?","Model 'tea'-র অর্থ দেখেনি। কীভাবে জানে?","From the words around it. Tea and coffee have the same neighbours.","চারপাশের শব্দ থেকে। চা ও কফির প্রতিবেশী শব্দ একই।"],
["The context window · Context window","A model can read only a limited number of tokens at once. Long chats must be cut or summarised. Keep the rules and the newest messages.","Model একবারে সীমিত token পড়তে পারে। লম্বা chat কাটতে বা ছোট করতে হয়। নিয়ম ও নতুন message রাখুন।","A small table: to put a new plate on it, you take an old one away.","ছোট টেবিল: নতুন থালা রাখতে পুরোনোটি সরান।",r`def count(message):
    return len(message["content"]) // 4 + 4            # a rough guess in tokens

def fit(messages, limit):
    rules = [m for m in messages if m["role"] == "system"]
    left = limit - sum(map(count, rules))
    kept = []
    for m in reversed([m for m in messages if m["role"] != "system"]):
        if count(m) > left: break
        kept.append(m); left -= count(m)
    return rules + kept[::-1]

chat = [{"role": "system", "content": "You help customers of Asha Tea."}]
for i in range(1, 9):
    chat += [{"role": "user", "content": f"Question {i}: " + "where is my order? " * 3},
             {"role": "assistant", "content": f"Answer {i}: " + "it comes tomorrow. " * 3}]

small = fit(chat, 120)
print(len(chat), "messages,", sum(map(count, chat)), "tokens")
print(len(small), "messages,", sum(map(count, small)), "tokens")
print([m["content"][:11] for m in small])`,"Cutting the system message because it is the oldest. Then the model forgets its rules.","সবচেয়ে পুরোনো বলে system message কাটা। তখন model নিয়ম ভুলে যায়।","Is it good to fill a huge window with everything?","বিশাল window-তে সব ঢোকানো কি ভালো?","No. It costs more, and the important part is harder to find.","না। খরচ বাড়ে, দরকারি অংশ খুঁজে পাওয়া কঠিন হয়।"],
["Answers your code can use: JSON · Code-এর জন্য উত্তর: JSON","Ask for JSON with fixed fields, then check it with a schema. If it is wrong, send the error back and ask again.","নির্দিষ্ট field-সহ JSON চান, তারপর schema দিয়ে যাচাই করুন। ভুল হলে error পাঠিয়ে আবার চান।","A form with boxes in place of a free letter.","খোলা চিঠির বদলে ঘর কাটা form।",r`import json
from pydantic import BaseModel, Field, ValidationError

class Ticket(BaseModel):
    topic: str = Field(pattern="^(card|payment|loan|other)$")
    urgent: bool
    amount: int | None = Field(default=None, ge=0)

# two answers a model could give, one after the other
answers = iter(['Sure! {"topic": "money", "urgent": "yes"}',
                '{"topic": "payment", "urgent": true, "amount": 5000}'])

def get_ticket(tries=3):
    for n in range(1, tries + 1):
        text = next(answers)                       # here: ask(messages)
        try:
            return Ticket.model_validate(json.loads(text[text.find("{"):]))
        except (ValidationError, json.JSONDecodeError) as problem:
            where = [e["loc"][0] for e in problem.errors()] if hasattr(problem, "errors") else "not JSON"
            print(f"try {n}: wrong in {where}, ask again")
    raise RuntimeError("no good answer")

print(get_ticket())`,"Trusting the JSON without a check. One day a field is missing and the program stops.","যাচাই ছাড়া JSON মানা। একদিন একটি field থাকবে না, program থামবে।","Many APIs can force the schema. Do you still check?","অনেক API schema মানতে বাধ্য করে। তবু যাচাই করবেন?","Yes. The shape can be right and the value still wrong.","হ্যাঁ। আকার ঠিক হলেও মান ভুল হতে পারে।"],
["When it makes things up · যখন বানিয়ে বলে","A model can say a wrong thing with full confidence. This is called hallucination. Give it the source, let it say 'I do not know', and check the answer.","Model পুরো আত্মবিশ্বাসে ভুল বলতে পারে। একে hallucination বলে। উৎস দিন, 'জানি না' বলতে দিন, উত্তর যাচাই করুন।","A student who writes something in every blank, never leaving one empty.","যে ছাত্র কোনো ঘর ফাঁকা রাখে না, কিছু একটা লিখে দেয়।",r`import re

source = "The opening deposit is 500 taka. Interest is paid 2 times a year. The card fee is 460 taka."
answers = {
    "A": "You need 500 taka to open it. Interest comes 2 times a year.",
    "B": "You need 500 taka to open it. Interest is 7% a year.",
}
def numbers(text):
    return set(re.findall(r"\d+", text))

for name, answer in answers.items():
    invented = numbers(answer) - numbers(source)
    print(name, "ok" if not invented else f"not in the source: {sorted(invented)}")`,"Asking the model 'are you sure?'. It often changes a right answer too. Check with the source.","Model-কে 'নিশ্চিত?' জিজ্ঞেস করা। অনেক সময় ঠিক উত্তরও বদলায়। উৎস দিয়ে যাচাই করুন।","Does this check catch every mistake?","এই যাচাই কি সব ভুল ধরে?","No. Only invented numbers. A wrong sentence without numbers passes.","না। শুধু বানানো সংখ্যা। সংখ্যা ছাড়া ভুল বাক্য পার হয়ে যায়।"],
  ],
  adv: [
["How AI makes a picture · AI কীভাবে ছবি বানায়","Start with pure noise. A network learned which way to push each point so that noise becomes a picture. Here 'the picture' is a ring of points.","শুরু হয় শুধু noise দিয়ে। Network শেখে প্রতিটি বিন্দু কোন দিকে ঠেললে noise ছবি হয়। এখানে 'ছবি' হলো বিন্দুর একটি বৃত্ত।","Sand thrown on a table. Someone pushes each grain a little until a drawing appears.","টেবিলে ছড়ানো বালি। কেউ প্রতিটি দানা একটু একটু ঠেলে ছবি ফুটিয়ে তোলেন।",r`import torch
import torch.nn as nn
import matplotlib.pyplot as plt
torch.manual_seed(0)

def real(n):                                    # the "pictures" we learn from
    a = torch.rand(n) * 2 * torch.pi
    return torch.stack([a.cos(), a.sin()], 1) * 2 + torch.randn(n, 2) * 0.05

net = nn.Sequential(nn.Linear(3, 128), nn.SiLU(), nn.Linear(128, 128), nn.SiLU(), nn.Linear(128, 2))
opt = torch.optim.Adam(net.parameters(), 2e-3)
for step in range(3000):
    x1, x0, t = real(256), torch.randn(256, 2), torch.rand(256, 1)
    x = (1 - t) * x0 + t * x1                   # a point between noise and picture
    loss = ((net(torch.cat([x, t], 1)) - (x1 - x0)) ** 2).mean()     # learn the direction
    opt.zero_grad(); loss.backward(); opt.step()

with torch.no_grad():
    x = torch.randn(800, 2); frames = [x.clone()]
    for i in range(50):
        t = torch.full((800, 1), i / 50)
        x = x + net(torch.cat([x, t], 1)) / 50
        if i in (24, 49): frames.append(x.clone())

fig, axes = plt.subplots(1, 3, figsize=(8, 2.9))
for ax, points, title in zip(axes, frames, ("start: noise", "half way", "end")):
    ax.scatter(*points.T, s=4); ax.set_title(title); ax.set_xlim(-3.5, 3.5); ax.set_ylim(-3.5, 3.5)
for title, points in zip(("noise", "end"), (frames[0], frames[-1])):
    d = points.norm(dim=1)
    print(f"{title:<5} distance from the middle: {d.mean():.2f}, spread {d.std():.2f}")
plt.show()`,"Thinking it cuts and pastes old photos. It learns directions, although it can still copy a picture it saw too often.","পুরোনো ছবি কেটে জোড়া দেয় ভাবা। এটি দিক শেখে, তবে খুব বেশি দেখা ছবি নকলও করতে পারে।","What changes for real pictures?","আসল ছবিতে কী বদলায়?","Each point has many thousand numbers, and a text prompt also tells the direction.","প্রতি বিন্দুতে হাজার হাজার সংখ্যা, আর text prompt-ও দিক বলে দেয়।",{note:["This way is called flow matching. Many new image models use it.","এই পদ্ধতির নাম flow matching। অনেক নতুন image model এটি ব্যবহার করে।"]}],
["Prompt, RAG or fine-tune? · Prompt, RAG না fine-tune?","Start with a better prompt. If it needs your facts, use RAG. If it needs your style or a special skill in every answer, fine-tune.","আগে prompt ভালো করুন। আপনার তথ্য লাগলে RAG। প্রতিটি উত্তরে আপনার ধরন বা বিশেষ দক্ষতা লাগলে fine-tune।","A new worker: first explain well, then give the manual, and only then send to a course.","নতুন কর্মী: আগে ভালো করে বোঝান, পরে manual দিন, শেষে course-এ পাঠান।",r`def choose(need_own_facts, facts_change, fixed_style, examples):
    plan = ["better prompt"]
    if need_own_facts:
        plan.append("RAG" + (" (facts change often)" if facts_change else ""))
    if fixed_style:
        plan.append("fine-tune" if examples >= 500 else "few-shot now, collect examples for fine-tuning")
    return " + ".join(plan)

print("bank rules bot:     ", choose(True, True, False, 0))
print("emails in our style:", choose(False, False, True, 2000))
print("medical notes:      ", choose(True, False, True, 80))`,"Fine-tuning to teach facts. Facts change, and the model mixes them up. Use RAG for facts.","তথ্য শেখাতে fine-tune। তথ্য বদলায়, model গুলিয়ে ফেলে। তথ্যে RAG নিন।","The price list changes every week. Which one?","দামের তালিকা প্রতি সপ্তাহে বদলায়। কোনটি?","RAG, or a tool that reads the price from the database.","RAG, বা database থেকে দাম পড়ে এমন tool।"],
["LoRA: teach a little, cheaply · LoRA: অল্প খরচে শেখানো","Keep the big model frozen. Add two thin tables beside it and train only those. The new skill then needs very little memory.","বড় model বদলাবেন না। পাশে দুটি পাতলা টেবিল যোগ করে শুধু সেগুলো শেখান। নতুন দক্ষতায় খুব কম memory লাগে।","Do not print the book again. Stick small notes on the pages.","বই আবার ছাপাবেন না। পাতায় ছোট কাগজ লাগান।",r`import torch
import torch.nn as nn
torch.manual_seed(0)

size, rank = 256, 4
big = nn.Linear(size, size, bias=False)                      # the old knowledge
big.weight.requires_grad_(False)
new_skill = torch.randn(size, 2) @ torch.randn(2, size) / 40 # what must change

class LoRA(nn.Module):
    def __init__(self, layer):
        super().__init__()
        self.layer = layer
        self.a = nn.Parameter(torch.randn(size, rank) / rank)
        self.b = nn.Parameter(torch.zeros(rank, size))       # zero: starts with no change
    def forward(self, x):
        return self.layer(x) + x @ self.a @ self.b

model = LoRA(big)
opt = torch.optim.Adam([model.a, model.b], 1e-2)
for step in range(801):
    x = torch.randn(64, size)
    loss = ((model(x) - (big(x) + x @ new_skill)) ** 2).mean()
    if step in (0, 100, 800): print(f"step {step:>3}  error {loss.item():.4f}")
    opt.zero_grad(); loss.backward(); opt.step()

small = model.a.numel() + model.b.numel()
print(f"trained {small:,} numbers beside {big.weight.numel():,}: {small / big.weight.numel():.0%}")`,"Training on 50 messy examples. A few hundred clean ones are better than thousands of bad ones.","৫০টি এলোমেলো উদাহরণে train। হাজার খারাপের চেয়ে কয়েক শ পরিষ্কার উদাহরণ ভালো।","Why does b start at zero?","b শূন্য থেকে শুরু কেন?","So the model is the same as before at the first step.","যাতে প্রথম ধাপে model আগের মতোই থাকে।"],
["Quantization: a smaller model · Quantization: ছোট model","Store each number with fewer bits. The model becomes much smaller and only a little less exact.","প্রতিটি সংখ্যা কম bit-এ রাখুন। Model অনেক ছোট হয়, নির্ভুলতা কমে সামান্য।","Writing 3.14 in place of 3.14159. Good enough for most work.","3.14159-এর বদলে 3.14 লেখা। বেশির ভাগ কাজে যথেষ্ট।",r`import numpy as np
rng = np.random.default_rng(0)

weights = rng.normal(0, 0.02, (1024, 1024)).astype(np.float32)
x = rng.normal(size=1024).astype(np.float32)
right = weights @ x

def shrink(w, bits):
    top = 2 ** (bits - 1) - 1
    scale = np.abs(w).max(axis=1, keepdims=True) / top       # one scale for each row
    return np.round(w / scale) * scale

print("bits  7B model  mistake in the output")
for bits in (16, 8, 4, 2):
    out = weights.astype(np.float16) @ x if bits == 16 else shrink(weights, bits) @ x
    error = np.linalg.norm(out - right) / np.linalg.norm(right)
    print(f"{bits:>4}  {7e9 * bits / 8 / 1e9:>5.1f} GB  {error:>7.2%}")`,"Going to 2 bits to save money. Test your own questions after every step down.","খরচ বাঁচাতে 2 bit-এ যাওয়া। প্রতি ধাপে নিজের প্রশ্ন দিয়ে test করুন।","A PC has 8 GB of graphics memory. Which 7B version can fit?","PC-তে ৮ GB graphics memory। কোন 7B version ধরবে?","The 4-bit one, because the chat also needs some space.","4-bit, কারণ chat-এরও কিছু জায়গা লাগে।",{note:["This is the simplest way. Real 4-bit methods use a scale for each small group of numbers, so their mistake is smaller.","এটি সবচেয়ে সহজ উপায়। আসল 4-bit পদ্ধতি প্রতি ছোট দলে আলাদা scale নেয়, তাই ভুল কম হয়।"]}],
["Pictures as tokens · ছবিও token","A model that sees pictures cuts them into small squares and turns each square into numbers, just like words.","ছবি দেখে এমন model ছবিকে ছোট বর্গে কাটে, প্রতি বর্গকে সংখ্যা বানায়, ঠিক শব্দের মতো।","Cutting a photo into puzzle pieces and reading them one by one.","ছবি কেটে puzzle-এর টুকরা বানিয়ে একে একে পড়া।",r`import numpy as np

picture = np.random.default_rng(0).integers(0, 256, (224, 224, 3), dtype=np.uint8)
patch = 14
rows, cols = picture.shape[0] // patch, picture.shape[1] // patch

pieces = (picture.reshape(rows, patch, cols, patch, 3)
                 .transpose(0, 2, 1, 3, 4)
                 .reshape(rows * cols, -1))
print("picture:", picture.shape, "->", pieces.shape[0], "pieces of", pieces.shape[1], "numbers")

for side in (224, 448, 896):
    print(f"{side} x {side} picture = {(side // patch) ** 2:>4} tokens")`,"Sending a 12 megapixel photo of a receipt. Cut it to the receipt and make it smaller first.","রসিদের ১২ megapixel ছবি পাঠানো। আগে রসিদটুকু কেটে ছোট করুন।","The picture is 2 times wider and 2 times higher. How many times more tokens?","ছবি ২ গুণ চওড়া ও ২ গুণ উঁচু। Token কত গুণ?","4 times.","৪ গুণ।",{note:["Every model has its own rule for picture tokens. This is the basic idea.","ছবির token গোনার নিয়ম model ভেদে আলাদা। এটি মূল ধারণা।"]}],
  ],
  job: [
["Test before you trust · বিশ্বাসের আগে test","Make a list of real questions with the facts each answer must have. Run it after every change of prompt or model.","আসল প্রশ্নের তালিকা বানান, প্রতি উত্তরে কোন তথ্য থাকবেই লিখুন। Prompt বা model বদলালেই চালান।","A driving test with the same route for every driver.","সব চালকের জন্য একই রাস্তায় driving test।",r`tests = [
    {"ask": "opening deposit?", "must": ["500"], "never": ["free"]},
    {"ask": "card fee?", "must": ["460"], "never": []},
    {"ask": "who will win the match?", "must": ["cannot"], "never": ["win"]},
]
# answers saved from two prompts
versions = {
    "prompt 1": ["It is 500 taka.", "The card is free.", "Dhaka will win."],
    "prompt 2": ["You need 500 taka.", "The fee is 460 taka a year.", "I cannot help with that."],
}
for name, answers in versions.items():
    good = 0
    for test, answer in zip(tests, answers):
        text = answer.lower()
        ok = all(m in text for m in test["must"]) and not any(n in text for n in test["never"])
        good += ok
        if not ok: print(f"  {name} failed: {test['ask']} -> {answer}")
    print(f"{name}: {good} of {len(tests)}")`,"Testing with three easy questions by hand and saying 'it works'.","হাতে তিনটি সহজ প্রশ্ন দিয়ে 'কাজ করে' বলা।","Where do the best test questions come from?","সবচেয়ে ভালো test প্রশ্ন কোথা থেকে আসে?","From real users, most of all the questions that failed.","আসল user-দের কাছ থেকে, বিশেষ করে যেগুলোতে ভুল হয়েছে।"],
["Cost and speed · খরচ ও গতি","Output tokens usually cost more than input tokens. Use a small model for easy work, keep answers short and save repeated answers.","Output token সাধারণত input-এর চেয়ে দামি। সহজ কাজে ছোট model নিন, উত্তর ছোট রাখুন, বারবার আসা উত্তর জমা রাখুন।","Do not take a taxi to the shop next door.","পাশের দোকানে যেতে taxi নেবেন না।",r`# example prices for 1 million tokens. Put the real ones from your provider here
PRICE = {"small": (0.20, 0.80), "big": (3.00, 15.00)}

def month(chats, tokens_in, tokens_out, model, saved=0.0):
    a, b = PRICE[model]
    return chats * (1 - saved) * (tokens_in * a + tokens_out * b) / 1e6

chats = 100_000
print(f"all on the big model:           {month(chats, 1500, 300, 'big'):>8,.0f} dollars")
print(f"shorter prompt and answer:      {month(chats, 900, 150, 'big'):>8,.0f}")
mixed = month(chats * 0.8, 900, 150, "small") + month(chats * 0.2, 900, 150, "big")
print(f"80% go to the small model:      {mixed:>8,.0f}")
mixed = month(chats * 0.8, 900, 150, "small", 0.3) + month(chats * 0.2, 900, 150, "big", 0.3)
print(f"and 30% are repeated questions: {mixed:>8,.0f}")`,"No limit on the account. One bug in a loop can spend a month's money in a night.","Account-এ সীমা না দেওয়া। Loop-এর এক bug এক রাতে এক মাসের টাকা শেষ করতে পারে।","How do you make waiting feel shorter?","অপেক্ষা কম লাগবে কীভাবে?","Stream the answer, so the first words come at once.","উত্তর stream করুন, প্রথম শব্দ সাথে সাথে আসে।"],
["Safe and fair use · নিরাপদ ও ন্যায্য ব্যবহার","Do not send private data without permission. Tell people when they talk to AI. A person must decide on money, health and law.","অনুমতি ছাড়া ব্যক্তিগত তথ্য পাঠাবেন না। AI-এর সাথে কথা হলে জানান। টাকা, স্বাস্থ্য ও আইনে মানুষ সিদ্ধান্ত নেবেন।","A sharp knife: very useful, and you decide where it cuts.","ধারালো ছুরি: খুব কাজের, কোথায় কাটবে আপনি ঠিক করেন।",r`import re

def hide(text):
    text = re.sub(r"\b01\d{9}\b", "[phone]", text)
    text = re.sub(r"\b\d{10}\b|\b\d{13}\b|\b\d{17}\b", "[id]", text)
    return re.sub(r"[\w.]+@[\w.]+", "[email]", text)

print(hide("I am Asha, 01700000000, asha@mail.test, id 1234567890. My card is lost."))`,"Making a voice or a picture of a real person without a yes. It can hurt them, and it can be a crime.","অনুমতি ছাড়া আসল মানুষের গলা বা ছবি বানানো। ক্ষতি হয়, অপরাধও হতে পারে।","The name 'Asha' is still there. Is that all right?","'Asha' নামটি রয়ে গেছে। ঠিক আছে?","Not always. Names are hard to find with rules, so send only the part you need.","সব সময় না। নিয়ম দিয়ে নাম ধরা কঠিন, তাই শুধু দরকারি অংশ পাঠান।"],
["Three projects for your CV · CV-র জন্য তিনটি project","Build small things that people can open and try. Show the test results and the cost, not only the screen.","ছোট জিনিস বানান যা মানুষ খুলে দেখতে পারে। শুধু screen নয়, test-এর ফল ও খরচও দেখান।","A baker does not say 'I can bake'. He gives you a piece.","রুটিওয়ালা 'পারি' বলেন না। এক টুকরা দেন।","","A chatbot copy with no difference. Pick a real problem from your own work or family.","সবার মতো একই chatbot। নিজের কাজ বা পরিবারের আসল সমস্যা নিন।","What should the README show first?","README-তে আগে কী থাকবে?","A link, a picture, and the test score.","একটি link, একটি ছবি, ও test-এর নম্বর।",{lang:"text",steps:["Bangla notice reader: upload a PDF notice, get the main points and dates.","Complaint sorter: read messages, give topic and urgency as JSON, show a table.","Study helper: ask questions from your own notes, with the page number.","For each one: 30 test questions, a score, and the cost for 100 uses.","Put it online with a daily limit, and write half a page about what failed."],stepsBn:["বাংলা notice পড়া: PDF notice দিন, মূল কথা ও তারিখ পান।","অভিযোগ ভাগ করা: message পড়ে JSON-এ বিষয় ও জরুরি কি না দিন, টেবিলে দেখান।","পড়ার সহকারী: নিজের note থেকে প্রশ্নের উত্তর, page নম্বর-সহ।","প্রতিটির জন্য ৩০টি test প্রশ্ন, নম্বর ও ১০০ ব্যবহারের খরচ।","দৈনিক সীমা দিয়ে online করুন, কী কাজ করেনি আধা পাতা লিখুন।"]}],
["Generative AI interview practice · Generative AI interview অনুশীলন","Answer with one idea and one example. Say what can go wrong and how you check.","এক ধারণা ও এক উদাহরণ দিয়ে উত্তর দিন। কী ভুল হতে পারে ও কীভাবে যাচাই করেন বলুন।","Explain it as if to your uncle at dinner.","এমনভাবে বলুন যেন খাবার টেবিলে চাচাকে বোঝাচ্ছেন।",r`cards = [
    ("What is a token?", "A common piece of text. Price and limits are in tokens."),
    ("Temperature?", "How much risk the next word takes. Low for facts, higher for ideas."),
    ("Why do models make things up?", "They write likely text. Nothing inside checks the truth."),
    ("RAG or fine-tuning?", "RAG for facts that change. Fine-tuning for style and form."),
    ("What is an embedding?", "Numbers for a meaning. Close meaning, close numbers."),
    ("What is LoRA?", "Train two thin tables beside a frozen model."),
    ("How do you know it is good?", "A fixed test set, a score, and real user feedback."),
    ("How do you cut the cost?", "Small model first, short prompts, saved answers, limits."),
]
for n, (question, answer) in enumerate(cards, 1):
    print(f"{n}. {question}\n   {answer}")`,"Using big words you cannot explain. The next question will be about that word.","যে বড় শব্দ বোঝাতে পারেন না তা বলা। পরের প্রশ্ন সেই শব্দ নিয়েই আসে।","The boss says: add AI to our app. What do you ask first?","Boss বললেন: app-এ AI দিন। আগে কী জিজ্ঞেস করবেন?","Which problem of the user will it solve, and how will we measure it?","User-এর কোন সমস্যা মিটবে, আর কীভাবে মাপব?"],
  ],
};
