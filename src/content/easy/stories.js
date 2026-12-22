// Easy everyday picture for the C# lessons, keyed by lesson id.
// s: story [en, bn]; m: common mistake [en, bn].
export default {
  "17-0": {
    s: [
      "You write a recipe, and a cook follows it. Your code is the recipe. The computer is the cook. 'dotnet run' says: start cooking.",
      "আপনি রেসিপি লেখেন, রাঁধুনি তা দেখে রান্না করে। Code হলো রেসিপি, computer হলো রাঁধুনি। 'dotnet run' মানে: রান্না শুরু করো।",
    ],
    m: [
      "Running dotnet run in the wrong folder. Go into the folder that has the .csproj file first.",
      "ভুল folder-এ dotnet run চালানো। আগে .csproj file আছে এমন folder-এ যান।",
    ],
  },
  "17-1": {
    s: [
      "Write is like writing a word and keeping your pen on the same line. WriteLine writes the word, then moves the pen to the next line.",
      "Write মানে একটি শব্দ লিখে কলম একই লাইনে রাখা। WriteLine মানে শব্দ লিখে কলম পরের লাইনে নেওয়া।",
    ],
    m: [
      "Using Write twice and expecting two lines. Both texts stay on one line.",
      "দুবার Write দিয়ে দুই লাইন আশা করা। দুটো লেখাই এক লাইনে থাকে।",
    ],
  },
  "17-2": {
    s: [
      "A shopkeeper asks your name and waits. ReadLine does the same: the program stops and waits until you type and press Enter.",
      "দোকানদার নাম জিজ্ঞেস করে অপেক্ষা করেন। ReadLine-ও তাই: আপনি লিখে Enter চাপা পর্যন্ত program থেমে থাকে।",
    ],
    m: [
      "Treating the input as a number. ReadLine always gives text, and it can give null.",
      "Input-কে সংখ্যা ধরে নেওয়া। ReadLine সবসময় লেখা দেয়, null-ও দিতে পারে।",
    ],
  },
  "17-3": {
    s: [
      "A comment is a sticky note on your homework. The teacher does not mark it, but it helps the reader. The semicolon is the full stop at the end of a sentence.",
      "Comment হলো খাতায় লাগানো ছোট চিরকুট। শিক্ষক নম্বর দেন না, কিন্তু পড়তে সুবিধা হয়। Semicolon হলো বাক্যের শেষের দাঁড়ি।",
    ],
    m: [
      "Forgetting a semicolon or a closing brace. The compiler then shows an error near that line.",
      "Semicolon বা শেষের বন্ধনী ভুলে যাওয়া। তখন compiler ওই লাইনের কাছে error দেখায়।",
    ],
  },
  "17-4": {
    s: [
      "A value type is a photocopy: write on the copy and the original stays clean. A reference type is a shared notebook: you both see every change.",
      "Value type হলো photocopy: কপিতে লিখলে আসলটি বদলায় না। Reference type হলো দুজনের একই খাতা: একজন লিখলে অন্যজনও দেখে।",
    ],
    m: [
      "Thinking b = a copies a class object. Both names point to the same object, so a change through b is seen through a.",
      "b = a দিলে class object কপি হয় ভাবা। দুটো নাম একই object ধরে, তাই b দিয়ে বদলালে a-তেও দেখা যায়।",
    ],
  },
  "17-5": {
    s: [
      "A variable is a box with a name label. You put a value in it, and you can swap the value later. The box only takes one kind of thing.",
      "Variable হলো নাম লেখা একটি বাক্স। ভেতরে মান রাখেন, পরে বদলাতেও পারেন। বাক্সটি শুধু এক ধরনের জিনিস নেয়।",
    ],
    m: [
      "Reading a local variable before giving it a value. C# will not compile that code.",
      "মান দেওয়ার আগেই local variable পড়া। C# সেই code compile করে না।",
    ],
  },
  "17-6": {
    s: [
      "You want to use '25' as a number, but it is written on paper as text. Parse trusts the paper. TryParse first checks that it really is a number.",
      "কাগজে লেখা '25' দিয়ে হিসাব করবেন। Parse কাগজটি বিশ্বাস করে নেয়। TryParse আগে দেখে এটি সত্যিই সংখ্যা কি না।",
    ],
    m: [
      "Using int.Parse on user input. Text like 'abc' stops the program with an error. Use TryParse.",
      "User-এর input-এ int.Parse দেওয়া। 'abc' এলে program error দিয়ে থামে। TryParse নিন।",
    ],
  },
  "17-7": {
    s: [
      "Share 7 sweets between 2 children: each gets 3 and 1 is left. In C#, 7 / 2 is 3 and 7 % 2 is 1.",
      "৭টি মিষ্টি ২ জনকে দিলে প্রত্যেকে ৩টি পায়, ১টি বাকি থাকে। C#-এ 7 / 2 হলো 3, আর 7 % 2 হলো 1।",
    ],
    m: [
      "Expecting 7 / 2 to be 3.5. Whole numbers drop the fraction. Write 7 / 2.0 or use decimal.",
      "7 / 2 = 3.5 আশা করা। পূর্ণসংখ্যার ভাগে দশমিক বাদ যায়। 7 / 2.0 লিখুন বা decimal নিন।",
    ],
  },
  "17-8": {
    s: [
      "If it rains, take an umbrella. Else if it is sunny, take a cap. Else, just go. The first true answer wins.",
      "বৃষ্টি হলে ছাতা নিন। না হলে রোদ থাকলে টুপি নিন। কোনোটাই না হলে এমনিই যান। প্রথম যেটি সত্য, সেটিই চলে।",
    ],
    m: [
      "Putting a wide check first. If score >= 40 comes before score >= 80, nobody reaches the 80 branch.",
      "বড় শর্ত আগে দেওয়া। score >= 40 আগে থাকলে কেউ আর score >= 80 পর্যন্ত পৌঁছায় না।",
    ],
  },
  "17-9": {
    s: [
      "for: walk exactly 10 steps. while: keep walking until you are home. foreach: greet every person in the line once.",
      "for: ঠিক ১০ পা হাঁটুন। while: বাড়ি না পৌঁছানো পর্যন্ত হাঁটুন। foreach: লাইনের প্রত্যেককে একবার সালাম দিন।",
    ],
    m: [
      "Forgetting to change the counter in a while loop. The loop then never stops.",
      "while loop-এ counter না বদলানো। তখন loop আর থামে না।",
    ],
  },
  "17-10": {
    s: [
      "A method is a juice machine. You put in fruit (parameters), and juice comes out (the return value). Use the same machine as often as you like.",
      "Method হলো জুসের মেশিন। ফল দেন (parameter), জুস বের হয় (return value)। একই মেশিন যতবার খুশি চালান।",
    ],
    m: [
      "Calling the method but not using its result. Save the answer in a variable or print it.",
      "Method ডেকে ফলটি ব্যবহার না করা। উত্তরটি variable-এ রাখুন বা print করুন।",
    ],
  },
  "17-11": {
    s: [
      "A void method is like switching on a light: it does a job but hands nothing back. Things made inside a room stay inside that room; that is scope.",
      "void method হলো বাতি জ্বালানোর মতো: কাজ করে, কিন্তু কিছু ফেরত দেয় না। এক ঘরের জিনিস সেই ঘরেই থাকে, এটাই scope।",
    ],
    m: [
      "Trying to use a variable outside the braces where it was made. It does not exist there.",
      "যে বন্ধনীর ভেতরে variable বানানো, তার বাইরে সেটি ব্যবহার করা। বাইরে সেটি নেই।",
    ],
  },
  "17-12": {
    s: [
      "You say 'open' for a door, a bottle and a book. Same word, different action, chosen by what you hold. Overloads work the same way.",
      "দরজা, বোতল, বই, সবকিছুতেই বলি 'খোলো'। শব্দ এক, কাজ আলাদা, হাতে কী আছে তার উপর। Overload-ও তাই।",
    ],
    m: [
      "Changing only the return type. The parameters must also be different.",
      "শুধু return type বদলানো। Parameter-ও আলাদা হতে হবে।",
    ],
  },
  "17-13": {
    s: [
      "A lambda is a quick note, not a full letter. 'x => x * 2' says: take x, give back double.",
      "Lambda হলো পুরো চিঠি নয়, ছোট চিরকুট। 'x => x * 2' মানে: x নাও, দ্বিগুণ ফেরত দাও।",
    ],
    m: [
      "Forgetting that a lambda sees the latest value of an outer variable, not the value from when it was written.",
      "Lambda বাইরের variable-এর শেষ মান দেখে, লেখার সময়ের মান নয়। এটি ভুলে যাওয়া।",
    ],
  },
  "17-14": {
    s: [
      "A delegate is a phone number for a method. You can give the number to someone, and they call it later.",
      "Delegate হলো method-এর ফোন নম্বর। নম্বরটি কাউকে দিলে সে পরে ফোন করতে পারে।",
    ],
    m: [
      "Mixing up Func and Action. Func returns a value; Action returns nothing.",
      "Func ও Action গুলিয়ে ফেলা। Func মান ফেরত দেয়, Action কিছু ফেরত দেয় না।",
    ],
  },
  "17-15": {
    s: [
      "An array is an egg tray with a fixed number of holes. The first hole is number 0, not 1.",
      "Array হলো নির্দিষ্ট খোপের ডিমের ট্রে। প্রথম খোপের নম্বর 0, 1 নয়।",
    ],
    m: [
      "Reading items[items.Length]. The last item is at Length - 1.",
      "items[items.Length] পড়া। শেষ জিনিসটি থাকে Length - 1 নম্বরে।",
    ],
  },
  "17-16": {
    s: [
      "A List is a shopping list. You can add a line at any time, and it grows by itself.",
      "List হলো বাজারের ফর্দ। যখন খুশি নতুন লাইন যোগ করুন, নিজেই বড় হয়।",
    ],
    m: [
      "Removing items inside a foreach over the same list. That throws an error. Use RemoveAll.",
      "একই list-এর foreach-এর ভেতরে জিনিস মোছা। এতে error আসে। RemoveAll নিন।",
    ],
  },
  "17-17": {
    s: [
      "A class is a house plan. An object is a real house built from it. One plan can build many houses.",
      "Class হলো বাড়ির নকশা। Object হলো সেই নকশায় বানানো আসল বাড়ি। এক নকশায় অনেক বাড়ি হয়।",
    ],
    m: [
      "Using an object before making it with new. The variable is null, so the program fails.",
      "new দিয়ে বানানোর আগেই object ব্যবহার করা। Variable তখন null, তাই program আটকে যায়।",
    ],
  },
  "17-18": {
    s: [
      "Where is a tea strainer. Only what passes your rule comes through. The pot itself does not change.",
      "Where হলো চায়ের ছাঁকনি। শর্ত মিললে তবেই পার হয়। পাতিলের চা বদলায় না।",
    ],
    m: [
      "Thinking Where runs at once. It runs when you loop over it or call ToList.",
      "Where সাথে সাথে চলে ভাবা। Loop করলে বা ToList দিলে তবেই চলে।",
    ],
  },
  "17-19": {
    s: [
      "From a stack of ID cards you copy only the names. Select does that: one result for each item, in a new shape.",
      "অনেক পরিচয়পত্র থেকে শুধু নাম লিখে নিচ্ছেন। Select তাই করে: প্রতিটি থেকে একটি নতুন ফল।",
    ],
    m: [
      "Using Select to filter. Select changes items; Where picks items.",
      "বাছাই করতে Select দেওয়া। Select জিনিস বদলায়, Where জিনিস বাছে।",
    ],
  },
  "17-20": {
    s: [
      "Line up students by marks. If two have the same marks, sort those two by name. That second rule is ThenBy.",
      "ছাত্রদের নম্বর অনুযায়ী দাঁড় করান। দুজনের নম্বর সমান হলে নাম দেখে সাজান। এই দ্বিতীয় নিয়মটি ThenBy।",
    ],
    m: [
      "Calling OrderBy twice. The second call replaces the first order. Use ThenBy.",
      "দুবার OrderBy দেওয়া। দ্বিতীয়টি প্রথম সাজানো বদলে দেয়। ThenBy নিন।",
    ],
  },
  "17-21": {
    s: [
      "You look for the first red pen in a drawer. If there is none, you come back with an empty hand. That empty hand is null.",
      "Drawer-এ প্রথম লাল কলমটি খুঁজছেন। না পেলে খালি হাতে ফেরেন। এই খালি হাতই null।",
    ],
    m: [
      "Using the result without checking it. If it is null, user.Name fails.",
      "ফল না দেখেই ব্যবহার করা। Null হলে user.Name-এ error আসে।",
    ],
  },
  "17-22": {
    s: [
      "You carry eggs with a tray below. If one falls, the tray catches it and you decide what to do. try carries, catch is the tray.",
      "ডিম নিচ্ছেন, নিচে একটি ট্রে ধরা। একটি পড়লে ট্রে ধরে ফেলে, তারপর আপনি ঠিক করেন কী করবেন। try হলো নেওয়া, catch হলো ট্রে।",
    ],
    m: [
      "Writing an empty catch block. The error disappears and nobody knows what went wrong.",
      "খালি catch লেখা। Error হারিয়ে যায়, কী ভুল হলো কেউ জানে না।",
    ],
  },
  "17-23": {
    s: [
      "A building has floors 0 to 4. Pressing 5 in the lift is an error. Check how many floors there are first.",
      "দালানে 0 থেকে 4 তলা। Lift-এ 5 চাপলে ভুল। আগে দেখুন কয়টি তলা আছে।",
    ],
    m: [
      "Using i <= items.Length in a loop. The last step goes outside. Use i < items.Length.",
      "Loop-এ i <= items.Length লেখা। শেষ ধাপটি বাইরে চলে যায়। i < items.Length লিখুন।",
    ],
  },
  "17-24": {
    s: [
      "You do not photocopy a page to read three lines. You put a small window over them. Span is that window: no copy is made.",
      "তিনটি লাইন পড়তে পাতা photocopy করেন না, উপরে ছোট জানালা রাখেন। Span হলো সেই জানালা: কোনো কপি হয় না।",
    ],
    m: [
      "Changing a span and forgetting that the original array changes too.",
      "Span বদলালে মূল array-ও বদলায়, এটি ভুলে যাওয়া।",
    ],
  },
  "17-25": {
    s: [
      "ReadAllText is reading a whole letter in one go. Good for a letter, bad for a huge book.",
      "ReadAllText মানে পুরো চিঠি একবারে পড়া। চিঠির জন্য ভালো, বিশাল বইয়ের জন্য নয়।",
    ],
    m: [
      "Not checking that the file exists. A wrong path gives FileNotFoundException.",
      "File আছে কি না না দেখা। ভুল path দিলে FileNotFoundException আসে।",
    ],
  },
  "17-26": {
    s: [
      "WriteAllText wipes the board and writes again. AppendAllText adds one more line at the bottom.",
      "WriteAllText বোর্ড মুছে নতুন করে লেখে। AppendAllText নিচে আরেকটি লাইন যোগ করে।",
    ],
    m: [
      "Using WriteAllText when you wanted to add. The old text is lost.",
      "যোগ করতে গিয়ে WriteAllText দেওয়া। আগের লেখা হারিয়ে যায়।",
    ],
  },
  "17-27": {
    s: [
      "You drink a big bottle one glass at a time. StreamReader reads a big file one line at a time.",
      "বড় বোতলের পানি এক গ্লাস করে খান। StreamReader বড় file এক লাইন করে পড়ে।",
    ],
    m: [
      "Forgetting using. The file may stay open and block others.",
      "using ভুলে যাওয়া। File খোলা থেকে অন্যদের আটকে দিতে পারে।",
    ],
  },
  "17-28": {
    s: [
      "You tell a rickshaw driver the place before the ride starts. args is what you tell the program before it starts.",
      "রিকশা ছাড়ার আগে চালককে জায়গার নাম বলেন। args হলো program শুরুর আগে তাকে বলা কথা।",
    ],
    m: [
      "Reading args[0] when nothing was given. Check args.Length first.",
      "কিছু না দিলেও args[0] পড়া। আগে args.Length দেখুন।",
    ],
  },
  "17-29": {
    s: [
      "You order tea and read the paper until it comes. You do not stand frozen at the stove. await works like that.",
      "চা অর্ডার দিয়ে আসা পর্যন্ত খবরের কাগজ পড়েন। চুলার পাশে দাঁড়িয়ে থাকেন না। await ঠিক তাই।",
    ],
    m: [
      "Forgetting await, or using .Result. Errors get lost, or the program gets stuck.",
      "await ভুলে যাওয়া বা .Result দেওয়া। Error হারায়, নয়তো program আটকে যায়।",
    ],
  },
  "17-30": {
    s: [
      "A form marks some boxes 'optional'. string? means: this box may be empty, so look before you use it.",
      "Form-এ কিছু ঘরে লেখা থাকে 'ঐচ্ছিক'। string? মানে: ঘরটি খালি হতে পারে, আগে দেখে নিন।",
    ],
    m: [
      "Adding ! just to hide the warning. The value can still be null when the program runs.",
      "Warning লুকাতে ! দেওয়া। চলার সময় মানটি তবুও null হতে পারে।",
    ],
  },
  "17-31": {
    s: [
      "One lunch box design works for rice, fruit or bread. T is the food you choose later.",
      "এক নকশার টিফিন বক্সে ভাত, ফল বা রুটি রাখা যায়। T হলো পরে ঠিক করা খাবার।",
    ],
    m: [
      "Using object instead of T. The compiler can no longer catch a wrong type.",
      "T-এর বদলে object নেওয়া। তখন compiler ভুল type ধরতে পারে না।",
    ],
  },
  "17-32": {
    s: [
      "A record is a printed receipt. You do not rub out a number. You print a new receipt with the change; that is 'with'.",
      "Record হলো ছাপানো রসিদ। সংখ্যা ঘষে বদলান না, বদলটুকু নিয়ে নতুন রসিদ ছাপেন। এটাই 'with'।",
    ],
    m: [
      "Thinking everything inside a record is locked. A List inside it can still change.",
      "Record-এর ভেতরে সব বন্ধ ভাবা। ভেতরের List তবুও বদলানো যায়।",
    ],
  },
  "17-33": {
    s: [
      "A Dictionary is a phone book: find the name, get the number. A HashSet is a guest list: each name appears once.",
      "Dictionary হলো ফোন বই: নাম খুঁজুন, নম্বর পান। HashSet হলো অতিথির তালিকা: প্রতিটি নাম একবার।",
    ],
    m: [
      "Reading a missing key with map[key]. It throws an error. Use TryGetValue.",
      "নেই এমন key map[key] দিয়ে পড়া। এতে error আসে। TryGetValue নিন।",
    ],
  },
  "17-34": {
    s: [
      "Borrow a library book, read it, return it. 'using' returns it for you, even if something goes wrong.",
      "Library-র বই নিন, পড়ুন, ফেরত দিন। 'using' নিজেই ফেরত দেয়, মাঝে সমস্যা হলেও।",
    ],
    m: [
      "Waiting for the garbage collector to close files. It may be late. Use using.",
      "File বন্ধ করতে garbage collector-এর ভরসায় থাকা। দেরি হতে পারে। using দিন।",
    ],
  },
  "17-35": {
    s: [
      "A post office sorts letters by looking at them: local, city or abroad. A switch expression sorts values the same way.",
      "ডাকঘর চিঠি দেখে ভাগ করে: এলাকা, শহর, বিদেশ। Switch expression মানকে একইভাবে ভাগ করে।",
    ],
    m: [
      "Leaving out the last _ case. An unexpected value then throws an error.",
      "শেষের _ case না দেওয়া। অচেনা মান এলে তখন error আসে।",
    ],
  },
  "17-36": {
    s: [
      "JSON is a parcel label everyone can read. Your object goes into the box, and the other side opens it into an object again.",
      "JSON হলো সবার পড়ার মতো parcel-এর লেবেল। আপনার object বাক্সে যায়, অন্য পাশ খুলে আবার object পায়।",
    ],
    m: [
      "Changing a JSON field name without warning. Apps that use your API break.",
      "না জানিয়ে JSON field-এর নাম বদলানো। আপনার API ব্যবহার করা app ভেঙে যায়।",
    ],
  },
  "17-37": {
    s: [
      "Dhaka and London call the same moment by different clock times. Save the moment in UTC, and show each person their own time.",
      "একই মুহূর্তে ঢাকা ও লন্ডনের ঘড়ি আলাদা সময় দেখায়। মুহূর্তটি UTC-তে রাখুন, দেখানোর সময় যার যার সময় দেখান।",
    ],
    m: [
      "Saving DateTime.Now on servers in different places. The saved times do not match.",
      "আলাদা জায়গার server-এ DateTime.Now save করা। সময়গুলো তখন মেলে না।",
    ],
  },
  "17-38": {
    s: [
      "Ask the shop for 'red shirts only', or bring home every shirt and sort them there. IQueryable asks the database first. IEnumerable sorts at home.",
      "দোকানে বলুন 'শুধু লাল শার্ট', অথবা সব শার্ট বাড়ি এনে বাছুন। IQueryable আগে database-কে বলে। IEnumerable বাড়িতে এনে বাছে।",
    ],
    m: [
      "Calling ToList before Where. The whole table is loaded first.",
      "Where-এর আগে ToList দেওয়া। তখন পুরো table আগে চলে আসে।",
    ],
  },
  "18-0": {
    s: [
      "You leave a restaurant before the food comes. Tell the kitchen to stop, or it cooks for nobody. The token carries that message.",
      "খাবার আসার আগেই restaurant ছেড়ে গেলেন। রান্নাঘরকে থামতে বলুন, না হলে মিছেমিছি রান্না হবে। Token সেই খবরটি পৌঁছায়।",
    ],
  },
  "18-1": {
    s: [
      "Two people edit the same paper form. Before saving, check that the form is still the version you read. If not, look again.",
      "দুজন একই form ঠিক করছে। Save-এর আগে দেখুন form-টি আপনার পড়া version-ই আছে কি না। না থাকলে আবার দেখুন।",
    ],
  },
  "18-2": {
    s: [
      "You press the lift button five times, but the lift comes once. An idempotency key makes a repeated payment request count once.",
      "Lift-এর বোতাম পাঁচবার চাপলেও lift একবারই আসে। Idempotency key একই payment request বারবার এলেও একবার ধরে।",
    ],
  },
  "18-3": {
    s: [
      "You write a letter and put it in the outgoing tray in the same step. The postman takes it later. Nothing is forgotten, even if he is late.",
      "চিঠি লিখে একই সাথে 'পাঠাতে হবে' ট্রেতে রাখেন। ডাকপিয়ন পরে নেয়। দেরি হলেও কিছু হারায় না।",
    ],
  },
  "18-4": {
    s: [
      "Liveness asks: is the shopkeeper awake? Readiness asks: is the shop open and ready to sell?",
      "Liveness জানতে চায়: দোকানদার জেগে আছেন? Readiness জানতে চায়: দোকান খোলা, বিক্রির জন্য তৈরি?",
    ],
  },
  "18-5": {
    s: [
      "The same tea recipe works everywhere, but each shop sets its own price. Config is the price board. Secrets stay in the locked drawer.",
      "চায়ের রেসিপি সব দোকানে এক, দাম আলাদা। Config হলো দামের বোর্ড। Secret থাকে তালা দেওয়া drawer-এ।",
    ],
  },
  "18-6": {
    s: [
      "Testing each bicycle part is good, but you must also ride the bicycle. An integration test rides the whole app.",
      "Bicycle-এর প্রতিটি অংশ পরীক্ষা ভালো, তবে চালিয়েও দেখতে হয়। Integration test পুরো app চালিয়ে দেখে।",
    ],
  },
  "18-7": {
    s: [
      "You put a bookmark in a book and start from there next time. You do not count pages from the start again.",
      "বইয়ে bookmark রেখে পরের বার সেখান থেকে শুরু করেন। আবার শুরু থেকে পাতা গোনেন না।",
    ],
  },
};
