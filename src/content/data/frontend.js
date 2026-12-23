// Write \{ after $ and \` for a backtick: r turns them into plain characters.
const r = (s, ...v) => String.raw(s, ...v).replace(/\\([`{])/g, "$1");
const page = (h, more) => ({ lang: "html", live: "html", h, ...more });
const react = (h, more) => ({ lang: "tsx", live: "react", h, ...more });
const js = (more) => ({ lang: "javascript", ...more });
export default {
  basic: [
["Your first web page · প্রথম web page","HTML is the text and the parts of a page. A tag such as <h1> tells the browser what each part is.","HTML হলো page-এর লেখা ও অংশ। <h1>-এর মতো tag browser-কে বলে কোনটি কী।","HTML is the walls and doors of a house. CSS is the paint. JavaScript is the electricity.","HTML ঘরের দেয়াল ও দরজা। CSS রং। JavaScript বিদ্যুৎ।",r`<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Asha Tea Shop</title>
  </head>
  <body>
    <h1>Asha Tea Shop</h1>
    <p>Hot tea from 8 in the morning.</p>
  </body>
</html>`,"Leaving out the viewport line. The page looks tiny on a phone.","viewport লাইন না দেওয়া। Phone-এ page খুব ছোট দেখায়।","Where does the text the reader sees go?","পাঠক যা দেখেন তা কোথায় থাকে?","Inside <body>","<body>-এর ভেতরে",page(150)],
["Text, links and pictures · লেখা, link ও ছবি","Use headings in order, <p> for text, <a> for links and <img> for pictures. The alt text says what the picture shows.","Heading ক্রমে দিন, লেখায় <p>, link-এ <a>, ছবিতে <img>। alt বলে ছবিতে কী আছে।","A newspaper: big title, smaller titles, text, and a line under each photo.","খবরের কাগজ: বড় শিরোনাম, ছোট শিরোনাম, লেখা, ছবির নিচে এক লাইন।",r`<h1>Our menu</h1>
<h2>Milk tea</h2>
<img alt="A cup of tea" width="90"
     src="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 90 70'><rect x='10' y='20' width='50' height='40' rx='8' fill='%23b5651d'/><circle cx='66' cy='38' r='11' fill='none' stroke='%23b5651d' stroke-width='5'/></svg>">
<p>Strong tea with <strong>fresh milk</strong>. Only 20 taka.</p>
<p><a href="#order">Order now</a></p>
<h2 id="order">How to order</h2>
<p>Call us or come to the shop.</p>`,"Using a heading only to get big text. Use CSS for size.","শুধু বড় লেখার জন্য heading। আকার CSS দিয়ে দিন।","Who needs alt text?","alt কার লাগে?","People who cannot see the picture, and everyone when it fails to load.","যাঁরা ছবি দেখতে পান না, আর ছবি না এলে সবার।",page(400)],
["Lists and tables · তালিকা ও টেবিল","<ul> is a list with dots, <ol> is a numbered list. A table is for data with rows and columns.","<ul> ফোঁটা দেওয়া তালিকা, <ol> নম্বর দেওয়া। সারি ও column-এর data-র জন্য table।","A shopping list, a cooking recipe and a class routine.","বাজারের ফর্দ, রান্নার ধাপ ও ক্লাস রুটিন।",r`<h2>Make tea</h2>
<ol>
  <li>Boil water</li>
  <li>Add tea and milk</li>
  <li>Pour and serve</li>
</ol>

<h2>Prices</h2>
<table border="1" cellpadding="8">
  <thead>
    <tr><th>Item</th><th>Taka</th></tr>
  </thead>
  <tbody>
    <tr><td>Tea</td><td>20</td></tr>
    <tr><td>Coffee</td><td>80</td></tr>
  </tbody>
</table>`,"Using a table to place parts of a page. Use CSS grid for layout.","Page সাজাতে table ব্যবহার। সাজাতে CSS grid নিন।","Which tag is for a header cell?","Header ঘরের tag কোনটি?","<th>","<th>",page(360)],
["Forms · ফর্ম","A form takes input. Every box needs a label. The type gives the right phone keyboard and free checks.","Form তথ্য নেয়। প্রতি ঘরে label লাগে। type ঠিক keyboard ও যাচাই এনে দেয়।","A bank slip: each blank has a printed name beside it.","Bank slip: প্রতি ফাঁকা ঘরের পাশে নাম ছাপা।",r`<form>
  <p><label>Name<br>
    <input name="name" required autocomplete="name"></label></p>
  <p><label>Phone<br>
    <input name="phone" type="tel" pattern="01[0-9]{9}" placeholder="01XXXXXXXXX" required></label></p>
  <p><label>Cups<br>
    <input name="cups" type="number" min="1" max="20" value="1"></label></p>
  <p><label><input name="sugar" type="checkbox"> With sugar</label></p>
  <button>Send order</button>
</form>`,"Using a placeholder in place of a label. It disappears when you type.","label-এর বদলে placeholder। লিখলেই তা চলে যায়।","Is the browser check enough?","Browser-এর যাচাই কি যথেষ্ট?","No. Check again on the server.","না। Server-এ আবার যাচাই করুন।",page(330)],
["CSS: colour and size · CSS: রং ও আকার","CSS gives style. You choose a part, then write what it should look like. Use a class to style many parts the same way.","CSS সাজায়। একটি অংশ বেছে লিখুন কেমন দেখাবে। একই সাজ অনেক জায়গায় দিতে class নিন।","A school uniform: write the rule once and every student follows it.","স্কুলের uniform: নিয়ম একবার, সবাই মানে।",r`<style>
  body   { font-family: system-ui, sans-serif; color: #20303c; }
  h1     { color: #17694f; font-size: 2rem; }
  .price { background: #e2f4ec; padding: 4px 10px; border-radius: 6px; }
  .price:hover { background: #17694f; color: white; }
</style>

<h1>Tea menu</h1>
<p>Milk tea <span class="price">20 taka</span></p>
<p>Coffee <span class="price">80 taka</span></p>`,"Very light grey text on white. Many people cannot read it.","সাদার উপর খুব হালকা ধূসর লেখা। অনেকে পড়তে পারেন না।","What does the dot in .price mean?",".price-এর ফোঁটা মানে কী?","It chooses parts with class=\"price\".","class=\"price\" আছে এমন অংশ বাছে।",page(210)],
["The box model · বক্স মডেল","Every part is a box. From inside to outside: content, padding, border, margin.","প্রতিটি অংশ একটি বাক্স। ভেতর থেকে বাইরে: content, padding, border, margin।","A photo in a frame: photo, white paper around it, wooden frame, and space on the wall.","Frame-এর ছবি: ছবি, চারপাশে সাদা কাগজ, কাঠের frame, দেয়ালের ফাঁকা জায়গা।",r`<style>
  * { box-sizing: border-box; }
  .box {
    width: 200px;
    padding: 20px;            /* space inside */
    border: 4px solid #17694f;
    margin: 16px;             /* space outside */
    background: #e2f4ec;
  }
</style>

<div class="box">I am 200px wide, with the border.</div>
<div class="box">Margin keeps us apart.</div>`,"Leaving out box-sizing: border-box. Then padding makes the box wider than you asked.","box-sizing: border-box না দেওয়া। তখন padding বাক্সকে চওড়া করে ফেলে।","You want more space between two cards. Padding or margin?","দুই card-এর মাঝে ফাঁকা চাই। Padding না margin?","Margin, or gap in a flex or grid parent.","Margin, বা flex/grid-এ gap।",page(270)],
["Flexbox: one line · Flexbox: এক সারি","Flexbox puts things in one row or one column and shares the space between them.","Flexbox জিনিস এক সারি বা এক column-এ রাখে ও ফাঁকা জায়গা ভাগ করে।","Friends on a bench. You can say: sit close, spread out, or sit in the middle.","বেঞ্চে বন্ধুরা। বলতে পারেন: কাছে বসো, ছড়িয়ে বসো, মাঝে বসো।",r`<style>
  .bar {
    display: flex;
    justify-content: space-between;   /* along the row */
    align-items: center;              /* up and down */
    gap: 12px;
    padding: 12px;
    background: #17694f;
    color: white;
  }
  .links { display: flex; gap: 14px; }
</style>

<div class="bar">
  <strong>Asha Tea</strong>
  <div class="links"><span>Menu</span><span>Shop</span><span>Call</span></div>
</div>`,"Writing flex on the child. It goes on the parent.","Flex সন্তানের উপর লেখা। এটি বাবার (parent) উপর লেখে।","How do you put one box in the exact middle?","একটি বাক্স ঠিক মাঝে কীভাবে রাখবেন?","On the parent: display: flex; justify-content: center; align-items: center.","Parent-এ: display: flex; justify-content: center; align-items: center।",page(110)],
  ],
  mid: [
["Grid: rows and columns · Grid: সারি ও column","Grid is for cards and full pages. This one line makes as many columns as fit, on any screen.","Card ও পুরো page সাজাতে grid। এই এক লাইন যেকোনো screen-এ যত column ধরে তত বানায়।","Tiles on a floor. In a wide room more tiles fit in one row.","মেঝের tile। চওড়া ঘরে এক সারিতে বেশি ধরে।",r`<style>
  .cards {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(130px, 1fr));
    gap: 12px;
  }
  .card { padding: 18px; background: #e2f4ec; border-radius: 10px; }
</style>

<div class="cards">
  <div class="card">Tea</div>
  <div class="card">Coffee</div>
  <div class="card">Cake</div>
  <div class="card">Juice</div>
  <div class="card">Water</div>
</div>`,"Fixed widths such as width: 400px on cards. They break on a phone.","Card-এ width: 400px-এর মতো স্থির মাপ। Phone-এ ভেঙে যায়।","Flexbox or grid for a menu bar?","Menu bar-এ flexbox না grid?","Flexbox, because it is one line.","Flexbox, কারণ এটি এক সারি।",page(230)],
["Phone first · আগে phone","Write the phone style first. Then use @media to change it when the screen is wide.","আগে phone-এর style লিখুন। তারপর চওড়া screen-এ @media দিয়ে বদলান।","Pack a small bag first. If you get a big car, add more.","আগে ছোট ব্যাগ গোছান। বড় গাড়ি পেলে আরও নিন।",r`<style>
  .shop { display: grid; gap: 10px; }
  .shop div { padding: 16px; background: #e2f4ec; border-radius: 8px; }
  .size::after { content: "phone: one column"; }

  @media (min-width: 600px) {
    .shop { grid-template-columns: 1fr 2fr; }
    .size::after { content: "wide: two columns"; }
  }
</style>

<p class="size"></p>
<div class="shop">
  <div>Menu</div>
  <div>Tea, coffee and cake</div>
</div>`,"Testing only on your big screen. Most visitors here use a phone.","শুধু নিজের বড় screen-এ দেখা। এখানে বেশির ভাগ মানুষ phone ব্যবহার করেন।","What is a good size for a button on a phone?","Phone-এ button-এর ভালো মাপ কত?","About 44 to 48 pixels high.","প্রায় ৪৪ থেকে ৪৮ pixel উঁচু।",page(230)],
["JavaScript: values and functions · JavaScript: মান ও function","JavaScript makes pages do things. Use const by default and let when the value changes. A function is a named job.","JavaScript page-কে কাজ করায়। সাধারণত const, মান বদলালে let। Function হলো নাম দেওয়া কাজ।","A juice machine: put fruit in, get juice out. You can use it many times.","Juice machine: ফল দিন, juice নিন। বারবার ব্যবহার করা যায়।",r`const price = 20;
let cups = 3;
cups = cups + 1;

function total(price, cups) {
  return price * cups;
}
const withVat = (amount) => amount * 1.05;

console.log("total:", total(price, cups));
console.log("with VAT:", withVat(total(price, cups)));
console.log(\`$\{cups} cups cost $\{total(price, cups)} taka\`);
console.log(5 === "5", 5 == "5");`,"Using == in place of ===. It changes types and gives surprises.","=== এর বদলে ==। এটি type বদলে অবাক করা ফল দেয়।","Can you change a const?","const কি বদলানো যায়?","You cannot give it a new value, but you can change what is inside an object or array.","নতুন মান দেওয়া যায় না, তবে object বা array-র ভেতরটা বদলানো যায়।",js()],
["Arrays: map, filter, reduce · Array: map, filter, reduce","map changes every item, filter keeps some, reduce makes one answer. They do not change the old array.","map প্রতিটি বদলায়, filter কিছু রাখে, reduce এক উত্তর বানায়। পুরোনো array বদলায় না।","At a fruit stall: wash every mango, keep the good ones, count the money.","ফলের দোকান: সব আম ধোয়া, ভালোগুলো রাখা, টাকা গোনা।",r`const orders = [
  { item: "Tea", cups: 3, price: 20 },
  { item: "Coffee", cups: 1, price: 80 },
  { item: "Cake", cups: 2, price: 50 },
];

console.log(orders.map((o) => o.item));
console.log(orders.filter((o) => o.price > 30).length, "costly items");
console.log(orders.reduce((sum, o) => sum + o.cups * o.price, 0), "taka in total");
console.log(orders.find((o) => o.item === "Tea").price);

const { item, cups } = orders[0];
const bigger = { ...orders[0], cups: 10 };
console.log(item, cups, "->", bigger.cups);`,"Forgetting return inside map when you use { }. You get undefined.","map-এ { } দিলে return ভুলে যাওয়া। undefined আসে।","How do you sort without changing the old array?","পুরোনো array না বদলে কীভাবে sort করবেন?","orders.toSorted((a, b) => a.price - b.price)","orders.toSorted((a, b) => a.price - b.price)",js()],
["Change the page · Page বদলানো","querySelector finds a part of the page. Then you can change its text, its class or add new parts.","querySelector page-এর অংশ খুঁজে দেয়। তারপর লেখা, class বদলান বা নতুন অংশ যোগ করুন।","A puppet show: first take the right string, then move the puppet.","পুতুলনাচ: আগে ঠিক সুতা ধরুন, তারপর নাড়ান।",r`<h2 id="title">Loading...</h2>
<ul id="list"></ul>

<script>
  const menu = ["Tea", "Coffee", "Cake"];

  document.querySelector("#title").textContent = "Today's menu";

  const list = document.querySelector("#list");
  for (const name of menu) {
    const li = document.createElement("li");
    li.textContent = name;
    list.append(li);
  }
</script>`,"Using innerHTML with text a user wrote. It can run their code (XSS). Use textContent.","User-এর লেখা innerHTML-এ দেওয়া। তাঁর code চলতে পারে (XSS)। textContent নিন।","The script says the element is null. Why?","Script বলে element null। কেন?","The script ran before that part of the page existed.","ওই অংশ আসার আগেই script চলেছে।",page(190)],
["Clicks and form checks · Click ও form যাচাই","addEventListener waits for something to happen, such as a click. preventDefault stops the page from reloading.","addEventListener কোনো ঘটনার অপেক্ষা করে, যেমন click। preventDefault page reload থামায়।","A doorbell: it does nothing until someone presses it.","কলিংবেল: কেউ না চাপলে চুপ।",r`<style>.bad { color: #b3261e; } .ok { color: #17694f; }</style>
<form id="order">
  <label>Phone <input id="phone" inputmode="numeric"></label>
  <button>Send</button>
</form>
<p id="message" role="status">Type a phone number and press Send.</p>

<script>
  const form = document.querySelector("#order");
  const message = document.querySelector("#message");

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const phone = document.querySelector("#phone").value.trim();
    const good = /^01\d{9}$/.test(phone);
    message.textContent = good ? "Thank you!" : "Please write 11 digits, starting with 01.";
    message.className = good ? "ok" : "bad";
  });
</script>`,"Saying only 'Invalid input'. Tell people how to fix it.","শুধু 'Invalid input' বলা। কীভাবে ঠিক করবেন তা বলুন।","Why listen to submit and not to the button's click?","Button-এর click নয়, submit কেন?","Submit also works when the user presses Enter.","Enter চাপলেও submit কাজ করে।",page(150)],
["Remember things: localStorage · মনে রাখা: localStorage","localStorage keeps small text in the browser, even after it closes. Objects need JSON.","localStorage browser-এ ছোট লেখা রাখে, বন্ধ করলেও থাকে। Object রাখতে JSON লাগে।","A sticky note on your own fridge. Only your kitchen has it.","নিজের fridge-এ লাগানো ছোট কাগজ। শুধু আপনার রান্নাঘরেই আছে।",r`<p>You pressed the button <b id="count">0</b> times.</p>
<button id="add">Press me</button>
<button id="clear">Clear</button>

<script>
  const read = () => JSON.parse(localStorage.getItem("shop") ?? '{"count":0}');
  const show = () => (document.querySelector("#count").textContent = read().count);

  document.querySelector("#add").addEventListener("click", () => {
    localStorage.setItem("shop", JSON.stringify({ count: read().count + 1 }));
    show();
  });
  document.querySelector("#clear").addEventListener("click", () => {
    localStorage.removeItem("shop");
    show();
  });
  show();
</script>`,"Keeping a password or login token there. Any script on the page can read it.","Password বা login token সেখানে রাখা। Page-এর যেকোনো script পড়তে পারে।","Will the count be on your other phone?","অন্য phone-এ কি সংখ্যাটি থাকবে?","No. It stays in this browser only.","না। শুধু এই browser-এ থাকে।",page(130,{note:["In this preview the count is lost when you leave the page. In a real site it stays.","এই preview-তে page ছাড়লে সংখ্যা হারায়। আসল site-এ থাকে।"]})],
["Get data: fetch and async · Data আনা: fetch ও async","fetch asks a server for data. await waits for the answer without freezing the page. Always handle the error.","fetch server থেকে data আনে। await page না আটকে অপেক্ষা করে। Error সব সময় সামলান।","You order food and get a number. You can talk to friends until it is ready.","খাবার order দিয়ে নম্বর পেলেন। তৈরি না হওয়া পর্যন্ত গল্প করতে পারেন।",r`// This address holds its own small answer, so it works without a server
const address = 'data:application/json,[{"item":"Tea","price":20},{"item":"Cake","price":50}]';

async function loadMenu(url) {
  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error("Server said " + response.status);
    const menu = await response.json();
    return menu.map((m) => m.item + " " + m.price);
  } catch (error) {
    return "Could not load the menu. Try again.";
  }
}

console.log("1. ask");
loadMenu(address).then((menu) => console.log("3.", menu));
console.log("2. the page keeps working");`,"Not checking response.ok. fetch does not fail on a 404 or 500.","response.ok না দেখা। 404 বা 500-এ fetch নিজে fail করে না।","How do you wait for two requests together?","দুটি request-এর জন্য একসাথে কীভাবে অপেক্ষা করবেন?","await Promise.all([a, b])","await Promise.all([a, b])",js()],
  ],
  adv: [
["TypeScript: JavaScript with types · TypeScript: type-সহ JavaScript","TypeScript finds mistakes before the code runs. You say what type a value has, and the editor warns you.","TypeScript code চলার আগেই ভুল ধরে। মানের type বলুন, editor সতর্ক করবে।","Plugs and sockets: the wrong shape does not go in.","Plug ও socket: ভুল আকার ঢোকে না।",r`type Size = "small" | "large";

type Tea = {
  name: string;
  price: number;
  size: Size;
  note?: string; // may be missing
};

function label(tea: Tea): string {
  const note = tea.note ? \` ($\{tea.note})\` : "";
  return \`$\{tea.size} $\{tea.name}: $\{tea.price} taka$\{note}\`;
}

console.log(label({ name: "milk tea", price: 20, size: "small" }));
console.log(label({ name: "green tea", price: 40, size: "large", note: "no sugar" }));

// label({ name: "tea", price: "20", size: "big" });
//   price: string is not number, and "big" is not a Size`,"Using any everywhere. Then TypeScript checks nothing.","সব জায়গায় any। তখন TypeScript কিছুই যাচাই করে না।","Does the browser run TypeScript?","Browser কি TypeScript চালায়?","No. A tool removes the types and gives JavaScript.","না। একটি tool type সরিয়ে JavaScript দেয়।",{lang:"typescript"}],
["Types for API data · API data-র type","Generics let one function work for many types. A union with a status field makes every case clear.","Generic দিয়ে এক function অনেক type-এ চলে। status-সহ union দিলে প্রতিটি অবস্থা পরিষ্কার হয়।","A gift box with a clear label. You know what is inside before you open it.","Label দেওয়া উপহারের বাক্স। খোলার আগেই জানেন ভেতরে কী।",r`type Result<T> =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ok"; data: T };

interface Account {
  id: number;
  owner: string;
  balance: number;
}

function show(result: Result<Account[]>): string {
  switch (result.status) {
    case "loading":
      return "Please wait";
    case "error":
      return "Problem: " + result.message;
    case "ok":
      return result.data.map((a) => \`$\{a.owner}: $\{a.balance}\`).join(", ");
  }
}

const first = <T,>(list: T[]): T | undefined => list[0];

console.log(show({ status: "loading" }));
console.log(show({ status: "error", message: "no internet" }));
console.log(show({ status: "ok", data: [{ id: 1, owner: "Asha", balance: 500 }] }));
console.log(first([10, 20]), first(["a", "b"]), first([]));`,"Believing the type of data from a server. Types are gone when the code runs. Check the data.","Server-এর data-র type অন্ধভাবে মানা। Code চলার সময় type থাকে না। Data যাচাই করুন।","Why is this better than loading, error and data as three separate values?","loading, error, data তিনটি আলাদা মানের চেয়ে এটি ভালো কেন?","It cannot be loading and in error at the same time.","একসাথে loading ও error হতে পারে না।",{lang:"typescript"}],
["React: your first component · React: প্রথম component","A React component is a function that returns what to show. You build a page from small components.","React component হলো function, যা দেখানোর অংশ ফেরত দেয়। ছোট component দিয়ে page বানান।","Lego blocks. Make one good block and use it many times.","Lego block। একটি ভালো block বানিয়ে বারবার ব্যবহার করুন।",r`function Header() {
  return <h2>Asha Tea Shop</h2>;
}

function Hours() {
  const open = 8;
  const close = 22;
  return (
    <p>
      Open {open} to {close}. That is <b>{close - open} hours</b>.
    </p>
  );
}

export default function App() {
  return (
    <>
      <Header />
      <Hours />
    </>
  );
}`,"Starting a component name with a small letter. React then thinks it is an HTML tag.","Component-এর নাম ছোট হাতের অক্ষরে শুরু। React তখন HTML tag ভাবে।","What do the { } do in JSX?","JSX-এ { } কী করে?","They put a JavaScript value on the page.","Page-এ JavaScript-এর মান বসায়।",react(130)],
["Props: send data in · Props: data পাঠানো","Props are the inputs of a component. The parent sends them, the child only reads them.","Props হলো component-এর input। Parent পাঠায়, child শুধু পড়ে।","One printed form, filled with different names.","একই ছাপা form, আলাদা আলাদা নাম বসানো।",r`type CardProps = {
  name: string;
  price: number;
  hot?: boolean;
};

function Card({ name, price, hot = false }: CardProps) {
  return (
    <div className="card">
      <b>{name}</b> {hot && <span>(hot)</span>}
      <br />
      {price} taka
    </div>
  );
}

export default function App() {
  return (
    <>
      <Card name="Milk tea" price={20} hot />
      <Card name="Cake" price={50} />
    </>
  );
}`,"Changing a prop inside the child. Ask the parent to change it.","Child-এর ভেতরে prop বদলানো। Parent-কে বদলাতে বলুন।","Why price={20} and not price=\"20\"?","price=\"20\" নয়, price={20} কেন?","Braces send a number. Quotes send text.","{ } সংখ্যা পাঠায়, quote লেখা পাঠায়।",react(200)],
["State: things that change · State: যা বদলায়","useState keeps a value that can change. When you set it, React draws the component again.","useState বদলানো যায় এমন মান রাখে। নতুন মান দিলে React component আবার আঁকে।","A scoreboard. Change the number and everyone sees the new score.","Scoreboard। সংখ্যা বদলালে সবাই নতুন score দেখে।",r`import { useState } from "react";

export default function App() {
  const [cups, setCups] = useState(1);
  const price = 20;

  return (
    <>
      <p>
        {cups} cups = <b>{cups * price} taka</b>
      </p>
      <button disabled={cups === 1} onClick={() => setCups((c) => c - 1)}>
        Less
      </button>{" "}
      <button onClick={() => setCups((c) => c + 1)}>More</button>
    </>
  );
}`,"Writing cups = cups + 1. React does not know and the page stays the same.","cups = cups + 1 লেখা। React টের পায় না, page একই থাকে।","Why is the total not in its own state?","মোট টাকা আলাদা state-এ নেই কেন?","It can be counted from cups, so it can never be out of step.","cups থেকেই হিসাব হয়, তাই কখনো গরমিল হবে না।",react(130)],
["Lists and keys · তালিকা ও key","Use map to turn data into elements. Each one needs a key that stays the same, such as an id.","map দিয়ে data থেকে element বানান। প্রতিটিতে একটি স্থির key লাগে, যেমন id।","Roll numbers in a class. Students can change seats and you still know them.","ক্লাসের roll নম্বর। সিট বদলালেও চেনা যায়।",r`import { useState } from "react";

const start = [
  { id: 1, text: "Buy milk" },
  { id: 2, text: "Call the bank" },
  { id: 3, text: "Learn React" },
];

export default function App() {
  const [todos, setTodos] = useState(start);
  const remove = (id: number) => setTodos(todos.filter((t) => t.id !== id));

  if (todos.length === 0) return <p>All done. Well done!</p>;
  return (
    <ul>
      {todos.map((t) => (
        <li key={t.id}>
          {t.text} <button onClick={() => remove(t.id)}>Done</button>
        </li>
      ))}
    </ul>
  );
}`,"Using the index as the key. When you remove an item, typed text can jump to the wrong row.","index-কে key করা। একটি সরালে লেখা ভুল সারিতে চলে যেতে পারে।","Why filter and not splice?","splice নয়, filter কেন?","filter gives a new array. React needs a new array to see a change.","filter নতুন array দেয়। বদল বুঝতে React-এর নতুন array লাগে।",react(170)],
["Forms in React · React-এ form","Keep the typed text in state. Then you can check it, show a message and use it.","লেখা state-এ রাখুন। তাহলে যাচাই, বার্তা ও ব্যবহার সহজ হয়।","A helper writes down each letter as you speak and tells you at once if something is wrong.","একজন সহকারী বলার সাথে সাথে লেখেন, ভুল হলে তখনই জানান।",r`import { useState } from "react";

export default function App() {
  const [amount, setAmount] = useState("");
  const [sent, setSent] = useState<string[]>([]);

  const value = Number(amount);
  const error =
    amount === "" ? "" : !(value > 0) ? "Write a number above 0" : value > 5000 ? "Limit is 5000" : "";

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!amount || error) return;
        setSent([...sent, \`Sent $\{value} taka\`]);
        setAmount("");
      }}
    >
      <label>
        Amount{" "}
        <input inputMode="numeric" value={amount} onChange={(e) => setAmount(e.target.value)} />
      </label>{" "}
      <button disabled={!amount || error !== ""}>Send</button>
      <p role="alert">{error}</p>
      <ul>
        {sent.map((s, i) => (
          <li key={i}>{s}</li>
        ))}
      </ul>
    </form>
  );
}`,"Giving an input a value but no onChange. Nobody can type in it.","Input-এ value দিয়ে onChange না দেওয়া। কেউ লিখতে পারবে না।","Why is error not a state?","error কেন state নয়?","It comes from amount, so we count it each time.","amount থেকেই আসে, তাই প্রতিবার হিসাব করি।",react(190)],
["Load data with useEffect · useEffect দিয়ে data আনা","useEffect runs after the screen is drawn. Use it to talk to things outside React, such as a server. Always show loading and error too.","Screen আঁকার পর useEffect চলে। React-এর বাইরের জিনিস, যেমন server-এর সাথে কথা বলতে লাগে। Loading ও error-ও দেখান।","First you put the plates on the table, then you go to bring the food.","আগে টেবিলে থালা দেন, তারপর খাবার আনতে যান।",r`import { useEffect, useState } from "react";

type Item = { id: number; name: string; price: number };
const address =
  'data:application/json,[{"id":1,"name":"Tea","price":20},{"id":2,"name":"Cake","price":50}]';

export default function App() {
  const [items, setItems] = useState<Item[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const stop = new AbortController();
    fetch(address, { signal: stop.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error("Server problem"))))
      .then(setItems)
      .catch((e) => {
        if (e.name !== "AbortError") setError("Could not load. Try again.");
      });
    return () => stop.abort(); // the page was closed
  }, []);

  if (error) return <p role="alert">{error}</p>;
  if (!items) return <p>Loading...</p>;
  return (
    <ul>
      {items.map((i) => (
        <li key={i.id}>
          {i.name}: {i.price} taka
        </li>
      ))}
    </ul>
  );
}`,"Leaving out the [] at the end. The request can run again and again.","শেষের [] না দেওয়া। Request বারবার চলতে পারে।","What does [userId] in place of [] do?","[]-এর বদলে [userId] দিলে কী হয়?","It loads again each time userId changes.","userId বদলালে আবার load করে।",react(110,{note:["Bigger apps often use a library such as TanStack Query for this. It also keeps old answers and tries again.","বড় app-এ এ জন্য প্রায়ই TanStack Query-র মতো library নেয়। এটি পুরোনো উত্তর রাখে ও আবার চেষ্টা করে।"]})],
["Your own hook · নিজের hook","A custom hook is a function whose name starts with use. It lets many components share the same logic.","Custom hook হলো use দিয়ে শুরু নামের function। অনেক component একই কাজ ভাগ করে নিতে পারে।","A shared water pump. Every house has a tap, but one pump does the work.","একটি পানির pump। প্রতি ঘরে কল, কাজ করে এক pump।",r`import { useEffect, useState } from "react";

function useSaved(name: string, start: string) {
  const [value, setValue] = useState(() => localStorage.getItem(name) ?? start);
  useEffect(() => {
    localStorage.setItem(name, value);
  }, [name, value]);
  return [value, setValue] as const;
}

export default function App() {
  const [shop, setShop] = useSaved("shop-name", "Asha Tea");
  const [city, setCity] = useSaved("shop-city", "Dhaka");
  return (
    <>
      <p>
        <input aria-label="Shop" value={shop} onChange={(e) => setShop(e.target.value)} />
      </p>
      <p>
        <input aria-label="City" value={city} onChange={(e) => setCity(e.target.value)} />
      </p>
      <p>
        <b>{shop}</b> in {city}
      </p>
    </>
  );
}`,"Calling a hook inside an if or a loop. Hooks must run in the same order every time.","if বা loop-এর ভেতরে hook ডাকা। Hook প্রতিবার একই ক্রমে চলতে হবে।","Do the two boxes share one state?","দুই ঘর কি একই state ব্যবহার করে?","No. Each call of the hook has its own state.","না। প্রতি ডাকে আলাদা state।",react(190)],
  ],
  job: [
["Start a real project · আসল project শুরু","Vite makes a new React and TypeScript project in one minute. You work in the src folder and publish the dist folder.","Vite এক মিনিটে React ও TypeScript project বানায়। কাজ করেন src-এ, publish করেন dist।","A ready kitchen. You only bring the food.","তৈরি রান্নাঘর। আপনি শুধু বাজার আনেন।",r`npm create vite@latest tea-shop -- --template react-ts
cd tea-shop
npm install
npm run dev        # opens on http://localhost:5173

# a simple folder plan
# src/
#   main.tsx         starts the app
#   App.tsx          pages and menu
#   pages/           one file for each page
#   components/      small shared parts
#   api/             all calls to the server
#   hooks/           your own hooks

npm run build      # makes the dist folder
npm run preview    # test the final version`,"Pushing node_modules to Git. Keep it in .gitignore.","node_modules Git-এ push করা। .gitignore-এ রাখুন।","Where do you put a secret API key?","গোপন API key কোথায় রাখবেন?","On the server. Everything in a frontend can be read by the user.","Server-এ। Frontend-এর সব কিছু user পড়তে পারেন।",{lang:"bash"}],
["Talk to a .NET API · .NET API-র সাথে কথা","Keep all server calls in one file. The server must allow your site's address (CORS), or the browser stops the answer.","Server-এর সব ডাক এক file-এ রাখুন। Server-কে আপনার site-এর ঠিকানা অনুমতি (CORS) দিতে হয়, নইলে browser উত্তর আটকায়।","One reception desk for the whole office. Every visitor goes through it.","পুরো অফিসের এক reception। সব অতিথি সেখান দিয়ে যান।",r`// src/api/client.ts
const base = import.meta.env.VITE_API_URL; // https://localhost:7001

export async function api<T>(path: string, body?: unknown): Promise<T> {
  const response = await fetch(base + path, {
    method: body ? "POST" : "GET",
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
    credentials: "include", // send the login cookie
  });
  if (response.status === 401) throw new Error("Please log in again");
  if (!response.ok) throw new Error("Something went wrong. Try again.");
  return response.json() as Promise<T>;
}

// use it
type Account = { id: number; owner: string; balance: number };
export const getAccounts = () => api<Account[]>("/api/accounts");

/* Program.cs in ASP.NET Core
builder.Services.AddCors(o => o.AddDefaultPolicy(p => p
    .WithOrigins("http://localhost:5173")
    .AllowAnyHeader().AllowAnyMethod().AllowCredentials()));
...
app.UseCors();
*/`,"Allowing every address in CORS to 'fix' the error. List only your own sites.","Error 'ঠিক' করতে CORS-এ সব ঠিকানা খুলে দেওয়া। শুধু নিজের site লিখুন।","The call works in Postman but not in the browser. Why?","Postman-এ চলে, browser-এ না। কেন?","Only browsers check CORS.","CORS শুধু browser যাচাই করে।",{lang:"typescript",norun:true}],
["Easy for everyone · সবার জন্য সহজ","Some people use a keyboard or a screen reader, not a mouse. Use real buttons, labels and good colour contrast.","অনেকে mouse নয়, keyboard বা screen reader ব্যবহার করেন। আসল button, label ও স্পষ্ট রং দিন।","A ramp beside the stairs. It helps wheelchairs, and also people with heavy bags.","সিঁড়ির পাশে ঢালু পথ। Wheelchair-এর কাজে লাগে, ভারী ব্যাগ থাকলেও।",r`<style>
  button:focus-visible, .fake:focus-visible { outline: 3px solid #1a5fb4; outline-offset: 2px; }
  .fake { display: inline-block; padding: 6px 12px; background: #ddd; }
</style>

<p>Press Tab. Which one can you reach?</p>
<div class="fake" onclick="say('div')">I am a div</div>
<button onclick="say('button')">I am a button</button>
<button aria-label="Close" onclick="say('close')">&times;</button>
<p id="out" role="status">Nothing pressed yet.</p>

<script>
  const say = (what) => (document.querySelector("#out").textContent = "Pressed: " + what);
</script>`,"Making a clickable div. The keyboard cannot reach it.","Click করা যায় এমন div। Keyboard সেখানে পৌঁছায় না।","Why does the × button need aria-label?","× button-এ aria-label কেন লাগে?","A screen reader would only say 'times'.","Screen reader শুধু 'times' বলত।",page(190)],
["Make it fast · দ্রুত করা","Send less. Load a page's code only when someone opens it, make images small, and measure before you change things.","কম পাঠান। কেউ খুললে তবেই page-এর code আনুন, ছবি ছোট করুন, বদলানোর আগে মাপুন।","For a day trip you do not carry your whole cupboard.","এক দিনের ভ্রমণে পুরো আলমারি নেন না।",r`import { lazy, Suspense, useState } from "react";

// In a project: const Report = lazy(() => import("./Report"));
// Here we make a slow page by hand, so you can see the waiting text
const Report = lazy(
  () =>
    new Promise<{ default: () => React.JSX.Element }>((done) =>
      setTimeout(() => done({ default: () => <p>The big report is here.</p> }), 1200),
    ),
);

export default function App() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button onClick={() => setOpen(true)}>Open the report</button>
      {open && (
        <Suspense fallback={<p>Loading the report...</p>}>
          <Report />
        </Suspense>
      )}
    </>
  );
}`,"Adding useMemo everywhere. Measure first. The React Compiler can do most of it for you.","সব জায়গায় useMemo। আগে মাপুন। React Compiler বেশির ভাগ নিজেই করে।","Which tool in Chrome gives a speed report?","Chrome-এর কোন tool গতির report দেয়?","Lighthouse","Lighthouse",react(110)],
["Test like a user · User-এর মতো test","Vitest runs the test. Testing Library finds things the way a person does, by the words on the screen.","Vitest test চালায়। Testing Library মানুষের মতো খোঁজে, screen-এর লেখা দেখে।","A taster eats the food. He does not read the recipe.","স্বাদ পরীক্ষক খাবার খেয়ে দেখেন, recipe পড়েন না।",r`// npm install -D vitest jsdom @testing-library/react @testing-library/user-event

// @vitest-environment jsdom
import { expect, test } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "./App"; // the cups counter from the State lesson

test("one more cup adds 20 taka", async () => {
  render(<App />);
  screen.getByText("20 taka");

  await userEvent.click(screen.getByRole("button", { name: "More" }));

  expect(screen.getByText("40 taka")).toBeTruthy();
});

// npx vitest`,"Testing the state inside a component. Test what the user sees.","Component-এর ভেতরের state test করা। User যা দেখেন তা test করুন।","Which tool tests the whole site in a real browser?","আসল browser-এ পুরো site কোন tool test করে?","Playwright or Cypress","Playwright বা Cypress",{lang:"tsx",norun:true}],
["Full project: expense tracker · পুরো project: খরচের হিসাব","This joins the ideas: state, a form, a list, a total and saved data.","সব ধারণা একসাথে: state, form, তালিকা, মোট ও রাখা data।","You learned the wheel, the brake and the gear. Now you drive.","Steering, brake, gear শিখেছেন। এবার গাড়ি চালান।",r`import { useEffect, useState } from "react";

type Cost = { id: string; name: string; taka: number };

const load = (): Cost[] => {
  try {
    return JSON.parse(localStorage.getItem("costs") ?? "[]");
  } catch {
    return [];
  }
};

export default function App() {
  const [costs, setCosts] = useState(load);
  const [name, setName] = useState("");
  const [taka, setTaka] = useState("");

  useEffect(() => localStorage.setItem("costs", JSON.stringify(costs)), [costs]);

  const total = costs.reduce((sum, c) => sum + c.taka, 0);
  const ready = name.trim() !== "" && Number(taka) > 0;

  function add(event: React.FormEvent) {
    event.preventDefault();
    if (!ready) return;
    setCosts([{ id: String(Date.now()), name: name.trim(), taka: Number(taka) }, ...costs]);
    setName("");
    setTaka("");
  }

  return (
    <>
      <form onSubmit={add}>
        <input aria-label="What" placeholder="What" value={name} onChange={(e) => setName(e.target.value)} />{" "}
        <input aria-label="Taka" placeholder="Taka" inputMode="numeric" value={taka} onChange={(e) => setTaka(e.target.value)} />{" "}
        <button disabled={!ready}>Add</button>
      </form>
      <h3>Total: {total.toLocaleString()} taka</h3>
      {costs.length === 0 && <p>No costs yet. Add your first one.</p>}
      <ul>
        {costs.map((c) => (
          <li key={c.id}>
            {c.name}: {c.taka}{" "}
            <button aria-label={"Remove " + c.name} onClick={() => setCosts(costs.filter((x) => x.id !== c.id))}>
              &times;
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}`,"Building everything at once. Make the list first, then the form, then saving.","সব একসাথে বানানো। আগে তালিকা, পরে form, তারপর save।","What would you add next?","এরপর কী যোগ করবেন?","A month filter, a chart, or a .NET API to keep the data.","মাসের filter, chart, বা data রাখতে .NET API।",react(300)],
["Frontend interview practice · Frontend interview অনুশীলন","Interviewers love this question: in which order do these lines print? Normal code first, then promises, then timers.","Interview-এর প্রিয় প্রশ্ন: লাইনগুলো কোন ক্রমে ছাপবে? আগে সাধারণ code, পরে promise, শেষে timer।","At a clinic: the patient inside first, then people with a serial, then those told to come later.","Clinic-এ: ভেতরের রোগী আগে, তারপর serial, তারপর যাঁদের পরে আসতে বলা।",r`setTimeout(() => console.log("4. timer"), 0);
Promise.resolve().then(() => console.log("3. promise"));
console.log("1. first line");
console.log("2. last line");

// A closure remembers its own value
function counter() {
  let n = 0;
  return () => ++n;
}
const a = counter(), b = counter();
a(); a();
console.log("closure:", a(), b());

// Wait until the user stops typing
function debounce(work, ms) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => work(...args), ms);
  };
}
const search = debounce((word) => console.log("search for:", word), 50);
search("d"); search("dh"); search("dhaka");`,"Saying 'I know React' with no project to show. Put two small live projects on GitHub.","'React জানি' বলা, কিন্তু দেখানোর project নেই। GitHub-এ দুটি ছোট live project রাখুন।","Props or state: which one can the component change?","Props না state: component কোনটি বদলাতে পারে?","State. Props come from the parent.","State। Props আসে parent থেকে।",js()],
  ],
};
