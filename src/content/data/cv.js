const r = String.raw;
export default {
  basic: [
["A picture is numbers · ছবি মানে সংখ্যা","A picture is a grid of small dots called pixels. In a grey picture, 0 is black and 255 is white.","ছবি হলো ছোট ছোট বিন্দুর ছক, নাম pixel। সাদা-কালো ছবিতে 0 কালো, 255 সাদা।","A mosaic on a wall: from near you see tiles, from far you see a face.","দেয়ালের mosaic: কাছে টুকরো, দূরে মুখ।",r`import numpy as np
import matplotlib.pyplot as plt

img = np.zeros((8, 8), dtype=np.uint8)
img[2:6, 2:6] = 255
img[3:5, 3:5] = 120

print(img)
print("height, width:", img.shape, "| type:", img.dtype)
plt.imshow(img, cmap="gray", vmin=0, vmax=255)
plt.show()`,"Writing img[x, y]. It is img[row, column], so y comes first.","img[x, y] লেখা। আসলে img[সারি, column], অর্থাৎ y আগে।","How many numbers are in a 100 x 100 colour picture?","100 x 100 রঙিন ছবিতে কয়টি সংখ্যা?","30,000, because there are 3 colours.","30,000, কারণ রং ৩টি।"],
["Colours · রং","A colour pixel has three numbers: red, green and blue. OpenCV keeps them in the order blue, green, red.","রঙিন pixel-এ তিনটি সংখ্যা: লাল, সবুজ, নীল। OpenCV রাখে উল্টো ক্রমে: নীল, সবুজ, লাল।","Mix three paints to make any colour.","তিন রং মিশিয়ে যেকোনো রং।",r`import cv2
import numpy as np
import matplotlib.pyplot as plt

img = np.zeros((60, 180, 3), np.uint8)
img[:, :60] = (255, 0, 0)       # blue first in OpenCV
img[:, 60:120] = (0, 255, 0)
img[:, 120:] = (0, 0, 255)

gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
print("grey values:", gray[0, 0], gray[0, 90], gray[0, 150])

plt.imshow(cv2.cvtColor(img, cv2.COLOR_BGR2RGB))
plt.show()`,"Showing an OpenCV picture in matplotlib without changing the order. Faces look blue.","ক্রম না বদলে OpenCV-র ছবি matplotlib-এ দেখানো। মুখ নীল দেখায়।","Why is green the brightest grey?","সবুজ কেন সবচেয়ে উজ্জ্বল ধূসর?","Our eyes see green best, so it gets more weight.","চোখ সবুজ ভালো দেখে, তাই ওজন বেশি।"],
["Resize, crop, flip · ছোট-বড়, কাটা, উল্টানো","Crop with slices, resize to a fixed size, and flip to make a mirror picture.","Slice দিয়ে কাটুন, নির্দিষ্ট size-এ আনুন, উল্টে আয়না ছবি বানান।","Scissors, a photocopier with zoom, and a mirror.","কাঁচি, zoom-সহ photocopier, আর আয়না।",r`import cv2
import numpy as np

img = np.zeros((100, 200, 3), np.uint8)
cv2.circle(img, (50, 50), 30, (0, 255, 255), -1)

crop = img[20:80, 20:80]
small = cv2.resize(img, (100, 50))            # (width, height)
mirror = cv2.flip(img, 1)

print("crop", crop.shape)
print("small", small.shape)
print("circle was left, now right:", img[50, 50].tolist(), mirror[50, 149].tolist())`,"Giving resize the height first. It wants (width, height).","resize-এ আগে height দেওয়া। এটি চায় (width, height)।","How do you resize without stretching?","না টেনে resize কীভাবে?","Use the same scale for both sides, then add borders.","দুই দিকে একই scale দিন, তারপর border যোগ করুন।"],
["Drawing and labels · আঁকা ও লেখা","Draw boxes, lines and text on a picture. You will use this to show what your model found.","ছবিতে বাক্স, দাগ ও লেখা আঁকুন। Model কী পেল তা দেখাতে লাগবে।","A teacher circles the answer and writes a note next to it.","শিক্ষক উত্তরে গোল দাগ দিয়ে পাশে লেখেন।",r`import cv2
import numpy as np
import matplotlib.pyplot as plt

img = np.full((160, 260, 3), 235, np.uint8)
cv2.circle(img, (120, 95), 40, (60, 150, 240), -1)
x, y, w, h = 80, 55, 80, 80
cv2.rectangle(img, (x, y), (x + w, y + h), (40, 160, 40), 2)
cv2.putText(img, "orange 0.97", (x, y - 8), cv2.FONT_HERSHEY_SIMPLEX, 0.5, (40, 160, 40), 1)

print("box centre:", (x + w // 2, y + h // 2))
plt.imshow(cv2.cvtColor(img, cv2.COLOR_BGR2RGB)); plt.axis("off")
plt.show()`,"Drawing on the original. Draw on img.copy().","মূল ছবিতেই আঁকা। img.copy()-তে আঁকুন।","What does thickness -1 mean?","Thickness -1 মানে কী?","Fill the shape.","ভেতর ভরাট করা।"],
["Brightness and contrast · উজ্জ্বলতা ও contrast","Add to make a picture brighter. Multiply to make the difference stronger.","যোগ করলে উজ্জ্বল হয়। গুণ করলে পার্থক্য বাড়ে।","Open the curtain, and the whole room is brighter.","পর্দা সরালে পুরো ঘর উজ্জ্বল হয়।",r`import cv2
import numpy as np

img = np.array([[50, 100, 200, 250]], np.uint8)
print("numpy + 20 :", (img + np.uint8(20)))                    # 250 wraps around!
print("cv2.add 20 :", cv2.add(img, np.full_like(img, 20)))
print("contrast   :", cv2.convertScaleAbs(img, alpha=1.5, beta=0))

dark = np.random.default_rng(0).integers(40, 90, (50, 50), dtype=np.uint8)
better = cv2.equalizeHist(dark)
print("range before", dark.min(), "-", dark.max(), "| after", better.min(), "-", better.max())`,"Adding with + on uint8. 250 + 20 becomes 14.","uint8-এ + দিয়ে যোগ করা। 250 + 20 হয়ে যায় 14।","What does equalizeHist do?","equalizeHist কী করে?","It spreads the values over the full range.","মানগুলো পুরো সীমায় ছড়িয়ে দেয়।"],
  ],
  mid: [
["Blur and noise · ঝাপসা ও noise","Blur mixes each pixel with its neighbours. Median blur is best for salt-and-pepper dots.","Blur প্রতি pixel-কে প্রতিবেশীর সাথে মেশায়। ছিটানো সাদা-কালো দাগে median blur সেরা।","Look through a wet window: small dirt is gone, and so are small details.","ভেজা জানালায় দেখুন: ছোট ময়লা নেই, ছোট খুঁটিনাটিও নেই।",r`import cv2
import numpy as np
rng = np.random.default_rng(0)

clean = np.zeros((80, 80), np.uint8)
clean[20:60, 20:60] = 200
noisy = clean.copy()
spots = rng.random(clean.shape)
noisy[spots < 0.05] = 0
noisy[spots > 0.95] = 255

def error(a):
    return round(float(np.abs(a.astype(int) - clean).mean()), 1)

print("noisy   ", error(noisy))
print("gaussian", error(cv2.GaussianBlur(noisy, (5, 5), 0)))
print("median  ", error(cv2.medianBlur(noisy, 5)))`,"An even kernel size such as 4. It must be odd.","4-এর মতো জোড় kernel। বিজোড় হতে হবে।","Which filter keeps edges sharp?","কোন filter কিনারা ধারালো রাখে?","Bilateral filter.","Bilateral filter।"],
["Finding edges · কিনারা খোঁজা","An edge is a place where the brightness jumps. Canny finds thin, clean edges.","Edge হলো যেখানে উজ্জ্বলতা হঠাৎ বদলায়। Canny সরু, পরিষ্কার কিনারা খোঁজে।","A child draws only the outline of a house.","শিশু বাড়ির শুধু বাইরের দাগ আঁকে।",r`import cv2
import numpy as np
import matplotlib.pyplot as plt

img = np.full((140, 220), 60, np.uint8)
cv2.rectangle(img, (20, 30), (90, 110), 200, -1)
cv2.circle(img, (160, 70), 38, 140, -1)

edges = cv2.Canny(img, 40, 120)
print("edge pixels:", int((edges > 0).sum()), "of", edges.size)

fig, ax = plt.subplots(1, 2, figsize=(7, 2.4))
ax[0].imshow(img, cmap="gray", vmin=0, vmax=255); ax[0].set_title("picture")
ax[1].imshow(edges, cmap="gray"); ax[1].set_title("edges")
for a in ax: a.axis("off")
plt.show()`,"Skipping the blur. Noise then becomes hundreds of small edges.","আগে blur না করা। Noise-ই শত শত ছোট edge হয়ে যায়।","What are the two numbers in Canny?","Canny-র দুই সংখ্যা কী?","The low and the high limit for an edge.","Edge ধরার নিচের ও উপরের সীমা।"],
["Threshold · Threshold","Turn a grey picture into pure black and white. Otsu finds the best cut for you.","ধূসর ছবিকে একদম সাদা-কালো করুন। Otsu নিজে সেরা সীমা খোঁজে।","A strict guard: tall enough, come in; if not, stay out. Nothing in between.","কড়া দারোয়ান: লম্বা হলে ভেতরে, না হলে বাইরে। মাঝামাঝি নেই।",r`import cv2
import numpy as np
import matplotlib.pyplot as plt

page = np.tile(np.linspace(110, 240, 240).astype(np.uint8), (90, 1))   # shadow on the left
cv2.putText(page, "RECEIPT 450", (12, 55), cv2.FONT_HERSHEY_SIMPLEX, 1.0, 60, 2)

cut, otsu = cv2.threshold(page, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)
local = cv2.adaptiveThreshold(page, 255, cv2.ADAPTIVE_THRESH_GAUSSIAN_C,
                              cv2.THRESH_BINARY, 31, 15)
print("Otsu chose", cut)
print("dark pixels: otsu", int((otsu == 0).sum()), "| adaptive", int((local == 0).sum()))

fig, ax = plt.subplots(3, 1, figsize=(5, 5))
for a, p, t in zip(ax, [page, otsu, local], ["photo", "Otsu", "adaptive"]):
    a.imshow(p, cmap="gray", vmin=0, vmax=255); a.set_title(t); a.axis("off")
plt.show()`,"One cut for the whole photo when there is a shadow. Use the adaptive way.","ছায়া থাকলেও পুরো ছবিতে এক সীমা। Adaptive নিন।","Why does Otsu fail here?","এখানে Otsu ব্যর্থ কেন?","The paper in the shadow is darker than the cut, so it turns black too.","ছায়ার কাগজও সীমার চেয়ে গাঢ়, তাই সেটিও কালো হয়ে যায়।"],
["Clean shapes (morphology) · আকার পরিষ্কার","Erode makes white parts thinner; dilate makes them fatter. Opening removes dots, and closing fills holes.","Erode সাদা অংশ সরু করে, dilate মোটা করে। Opening দাগ সরায়, closing গর্ত ভরে।","Sweep away the crumbs, then fill the small cracks.","আগে গুঁড়া ঝাড়ুন, তারপর ছোট ফাটল ভরুন।",r`import cv2
import numpy as np

mask = np.zeros((40, 40), np.uint8)
mask[8:32, 8:32] = 255
mask[18:20, 18:20] = 0        # a hole
mask[2, 2] = mask[36, 5] = 255   # two dots
kernel = np.ones((3, 3), np.uint8)

def blobs(m):
    return cv2.connectedComponents(m)[0] - 1

opened = cv2.morphologyEx(mask, cv2.MORPH_OPEN, kernel)
closed = cv2.morphologyEx(opened, cv2.MORPH_CLOSE, kernel)
print("blobs:", blobs(mask), "->", blobs(opened))
print("hole filled:", closed[18, 18] == 255)`,"A kernel that is too big. Two close objects become one.","Kernel খুব বড়। কাছের দুই জিনিস এক হয়ে যায়।","Opening is which two steps?","Opening কোন দুই ধাপ?","Erode, then dilate.","আগে erode, তারপর dilate।"],
["Contours: count and measure · গোনা ও মাপা","A contour is the line around a shape. With it you can count objects and measure them.","Contour হলো আকারের চারপাশের দাগ। এ দিয়ে জিনিস গোনা ও মাপা যায়।","Draw around each coin on the table, then count your circles.","টেবিলের প্রতি কয়েনের চারপাশে দাগ দিয়ে দাগগুলো গুনুন।",r`import cv2
import numpy as np

img = np.zeros((200, 300), np.uint8)
for centre, radius in [((60, 60), 25), ((160, 80), 35), ((240, 140), 20)]:
    cv2.circle(img, centre, radius, 255, -1)
cv2.rectangle(img, (40, 130), (100, 170), 255, -1)

contours, _ = cv2.findContours(img, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
print("objects:", len(contours))
for c in sorted(contours, key=cv2.contourArea):
    area, around = cv2.contourArea(c), cv2.arcLength(c, True)
    roundness = 4 * np.pi * area / around ** 2
    print(int(area), cv2.boundingRect(c), "circle" if roundness > 0.85 else "box")`,"Counting tiny specks. Skip shapes with a very small area.","ছোট দাগও গোনা। খুব ছোট area বাদ দিন।","How do you turn pixels into cm?","Pixel-কে cm বানাবেন কীভাবে?","Put an object of known size in the photo.","ছবিতে জানা মাপের একটি জিনিস রাখুন।"],
["Find by colour (HSV) · রং দিয়ে খোঁজা","HSV keeps the colour in one number (hue), so finding 'red' or 'green' is easier than in RGB.","HSV-তে রং এক সংখ্যায় (hue) থাকে, তাই RGB-র চেয়ে 'লাল' বা 'সবুজ' খোঁজা সহজ।","'Bring me the green ones', in sun or in shade.","'সবুজগুলো আনো', রোদে হোক বা ছায়ায়।",r`import cv2
import numpy as np

img = np.zeros((100, 300, 3), np.uint8)
cv2.circle(img, (50, 50), 30, (0, 200, 0), -1)      # bright green
cv2.circle(img, (150, 50), 30, (0, 90, 0), -1)      # dark green
cv2.circle(img, (250, 50), 30, (0, 0, 220), -1)     # red

hsv = cv2.cvtColor(img, cv2.COLOR_BGR2HSV)
green = cv2.inRange(hsv, (40, 80, 50), (80, 255, 255))
low = cv2.inRange(hsv, (0, 80, 50), (10, 255, 255))
high = cv2.inRange(hsv, (170, 80, 50), (179, 255, 255))
red = low | high

print("green objects:", cv2.connectedComponents(green)[0] - 1)
print("red objects  :", cv2.connectedComponents(red)[0] - 1)`,"Looking for red in only one range. Red is at both ends of the hue circle.","লালকে এক সীমায় খোঁজা। লাল hue-চক্রের দুই প্রান্তেই থাকে।","What is the biggest hue in OpenCV?","OpenCV-তে সবচেয়ে বড় hue কত?","179","179"],
["Template matching · হুবহু অংশ খোঁজা","Slide a small picture over a big one and see where it fits best.","ছোট ছবি বড় ছবির উপর সরিয়ে দেখুন কোথায় সবচেয়ে মেলে।","You move a puzzle piece around until it fits.","Puzzle-এর টুকরো ঘোরাতে ঘোরাতে বসিয়ে ফেলেন।",r`import cv2
import numpy as np
rng = np.random.default_rng(0)

big = rng.integers(0, 80, (200, 300), dtype=np.uint8)
cv2.circle(big, (210, 90), 20, 220, 4)
piece = big[65:115, 185:235].copy()

score = cv2.matchTemplate(big, piece, cv2.TM_CCOEFF_NORMED)
_, best, _, place = cv2.minMaxLoc(score)
print("best score", round(best, 2), "at", tuple(map(int, place)))

turned = cv2.resize(piece, (80, 80))
print("bigger piece:", round(cv2.minMaxLoc(cv2.matchTemplate(big, turned, cv2.TM_CCOEFF_NORMED))[1], 2))`,"Using it when the size or the angle can change. It fails.","আকার বা কোণ বদলাতে পারে এমন জায়গায় ব্যবহার করা। কাজ করে না।","Where does it work well?","কোথায় ভালো চলে?","Fixed things, such as buttons on a screen.","স্থির জিনিসে, যেমন পর্দার বোতাম।"],
  ],
  adv: [
["Feature points (ORB) · বিশেষ বিন্দু","ORB finds corners that look special and matches them between two photos, even if one is turned.","ORB বিশেষ কোণা খোঁজে ও দুই ছবির মধ্যে মিলায়, একটি ঘোরানো হলেও।","You know your friend's house by the blue gate and the big tree, from any side.","নীল গেট ও বড় গাছ দেখে যেকোনো দিক থেকে বন্ধুর বাড়ি চেনেন।",r`import cv2
import numpy as np
rng = np.random.default_rng(1)

img = np.full((300, 300), 120, np.uint8)
for _ in range(60):
    x, y = rng.integers(60, 220, 2)
    w, h = rng.integers(10, 35, 2)
    cv2.rectangle(img, (int(x), int(y)), (int(x + w), int(y + h)), int(rng.integers(0, 255)), -1)

M = cv2.getRotationMatrix2D((150, 150), 30, 1.0)
turned = cv2.warpAffine(img, M, (300, 300), borderValue=120)

orb = cv2.ORB_create(500)
k1, d1 = orb.detectAndCompute(img, None)
k2, d2 = orb.detectAndCompute(turned, None)
matches = cv2.BFMatcher(cv2.NORM_HAMMING, crossCheck=True).match(d1, d2)

a = np.float32([k1[m.queryIdx].pt for m in matches])
b = np.float32([k2[m.trainIdx].pt for m in matches])
found, inliers = cv2.estimateAffinePartial2D(a, b)
print("good matches: more than half?", bool(inliers.mean() > 0.5))
print("angle found:", round(float(np.degrees(np.arctan2(found[0, 1], found[0, 0])))))`,"Using it on a plain wall. There are no corners to find.","সাদা দেয়ালে ব্যবহার করা। কোনো কোণা নেই।","Where is this used?","কোথায় ব্যবহার হয়?","Joining photos into a panorama.","ছবি জুড়ে panorama বানাতে।"],
["Classify pictures with a CNN · CNN দিয়ে ছবি চেনা","The network learns small patterns first, then shapes, then whole objects.","Network আগে ছোট ধরন, তারপর আকার, তারপর পুরো জিনিস শেখে।","A child learns lines, then letters, then words.","শিশু আগে দাগ, তারপর অক্ষর, তারপর শব্দ শেখে।",r`import torch
from torch import nn
from sklearn.datasets import load_digits
from sklearn.model_selection import train_test_split
torch.manual_seed(0)

X, y = load_digits(return_X_y=True)
X = torch.tensor(X / 16, dtype=torch.float32).view(-1, 1, 8, 8)
Xt, Xv, yt, yv = train_test_split(X, torch.tensor(y), random_state=0)

net = nn.Sequential(nn.Conv2d(1, 16, 3, padding=1), nn.ReLU(), nn.MaxPool2d(2),
                    nn.Conv2d(16, 32, 3, padding=1), nn.ReLU(), nn.MaxPool2d(2),
                    nn.Flatten(), nn.Linear(32 * 2 * 2, 10))
opt = torch.optim.Adam(net.parameters(), lr=3e-3)
for epoch in range(15):
    for idx in torch.randperm(len(Xt)).split(64):
        loss = nn.functional.cross_entropy(net(Xt[idx]), yt[idx])
        opt.zero_grad(); loss.backward(); opt.step()

said = net(Xv).argmax(1)
print("accuracy", round((said == yv).float().mean().item(), 2))
print("first five:", said[:5].tolist(), "real:", yv[:5].tolist())`,"Testing on photos taken one second after the training photos. They are almost the same.","Training ছবির এক সেকেন্ড পরের ছবিতে test করা। প্রায় একই ছবি।","Colour photos: what changes in the first layer?","রঙিন ছবিতে প্রথম layer-এ কী বদলায়?","3 input channels instead of 1.","1-এর বদলে 3 input channel।"],
["Augmentation · ছবি বাড়ানো","Make new training pictures by turning, flipping and changing the light. The model then learns the object, not the photo.","ঘুরিয়ে, উল্টে, আলো বদলে নতুন training ছবি বানান। Model তখন ছবি নয়, জিনিসটি শেখে।","You know your mother in any light and from any side.","মাকে যেকোনো আলোয়, যেকোনো দিক থেকে চেনেন।",r`import cv2
import numpy as np
import matplotlib.pyplot as plt
rng = np.random.default_rng(4)

img = np.full((96, 96, 3), 230, np.uint8)
cv2.ellipse(img, (48, 48), (30, 20), 20, 0, 360, (220, 120, 30), -1)
cv2.line(img, (70, 38), (84, 24), (60, 110, 40), 4)

def change(p):
    if rng.random() < 0.5:
        p = cv2.flip(p, 1)
    M = cv2.getRotationMatrix2D((48, 48), rng.uniform(-25, 25), rng.uniform(0.8, 1.2))
    p = cv2.warpAffine(p, M, (96, 96), borderValue=(230, 230, 230))
    return cv2.convertScaleAbs(p, alpha=rng.uniform(0.7, 1.1), beta=0)

fig, ax = plt.subplots(1, 5, figsize=(8, 2))
for i, a in enumerate(ax):
    a.imshow(img if i == 0 else change(img)); a.axis("off")
ax[0].set_title("original")
plt.show()
print("1 picture became 5")`,"Flipping numbers and letters. A flipped 'b' is a 'd'.","সংখ্যা ও অক্ষর উল্টানো। উল্টানো 'b' হয় 'd'।","Do you change the test pictures too?","Test ছবিও কি বদলাবেন?","No.","না।"],
["Object detection, IoU and NMS · জিনিস খোঁজা","Detection says what is in the picture and where. IoU measures how much two boxes overlap. NMS removes repeated boxes.","Detection বলে ছবিতে কী ও কোথায়। IoU মাপে দুই বাক্স কতটা মেলে। NMS একই জিনিসের বাড়তি বাক্স সরায়।","Five people point at the same bird. You count one bird.","পাঁচজন একই পাখি দেখায়। আপনি একটিই গোনেন।",r`def iou(a, b):
    w = min(a[2], b[2]) - max(a[0], b[0])
    h = min(a[3], b[3]) - max(a[1], b[1])
    both = max(w, 0) * max(h, 0)
    size = lambda r: (r[2] - r[0]) * (r[3] - r[1])
    return both / (size(a) + size(b) - both)

def nms(boxes, limit=0.5):
    boxes = sorted(boxes, key=lambda b: -b[4])      # best score first
    keep = []
    for b in boxes:
        if all(iou(b, k) < limit for k in keep):
            keep.append(b)
    return keep

found = [(10, 10, 60, 60, 0.9), (12, 12, 62, 62, 0.8), (100, 20, 150, 70, 0.7)]
print("overlap:", round(iou(found[0], found[1]), 2))
print("kept:", nms(found))`,"NMS across different classes. A person on a bicycle can lose one box.","আলাদা class-এর মধ্যে NMS। Cycle-এ বসা মানুষের একটি বাক্স হারাতে পারে।","IoU of two equal boxes?","হুবহু দুই বাক্সের IoU?","1","1"],
["YOLO in practice · YOLO দিয়ে কাজ","YOLO finds all objects in one look, so it is fast enough for video. You can teach it your own objects.","YOLO এক দেখাতেই সব জিনিস খোঁজে, তাই video-তেও চলে। নিজের জিনিসও শেখানো যায়।","One look at the table, and you know: two cups, one book.","টেবিলে এক নজর: দুটি কাপ, একটি বই।",r`# pip install ultralytics
from ultralytics import YOLO

model = YOLO("yolo11n.pt")                 # small and fast
results = model("street.jpg", conf=0.4)

for box in results[0].boxes:
    name = model.names[int(box.cls)]
    print(name, round(float(box.conf), 2), box.xyxy[0].tolist())
results[0].save("answer.jpg")

# Teach it your own objects
model.train(data="fruits.yaml", epochs=50, imgsz=640)
print(model.val().box.map50)

# fruits.yaml
# path: datasets/fruits
# train: images/train
# val: images/val
# names: {0: mango, 1: banana}`,"Not reading the licence. Ultralytics is AGPL, so closed business products need a paid licence.","Licence না পড়া। Ultralytics AGPL, তাই বন্ধ-code ব্যবসায় কেনা licence লাগে।","What does one label line look like?","Label-এর এক লাইন কেমন?","class x-centre y-centre width height, all from 0 to 1.","class x-কেন্দ্র y-কেন্দ্র প্রস্থ উচ্চতা, সব 0 থেকে 1।",{norun:true,note:["Run this in Google Colab or on your computer. It downloads the model.","Google Colab বা নিজের computer-এ চালান। এটি model নামায়।"]}],
["Segmentation · প্রতিটি pixel চেনা","Segmentation gives a label to every pixel, so you get the exact shape, not only a box. Dice and IoU measure it.","Segmentation প্রতি pixel-কে label দেয়, তাই শুধু বাক্স নয়, ঠিক আকার পান। মাপা হয় Dice ও IoU দিয়ে।","You colour inside the lines of a drawing book.","ছবির খাতায় দাগের ভেতরে রং করেন।",r`import cv2
import numpy as np

real = np.zeros((100, 100), np.uint8)
cv2.circle(real, (50, 50), 30, 1, -1)
said = np.zeros((100, 100), np.uint8)
cv2.circle(said, (56, 50), 30, 1, -1)

both = (real & said).sum()
print("IoU ", round(both / (real | said).sum(), 3))
print("Dice", round(2 * both / (real.sum() + said.sum()), 3))

empty = np.zeros_like(real)
print("accuracy if it finds nothing:", round((empty == real).mean(), 2))`,"Using pixel accuracy for small things. Finding nothing can still score high.","ছোট জিনিসে pixel accuracy দেখা। কিছু না পেলেও score বেশি আসে।","Which network is famous for medical pictures?","চিকিৎসার ছবিতে কোন network বিখ্যাত?","U-Net.","U-Net।"],
["Reading text (OCR) · ছবি থেকে লেখা পড়া","OCR turns text in a photo into real text. Clean the photo first; that helps the most.","OCR ছবির লেখাকে আসল লেখা বানায়। আগে ছবি পরিষ্কার করুন, এতেই সবচেয়ে লাভ।","Clean your glasses before you read a small label.","ছোট লেখা পড়ার আগে চশমা মোছেন।",r`# Install Tesseract with the ben language, then: pip install pytesseract
import cv2
import pytesseract

img = cv2.imread("receipt.jpg")
gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
gray = cv2.resize(gray, None, fx=2, fy=2, interpolation=cv2.INTER_CUBIC)
clean = cv2.adaptiveThreshold(gray, 255, cv2.ADAPTIVE_THRESH_GAUSSIAN_C,
                              cv2.THRESH_BINARY, 31, 15)

text = pytesseract.image_to_string(clean, lang="ben+eng", config="--psm 6")
print(text)

data = pytesseract.image_to_data(clean, lang="ben+eng", output_type="dict")
sure = [w for w, c in zip(data["text"], data["conf"]) if float(c) > 60]
print(sure)`,"Paying a bill from OCR numbers without checking the total.","মোট না মিলিয়ে OCR-এর সংখ্যা দেখে টাকা দেওয়া।","How do you check a receipt?","Receipt কীভাবে যাচাই করবেন?","Add the items and compare with the total.","সব item যোগ করে মোটের সাথে মিলান।",{norun:true,note:["Run this on your computer with your own photo.","নিজের ছবি দিয়ে নিজের computer-এ চালান।"]}],
["Video and tracking · Video ও অনুসরণ","A video is many pictures. Tracking gives each object an ID and follows it from picture to picture.","Video মানে অনেক ছবি। Tracking প্রতি জিনিসকে ID দেয় ও ছবি থেকে ছবিতে অনুসরণ করে।","A teacher on a trip counts the same children again and again, by name.","Picnic-এ শিক্ষক নাম ধরে একই শিশুদের বারবার গোনেন।",r`import math

frames = [[(10, 50), (90, 50)], [(20, 50), (80, 52)], [(31, 51), (70, 53)], [(42, 50), (61, 52), (5, 5)]]
tracks, next_id = {}, 1

for number, points in enumerate(frames):
    new, free = {}, dict(tracks)
    for p in points:
        near = min(free, key=lambda i: math.dist(free[i], p), default=None)
        if near is not None and math.dist(free[near], p) < 20:
            new[near] = p
            free.pop(near)
        else:
            new[next_id] = p
            next_id += 1
    tracks = new
    print("frame", number, tracks)
print("objects seen:", next_id - 1)`,"Counting people in each frame and adding them up. One person is counted 300 times.","প্রতি frame-এ মানুষ গুনে যোগ করা। একজনই ৩০০ বার গোনা হয়।","Name a ready tracker.","একটি তৈরি tracker-এর নাম?","ByteTrack.","ByteTrack।"],
  ],
  job: [
["Collect and label pictures · ছবি জোগাড় ও label","Good labels beat a bigger model. Write clear rules, and let two people check some of the same pictures.","ভালো label বড় model-এর চেয়ে কাজের। স্পষ্ট নিয়ম লিখুন, কিছু ছবি দুজনকে দিয়ে দেখান।","Two cooks need the same recipe, or the curry tastes different each day.","দুই রাঁধুনির একই রেসিপি লাগে, না হলে রোজ স্বাদ আলাদা।",r`from collections import Counter

photos = [{"id": i, "shop": f"shop{i % 6}", "label": "ripe" if i % 4 else "raw"} for i in range(60)]
print(Counter(p["label"] for p in photos))

# Split by shop, so the same shelf is never in both parts
test_shops = {"shop5"}
train = [p for p in photos if p["shop"] not in test_shops]
test = [p for p in photos if p["shop"] in test_shops]
print("train", len(train), "| test", len(test))
print("shared shops:", {p["shop"] for p in train} & {p["shop"] for p in test})

one = ["ripe", "ripe", "raw", "ripe", "raw"]
two = ["ripe", "raw", "raw", "ripe", "raw"]
print("two people agree:", sum(a == b for a, b in zip(one, two)) / len(one))`,"Only taking photos on sunny days. The camera will also work at night.","শুধু রোদের দিনে ছবি তোলা। Camera রাতেও চলবে।","Name a free labelling tool.","একটি free label tool-এর নাম?","CVAT or Label Studio.","CVAT বা Label Studio।"],
["How good is a detector? (mAP) · mAP","A box is right if it is the right class and overlaps the real one enough. mAP joins precision and recall over all classes.","Class ঠিক ও আসল বাক্সের সাথে যথেষ্ট মিললে বাক্সটি ঠিক। mAP সব class-এর precision ও recall এক করে।","An archer is judged on many arrows, not one lucky shot.","তীরন্দাজকে এক ভাগ্যের তীরে নয়, অনেক তীরে বিচার করা হয়।",r`import numpy as np

# found boxes, best score first: did each one match a real object?
hit = np.array([1, 1, 0, 1, 0, 1])
real_objects = 5

tp = np.cumsum(hit)
precision = tp / np.arange(1, len(hit) + 1)
recall = tp / real_objects
for p, rc in zip(precision, recall):
    print("precision", round(p, 2), "recall", round(rc, 2))

best_after = np.maximum.accumulate(precision[::-1])[::-1]
steps = np.diff(np.concatenate([[0], recall]))
print("AP", round(float((best_after * steps).sum()), 3))`,"Comparing mAP@50 with mAP@50-95. The second is much stricter.","mAP@50 ও mAP@50-95 তুলনা করা। দ্বিতীয়টি অনেক কড়া।","What do you look at besides mAP?","mAP ছাড়া আর কী দেখবেন?","The pictures it got wrong.","যেসব ছবিতে ভুল করেছে।"],
["Fast enough for real use · বাস্তবে চালানো","Measure the time for one picture. Use a smaller model, smaller pictures, or ONNX to go faster.","এক ছবিতে কত সময় লাগে মাপুন। দ্রুত করতে ছোট model, ছোট ছবি বা ONNX নিন।","A racing car is no use in a narrow street. Take a bicycle.","সরু গলিতে racing car কাজে আসে না, cycle নিন।",r`cameras, fps = 4, 5
ms_per_picture = {"big model": 90, "small model": 22, "small + ONNX": 14}

need = cameras * fps
for name, ms in ms_per_picture.items():
    can = 1000 / ms
    print(f"{name:<14} {can:5.1f} pictures/s ->", "OK" if can >= need * 1.2 else "too slow")
print("needed:", need, "pictures/s, plus 20% spare")`,"Measuring only the model. Reading and resizing the picture also take time.","শুধু model-এর সময় মাপা। ছবি পড়া ও resize-ও সময় নেয়।","Must you check every video frame?","Video-র প্রতি frame কি দেখতেই হবে?","No. 5 per second is often enough.","না। প্রায়ই সেকেন্ডে ৫টিই যথেষ্ট।"],
["Full project: count the coins · পুরো project","A complete small project: clean, split, find, measure, draw and report.","পুরো ছোট project: পরিষ্কার, আলাদা, খোঁজা, মাপা, আঁকা, report।","The shopkeeper pours the coins on the table and counts them by size.","দোকানদার টেবিলে কয়েন ঢেলে আকার দেখে গোনেন।",r`import cv2
import numpy as np
import matplotlib.pyplot as plt
rng = np.random.default_rng(0)

img = np.full((220, 340, 3), (70, 90, 60), np.uint8)
coins = [((60, 60), 22), ((140, 70), 30), ((230, 60), 22), ((90, 160), 30), ((200, 150), 38), ((290, 160), 22)]
for centre, radius in coins:
    cv2.circle(img, centre, radius, (180, 200, 210), -1)
img = np.clip(img + rng.normal(0, 12, img.shape), 0, 255).astype(np.uint8)

gray = cv2.GaussianBlur(cv2.cvtColor(img, cv2.COLOR_BGR2GRAY), (7, 7), 0)
_, mask = cv2.threshold(gray, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)
contours, _ = cv2.findContours(mask, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)

value = lambda r: 1 if r < 26 else 2 if r < 34 else 5
total = 0
for c in contours:
    (x, y), rad = cv2.minEnclosingCircle(c)
    if rad < 10:
        continue
    total += value(rad)
    cv2.circle(img, (int(x), int(y)), int(rad), (0, 220, 0), 2)
    cv2.putText(img, str(value(rad)), (int(x) - 7, int(y) + 8), cv2.FONT_HERSHEY_SIMPLEX, 0.7, (0, 0, 200), 2)

print("coins:", len(contours), "| total:", total, "taka")
plt.imshow(cv2.cvtColor(img, cv2.COLOR_BGR2RGB)); plt.axis("off"); plt.title(f"{total} taka")
plt.show()`,"Coins that touch count as one. Then you need watershed or a trained model.","লেগে থাকা কয়েন একটি ধরা হয়। তখন watershed বা শেখানো model লাগে।","Do you always need deep learning?","সবসময় কি deep learning লাগে?","No. With a fixed camera and light, this is enough.","না। Camera ও আলো স্থির হলে এতেই চলে।"],
["Interview practice · Interview অনুশীলন","Expect one maths question, one 'the model fails at night' question, and your project.","একটি অঙ্ক, একটি 'রাতে model কাজ করে না' ধরনের প্রশ্ন, আর নিজের project।","The doctor's exam: here is a patient, what do you check first?","ডাক্তারির পরীক্ষা: এই রোগী, আগে কী দেখবেন?",r`cards = {
    "Classification, detection, segmentation?": "What? / What and where? / Which pixels?",
    "Works in the lab, fails at night?": "Look at the bad photos, add night photos, change the light in training.",
    "Few photos?": "Transfer learning and augmentation.",
    "Why 1x1 convolution?": "It changes the number of channels cheaply.",
    "CNN or ViT?": "CNN for small data. ViT when you have a lot, or a trained one.",
}
for q, a in cards.items():
    print("Q:", q)
    print("A:", a)`,"Using cameras on people without telling them. Ask about privacy first.","না জানিয়ে মানুষের উপর camera ব্যবহার। আগে privacy নিয়ে জিজ্ঞেস করুন।","The model misses small objects. What do you try?","ছোট জিনিস ধরে না। কী চেষ্টা করবেন?","Bigger input pictures, or cut the picture into tiles.","বড় input ছবি, বা ছবি টুকরো করে দেখা।"],
  ],
};
