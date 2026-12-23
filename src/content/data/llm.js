const r = String.raw;
// One project: each lesson saves a file that the next lessons import. Really trained by scripts/run-data-code.py.
const f = (file, more) => ({ project: "llm", noTry: true, ...(file && { file }), ...more });
const text = { lang: "text" };
export default {
  basic: [
["What does an LLM do? · LLM আসলে কী করে?","It does one thing: it guesses the next piece of text. It adds the guess to the text and guesses again. ChatGPT writes a full answer this way, one small piece at a time.","এটি একটিই কাজ করে: লেখার পরের টুকরো অনুমান করে। অনুমানটি লেখায় জুড়ে আবার অনুমান করে। ChatGPT এভাবেই ছোট ছোট টুকরোয় পুরো উত্তর লেখে।","A friend finishes your sentence: 'Tea with milk and ...' You both say 'sugar'.","বন্ধু আপনার কথা শেষ করে: 'দুধ আর ... দিয়ে চা'। দুজনেই বলেন 'চিনি'।",r`from collections import Counter, defaultdict
book = "i drink tea . i drink tea . i drink milk . you drink tea . you eat rice ."
words = book.split()

after = defaultdict(Counter)                 # learn: which word comes after which?
for a, b in zip(words, words[1:]):
    after[a][b] += 1
print("after 'drink':", dict(after["drink"]))

text = ["you"]                               # write: take the best guess again and again
while text[-1] != ".":
    text.append(after[text[-1]].most_common(1)[0][0])
print(" ".join(text))
print("This is a language model with", len(after), "words of memory: it sees only ONE word back.")`,"Thinking it looks up answers in a database. It only guesses text that fits.","ভাবা যে এটি database থেকে উত্তর খোঁজে। এটি শুধু মানানসই লেখা অনুমান করে।","Why can this tiny model not finish 'i do not drink ...' well?","এই ছোট model 'i do not drink ...' ঠিকমতো শেষ করতে পারে না কেন?","It looks at one word only. It has already forgotten 'not'. A real LLM looks at thousands of words.","এটি শুধু এক শব্দ দেখে। 'not' ভুলে গেছে। আসল LLM হাজার হাজার শব্দ দেখে।"],
["The whole road on one page · পুরো পথ এক পাতায়","You will build every part yourself. The model is small, about one million numbers, so it trains on a normal laptop. The parts are the same as in a big model.","আপনি প্রতিটি অংশ নিজে বানাবেন। Model ছোট, প্রায় দশ লাখ সংখ্যা, তাই সাধারণ laptop-এই train হয়। অংশগুলো বড় model-এর মতোই।","A toy train has the same wheels, rails and engine idea as a real one.","খেলনা ট্রেনেও আসলটির মতো চাকা, লাইন আর engine থাকে।",r`BUILD                                                 FILE
 1 Text to learn from            small stories          corpus.py
 2 Tokenizer                     text  -> numbers       bpe.py
 3 GPT model                     numbers -> next guess  gpt.py
     embedding -> [ attention -> small network ] x 4 -> scores

TRAIN
 4 Pre-training                  read all stories       train.py    -> base.pt
     guess -> compare -> change the numbers a little -> again

FINE-TUNE
 5 Full fine-tuning (SFT)        learn to answer        sft.py      -> chat.pt
 6 LoRA                          a new skill, cheaply   lora.py
 7 Preference tuning (DPO)       learn what people like dpo.py
 8 A real open model             135 million numbers    real.py

USE
 9 Project                       a web API for your own model

You need:  pip install torch matplotlib transformers peft fastapi`,"Starting with a huge model. You wait for days and learn nothing about the parts.","বিশাল model দিয়ে শুরু করা। দিনের পর দিন অপেক্ষা, অথচ অংশগুলো শেখা হয় না।","What is the difference between pre-training and fine-tuning?","Pre-training ও fine-tuning-এর পার্থক্য কী?","Pre-training teaches the language. Fine-tuning teaches a job.","Pre-training ভাষা শেখায়। Fine-tuning কাজ শেখায়।",text],
["Step 1: the text to learn from · ধাপ ১: শেখার লেখা","A model is only as good as its text. We make 20,000 tiny stories, some in English and some in Bangla. Simple text lets a small model become good.","লেখা যত ভালো, model তত ভালো। আমরা ২০,০০০ ছোট গল্প বানাই, কিছু ইংরেজি, কিছু বাংলা। সহজ লেখা হলে ছোট model-ও ভালো শেখে।","A child learns from small picture books, not from law books.","শিশু শেখে ছবির ছোট বই থেকে, আইনের বই থেকে নয়।",r`import random
GIRLS, BOYS = ["Asha", "Mina", "Rima", "Tuli", "Nila"], ["Rohan", "Karim", "Rafi", "Babu", "Tomal"]
PLACES = ["market", "river", "school", "park", "garden", "station"]
THINGS = ["ball", "book", "key", "bag", "coin", "kite", "ring", "cup"]
COLOURS = ["red", "blue", "green", "yellow", "white"]
BN = {"Asha": "আশা", "Mina": "মিনা", "Rima": "রিমা", "Tuli": "তুলি", "Nila": "নীলা", "Rohan": "রোহান", "Karim": "করিম", "Rafi": "রাফি", "Babu": "বাবু", "Tomal": "তমাল",
      "market": "বাজারে", "river": "নদীতে", "school": "স্কুলে", "park": "পার্কে", "garden": "বাগানে", "station": "স্টেশনে",
      "ball": "বল", "book": "বই", "key": "চাবি", "bag": "ব্যাগ", "coin": "মুদ্রা", "kite": "ঘুড়ি", "ring": "আংটি", "cup": "কাপ",
      "red": "লাল", "blue": "নীল", "green": "সবুজ", "yellow": "হলুদ", "white": "সাদা"}

def story(rng, happy=None, bangla=False):
    who = rng.choice(GIRLS + BOYS); she = "She" if who in GIRLS else "He"
    place, thing, colour = rng.choice(PLACES), rng.choice(THINGS), rng.choice(COLOURS)
    happy = rng.random() < 0.5 if happy is None else happy
    s = {"who": who, "place": place, "thing": thing, "colour": colour, "happy": happy}
    if bangla:
        start = f"{BN[who]} সকালে {BN[place]} গেল। সেখানে সে একটি {BN[colour]} {BN[thing]} পেল।"
        end = f"{BN[who]} {BN[thing]}টি মালিককে ফেরত দিল। সবাই খুশি হলো।" if happy else f"কিন্তু {BN[thing]}টি ভাঙা। {BN[who]} মন খারাপ করে বাড়ি ফিরল।"
    else:
        start = f"One {rng.choice(['morning', 'day', 'evening'])} {who} went to the {place}. {she} found a {colour} {thing} {rng.choice(['near a tree', 'on the road', 'under a bench'])}."
        end = rng.choice([f"{who} gave the {thing} back to its owner. Everybody in the {place} was happy.", f"{who} showed the {colour} {thing} to a friend. They laughed and played."]) if happy \
            else rng.choice([f"But the {thing} was broken. {who} was sad and left the {place} alone.", f"Then the {colour} {thing} fell into the water. {who} cried."])
    return {**s, "start": start, "end": end, "text": start + " " + end}

if __name__ == "__main__":
    rng = random.Random(1)
    stories = [story(rng, bangla=i % 4 == 0)["text"] for i in range(20_000)]
    open("corpus.txt", "w", encoding="utf8").write("\n".join(stories))
    print(stories[1], "\n" + stories[0])
    print(f"{len(stories):,} stories, {sum(map(len, stories)):,} letters, {len(set(stories)):,} different")`,"Taking any text from the internet. Dirty text, private data and copyright are real problems. And what is not in the text, the model cannot learn.","Internet-এর যেকোনো লেখা নেওয়া। নোংরা লেখা, গোপন data ও copyright আসল সমস্যা। আর লেখায় যা নেই, model তা শিখতে পারে না।","Can you use your own text?","নিজের লেখা দেওয়া যায়?","Yes. Put one text on each line of corpus.txt. The later files stay the same.","হ্যাঁ। corpus.txt-এর প্রতি লাইনে একটি করে লেখা দিন। পরের file একই থাকে।",f("corpus.py")],
["Step 2: text to numbers · ধাপ ২: লেখা থেকে সংখ্যা","A computer cannot read letters, only numbers. The simplest way gives each letter a number. It works, but the text becomes very long.","Computer অক্ষর পড়ে না, শুধু সংখ্যা পড়ে। সবচেয়ে সহজ উপায়: প্রতিটি অক্ষরের একটি নম্বর। কাজ হয়, কিন্তু লেখা অনেক লম্বা হয়ে যায়।","Every student in a class has a roll number.","ক্লাসে প্রতিটি ছাত্রের একটি রোল নম্বর।",r`text = "tea and rice চা"
letters = sorted(set(text))
to_number = {c: i for i, c in enumerate(letters)}
numbers = [to_number[c] for c in text]
print(numbers)
print("".join(letters[n] for n in numbers))

print("One Bangla letter is 3 bytes:", list("চ".encode("utf8")))
print("The word 'unbelievable' needs", len("unbelievable"), "numbers with letters, but only 1 to 3 with a good tokenizer")`,"Giving each word a number. A new word, or a spelling mistake, then has no number at all.","প্রতিটি শব্দকে একটি নম্বর দেওয়া। তখন নতুন শব্দ বা বানান ভুলের কোনো নম্বরই থাকে না।","Why start from bytes and not from letters?","অক্ষর নয়, byte দিয়ে শুরু কেন?","There are only 256 bytes, and every language and emoji can be written with them.","Byte মাত্র ২৫৬টি, আর সব ভাষা ও emoji এগুলো দিয়ে লেখা যায়।"],
["Step 3: build a real tokenizer (BPE) · ধাপ ৩: আসল tokenizer (BPE)","GPT uses byte pair encoding. Start with single bytes. Find the pair that comes most often and glue it into one new token. Do it again and again. Common words become one token.","GPT ব্যবহার করে byte pair encoding। একক byte দিয়ে শুরু। যে জোড়া সবচেয়ে বেশি আসে সেটি জুড়ে একটি নতুন token বানান। বারবার করুন। চেনা শব্দ এক token হয়ে যায়।","In a phone chat 'thank you' becomes 'ty', because you write it every day.","Chat-এ রোজ লেখা হয় বলে 'thank you' হয়ে যায় 'ty'।",r`import json, re
from collections import Counter
END = "<|end|>"

class BPE:
    def __init__(self, merges):
        self.merges = {tuple(p): 256 + i for i, p in enumerate(merges)}
        self.bytes = {i: bytes([i]) for i in range(256)}
        for (a, b), new in self.merges.items(): self.bytes[new] = self.bytes[a] + self.bytes[b]
        self.end = 256 + len(merges); self.size = self.end + 1; self.known = {}
    def word(self, w):
        if w not in self.known:
            ids = list(w.encode("utf8"))
            while len(ids) > 1:                                    # glue the pair that was learned first
                best = min(zip(ids, ids[1:]), key=lambda p: self.merges.get(p, 1e9))
                if best not in self.merges: break
                ids = glue(ids, best, self.merges[best])
            self.known[w] = ids
        return self.known[w]
    def encode(self, text): return [t for w in re.findall(r" ?\S+|\s", text) for t in self.word(w)]
    def decode(self, ids): return b"".join(self.bytes[i] for i in ids if i != self.end).decode("utf8", "replace")
    @staticmethod
    def load(path="bpe.json"): return BPE(json.load(open(path)))

def glue(ids, pair, new):
    out, i = [], 0
    while i < len(ids):
        if tuple(ids[i:i + 2]) == pair: out.append(new); i += 2
        else: out.append(ids[i]); i += 1
    return out

def learn(text, count):
    words = {w: list(w.encode("utf8")) for w in set(re.findall(r" ?\S+|\s", text))}
    often, merges = Counter(re.findall(r" ?\S+|\s", text)), []
    for n in range(count):
        pairs = Counter()
        for w, ids in words.items():
            for p in zip(ids, ids[1:]): pairs[p] += often[w]
        if not pairs: break
        best = max(pairs, key=pairs.get); merges.append(best)
        words = {w: glue(ids, best, 256 + n) for w, ids in words.items()}
    return merges

if __name__ == "__main__":
    text = open("corpus.txt", encoding="utf8").read()
    json.dump(learn(text, 500), open("bpe.json", "w"))
    tok = BPE.load()
    print("First glued pieces:", [tok.bytes[256 + i].decode("utf8", "replace") for i in range(12)])
    for s in ["Asha found a blue kite.", "আশা একটি নীল ঘুড়ি পেল।", "unknown zebra"]:
        ids = tok.encode(s)
        print(f"{len(s.encode('utf8')):>3} bytes -> {len(ids):>2} tokens", [tok.decode([i]) for i in ids])
        assert tok.decode(ids) == s                                # nothing may get lost
    print("Size of the dictionary:", tok.size)`,"Training the model with one tokenizer and using another. All numbers then mean something else.","এক tokenizer দিয়ে train করে অন্যটি দিয়ে চালানো। তখন সব সংখ্যার মানে বদলে যায়।","Why is a new word such as 'zebra' still fine?","'zebra'-র মতো নতুন শব্দেও সমস্যা হয় না কেন?","It is cut into smaller known pieces, at worst into single bytes.","এটি ছোট চেনা টুকরোয় ভাগ হয়, সবচেয়ে খারাপ হলে একক byte-এ।",f("bpe.py")],
["Step 4: how a model learns · ধাপ ৪: Model কীভাবে শেখে","The model gives a score to every token. Softmax turns the scores into chances. The loss is big when the right token had a small chance. Then each number in the model moves a little, so the loss gets smaller.","Model প্রতিটি token-কে নম্বর দেয়। Softmax তা সম্ভাবনায় বদলায়। ঠিক token-এর সম্ভাবনা কম হলে loss বড়। তারপর model-এর প্রতিটি সংখ্যা একটু সরে, যাতে loss কমে।","Throwing a ball at a wall mark: look how far you missed, change your hand a little, throw again.","দেয়ালের দাগে বল ছোড়া: কতটা সরে গেল দেখুন, হাত একটু বদলান, আবার ছুড়ুন।",r`import math, torch, torch.nn.functional as F
torch.manual_seed(0)
words = ["tea", "rice", "milk", "."]
scores = torch.zeros(4, requires_grad=True)       # the "model": 4 numbers, after the word "drink"
right = torch.tensor([0])                         # in the book the next word was "tea"

print(f"A model that knows nothing: loss {math.log(4):.3f} (= log of 4 choices)")
for step in range(1, 61):
    loss = F.cross_entropy(scores[None], right)   # = -log(chance of the right word)
    loss.backward()                               # which way should each number move?
    with torch.no_grad():
        scores -= 0.5 * scores.grad               # one small step (0.5 is the learning rate)
        scores.grad.zero_()
    if step in (1, 5, 20, 60):
        chance = scores.softmax(0)
        print(f"step {step:>2}  loss {loss.item():.3f}  " + "  ".join(f"{w} {c:.0%}" for w, c in zip(words, chance.tolist())))`,"A learning rate that is too big. The loss jumps up and down or becomes nan.","Learning rate বেশি বড়। Loss লাফায় বা nan হয়ে যায়।","The dictionary has 688 tokens. What loss do you expect before training?","Dictionary-তে ৬৮৮ token। Training-এর আগে loss কত হবে?","About log(688) = 6.5. If it is much more, there is a bug.","প্রায় log(688) = ৬.৫। অনেক বেশি হলে bug আছে।",{noTry:true}],
  ],
  mid: [
["Step 5: embeddings, giving tokens a meaning · ধাপ ৫: embedding, token-এর অর্থ","A token number says nothing by itself. So each token gets a row of numbers, its embedding. A second table tells the place in the text, because 'dog bites man' is not 'man bites dog'.","Token-এর নম্বর নিজে কিছু বলে না। তাই প্রতিটি token পায় এক সারি সংখ্যা, নাম embedding। আরেকটি table বলে লেখায় তার জায়গা, কারণ 'কুকুর মানুষকে কামড়ায়' আর 'মানুষ কুকুরকে কামড়ায়' এক নয়।","A person's card: name on one side, seat number on the other.","একজনের card: এক পাশে নাম, অন্য পাশে আসন নম্বর।",r`import torch, torch.nn as nn
from bpe import BPE
torch.manual_seed(0)
tok = BPE.load()
ids = torch.tensor([tok.encode("Asha found a red ball. Asha was happy.")])

meaning = nn.Embedding(tok.size, 8)               # 688 tokens, 8 numbers each (real models: thousands)
place = nn.Embedding(128, 8)                      # up to 128 places
x = meaning(ids) + place(torch.arange(ids.shape[1]))

print("ids   ", tuple(ids.shape), "= 1 text,", ids.shape[1], "tokens")
print("x     ", tuple(x.shape), "= each token is now 8 numbers")
a = tok.encode(" Asha")[0]
where = (ids[0] == a).nonzero().flatten().tolist()
print("' Asha' stands at place", where, "| 'Asha' at the start is another token:", tok.encode("Asha") != tok.encode(" Asha"))
print("At the start these numbers are random. Training gives them a meaning.")`,"Forgetting the place. Then the model sees a bag of words without order.","জায়গা যোগ করতে ভুলে যাওয়া। তখন model ক্রমহীন শব্দের থলে দেখে।","Who decides what the 8 numbers mean?","৮টি সংখ্যার মানে কে ঠিক করে?","Nobody. Training moves them until the guesses get better.","কেউ না। অনুমান ভালো হওয়া পর্যন্ত training এগুলো সরায়।",f()],
["Step 6: attention with small numbers · ধাপ ৬: ছোট সংখ্যায় attention","To guess the next word, some old words matter more. Each token asks a question (query). Each token shows a label (key) and holds content (value). A good match gets more weight. The mask hides the future.","পরের শব্দ অনুমানে কিছু পুরোনো শব্দ বেশি জরুরি। প্রতিটি token প্রশ্ন করে (query)। প্রতিটির একটি label (key) ও বিষয়বস্তু (value) আছে। ভালো মিল মানে বেশি ওজন। Mask ভবিষ্যৎ লুকায়।","In a library you hold a question. You look at the labels on the books and read the best ones more.","Library-তে আপনার হাতে প্রশ্ন। বইয়ের label দেখে সেরাগুলো বেশি পড়েন।",r`import torch
words = ["Asha", "has", "tea", "she"]
# numbers chosen by hand: [is a person, is a thing]
key   = torch.tensor([[4., 0.], [0., 0.], [0., 4.], [1., 0.]])     # what am I?
value = torch.tensor([[1., 0.], [0., 0.], [0., 1.], [0., 0.]])     # what do I tell?
query = torch.tensor([[0., 0.], [0., 0.], [0., 0.], [2., 0.]])     # "she" looks for a person

score = query @ key.T / 2 ** 0.5                                   # how good is each match?
future = torch.triu(torch.ones(4, 4), 1).bool()
score[future] = float("-inf")                                      # nobody may look ahead
weight = score.softmax(-1)
answer = weight @ value                                            # a mix of the values

print("       " + "".join(f"{w:>7}" for w in words))
for w, row in zip(words, weight.tolist()): print(f"{w:<7}" + "".join(f"{v:>7.0%}" for v in row))
print("'she' now knows:", dict(zip(["person", "thing"], [round(v, 2) for v in answer[3].tolist()])), "-> she is Asha")`,"Forgetting the mask. The loss looks wonderful in training, because the model copies the answer.","Mask দিতে ভুলে যাওয়া। Training-এ loss দারুণ দেখায়, কারণ model উত্তর দেখে নকল করে।","Why divide by the square root of the size?","Size-এর বর্গমূল দিয়ে ভাগ কেন?","Big scores make softmax choose only one word, and then learning stops.","স্কোর বড় হলে softmax এক শব্দই বাছে, তখন শেখা থেমে যায়।",{noTry:true}],
["Step 7: the GPT model · ধাপ ৭: GPT model","Now the real thing in 60 lines. Many heads look for different things at once. After attention a small network thinks about each token. Residual (x + ...) keeps the old information. Norm keeps the numbers calm.","এবার আসল জিনিস, ৬০ লাইনে। অনেক head একসাথে আলাদা জিনিস খোঁজে। Attention-এর পর ছোট network প্রতিটি token নিয়ে ভাবে। Residual (x + ...) পুরোনো তথ্য রাখে। Norm সংখ্যাগুলো শান্ত রাখে।","A team meeting: first everybody listens to the others (attention), then each one thinks alone (network). Four meetings in a row.","Team meeting: আগে সবাই অন্যদের কথা শোনে (attention), তারপর একা ভাবে (network)। পরপর চারটি meeting।",r`import math, torch, torch.nn as nn, torch.nn.functional as F

class Attention(nn.Module):
    def __init__(self, size, heads):
        super().__init__(); self.heads = heads
        self.qkv = nn.Linear(size, 3 * size, bias=False)     # makes query, key and value
        self.out = nn.Linear(size, size, bias=False)
    def forward(self, x):
        B, T, C = x.shape                                    # texts, tokens, numbers
        q, k, v = (t.view(B, T, self.heads, C // self.heads).transpose(1, 2) for t in self.qkv(x).split(C, -1))
        x = F.scaled_dot_product_attention(q, k, v, is_causal=True)     # step 6, with the mask, but fast
        return self.out(x.transpose(1, 2).reshape(B, T, C))

class Block(nn.Module):
    def __init__(self, size, heads):
        super().__init__()
        self.norm1, self.attention = nn.LayerNorm(size), Attention(size, heads)
        self.norm2, self.think = nn.LayerNorm(size), nn.Sequential(nn.Linear(size, 4 * size), nn.GELU(), nn.Linear(4 * size, size))
    def forward(self, x):
        x = x + self.attention(self.norm1(x))                # listen to the other tokens
        return x + self.think(self.norm2(x))                 # think alone

class GPT(nn.Module):
    def __init__(self, vocab, length=128, size=128, heads=4, layers=4):
        super().__init__(); self.length = length
        self.token, self.place = nn.Embedding(vocab, size), nn.Embedding(length, size)
        self.blocks = nn.ModuleList(Block(size, heads) for _ in range(layers))
        self.norm, self.head = nn.LayerNorm(size), nn.Linear(size, vocab, bias=False)
        for p in self.parameters():
            if p.dim() > 1: nn.init.normal_(p, std=0.02)
        self.head.weight = self.token.weight                 # one table for reading and writing
    def forward(self, ids, target=None):
        x = self.token(ids) + self.place(torch.arange(ids.shape[1]))
        for b in self.blocks: x = b(x)
        score = self.head(self.norm(x))                      # a score for every token in the dictionary
        if target is None: return score
        return score, F.cross_entropy(score.flatten(0, 1), target.flatten(), ignore_index=-1)

    @torch.no_grad()
    def write(self, ids, more=60, heat=0.8, top=20, end=None):
        ids = list(ids); start = len(ids)
        for _ in range(more):
            score = self(torch.tensor([ids[-self.length:]]))[0, -1]
            if heat == 0: new = int(score.argmax())          # always the best guess
            else:
                best, where = (score / heat).topk(top)       # only the best few may win
                new = int(where[torch.multinomial(best.softmax(-1), 1)])
            if new == end: break
            ids.append(new)
        return ids[start:]

if __name__ == "__main__":
    from bpe import BPE
    torch.manual_seed(0); tok = BPE.load(); m = GPT(tok.size)
    ids = torch.randint(0, tok.size, (2, 16))
    score, loss = m(ids, ids.roll(-1, 1))
    print("in", tuple(ids.shape), "-> out", tuple(score.shape))
    print(f"loss {loss:.2f}, expected about log({tok.size}) = {math.log(tok.size):.2f}")
    print(f"{sum(p.numel() for p in m.parameters()):,} numbers to learn")
    print("Before training it writes:", repr(tok.decode(m.write(tok.encode("One day"), 12))))`,"Reading the code once and going on. Print the shape after each line until you can guess it.","Code একবার পড়ে এগিয়ে যাওয়া। প্রতি লাইনের পরে shape print করুন, যতক্ষণ না নিজে বলতে পারেন।","What is different in a model with 70 billion numbers?","৭০ বিলিয়ন সংখ্যার model-এ আলাদা কী?","More layers, longer rows and more text. The idea is the same.","বেশি layer, লম্বা সারি, অনেক বেশি লেখা। ধারণা একই।",f("gpt.py")],
["Step 8: train it · ধাপ ৮: Train করুন","Cut the text into pieces of 128 tokens. The answer is the same piece, one step later. Guess, compare, change, 2,500 times. Keep some text hidden to see if it really learns.","লেখা ১২৮ token-এর টুকরো করুন। উত্তর হলো একই টুকরো, এক ধাপ পরে। অনুমান, মিলানো, বদলানো, ২,৫০০ বার। সত্যিই শিখছে কি না দেখতে কিছু লেখা লুকিয়ে রাখুন।","Learning to write by covering the next word of a book and guessing it.","বইয়ের পরের শব্দ ঢেকে রেখে অনুমান করে লেখা শেখা।",r`import math, time, torch
import matplotlib.pyplot as plt
from bpe import BPE
from gpt import GPT
torch.manual_seed(1)
tok = BPE.load()
ids = torch.tensor([t for line in open("corpus.txt", encoding="utf8") for t in tok.encode(line.strip()) + [tok.end]])
cut = int(len(ids) * 0.95); train, hidden = ids[:cut], ids[cut:]
print(f"{len(ids):,} tokens")

def batch(data, n=32, length=128):
    i = torch.randint(len(data) - length - 1, (n,))
    x = torch.stack([data[a:a + length + 1] for a in i.tolist()])
    return x[:, :-1], x[:, 1:]                             # the answer is the next token
@torch.no_grad()
def check(m): return sum(m(*batch(hidden))[1].item() for _ in range(10)) / 10

m, steps, top = GPT(tok.size), 2500, 1e-3
opt = torch.optim.AdamW(m.parameters(), lr=top, weight_decay=0.05)
start, seen = time.time(), []
for step in range(steps + 1):
    rate = top * min(1, (step + 1) / 100) * (0.1 + 0.9 * (1 + math.cos(math.pi * step / steps)) / 2)   # slow start, slow end
    for g in opt.param_groups: g["lr"] = rate
    if step % 100 == 0: seen.append((step, check(m)))
    if step in (0, 100, 300, 1000, 2500):
        print(f"step {step:>4}  hidden loss {seen[-1][1]:.2f}  ", repr(tok.decode(m.write(tok.encode("One day"), 24, end=tok.end))))
    loss = m(*batch(train))[1]
    opt.zero_grad(); loss.backward()
    torch.nn.utils.clip_grad_norm_(m.parameters(), 1.0)    # no wild jumps
    opt.step()
torch.save(m.state_dict(), "base.pt")
print(f"Done in {(time.time() - start) / 60:.0f} minutes on 2 CPU cores. Saved base.pt")
plt.figure(figsize=(6, 3)); plt.plot(*zip(*seen), marker="o"); plt.xlabel("step"); plt.ylabel("loss on hidden text"); plt.show()`,"Watching only the training loss. The hidden loss tells the truth.","শুধু training loss দেখা। সত্যি বলে লুকানো লেখার loss।","Why does the loss stop above zero?","Loss শূন্যের উপরে থেমে যায় কেন?","Nobody can know if the next story is about a ball or a kite. Some guesses must stay open.","পরের গল্প বল না ঘুড়ি নিয়ে, কেউ জানে না। কিছু অনুমান খোলাই থাকে।",f("train.py")],
["Step 9: let it write · ধাপ ৯: লিখতে দিন","Heat (temperature) decides how brave it is. Low heat: safe and always the same. High heat: new, but it makes mistakes. Top-k throws away the bad guesses.","Heat (temperature) ঠিক করে সে কত সাহসী। কম heat: নিরাপদ, সবসময় এক। বেশি heat: নতুন, কিন্তু ভুল করে। Top-k খারাপ অনুমান ফেলে দেয়।","A cook who follows the book exactly, and one who puts sugar in the fish.","এক রাঁধুনি হুবহু বই মানেন, আরেকজন মাছে চিনি দেন।",r`import torch
from bpe import BPE
from gpt import GPT
def load(path="base.pt"):
    tok = BPE.load(); m = GPT(tok.size); m.load_state_dict(torch.load(path)); return tok, m.eval()

if __name__ == "__main__":
    tok, m = load(); torch.manual_seed(3)
    for heat in (0, 0.8, 2.0):
        for _ in range(2 if heat else 1):
            s = "One day Asha went"
            print(f"heat {heat}: {s}{tok.decode(m.write(tok.encode(s), heat=heat, top=200, end=tok.end))}")
    s = "রাফি সকালে"
    print("Bangla:  ", s + tok.decode(m.write(tok.encode(s), heat=0.7, end=tok.end)))

    score = m(torch.tensor([tok.encode("One morning Mina went to the")]))[0, -1].softmax(-1)
    print("After 'Mina went to the':", {tok.decode([i]): f"{score[i]:.0%}" for i in score.topk(6).indices.tolist()})`,"High heat for facts. For JSON, SQL and numbers use 0.","তথ্যের কাজে বেশি heat। JSON, SQL ও সংখ্যায় ০ দিন।","Why does the same question give two answers in ChatGPT?","ChatGPT-তে একই প্রশ্নে দুই উত্তর আসে কেন?","It picks by chance among the good guesses, because the heat is above 0.","Heat ০-র বেশি, তাই ভালো অনুমানগুলো থেকে লটারির মতো বাছে।",f("use.py")],
["Step 10: did it really learn? · ধাপ ১০: সত্যিই শিখল কি?","Look inside. When the model writes the name again at the end, attention should look back at the first name. Then count: in 200 new stories, is the name and the thing the same from start to end?","ভেতরে তাকান। শেষে model আবার নাম লেখার সময় attention-এর প্রথম নামটির দিকে তাকানোর কথা। তারপর গুনুন: ২০০টি নতুন গল্পে নাম ও জিনিস শুরু থেকে শেষ পর্যন্ত এক থাকে কি?","A teacher checks the copy, and also asks: how did you get this?","শিক্ষক খাতা দেখেন, আবার জিজ্ঞাসা করেন: কীভাবে পেলে?",r`import re, torch
import matplotlib.pyplot as plt
from use import load
import corpus
tok, m = load(); torch.manual_seed(0)

def same(text):                                            # same person and same thing to the end?
    who = [n for n in corpus.GIRLS + corpus.BOYS if n in text]; thing = [t for t in corpus.THINGS if re.search(rf"\b{t}\b", text)]
    return len(who) == 1 and len(thing) == 1 and text.count(who[0]) >= 2 and len(re.findall(rf"\b{thing[0]}\b", text)) >= 2
if __name__ == "__main__":
    old = set(open("corpus.txt", encoding="utf8").read().split("\n"))
    new = ["One" + tok.decode(m.write(tok.encode("One"), 90, heat=0.8, end=tok.end)) for _ in range(200)]
    print(f"Right to the end: {sum(map(same, new)) / 200:.0%}")
    print(f"Not in the training text: {sum(s not in old for s in new) / 200:.0%}")

    ids = tok.encode("One day Karim went to the park. He found a red kite on the road. Then the kite fell into the water. Karim")
    names = [tok.decode([i]) for i in ids]
    first, spot = names.index(" Karim"), len(ids) - 2      # spot: the token just before the second "Karim"
    x, best = m.token(torch.tensor([ids])) + m.place(torch.arange(len(ids))), (0,)
    for n, b in enumerate(m.blocks):                       # step 6 again, by hand, to see the weights
        T = len(ids); future = torch.triu(torch.ones(T, T), 1).bool()
        q, k, _ = (t.view(T, 4, 32).transpose(0, 1) for t in b.attention.qkv(b.norm1(x))[0].split(128, -1))
        w = (q @ k.transpose(1, 2) / 32 ** 0.5).masked_fill(future, float("-inf")).softmax(-1)[:, spot].detach()
        for h in range(4):
            if w[h, first] > best[0]: best = (float(w[h, first]), n, h, w[h])
        x = b(x)
    print(f"Just before writing the name again, layer {best[1] + 1} head {best[2] + 1} looks {best[0]:.0%} at the first ' Karim'")
    plt.figure(figsize=(9, 2.6)); plt.bar(range(spot + 1), best[3][:spot + 1]); plt.xticks(range(spot + 1), [s.strip() for s in names[:spot + 1]], rotation=70, fontsize=8); plt.ylabel("looks at"); plt.show()`,"Judging by three nice examples. Count over hundreds.","তিনটি সুন্দর উদাহরণ দেখে বিচার করা। শত শতের উপর গুনুন।","Nobody wrote a rule 'remember the name'. Where did it come from?","'নাম মনে রাখো' নিয়ম কেউ লেখেনি। এলো কোথা থেকে?","From guessing the next word. Remembering the name makes the loss smaller.","পরের শব্দ অনুমান থেকে। নাম মনে রাখলে loss কমে।",f("check.py")],
  ],
  adv: [
["Step 11: fine-tune it to answer questions · ধাপ ১১: প্রশ্নের উত্তর দিতে fine-tune","The base model only goes on with a story. Show it thousands of examples: story, question, answer. We count the loss only on the answer. This is SFT, the step that turns a text machine into a helper.","Base model শুধু গল্প চালিয়ে যায়। তাকে গল্প, প্রশ্ন ও উত্তরের হাজার হাজার উদাহরণ দেখান। Loss গুনি শুধু উত্তরের উপর। একে SFT বলে, এই ধাপেই লেখার যন্ত্র সাহায্যকারী হয়।","A person who can read well now learns to work at a help desk.","যিনি ভালো পড়তে পারেন, তিনি এবার help desk-এর কাজ শেখেন।",r`import random, time, torch
import corpus
from use import load
ASK = {"Who is in the story?": "who", "Where was it?": "place", "What was found?": "thing", "Which colour was it?": "colour"}
def example(rng, asks=ASK):
    s = corpus.story(rng); q = rng.choice(list(asks)); a = s[asks[q]]
    return f"{s['text']}\nQuestion: {q}\nAnswer:", " " + (a if isinstance(a, str) else "happy" if a else "sad")

def batch(tok, make, rng, n=32):
    rows = [(tok.encode(p), tok.encode(a) + [tok.end]) for p, a in (make(rng) for _ in range(n))]
    long = max(len(p) + len(a) for p, a in rows)
    x = torch.full((n, long), tok.end); y = torch.full((n, long), -1)
    for i, (p, a) in enumerate(rows):
        x[i, :len(p) + len(a)] = torch.tensor(p + a)
        y[i, len(p) - 1:len(p) + len(a) - 1] = torch.tensor(a)       # -1 = do not count: only the answer teaches
    return x, y
def tune(tok, m, make, steps, rate, params=None):
    opt, rng = torch.optim.AdamW(params or m.parameters(), lr=rate), random.Random(5)
    for step in range(steps):
        for g in opt.param_groups: g["lr"] = rate * (1 - step / steps)
        loss = m(*batch(tok, make, rng))[1]
        opt.zero_grad(); loss.backward(); opt.step()
def score(tok, m, make, n=200):                                      # new stories, never seen
    rng = random.Random(999)
    return sum(tok.decode(m.write(tok.encode(p), 6, heat=0, end=tok.end)) == a for p, a in (make(rng) for _ in range(n))) / n

if __name__ == "__main__":
    torch.manual_seed(0); tok, m = load()
    p, a = example(random.Random(999))
    print(p + "\n")
    print("Base model says:  ", repr(tok.decode(m.write(tok.encode(p), 12, heat=0, end=tok.end))), f"  right: {score(tok, m, example):.0%}")
    start = time.time(); tune(tok, m, example, 800, 5e-4)
    print("Tuned model says: ", repr(tok.decode(m.write(tok.encode(p), 12, heat=0, end=tok.end))), f"  right: {score(tok, m, example):.0%}  ({time.time() - start:.0f} s)")
    torch.save(m.state_dict(), "chat.pt")

    from gpt import GPT                                              # does pre-training help? Only 300 examples, 200 steps
    rng = random.Random(5); few = [example(rng) for _ in range(300)]; pick = lambda rng: rng.choice(few)
    torch.manual_seed(0); _, ready = load(); tune(tok, ready, pick, 200, 5e-4)
    torch.manual_seed(0); empty = GPT(tok.size); tune(tok, empty, pick, 200, 5e-4)
    print(f"Few examples, short tuning:  pre-trained {score(tok, ready, example):.0%}, empty model {score(tok, empty, example):.0%}")`,"Counting the loss on the question too. The model then learns to write questions.","প্রশ্নের উপরেও loss গোনা। Model তখন প্রশ্ন লিখতে শেখে।","Why is the pre-trained model ahead?","Pre-trained model এগিয়ে কেন?","It already knows the language and learns only the job. Our toy language is so easy that the empty model catches up with more steps. With real language it cannot.","ভাষা তার জানা, শুধু কাজটি শেখে। আমাদের খেলনা ভাষা এত সহজ যে বেশি ধাপে খালি model-ও ধরে ফেলে। আসল ভাষায় তা পারে না।",f("sft.py")],
["Step 12: LoRA, a new skill for a few numbers · ধাপ ১২: LoRA, অল্প সংখ্যায় নতুন দক্ষতা","Freeze the whole model. Beside each attention layer put two thin tables, A and B. Train only those. You can take them off, and the old model is unchanged. Big models are tuned this way on one GPU.","পুরো model স্থির রাখুন। প্রতিটি attention layer-এর পাশে দুটি সরু table দিন, A ও B। শুধু এগুলো train করুন। খুলে নিলে পুরোনো model আগের মতোই। বড় model এভাবেই এক GPU-তে tune হয়।","Glasses, not eye surgery. Put them on to read, take them off again.","চশমা, চোখের অপারেশন নয়। পড়ার সময় পরুন, আবার খুলুন।",r`import random, time, torch, torch.nn as nn
from use import load
from sft import example, score, tune
MOOD = {"How does it end?": "happy"}                        # a job the model has never seen
mood = lambda rng: example(rng, MOOD)

class LoRA(nn.Module):
    def __init__(self, old, rank=4, strength=2.0):
        super().__init__(); self.old, self.strength, self.on = old, strength, True
        self.A = nn.Parameter(torch.randn(old.in_features, rank) * 0.02)
        self.B = nn.Parameter(torch.zeros(rank, old.out_features))       # zero: at the start nothing changes
    def forward(self, x):
        y = self.old(x)
        return y + x @ self.A @ self.B * self.strength if self.on else y

def add_lora(m):
    for p in m.parameters(): p.requires_grad = False                     # freeze
    for b in m.blocks: b.attention.qkv = LoRA(b.attention.qkv); b.attention.out = LoRA(b.attention.out)
    return [p for p in m.parameters() if p.requires_grad]

if __name__ == "__main__":
    torch.manual_seed(0); tok, m = load("chat.pt")
    print(f"New job before: {score(tok, m, mood):.0%}   old job: {score(tok, m, example):.0%}")
    total = sum(p.numel() for p in m.parameters()); small = add_lora(m)
    n = sum(p.numel() for p in small)
    print(f"Training {n:,} numbers of {total:,} ({n / total:.1%})")
    start = time.time(); tune(tok, m, mood, 150, 5e-3, small)
    print(f"New job with LoRA: {score(tok, m, mood):.0%}   ({time.time() - start:.0f} s)")
    torch.save({k: v for k, v in m.state_dict().items() if k.endswith((".A", ".B"))}, "mood.pt")
    for b in m.blocks: b.attention.qkv.on = b.attention.out.on = False
    print(f"LoRA switched off, old job: {score(tok, m, example):.0%}")
    import os; print(f"Files: chat.pt {os.path.getsize('chat.pt') // 1024} KB, mood.pt {os.path.getsize('mood.pt') // 1024} KB")`,"Starting both tables with zero. Then nothing can ever learn. Only B is zero.","দুটি table-ই শূন্য দিয়ে শুরু করা। তখন কিছুই শেখে না। শুধু B শূন্য হবে।","You have 20 customers with 20 different jobs. What do you store?","২০ customer, ২০ রকম কাজ। কী জমা রাখবেন?","One big model and 20 small LoRA files.","একটি বড় model আর ২০টি ছোট LoRA file।",f("lora.py")],
["Step 13: teach it what people like (DPO) · ধাপ ১৩: মানুষ কী পছন্দ করে শেখান (DPO)","Give pairs: this answer is better, that one is worse. The model raises the chance of the good one and lowers the other. A frozen copy keeps it from going crazy. Chat models learn to be polite and safe this way.","জোড়া দিন: এই উত্তর ভালো, ওইটি খারাপ। Model ভালোটির সম্ভাবনা বাড়ায়, অন্যটির কমায়। একটি স্থির কপি তাকে বেশি দূরে যেতে দেয় না। Chat model এভাবেই ভদ্র ও নিরাপদ হতে শেখে।","You do not write the whole recipe. You taste two curries and point: this one.","পুরো রেসিপি লেখেন না। দুই তরকারি চেখে দেখান: এইটি।",r`import copy, random, torch, torch.nn.functional as F
import corpus
from use import load
from check import same
def pairs(tok, rng, n=16):                                 # same start, two endings. People prefer the happy one
    good, bad = [], []
    for _ in range(n):
        seed = rng.random(); s = corpus.story(random.Random(seed), happy=True); t = corpus.story(random.Random(seed), happy=False)
        p = tok.encode(s["start"]); good.append((p, tok.encode(" " + s["end"]) + [tok.end])); bad.append((p, tok.encode(" " + t["end"]) + [tok.end]))
    return good + bad
def chance(m, tok, rows):                                  # log chance of each ending
    long = max(len(p) + len(a) for p, a in rows); x = torch.full((len(rows), long), tok.end); use = torch.zeros(len(rows), long - 1)
    for i, (p, a) in enumerate(rows): x[i, :len(p + a)] = torch.tensor(p + a); use[i, len(p) - 1:len(p + a) - 1] = 1
    log = m(x[:, :-1]).log_softmax(-1).gather(-1, x[:, 1:, None])[..., 0]
    return (log * use).sum(1).chunk(2)
def happy(tok, m):
    torch.manual_seed(1); new = ["One" + tok.decode(m.write(tok.encode("One"), 90, end=tok.end)) for _ in range(150)]
    return sum("happy" in s or "laughed" in s for s in new) / 150, sum(map(same, new)) / 150, new[0]

if __name__ == "__main__":
    torch.manual_seed(0); tok, m = load(); frozen = copy.deepcopy(m); rng = random.Random(0)
    h, ok, _ = happy(tok, m); print(f"Before: {h:.0%} happy endings, {ok:.0%} make sense")
    opt = torch.optim.AdamW(m.parameters(), lr=1e-5)      # very small steps: 5e-5 broke the language
    for step in range(40):
        rows = pairs(tok, rng); good, bad = chance(m, tok, rows)
        with torch.no_grad(): good0, bad0 = chance(frozen, tok, rows)
        loss = -F.logsigmoid(0.1 * ((good - good0) - (bad - bad0))).mean()       # the whole idea of DPO
        opt.zero_grad(); loss.backward(); opt.step()
    h, ok, s = happy(tok, m); print(f"After:  {h:.0%} happy endings, {ok:.0%} make sense\n{s}")`,"Too many steps. The model then writes only what gets a prize and forgets good language. Always check both numbers.","বেশি ধাপ দেওয়া। Model তখন শুধু পুরস্কারের কথা লেখে, ভালো ভাষা ভুলে যায়। দুটি সংখ্যাই দেখুন।","SFT or DPO: when which?","SFT না DPO, কখন কোনটি?","SFT when you can write the right answer. DPO when it is easier to say which of two is better.","ঠিক উত্তর লিখতে পারলে SFT। দুটির কোনটি ভালো বলা সহজ হলে DPO।",f("dpo.py")],
["Make it fast: the KV cache · দ্রুত করা: KV cache","To write token 100 the model reads the first 99 again. That is waste. Keep the old keys and values in memory and work only on the new token. Every chat service does this.","১০০ নম্বর token লিখতে model আবার প্রথম ৯৯টি পড়ে। এটি অপচয়। পুরোনো key ও value memory-তে রেখে শুধু নতুন token নিয়ে কাজ করুন। সব chat service এটি করে।","Do not read the whole book again for each new line. Keep your notes.","প্রতি নতুন লাইনে পুরো বই আবার পড়বেন না। নোট রাখুন।",r`import time, torch, torch.nn.functional as F
from use import load
tok, m = load()

@torch.no_grad()
def step(ids, place, memory):                              # only the new tokens go in
    x = m.token(ids) + m.place(torch.arange(place, place + ids.shape[1]))
    for n, b in enumerate(m.blocks):
        a = b.attention; B, T, C = x.shape
        q, k, v = (t.view(B, T, a.heads, -1).transpose(1, 2) for t in a.qkv(b.norm1(x)).split(C, -1))
        if memory[n]: k, v = torch.cat([memory[n][0], k], 2), torch.cat([memory[n][1], v], 2)
        memory[n] = (k, v)
        y = F.scaled_dot_product_attention(q, k, v, is_causal=T > 1)
        x = x + a.out(y.transpose(1, 2).reshape(B, T, C)); x = x + b.think(b.norm2(x))
    return m.head(m.norm(x))[0, -1]

start = tok.encode("One day"); more = 110
t = time.time(); slow = m.write(start, more, heat=0); slow_time = time.time() - t
t = time.time(); memory = [None] * len(m.blocks); fast, new, place = [], start, 0
for _ in range(more):
    score = step(torch.tensor([new]), place, memory); place += len(new)
    new = [int(score.argmax())]; fast += new
fast_time = time.time() - t
print("Same text:", fast == slow)
print(f"Without cache {more / slow_time:,.0f} tokens a second, with cache {more / fast_time:,.0f}")
size = sum(t.numel() * 4 for kv in memory for t in kv)
print(f"Price: {size / 1024:,.0f} KB of memory for one chat of {place} tokens")`,"Forgetting that each chat needs its own memory. Many long chats fill the GPU, not the model.","প্রতিটি chat-এর নিজের memory লাগে তা ভুলে যাওয়া। GPU ভরে লম্বা chat-এ, model-এ নয়।","Why is the first word of an answer slow and the rest quick?","উত্তরের প্রথম শব্দ ধীর, বাকিগুলো দ্রুত কেন?","First it must read your whole question. After that it adds one token at a time.","আগে পুরো প্রশ্ন পড়তে হয়। তারপর একটি করে token যোগ হয়।",f()],
["Make it small: quantization · ছোট করা: quantization","Each number takes 4 bytes. Round it to 1 byte or half a byte. The file gets 4 to 8 times smaller and the model gets only a little worse. That is how a big model fits on a phone.","প্রতিটি সংখ্যা ৪ byte নেয়। ১ বা আধা byte-এ round করুন। File ৪ থেকে ৮ গুণ ছোট হয়, model সামান্যই খারাপ হয়। এভাবেই বড় model phone-এ ধরে।","Write 3.1 and not 3.14159. For most work it is enough.","3.14159 নয়, 3.1 লিখুন। বেশির ভাগ কাজে যথেষ্ট।",r`import copy, torch
from use import load
from sft import example, score
tok, m = load("chat.pt")

def shrink(m, bits):
    m = copy.deepcopy(m); big = 2 ** (bits - 1) - 1; size = 0
    for p in m.parameters():
        if p.dim() == 2:
            step = p.data.abs().amax(1, keepdim=True) / big              # one ruler for each row
            p.data = (p.data / step).round().clamp(-big, big) * step     # whole numbers only, then back
            size += p.numel() * bits / 8 + len(p) * 4
        else: size += p.numel() * 4
    return m, size
print(f"32 bits  {sum(p.numel() * 4 for p in m.parameters()) / 1024:>6,.0f} KB   right answers {score(tok, m, example):.0%}")
for bits in (8, 4, 3, 2):
    small, size = shrink(m, bits)
    print(f"{bits:>2} bits  {size / 1024:>6,.0f} KB   right answers {score(tok, small, example):.0%}")`,"Going to 2 bits without a test. There is a point where the model breaks.","Test ছাড়া ২ bit-এ নামা। একটি জায়গায় গিয়ে model ভেঙে যায়।","How much memory does a 7-billion model need at 4 bits?","৭ বিলিয়নের model ৪ bit-এ কত memory নেয়?","About 7 × half a byte = 3.5 GB, plus the memory of the chat.","প্রায় ৭ × আধা byte = ৩.৫ GB, সাথে chat-এর memory।",f()],
["From this toy to a big model · এই খেলনা থেকে বড় model","The parts are the same, but modern models change some: RoPE turns the numbers to show the place, RMSNorm is a simpler norm, SwiGLU is a better small network. Then comes a lot of text and money.","অংশ একই, তবে আধুনিক model কিছু বদলায়: RoPE সংখ্যা ঘুরিয়ে জায়গা বোঝায়, RMSNorm সহজ norm, SwiGLU ভালো ছোট network। তারপর লাগে প্রচুর লেখা ও টাকা।","A bicycle and a truck both have wheels. The truck needs roads, fuel and a team.","সাইকেল ও truck দুটিরই চাকা আছে। Truck-এর লাগে রাস্তা, তেল ও দল।",r`import torch
# RoPE: turn each pair of numbers by an angle that grows with the place
def rope(x, place):
    half = x.shape[-1] // 2; speed = 10000 ** (-torch.arange(half) / half); angle = place * speed
    a, b = x[..., :half], x[..., half:]
    return torch.cat([a * angle.cos() - b * angle.sin(), a * angle.sin() + b * angle.cos()], -1)
torch.manual_seed(0); q, k = torch.randn(32), torch.randn(32)
print("Match of two words 3 places apart, at place 5 and at place 500:",
      round(float(rope(q, 8) @ rope(k, 5)), 3), round(float(rope(q, 503) @ rope(k, 500)), 3), "-> only the distance counts")

def plan(name, layers, size, vocab, heads_kv=1.0, wide=8 / 3):
    n = vocab * size + layers * (size * size * (2 + 2 * heads_kv) + 3 * size * size * wide)
    tokens = 20 * n                                       # an old rule: 20 tokens of text for each number
    work = 6 * n * tokens                                 # sums needed: 6 x numbers x tokens
    hours = work / (1e15 * 0.4) / 3600                    # a GPU with 1,000,000 billion sums a second, 40% used
    print(f"{name:<12}{n / 1e6:>10,.0f} M numbers {tokens / 1e9:>9,.2f} B tokens {n * 2 / 1e9:>7.1f} GB {hours:>12,.1f} GPU hours")
plan("ours", 4, 128, 688, wide=8 / 3)
plan("small", 12, 768, 50_000)
plan("7 billion", 32, 4096, 32_000)
plan("70 billion", 80, 8192, 128_000, heads_kv=1 / 8, wide=3.5)
print("So companies pre-train once, and you fine-tune.")`,"Planning to pre-train your own big model. Take an open one and fine-tune it.","নিজের বড় model pre-train করার পরিকল্পনা। খোলা একটি নিয়ে fine-tune করুন।","When does it make sense to pre-train a small model?","ছোট model pre-train করা কখন যুক্তিসঙ্গত?","For learning, and for unusual data such as machine signals or DNA, where no open model exists.","শেখার জন্য, আর অদ্ভুত data-র জন্য, যেমন machine-এর signal বা DNA, যার খোলা model নেই।",{noTry:true}],
  ],
  job: [
["Do you need fine-tuning at all? · Fine-tuning কি আদৌ লাগবে?","Fine-tuning teaches a way of working, not fresh facts. Try the cheap steps first. Many projects never need it.","Fine-tuning কাজের ধরন শেখায়, নতুন তথ্য নয়। আগে সস্তা ধাপ দেখুন। অনেক project-এ কখনো লাগেই না।","Before you change the cook, try a clearer order.","রাঁধুনি বদলানোর আগে পরিষ্কার করে order দিন।",r`The problem                                  Try this
It does not know our new prices              RAG: give it the text
The answer has the wrong shape               better prompt + JSON schema
It is good, but too slow or too costly       fine-tune a small model on good answers
It must always sound like our bank           fine-tune (SFT, LoRA)
It must sort 50,000 emails a day             fine-tune a small model
It says things people do not like            DPO with pairs from real users

DATA: quality beats number
  50-200      good examples show if the idea works
  500-5,000   are normal for one job
  Keep 10-20% hidden. Take them out FIRST, before you look at anything
  Remove doubles, private data and wrong answers. Read 100 of them yourself

RECIPE for LoRA on an open model
  rank 8-32 · learning rate about 0.0002 · 1 to 3 rounds · same chat format as the model
  Look at: hidden score, old skills still ok, real users
Before you start: does the licence of the model allow your use?`,"Fine-tuning to add facts. The model then says wrong things with a sure voice.","তথ্য ঢোকাতে fine-tuning। Model তখন নিশ্চিত গলায় ভুল বলে।","The price list changes every week. Fine-tune or RAG?","দামের তালিকা প্রতি সপ্তাহে বদলায়। Fine-tune না RAG?","RAG. Change the document, not the model.","RAG। Document বদলান, model নয়।",text],
["Fine-tune a real open model · আসল খোলা model fine-tune","Now the same steps on SmolLM2, a real model with 135 million numbers. Job: sort bank messages into a team. We use LoRA from the peft library and measure before and after on hidden messages.","এবার একই ধাপ SmolLM2-তে, ১৩ কোটি ৫০ লাখ সংখ্যার আসল model। কাজ: bank-এর message ঠিক দলে পাঠানো। peft library-র LoRA নিই, আর লুকানো message-এ আগে ও পরে মাপি।","You learned to ride a small cycle. Now take the real motorbike, slowly.","ছোট সাইকেল চালানো শিখেছেন। এবার আসল motorbike, আস্তে।",r`import random, time, torch
from peft import LoraConfig, get_peft_model
from transformers import AutoModelForCausalLM, AutoTokenizer
from transformers.utils import logging; logging.disable_progress_bar(); logging.set_verbosity_error()
NAME = "HuggingFaceTB/SmolLM2-135M-Instruct"                # change this line to use a bigger model
tok = AutoTokenizer.from_pretrained(NAME); model = AutoModelForCausalLM.from_pretrained(NAME, dtype=torch.float32)

TEAMS = {"cards": ["my card is {x}", "the machine kept my card and it is {x}", "I need a new debit card, mine is {x}", "card payment {x} at the shop"],
         "loans": ["how do I get a {y} loan", "my {y} loan payment is too high", "papers for a {y} loan", "can I close my {y} loan early"],
         "login": ["I cannot open the app, {z}", "the site says {z}", "{z} when I sign in", "no code comes to my phone, {z}"],
         "money": ["I sent {n} taka to a wrong account", "{n} taka is missing from my account", "my transfer of {n} taka did not arrive", "you took a fee of {n} taka twice"]}
FILL = {"x": ["lost", "stolen", "broken", "blocked", "refused", "not working"], "y": ["home", "car", "student", "small business", "farm"],
        "z": ["wrong password", "account locked", "error 403", "it logs me out", "PIN not accepted"], "n": ["500", "1,200", "20,000", "75", "9,999"]}
START, END = ["", "Hello, ", "Please help: ", "Hi, ", "Urgent! ", "Dear sir, "], ["", ".", " since yesterday.", " again.", ". What now?", ". Thank you"]
def make(rng, which):                                       # hidden texts use sentences that are never in training
    team = rng.choice(list(TEAMS)); s = rng.choice(TEAMS[team][which])
    for k, v in FILL.items(): s = s.replace("{" + k + "}", rng.choice(v))
    return rng.choice(START) + s + rng.choice(END), team
rng = random.Random(1); train = [make(rng, slice(0, 3)) for _ in range(320)]; hidden = [make(rng, slice(3, 4)) for _ in range(80)]

def ask(text): return tok.apply_chat_template([{"role": "system", "content": "Sort the message. Answer with one word: cards, loans, login or money."},
                                               {"role": "user", "content": text}], tokenize=False, add_generation_prompt=True)
@torch.no_grad()
def right():
    model.eval(); ok = 0
    for text, team in hidden:
        x = tok(ask(text), return_tensors="pt"); y = model.generate(**x, max_new_tokens=4, do_sample=False, pad_token_id=tok.eos_token_id)
        ok += tok.decode(y[0, x["input_ids"].shape[1]:], skip_special_tokens=True).strip().lower() == team
    return ok / len(hidden)
def say(text):
    x = tok(ask(text), return_tensors="pt"); y = model.generate(**x, max_new_tokens=12, do_sample=False, pad_token_id=tok.eos_token_id)
    return repr(tok.decode(y[0, x["input_ids"].shape[1]:], skip_special_tokens=True))
print("Before it says:", say(hidden[0][0]))
print(f"Before: {right():.0%} right on {len(hidden)} hidden messages")

model = get_peft_model(model, LoraConfig(r=8, lora_alpha=16, target_modules=["q_proj", "v_proj"], task_type="CAUSAL_LM"))
n, total = model.get_nb_trainable_parameters(); print(f"Training {n:,} of {total:,} numbers ({n / total:.2%})")
opt = torch.optim.AdamW((p for p in model.parameters() if p.requires_grad), lr=5e-4); start = time.time(); model.train(); torch.manual_seed(0)
for step in range(80):
    rows = [(tok(ask(t))["input_ids"], tok(a + tok.eos_token)["input_ids"]) for t, a in random.sample(train, 8)]
    long = max(len(p + a) for p, a in rows); x = torch.full((8, long), tok.eos_token_id); y = torch.full((8, long), -100); seen = torch.zeros(8, long, dtype=torch.long)
    for i, (p, a) in enumerate(rows): x[i, :len(p + a)] = torch.tensor(p + a); y[i, len(p):len(p + a)] = torch.tensor(a); seen[i, :len(p + a)] = 1
    loss = model(input_ids=x, attention_mask=seen, labels=y).loss
    loss.backward(); opt.step(); opt.zero_grad()
    if step % 20 == 0 or step == 79: print(f"  step {step:>2}  loss {loss.item():.3f}")
print(f"After:  {right():.0%} right   ({(time.time() - start) / 60:.0f} minutes on 2 CPU cores)")
print("Now it says:", say(hidden[0][0]), "for", repr(hidden[0][0]))
model.save_pretrained("bank-lora")
import os; print(f"Saved bank-lora: {sum(os.path.getsize('bank-lora/' + f) for f in os.listdir('bank-lora')) / 1e6:.1f} MB, the big model stays as it was")`,"Testing on sentences that look like the training ones. The score is then too good to be true.","Training-এর মতো বাক্যেই test করা। তখন নম্বর অবিশ্বাস্য রকম ভালো হয়।","How do you use a bigger model with this file?","এই file-এ বড় model কীভাবে নেবেন?","Change NAME, load it in 4 bits (QLoRA) and run it on a GPU, for example in Colab or Kaggle.","NAME বদলান, ৪ bit-এ load করুন (QLoRA), আর GPU-তে চালান, যেমন Colab বা Kaggle-এ।",f("real.py")],
["Project: your own LLM as a web service · Project: নিজের LLM, web service হিসেবে","Put everything together. Your own model answers questions about a story, writes a new story, and switches on the LoRA only for the mood question. The API has limits, a health page and tests.","সব একসাথে করুন। আপনার নিজের model গল্পের প্রশ্নের উত্তর দেয়, নতুন গল্প লেখে, আর শুধু mood-এর প্রশ্নে LoRA চালু করে। API-তে সীমা, health পাতা ও test আছে।","You made the engine, the wheels and the seats. Now the car goes out of the garage.","Engine, চাকা, আসন সব নিজে বানালেন। এবার গাড়ি garage থেকে বের হয়।",r`import random, threading, time, torch
from fastapi import FastAPI
from fastapi.testclient import TestClient
from pydantic import BaseModel, Field
import corpus
from lora import add_lora
from sft import ASK
from use import load

tok, writer = load("base.pt"); _, chat = load("chat.pt")
add_lora(chat); chat.load_state_dict(torch.load("mood.pt"), strict=False)
MOOD, app, one = "How does it end?", FastAPI(title="My own LLM"), threading.Lock()
class Question(BaseModel): story: str = Field(max_length=400); question: str
class Start(BaseModel): start: str = Field(min_length=1, max_length=60); heat: float = Field(0.8, ge=0, le=1.5)

@app.get("/health")
def health(): return {"ok": True, "numbers": sum(p.numel() for p in chat.parameters()), "tokens": tok.size}
@app.post("/ask")
def ask(q: Question):
    if q.question not in [*ASK, MOOD]: return {"answer": None, "I can answer": [*ASK, MOOD]}      # say what you cannot do
    with one:                                                           # one at a time: the LoRA switch is shared
        for b in chat.blocks: b.attention.qkv.on = b.attention.out.on = q.question == MOOD
        ids = tok.encode(f"{q.story}\nQuestion: {q.question}\nAnswer:")
        if len(ids) > 120: return {"answer": None, "why": "The story is too long for this small model"}
        return {"answer": tok.decode(chat.write(ids, 6, heat=0, end=tok.end)).strip()}
@app.post("/write")
def write(s: Start): return {"story": s.start + tok.decode(writer.write(tok.encode(s.start), 90, s.heat, end=tok.end))}

if __name__ == "__main__":                                              # real server:  uvicorn app:app
    web = TestClient(app); torch.manual_seed(4)
    print(web.get("/health").json())
    story = web.post("/write", json={"start": "One evening Tuli"}).json()["story"]; print("It writes:", story)
    for q in [*ASK, MOOD, "What is 2 + 2?"]: print(f"  {q:<22}", web.post("/ask", json={"story": story, "question": q}).json())
    print("Too much heat:", web.post("/write", json={"start": "One", "heat": 9}).status_code)

    rng, ok, start = random.Random(77), 0, time.time()                  # release only if this is good
    for _ in range(100):
        s = corpus.story(rng); q, k = rng.choice([*ASK.items(), (MOOD, "happy")]); want = s[k] if k != "happy" else "happy" if s["happy"] else "sad"
        ok += web.post("/ask", json={"story": s["text"], "question": q}).json()["answer"] == want
    print(f"100 new stories: {ok} right, {(time.time() - start) * 10:.0f} ms each ->", "RELEASE" if ok >= 95 else "NOT YET")`,"Saying 'I built ChatGPT'. Say what it is: a small model that you understand from the first byte to the last answer.","বলা 'আমি ChatGPT বানিয়েছি'। যা সত্যি তাই বলুন: ছোট model, যার প্রথম byte থেকে শেষ উত্তর পর্যন্ত আপনি বোঝেন।","How would you make it better?","আরও ভালো করবেন কীভাবে?","More kinds of text first, then a longer context, then a bigger model. Measure after each change.","আগে নানা রকম লেখা, তারপর লম্বা context, তারপর বড় model। প্রতি বদলের পর মাপুন।",f("app.py",{note:["For your CV: built a GPT-style language model from scratch in PyTorch (BPE tokenizer, attention, training), fine-tuned it with SFT, LoRA and DPO, and served it with an API and tests.","CV-তে লিখুন: PyTorch-এ শূন্য থেকে GPT-ধরনের language model (BPE tokenizer, attention, training), SFT, LoRA ও DPO দিয়ে fine-tune, API ও test-সহ চালু।"]})],
["Interview questions · ইন্টারভিউ প্রশ্ন","If you can answer these with your own project in mind, you know more than most people who only call an API.","নিজের project মাথায় রেখে এগুলোর উত্তর দিতে পারলে, শুধু API ডাকেন এমন বেশির ভাগ মানুষের চেয়ে আপনি বেশি জানেন।","A driver who has also opened the engine.","যে চালক engine-ও খুলে দেখেছেন।",r`What does an LLM predict?              The next token, again and again
Why BPE and not words?                 Any word works, and common words stay short
Query, key, value?                     What I look for / my label / what I tell
Why the mask?                          In training the answer stands on the right side
Why many heads?                        One finds the name, another the grammar
Why residual and norm?                 Deep models can then learn at all
Loss 6.5 at the start: is it fine?     Yes, log of the dictionary size
Loss goes down, hidden loss goes up?   Overfitting: more text, smaller model, stop earlier
Temperature 0?                         Always the best guess
Full fine-tuning or LoRA?              All numbers / two thin tables beside a frozen model
SFT or DPO?                            Copy good answers / prefer the better of two
Why does it make things up?            It is trained to sound right, not to know
What is a KV cache?                    Old keys and values, so only the new token is worked on
8-bit against 32-bit?                  4 times smaller, almost the same answers
When not to fine-tune?                 For fresh facts. Use RAG`,"Learning the words without running the code. They ask: 'what was your loss?'","Code না চালিয়ে শুধু শব্দ মুখস্থ করা। তাঁরা জিজ্ঞাসা করেন: 'আপনার loss কত ছিল?'","What was hard in your project? Prepare one true story.","আপনার project-এ কী কঠিন ছিল? একটি সত্যি গল্প তৈরি রাখুন।","For example: with a big learning rate DPO broke the language. You saw it because you measured two numbers.","যেমন: বড় learning rate-এ DPO ভাষা নষ্ট করেছিল। দুটি সংখ্যা মেপেছিলেন বলেই ধরা পড়ে।",text],
  ],
};
