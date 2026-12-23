const r = String.raw;
export default {
  basic: [
["What is a neuron? · Neuron কী","A neuron multiplies each input by a weight, adds them up with a bias, and passes the sum through a simple function.","Neuron প্রতি input-কে ওজন দিয়ে গুণ করে, bias-সহ যোগ করে, তারপর একটি সহজ function-এ দেয়।","You choose a restaurant: taste counts a lot, distance a little. Add the points, then decide.","Restaurant বাছছেন: স্বাদের গুরুত্ব বেশি, দূরত্বের কম। নম্বর যোগ করে সিদ্ধান্ত নেন।",r`import numpy as np

def neuron(inputs, weights, bias):
    total = np.dot(inputs, weights) + bias
    return 1 / (1 + np.exp(-total))     # sigmoid: 0 to 1

taste, near = 0.9, 0.2
print(round(neuron([taste, near], [4, 1], -2), 3))
print(round(neuron([0.1, 1.0], [4, 1], -2), 3))`,"Thinking it works like a real brain cell. It is only simple maths.","আসল মস্তিষ্কের কোষের মতো ভাবা। এটি শুধু সহজ অঙ্ক।","What does the network learn?","Network কী শেখে?","The weights and the biases.","Weight ও bias।"],
["Tensors · Tensor","A tensor is a box of numbers: one number, a list, a table, or more. PyTorch works with tensors.","Tensor হলো সংখ্যার বাক্স: একটি সংখ্যা, তালিকা, table বা আরও বড়। PyTorch tensor নিয়ে কাজ করে।","One egg, a row of eggs, a tray, a stack of trays.","একটি ডিম, এক সারি, এক ট্রে, ট্রের গাদা।",r`import torch

one = torch.tensor(5.0)
row = torch.tensor([1.0, 2.0, 3.0])
table = torch.ones(2, 3)
images = torch.zeros(8, 3, 28, 28)   # 8 colour pictures

print(one.shape, row.shape, table.shape, images.shape)
print(table @ row)
print(images.flatten(1).shape)`,"Shape errors. Print x.shape whenever you are lost.","Shape-এর error। আটকে গেলে x.shape print করুন।","What does the 8 mean in (8, 3, 28, 28)?","(8, 3, 28, 28)-এ 8 মানে কী?","Eight pictures in one batch.","এক batch-এ আটটি ছবি।"],
["Gradient descent · Gradient descent","Take small steps downhill until the error is small. The gradient shows which way is up, so you go the other way.","ভুল ছোট না হওয়া পর্যন্ত ঢালু পথে ছোট পা ফেলুন। Gradient উপরের দিক দেখায়, আপনি উল্টো দিকে যান।","You walk down a foggy hill by feeling the slope under your feet.","কুয়াশায় পায়ের নিচের ঢাল বুঝে পাহাড় থেকে নামেন।",r`w = 0.0
rate = 0.1
for step in range(1, 26):
    error = (w - 3) ** 2
    slope = 2 * (w - 3)
    w -= rate * slope
    if step in (1, 5, 25):
        print("step", step, "w", round(w, 3), "error", round(error, 3))

w = 0.0
for _ in range(5):
    w -= 1.1 * 2 * (w - 3)      # steps far too big
print("too fast:", round(w, 2))`,"A learning rate that is too big. The error jumps up instead of going down.","Learning rate বেশি বড়। ভুল কমার বদলে লাফিয়ে বাড়ে।","What if the rate is tiny?","Rate খুব ছোট হলে?","It works, but very slowly.","কাজ করে, তবে খুব ধীরে।"],
["Autograd · Autograd","PyTorch finds the slopes for you. Call backward() and look at .grad.","PyTorch নিজেই ঢাল বের করে। backward() ডেকে .grad দেখুন।","The bill goes back through the kitchen, and each cook learns how much he added to it.","Bill রান্নাঘরে ফেরত যায়, প্রতিটি রাঁধুনি জানেন তাঁর কারণে কত বেড়েছে।",r`import torch

w = torch.tensor(2.0, requires_grad=True)
b = torch.tensor(1.0, requires_grad=True)
x, real = 3.0, 10.0

guess = w * x + b
loss = (guess - real) ** 2
loss.backward()

print("guess", guess.item(), "loss", loss.item())
print("slope for w", w.grad.item())
print("slope for b", b.grad.item())`,"Not clearing the old slopes. They add up, so call zero_grad() each step.","পুরোনো ঢাল না মোছা। জমতে থাকে, তাই প্রতি ধাপে zero_grad() দিন।","The slope for w is negative. Should w go up or down?","w-এর ঢাল ঋণাত্মক। w বাড়বে না কমবে?","Up.","বাড়বে।"],
["Your first training loop · প্রথম training loop","Every training loop has four steps: guess, measure the loss, find the slopes, and take a step.","প্রতিটি training loop-এ চার ধাপ: অনুমান, ভুল মাপা, ঢাল বের করা, এক পা এগোনো।","Throw a dart, see where it lands, think, adjust your hand, and throw again.","Dart ছুড়ুন, কোথায় লাগল দেখুন, ভাবুন, হাত ঠিক করে আবার ছুড়ুন।",r`import torch
from torch import nn
torch.manual_seed(0)

x = torch.arange(0, 10, dtype=torch.float32).unsqueeze(1) / 10
y = 4 * x + 1

model = nn.Linear(1, 1)
opt = torch.optim.SGD(model.parameters(), lr=0.5)
for epoch in range(301):
    guess = model(x)
    loss = nn.functional.mse_loss(guess, y)
    opt.zero_grad()
    loss.backward()
    opt.step()
    if epoch % 100 == 0:
        print(epoch, round(loss.item(), 5))
print("w", round(model.weight.item(), 2), "b", round(model.bias.item(), 2))`,"Forgetting opt.step(). The slopes are found but nothing changes.","opt.step() ভুলে যাওয়া। ঢাল বের হয়, কিন্তু কিছু বদলায় না।","What is an epoch?","Epoch কী?","One full pass over the training data.","পুরো training data একবার দেখা।"],
  ],
  mid: [
["Activations · Activation function","Without an activation, many layers act like one straight line. ReLU keeps positive numbers and turns negatives into 0.","Activation ছাড়া অনেক layer-ও এক সোজা রেখার মতো। ReLU ধনাত্মক রাখে, ঋণাত্মককে 0 করে।","Folding paper lets you make a bird. Flat sheets on top of each other are still flat.","কাগজ ভাঁজ করলে পাখি হয়। সমান কাগজ একটির উপর একটি রাখলে সমানই থাকে।",r`import torch

x = torch.tensor([-2.0, -0.5, 0.0, 1.0, 3.0])
print("ReLU   ", torch.relu(x))
print("Sigmoid", torch.sigmoid(x).round(decimals=2))
print("Tanh   ", torch.tanh(x).round(decimals=2))

scores = torch.tensor([2.0, 1.0, 0.1])
print("Softmax", torch.softmax(scores, 0).round(decimals=2))`,"Using sigmoid in every hidden layer. Learning becomes slow; use ReLU or GELU.","সব hidden layer-এ sigmoid দেওয়া। শেখা ধীর হয়, ReLU বা GELU নিন।","What do softmax numbers add up to?","Softmax-এর সংখ্যাগুলোর যোগফল কত?","1","1"],
["A network with hidden layers · Hidden layer","Layers in the middle let the network learn bent shapes. XOR cannot be solved with one straight line.","মাঝের layer থাকলে network বাঁকা আকার শেখে। XOR এক সোজা রেখায় সমাধান হয় না।","One worker cuts, another folds, another glues. Together they make a box.","একজন কাটে, একজন ভাঁজ করে, একজন আঠা দেয়। একসাথে বাক্স হয়।",r`import torch
from torch import nn
torch.manual_seed(1)

X = torch.tensor([[0., 0.], [0., 1.], [1., 0.], [1., 1.]])
y = torch.tensor([[0.], [1.], [1.], [0.]])

model = nn.Sequential(nn.Linear(2, 8), nn.Tanh(), nn.Linear(8, 1))
opt = torch.optim.Adam(model.parameters(), lr=0.05)
for _ in range(500):
    loss = nn.functional.binary_cross_entropy_with_logits(model(X), y)
    opt.zero_grad(); loss.backward(); opt.step()

print((torch.sigmoid(model(X)) > 0.5).int().ravel().tolist())
print("numbers to learn:", sum(p.numel() for p in model.parameters()))`,"Adding a sigmoid to the model and also using the 'with_logits' loss.","Model-এ sigmoid দিয়ে আবার 'with_logits' loss দেওয়া।","Why 33 numbers?","33টি সংখ্যা কেন?","2x8 + 8 in the first layer, 8 + 1 in the second.","প্রথম layer-এ 2x8 + 8, দ্বিতীয়টিতে 8 + 1।"],
["Loss functions · Loss function","The loss says how wrong the model is. Use MSE for numbers and cross-entropy for classes.","Loss বলে model কতটা ভুল। সংখ্যার জন্য MSE, class-এর জন্য cross-entropy।","The teacher's red pen: a small mistake costs little, a confident wrong answer costs a lot.","শিক্ষকের লাল কলম: ছোট ভুলে কম কাটে, জোর দিয়ে ভুল বললে বেশি।",r`import torch
from torch.nn import functional as F

right = torch.tensor([0])                     # the true class is 0
sure_and_right = torch.tensor([[4.0, 0.0, 0.0]])
not_sure = torch.tensor([[0.5, 0.4, 0.3]])
sure_and_wrong = torch.tensor([[0.0, 4.0, 0.0]])

for name, s in [("sure and right", sure_and_right), ("not sure", not_sure),
                ("sure and wrong", sure_and_wrong)]:
    print(f"{name:<16}", round(F.cross_entropy(s, right).item(), 3))`,"Putting softmax before cross_entropy. PyTorch does it inside.","cross_entropy-র আগে softmax দেওয়া। PyTorch ভেতরেই করে।","What shape does the target have?","Target-এর shape কেমন?","Class numbers: one for each row.","Class-এর নম্বর: প্রতি সারিতে একটি।"],
["Batches and DataLoader · Batch","Do not feed all the data at once. Give small batches and shuffle them each epoch.","সব data একবারে দেবেন না। ছোট batch দিন, প্রতি epoch-এ এলোমেলো করুন।","You eat a plate of rice in bites, not in one go.","এক প্লেট ভাত একবারে নয়, লোকমা করে খান।",r`import torch
from torch.utils.data import DataLoader, TensorDataset
torch.manual_seed(0)

X = torch.randn(100, 4)
y = (X.sum(1) > 0).long()
loader = DataLoader(TensorDataset(X, y), batch_size=32, shuffle=True)

for i, (xb, yb) in enumerate(loader):
    print("batch", i, xb.shape, yb.shape)
print("steps in one epoch:", len(loader))`,"Shuffling the test data for no reason, or not shuffling the training data.","অকারণে test data shuffle করা, বা training data shuffle না করা।","Memory is full. What do you change?","Memory ভরে গেছে। কী বদলাবেন?","Use a smaller batch.","Batch ছোট করুন।"],
["Train, validate, repeat · পুরো training","After each epoch, check on validation data. Use model.train() to learn and model.eval() to check.","প্রতি epoch শেষে validation data-য় দেখুন। শেখার সময় model.train(), দেখার সময় model.eval()।","Practice match on weekdays, and a real check on Friday.","সপ্তাহে অনুশীলন, শুক্রবারে আসল যাচাই।",r`import torch
from torch import nn
from sklearn.datasets import load_digits
from sklearn.model_selection import train_test_split
torch.manual_seed(0)

X, y = load_digits(return_X_y=True)
Xt, Xv, yt, yv = train_test_split(torch.tensor(X / 16, dtype=torch.float32),
                                  torch.tensor(y), random_state=0)
model = nn.Sequential(nn.Linear(64, 64), nn.ReLU(), nn.Linear(64, 10))
opt = torch.optim.Adam(model.parameters(), lr=0.01)

for epoch in range(1, 31):
    model.train()
    for idx in torch.randperm(len(Xt)).split(64):
        loss = nn.functional.cross_entropy(model(Xt[idx]), yt[idx])
        opt.zero_grad(); loss.backward(); opt.step()
    if epoch % 10 == 0:
        model.eval()
        with torch.no_grad():
            good = (model(Xv).argmax(1) == yv).float().mean().item()
        print("epoch", epoch, "| validation accuracy", round(good, 2))`,"Forgetting model.eval(). Dropout stays on and the score is wrong.","model.eval() ভুলে যাওয়া। Dropout চালু থাকে, score ভুল আসে।","What does torch.no_grad() save?","torch.no_grad() কী বাঁচায়?","Memory and time.","Memory ও সময়।"],
["Dropout and weight decay · Overfitting কমানো","Dropout switches off random neurons while training. Weight decay keeps the weights small. Both fight memorising.","Dropout training-এ কিছু neuron এলোমেলো বন্ধ রাখে। Weight decay ওজন ছোট রাখে। দুটোই মুখস্থ করা কমায়।","If a random player is absent each day, the whole team learns to play well.","রোজ একজন খেলোয়াড় না এলে পুরো দলই ভালো খেলতে শেখে।",r`import torch
from torch import nn
torch.manual_seed(0)

layer = nn.Dropout(0.5)
x = torch.ones(8)
layer.train()
print("training:", layer(x))
layer.eval()
print("testing :", layer(x))

model = nn.Linear(10, 1)
opt = torch.optim.AdamW(model.parameters(), lr=1e-3, weight_decay=0.01)
print(type(opt).__name__, opt.defaults["weight_decay"])`,"Adding dropout to a model that has not learned yet. First let it fit the data.","যে model এখনো শেখেনি তাতে dropout দেওয়া। আগে data শিখতে দিন।","Why do we see 2 and not 1 while training?","Training-এ 1 না হয়ে 2 কেন?","The rest is scaled up, so the total stays about the same.","বাকিগুলো বাড়ানো হয়, যাতে মোট প্রায় একই থাকে।"],
["Optimizers · Optimizer","The optimizer decides how to step. SGD is simple. Adam gives each weight its own step size and is a good first choice.","Optimizer ঠিক করে কীভাবে এগোবে। SGD সরল। Adam প্রতি ওজনের আলাদা ধাপ রাখে, শুরুর জন্য ভালো।","A heavy ball rolls through small holes; a light one gets stuck.","ভারী বল ছোট গর্ত পেরিয়ে যায়, হালকাটি আটকে যায়।",r`import torch

def run(make):
    p = torch.tensor([5.0, 5.0], requires_grad=True)
    opt = make([p])
    for _ in range(100):
        loss = 10 * p[0] ** 2 + 0.1 * p[1] ** 2     # one steep side, one flat side
        opt.zero_grad(); loss.backward(); opt.step()
    return round(loss.item(), 4)

print("SGD     ", run(lambda p: torch.optim.SGD(p, lr=0.05)))
print("Momentum", run(lambda p: torch.optim.SGD(p, lr=0.05, momentum=0.9)))
print("Adam    ", run(lambda p: torch.optim.Adam(p, lr=0.3)))`,"Using the same learning rate for SGD and Adam. Adam usually needs a smaller one, such as 0.001.","SGD ও Adam-এ একই learning rate। Adam-এ সাধারণত ছোট লাগে, যেমন 0.001।","What is a good first optimizer?","শুরুতে কোন optimizer ভালো?","AdamW","AdamW"],
  ],
  adv: [
["Convolution and CNN · CNN","A small window slides over the picture and looks for one thing, such as an edge. A CNN learns many such windows.","ছোট একটি জানালা ছবির উপর দিয়ে সরে একটি জিনিস খোঁজে, যেমন কিনারা। CNN এমন অনেক জানালা শেখে।","You search a big photo with a magnifying glass, one spot at a time.","বড় ছবি আতশ কাচ দিয়ে একটু একটু করে দেখেন।",r`import torch
from torch import nn

model = nn.Sequential(
    nn.Conv2d(1, 16, 3, padding=1), nn.ReLU(), nn.MaxPool2d(2),
    nn.Conv2d(16, 32, 3, padding=1), nn.ReLU(), nn.MaxPool2d(2),
    nn.Flatten(), nn.Linear(32 * 7 * 7, 10))

x = torch.zeros(1, 1, 28, 28)
for layer in model:
    x = layer(x)
    print(f"{type(layer).__name__:<10}", tuple(x.shape))
print("numbers to learn:", sum(p.numel() for p in model.parameters()))`,"Guessing the size for the Linear layer. Run one fake picture and print the shape.","Linear layer-এর size আন্দাজ করা। একটি নকল ছবি চালিয়ে shape দেখুন।","What does MaxPool2d(2) do?","MaxPool2d(2) কী করে?","It halves the height and the width.","উচ্চতা ও প্রস্থ অর্ধেক করে।"],
["RNN and LSTM · RNN ও LSTM","They read a sequence one step at a time and carry a memory forward. LSTM remembers longer than a plain RNN.","এগুলো ধাপে ধাপে ক্রম পড়ে ও স্মৃতি সামনে নেয়। LSTM সাধারণ RNN-এর চেয়ে বেশি মনে রাখে।","You read a story word by word and keep the hero's name in mind.","গল্প শব্দ ধরে পড়েন, নায়কের নাম মনে রাখেন।",r`import torch
from torch import nn
torch.manual_seed(0)

wave = torch.sin(torch.arange(0, 60, 0.2))
X = wave.unfold(0, 20, 1)[:-1].unsqueeze(-1)   # 20 past values
y = wave[20:].unsqueeze(-1)                      # the next value

class Net(nn.Module):
    def __init__(self):
        super().__init__()
        self.lstm = nn.LSTM(1, 32, batch_first=True)
        self.out = nn.Linear(32, 1)
    def forward(self, x):
        steps, _ = self.lstm(x)
        return self.out(steps[:, -1])

net = Net()
opt = torch.optim.Adam(net.parameters(), lr=0.01)
for epoch in range(1, 151):
    loss = nn.functional.mse_loss(net(X[:200]), y[:200])
    opt.zero_grad(); loss.backward(); opt.step()
    if epoch % 75 == 0:
        print("epoch", epoch, "loss", round(loss.item(), 6))
print("error on new part", round(nn.functional.mse_loss(net(X[200:]), y[200:]).item(), 6))`,"Forgetting batch_first=True and mixing up batch and time.","batch_first=True না দিয়ে batch ও সময় গুলিয়ে ফেলা।","What replaced LSTM for most text work?","লেখার বেশিরভাগ কাজে LSTM-এর জায়গায় কী এসেছে?","Transformers.","Transformer।"],
["Embeddings · Embedding","An embedding gives each word a list of numbers. Words used in the same way get close numbers.","Embedding প্রতি শব্দকে সংখ্যার তালিকা দেয়। একইভাবে ব্যবহার হওয়া শব্দ কাছাকাছি সংখ্যা পায়।","On a map, places with the same food end up in the same street.","মানচিত্রে একই খাবারের দোকানগুলো এক রাস্তায়।",r`import torch
from torch import nn
torch.manual_seed(0)

text = "tea hot . coffee hot . ice cold . juice cold . tea hot . ice cold . coffee hot . juice cold".split()
words = sorted(set(text))
ids = torch.tensor([words.index(w) for w in text])

emb, out = nn.Embedding(len(words), 4), nn.Linear(4, len(words))
opt = torch.optim.Adam([*emb.parameters(), *out.parameters()], lr=0.05)
for _ in range(200):                      # guess the next word
    loss = nn.functional.cross_entropy(out(emb(ids[:-1])), ids[1:])
    opt.zero_grad(); loss.backward(); opt.step()

def close(a, b):
    v = emb.weight.detach()
    return round(torch.cosine_similarity(v[words.index(a)], v[words.index(b)], dim=0).item(), 2)

print("tea - coffee", close("tea", "coffee"))
print("tea - ice   ", close("tea", "ice"))`,"Giving words the numbers 1, 2, 3 as if they had an order.","শব্দকে 1, 2, 3 দেওয়া, যেন ক্রম আছে।","What goes into nn.Embedding?","nn.Embedding-এ কী যায়?","Whole-number word IDs.","শব্দের পূর্ণসংখ্যার ID।"],
["Attention · Attention","Each word looks at all the other words and takes more from the ones that matter.","প্রতি শব্দ বাকি সব শব্দ দেখে, জরুরিগুলো থেকে বেশি নেয়।","In a noisy room, you listen most to the friend who is talking to you.","হইচই ঘরে যে বন্ধু আপনার সাথে কথা বলছে তাকেই বেশি শোনেন।",r`import torch

def attention(q, k, v, mask=None):
    score = q @ k.transpose(-2, -1) / k.shape[-1] ** 0.5
    if mask is not None:
        score = score.masked_fill(mask == 0, float("-inf"))
    weight = torch.softmax(score, dim=-1)
    return weight @ v, weight

torch.manual_seed(0)
x = torch.randn(1, 3, 4)                       # 3 words, 4 numbers each
_, w = attention(x, x, x)
print(w[0].round(decimals=2))

past_only = torch.tril(torch.ones(3, 3))       # do not look at the future
_, w = attention(x, x, x, past_only)
print(w[0].round(decimals=2))`,"Forgetting the mask in a model that writes text. It would copy the answer.","লেখা বানানোর model-এ mask না দেওয়া। উত্তর দেখে নকল করবে।","What does each row add up to?","প্রতি সারির যোগফল কত?","1","1"],
["Transformer · Transformer","A transformer is attention plus a small network, stacked many times. ChatGPT-like models are built from it.","Transformer হলো attention ও ছোট network, অনেকবার একটির উপর একটি। ChatGPT-র মতো model এ দিয়েই তৈরি।","A meeting: first everyone listens to each other, then each one thinks alone. Repeat.","মিটিং: আগে সবাই একে অন্যকে শোনে, তারপর একা ভাবে। আবার করে।",r`import torch
from torch import nn
torch.manual_seed(0)

class TinyTransformer(nn.Module):          # does the list contain the number 7?
    def __init__(self):
        super().__init__()
        self.word = nn.Embedding(10, 32)
        self.place = nn.Embedding(8, 32)
        block = nn.TransformerEncoderLayer(32, 4, 64, dropout=0.0, batch_first=True)
        self.blocks = nn.TransformerEncoder(block, 2)
        self.out = nn.Linear(32, 2)
    def forward(self, x):
        h = self.word(x) + self.place(torch.arange(x.shape[1]))
        return self.out(self.blocks(h).mean(1))

X = torch.randint(0, 10, (1200, 8))
y = (X == 7).any(1).long()
net = TinyTransformer()
opt = torch.optim.AdamW(net.parameters(), lr=2e-3)
for epoch in range(8):
    for idx in torch.randperm(1000).split(50):
        loss = nn.functional.cross_entropy(net(X[idx]), y[idx])
        opt.zero_grad(); loss.backward(); opt.step()
net.eval()
print("accuracy on new lists", (net(X[1000:]).argmax(1) == y[1000:]).float().mean().round(decimals=2).item())`,"Leaving out the position. Without it, 'dog bites man' equals 'man bites dog'.","Position না দেওয়া। তখন 'কুকুর মানুষকে কামড়ায়' আর 'মানুষ কুকুরকে কামড়ায়' একই।","BERT or GPT: which one writes text?","BERT না GPT: কোনটি লেখা বানায়?","GPT. BERT is for understanding text.","GPT। BERT লেখা বোঝার জন্য।"],
["Transfer learning · Transfer learning","Take a model that already learned from millions of pictures, and teach only the last part your task.","লাখ লাখ ছবিতে শেখা model নিন, শুধু শেষ অংশকে নিজের কাজ শেখান।","A person who plays the guitar learns the ukulele fast.","যিনি guitar বাজান তিনি দ্রুত ukulele শেখেন।",r`import torch
from torch import nn
from torchvision import models

model = models.resnet18(weights=models.ResNet18_Weights.DEFAULT)   # already trained

for p in model.parameters():
    p.requires_grad = False                 # freeze what it knows

model.fc = nn.Linear(model.fc.in_features, 3)   # new last layer: 3 classes

opt = torch.optim.AdamW(model.fc.parameters(), lr=1e-3)

# Later: open the last block and train it slowly
for p in model.layer4.parameters():
    p.requires_grad = True
opt = torch.optim.AdamW([
    {"params": model.fc.parameters(), "lr": 1e-3},
    {"params": model.layer4.parameters(), "lr": 1e-5},
])`,"Using a big learning rate on the old layers. You destroy what they know.","পুরোনো layer-এ বড় learning rate দেওয়া। জানা জিনিস নষ্ট হয়।","You have 300 photos. New model or transfer?","৩০০ ছবি আছে। নতুন model না transfer?","Transfer.","Transfer।",{norun:true,note:["This downloads the trained weights, so run it on your computer or in Google Colab.","এটি শেখা weight নামায়, তাই নিজের computer বা Google Colab-এ চালান।"]}],
["Autoencoder · Autoencoder","It squeezes the input into a few numbers and builds it again. Things it cannot rebuild well are unusual.","Input-কে অল্প সংখ্যায় চেপে আবার বানায়। যা ভালো বানাতে পারে না তা অস্বাভাবিক।","You tell a story in one sentence, and a friend tells the whole story back.","এক বাক্যে গল্প বলেন, বন্ধু পুরো গল্প আবার বলে।",r`import torch
from torch import nn
from sklearn.datasets import load_digits
torch.manual_seed(0)

X = torch.tensor(load_digits().data / 16, dtype=torch.float32)
net = nn.Sequential(nn.Linear(64, 32), nn.ReLU(), nn.Linear(32, 8),
                    nn.ReLU(), nn.Linear(8, 32), nn.ReLU(), nn.Linear(32, 64))
opt = torch.optim.Adam(net.parameters(), lr=3e-3)
for _ in range(400):
    loss = nn.functional.mse_loss(net(X), X)
    opt.zero_grad(); loss.backward(); opt.step()

def error(a):
    return nn.functional.mse_loss(net(a), a).item()

print("real digit ", round(error(X[:100]), 3))
print("random dots", round(error(torch.rand(100, 64)), 3))`,"Making the middle layer too big. It then just copies.","মাঝের layer খুব বড় করা। তখন শুধু নকল করে।","Where is this used?","কোথায় ব্যবহার হয়?","Finding faulty products and cleaning noisy pictures.","নষ্ট পণ্য ধরা ও ছবির noise কমানো।"],
["GAN and diffusion · ছবি বানানো","A GAN has a maker and a checker that compete. A diffusion model learns to remove noise step by step until a picture appears.","GAN-এ একজন বানায়, একজন ধরে, দুজনে প্রতিযোগিতা। Diffusion ধাপে ধাপে noise সরাতে শেখে, শেষে ছবি হয়।","A sculptor sees a statue in a rough stone and removes a little at a time.","ভাস্কর পাথরে মূর্তি দেখেন, একটু একটু করে বাড়তি অংশ সরান।",r`import torch
torch.manual_seed(0)

picture = torch.linspace(-1, 1, 5)
keep = torch.cumprod(1 - torch.linspace(1e-4, 0.2, 50), 0)   # how much of it is left

for t in [0, 10, 25, 49]:
    noise = torch.randn(5)
    noisy = keep[t].sqrt() * picture + (1 - keep[t]).sqrt() * noise
    print("step", t, "| picture left", round(keep[t].sqrt().item(), 2), [round(v, 1) for v in noisy.tolist()])

# Training: show the noisy picture and t, and ask the network to guess the noise.
t = 25
noise = torch.randn(5)
noisy = keep[t].sqrt() * picture + (1 - keep[t]).sqrt() * noise
back = (noisy - (1 - keep[t]).sqrt() * noise) / keep[t].sqrt()
print("noise known, picture back:", [round(v, 2) for v in back.tolist()])`,"Using people's faces or art without permission.","অনুমতি ছাড়া মানুষের মুখ বা শিল্প ব্যবহার করা।","Which one is common in image tools now?","এখন ছবির tool-এ কোনটি বেশি?","Diffusion models.","Diffusion model।"],
  ],
  job: [
["When training goes wrong · Training ঠিক না হলে","Check in order: the data, the shapes, the loss at the start, and then try to memorise one small batch.","ক্রমে দেখুন: data, shape, শুরুর loss, তারপর একটি ছোট batch মুখস্থ করাতে পারেন কি না।","The lamp does not work. First check the plug, then the bulb, and only then the wires.","বাতি জ্বলে না। আগে plug, তারপর bulb, শেষে তার দেখুন।",r`import math
import torch
from torch import nn
torch.manual_seed(0)

X, y = torch.randn(16, 20), torch.randint(0, 10, (16,))
net = nn.Sequential(nn.Linear(20, 64), nn.ReLU(), nn.Linear(64, 10))

start = nn.functional.cross_entropy(net(X), y).item()
print("first loss", round(start, 2), "| expected about", round(math.log(10), 2))

opt = torch.optim.Adam(net.parameters(), lr=0.01)
for _ in range(200):
    loss = nn.functional.cross_entropy(net(X), y)
    opt.zero_grad(); loss.backward(); opt.step()
print("one small batch, loss", round(loss.item(), 4), "-> the code can learn")`,"Changing five things at once. You never know which one helped.","একসাথে পাঁচ জিনিস বদলানো। কোনটি কাজে লাগল জানা যায় না।","The loss becomes nan. What do you try first?","Loss nan হলো। আগে কী করবেন?","A smaller learning rate, then look for bad values in the data.","Learning rate কমান, তারপর data-য় ভুল মান খুঁজুন।"],
["Schedules and early stopping · সময়মতো থামা","Lower the learning rate as you go, and stop when the validation loss no longer improves. Keep the best model.","এগোতে এগোতে learning rate কমান, validation loss আর না কমলে থামুন। সেরা model রাখুন।","You slow down near the parking space and stop before you hit the wall.","Parking-এর কাছে গতি কমান, দেয়ালে লাগার আগেই থামেন।",r`import copy

val_losses = [0.90, 0.60, 0.45, 0.40, 0.41, 0.39, 0.40, 0.42, 0.43, 0.50]
best, best_epoch, wait, patience = float("inf"), 0, 0, 3
model = {"epoch": 0}

for epoch, loss in enumerate(val_losses, 1):
    model["epoch"] = epoch
    if loss < best - 0.001:
        best, best_epoch, wait = loss, epoch, 0
        saved = copy.deepcopy(model)
    else:
        wait += 1
        if wait == patience:
            print("stop at epoch", epoch)
            break
print("best loss", best, "from epoch", saved["epoch"])

import torch
opt = torch.optim.SGD([torch.zeros(1, requires_grad=True)], lr=0.1)
plan = torch.optim.lr_scheduler.CosineAnnealingLR(opt, T_max=4)
for _ in range(4):
    print(round(opt.param_groups[0]["lr"], 3), end=" ")
    opt.step(); plan.step()`,"Keeping the last model and not the best one.","সেরাটি নয়, শেষ model রাখা।","What is patience?","patience কী?","How many epochs you wait for an improvement.","উন্নতির জন্য কত epoch অপেক্ষা করবেন।"],
["GPU and mixed precision · GPU ও গতি","Move the model and the data to the GPU. Mixed precision uses smaller numbers, so training is faster and uses less memory.","Model ও data GPU-তে নিন। Mixed precision ছোট সংখ্যা নেয়, তাই দ্রুত ও কম memory লাগে।","One cook makes one dish well. A GPU is a thousand helpers who each chop one onion.","এক রাঁধুনি এক পদ রাঁধেন। GPU হলো হাজার সহকারী, প্রত্যেকে একটি পেঁয়াজ কাটে।",r`import torch
from torch import nn

device = "cuda" if torch.cuda.is_available() else "cpu"
model = nn.Linear(100, 10).to(device)
opt = torch.optim.AdamW(model.parameters())
scaler = torch.amp.GradScaler(device, enabled=device == "cuda")

x = torch.randn(64, 100, device=device)
y = torch.randint(0, 10, (64,), device=device)
kind = torch.float16 if device == "cuda" else torch.bfloat16
with torch.autocast(device, dtype=kind):
    out = model(x)
    loss = nn.functional.cross_entropy(out.float(), y)
scaler.scale(loss).backward()
scaler.step(opt)
scaler.update()
print("output numbers use", out.dtype if device == "cpu" else "torch.float16", "| step done")`,"Model on the GPU and data on the CPU. You get a device error.","Model GPU-তে, data CPU-তে। Device error আসে।","The GPU is only 20% busy. Why?","GPU মাত্র ২০% ব্যস্ত। কেন?","It waits for data. Use more DataLoader workers.","Data-র জন্য বসে আছে। DataLoader-এর worker বাড়ান।"],
["Save, load and share · Model রাখা ও দেওয়া","Save the weights (state_dict). To use the model elsewhere, export it, for example to ONNX.","Weight (state_dict) রাখুন। অন্য জায়গায় চালাতে export করুন, যেমন ONNX।","You keep the recipe card, not the whole kitchen.","পুরো রান্নাঘর নয়, রেসিপির কার্ড রাখেন।",r`import torch
from torch import nn

def build():
    return nn.Sequential(nn.Linear(4, 8), nn.ReLU(), nn.Linear(8, 3))

torch.manual_seed(0)
model = build()
torch.save({"weights": model.state_dict(), "classes": ["a", "b", "c"], "epoch": 12}, "model.pt")

saved = torch.load("model.pt", weights_only=True)
again = build()
again.load_state_dict(saved["weights"])
again.eval()

x = torch.randn(1, 4)
print("same answer:", torch.equal(model(x), again(x)), "| epoch", saved["epoch"])`,"Saving only the weights and losing the class names and the image size.","শুধু weight রেখে class-এর নাম ও ছবির size হারানো।","To continue training later, what else do you save?","পরে training চালাতে আর কী রাখবেন?","The optimizer state.","Optimizer-এর state।"],
["Interview practice · Interview অনুশীলন","Draw the idea, give the shape, and say when you would not use it.","ধারণাটি আঁকুন, shape বলুন, আর কখন নেবেন না তাও বলুন।","A good mechanic explains the problem without big words.","ভালো mechanic কঠিন শব্দ ছাড়াই সমস্যা বোঝান।",r`def conv_size(size, kernel, stride=1, padding=0):
    return (size + 2 * padding - kernel) // stride + 1

print("224 image, 7x7, stride 2, padding 3 ->", conv_size(224, 7, 2, 3))
print("weights in a 3x3 conv, 64 to 128:", (3 * 3 * 64 + 1) * 128)

cards = {
    "Vanishing gradient?": "Slopes shrink in deep nets. Use ReLU, skip connections, normalisation.",
    "Batch norm or layer norm?": "Batch norm for CNNs. Layer norm for transformers.",
    "Why skip connections?": "The signal has a short road back.",
    "LoRA?": "Freeze a big model and train small extra matrices.",
}
for q, a in cards.items():
    print("-", q, a)`,"Saying 'deep learning is always better'. On small tables it often is not.","'Deep learning সবসময় ভালো' বলা। ছোট table-এ প্রায়ই নয়।","Why does a transformer train faster than an RNN?","Transformer কেন RNN-এর চেয়ে দ্রুত শেখে?","It reads all the words at the same time.","সব শব্দ একসাথে পড়ে।"],
  ],
};
