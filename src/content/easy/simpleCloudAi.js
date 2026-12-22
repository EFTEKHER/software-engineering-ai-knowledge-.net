// Plain meanings for cloud, DevOps, AI, network and Linux lessons: [English, বাংলা].
// A string points to the lesson that already explains the same topic.
export default {
  // AWS
  "13-0": [
    "EC2 is a computer you rent from Amazon. You choose the size and look after what runs on it.",
    "EC2 হলো Amazon থেকে ভাড়া নেওয়া computer। Size আপনি বাছেন, ভেতরে যা চলে তা আপনিই দেখেন।",
  ],
  "13-1": [
    "S3 is a place to keep files online. Files live in a bucket, and each has its own key.",
    "S3 হলো online-এ file রাখার জায়গা। File থাকে bucket-এ, প্রতিটির নিজের key আছে।",
  ],
  "13-2": [
    "IAM decides who can do what in your AWS account.",
    "আপনার AWS account-এ কে কী করতে পারবে, IAM তা ঠিক করে।",
  ],
  "13-3": [
    "RDS is a database that AWS runs for you. You still design the tables and write good queries.",
    "RDS হলো AWS-এর চালানো database। Table সাজানো ও ভালো query লেখা আপনার কাজ।",
  ],
  "13-4": [
    "Route 53 turns a website name into an address, like a phone book.",
    "Route 53 website-এর নাম থেকে ঠিকানা দেয়, ফোন বইয়ের মতো।",
  ],
  "13-5": [
    "A VPC is your own private network in the cloud. You decide what can come in and go out.",
    "VPC হলো cloud-এ আপনার নিজের private network। কী ঢুকবে, কী বের হবে আপনি ঠিক করেন।",
  ],
  "13-6": [
    "Lambda runs your code only when something happens. There is no server for you to look after.",
    "Lambda কিছু ঘটলে তবেই আপনার code চালায়। কোনো server দেখতে হয় না।",
  ],
  "13-7": [
    "CloudFront is Amazon's CDN. It keeps copies of your files near the users.",
    "CloudFront হলো Amazon-এর CDN। User-এর কাছে আপনার file-এর কপি রাখে।",
  ],
  "13-8": "8-1",
  "13-9": [
    "Add servers when many people come, and remove them when it is quiet. A new server needs a little time to start.",
    "মানুষ বাড়লে server বাড়ান, কমলে কমান। নতুন server চালু হতে একটু সময় লাগে।",
  ],
  "13-10": [
    "SNS sends one message to many places at the same time.",
    "SNS একটি বার্তা একসাথে অনেক জায়গায় পাঠায়।",
  ],
  "13-11": [
    "SQS is a line of messages. A worker takes one, does the job, and then deletes it.",
    "SQS হলো বার্তার লাইন। Worker একটি নেয়, কাজ করে, তারপর মুছে দেয়।",
  ],
  "13-12": [
    "DynamoDB is a very fast database where you find data by its key. Decide the key first.",
    "DynamoDB খুব দ্রুত database, key দিয়ে data খোঁজেন। আগে key ঠিক করুন।",
  ],
  "13-13": "8-5",
  "13-14": "6-12",
  "13-15": [
    "CloudWatch shows the health of your AWS things: numbers, logs and alarms.",
    "CloudWatch আপনার AWS জিনিসের অবস্থা দেখায়: সংখ্যা, log ও alarm।",
  ],
  "13-16": [
    "ECS runs your containers on AWS and keeps the right number running.",
    "ECS AWS-এ আপনার container চালায় ও ঠিক সংখ্যা চালু রাখে।",
  ],
  "13-17": [
    "EKS is Kubernetes on AWS. AWS runs its main part, and you look after your apps.",
    "EKS হলো AWS-এ Kubernetes। মূল অংশ AWS চালায়, app আপনি দেখেন।",
  ],
  "13-18": [
    "ECR is a store for your Docker images on AWS.",
    "ECR হলো AWS-এ Docker image রাখার গুদাম।",
  ],
  "13-19": [
    "Write your cloud setup in a file, and AWS builds it for you. You can build the same thing again at any time.",
    "Cloud-এর নকশা file-এ লিখুন, AWS বানিয়ে দেয়। একই জিনিস যখন খুশি আবার বানানো যায়।",
  ],
  // DevOps
  "14-0": [
    "Bash is where you type commands to run programs. Put text in quotes when it has spaces.",
    "Bash-এ command লিখে program চালান। লেখার মাঝে ফাঁকা থাকলে quote দিন।",
  ],
  "14-1": [
    "To reach a service you need its address, a path to it, permission to enter, and a program that is listening.",
    "একটি service-এ পৌঁছাতে লাগে ঠিকানা, পথ, ঢোকার অনুমতি, আর শুনছে এমন program।",
  ],
  "14-2": [
    "Git keeps the history of your code. GitHub is a website where a team shares that code and checks each other's work.",
    "Git code-এর ইতিহাস রাখে। GitHub হলো website, যেখানে team code ভাগ করে ও একে অন্যের কাজ দেখে।",
  ],
  "14-3": [
    "Docker packs your app with everything it needs. The pack is an image; a running pack is a container.",
    "Docker app-কে দরকারি সবকিছুসহ প্যাক করে। প্যাকেট হলো image, চলমান প্যাকেট হলো container।",
  ],
  "14-4": [
    "Write your app, database and cache in one file, and start them all together.",
    "App, database ও cache এক file-এ লিখুন, সব একসাথে চালু করুন।",
  ],
  "14-5": [
    "You say how many copies of your app you want. Kubernetes keeps that many running.",
    "App-এর কত কপি চান বলুন। Kubernetes ততগুলো চালু রাখে।",
  ],
  "14-6": [
    "Helm packs your Kubernetes files so you can use them again. You only change a few values.",
    "Helm Kubernetes-এর file প্যাক করে, তাই বারবার ব্যবহার করা যায়। শুধু কয়েকটি মান বদলান।",
  ],
  "14-7": "7-18",
  "14-8": [
    "GitHub Actions runs jobs by itself, for example testing your code each time you push.",
    "GitHub Actions নিজে কাজ চালায়, যেমন প্রতিবার push করলে code test করা।",
  ],
  "14-9": "7-17",
  "14-10": [
    "Write the cloud setup you want in files. Terraform first shows what will change, and then makes the change.",
    "কেমন cloud চান file-এ লিখুন। Terraform আগে দেখায় কী বদলাবে, তারপর বদলায়।",
  ],
  "14-11": [
    "Ansible sets up many servers in the same way from one list of steps. You can run it again safely.",
    "Ansible একটি ধাপের তালিকা দিয়ে অনেক server একইভাবে সাজায়। আবার চালালেও সমস্যা হয় না।",
  ],
  "14-12": [
    "Nginx stands in front of your app. It takes the visitor's request and passes it to the right app.",
    "Nginx app-এর সামনে থাকে। Request নিয়ে ঠিক app-এর কাছে পাঠায়।",
  ],
  "14-13": "8-1",
  "14-14": [
    "Prometheus reads numbers from your apps every few seconds and saves them over time.",
    "Prometheus কয়েক সেকেন্ড পরপর app থেকে সংখ্যা পড়ে ও সময় ধরে রাখে।",
  ],
  "14-15": [
    "Grafana draws those numbers as charts, so you see problems quickly.",
    "Grafana সেই সংখ্যা দিয়ে chart আঁকে, তাই সমস্যা দ্রুত চোখে পড়ে।",
  ],
  "14-16": [
    "ELK collects logs from all your apps in one place, so you can search and see them.",
    "ELK সব app-এর log এক জায়গায় আনে, যাতে খুঁজে দেখতে পারেন।",
  ],
  "14-17": [
    "Keep two copies of your system. Test the new one, then move the users to it. If it is bad, move them back.",
    "System-এর দুটি কপি রাখুন। নতুনটি পরীক্ষা করে user-দের সেখানে নিন। খারাপ হলে ফিরিয়ে আনুন।",
  ],
  "14-18": "13-9",
  "14-19": "6-12",
  // Agentic AI
  "15-0": [
    "A language model guesses the next piece of text, again and again. Its answer can sound right and still be wrong.",
    "Language model বারবার পরের লেখার টুকরো অনুমান করে। উত্তর শুনতে ঠিক লাগলেও ভুল হতে পারে।",
  ],
  "15-1": [
    "AI reads text in small pieces called tokens. It can hold only so many at one time; that limit is the context window.",
    "AI লেখা পড়ে ছোট টুকরোয়, নাম token। একবারে সীমিত token ধরে, এই সীমাই context window।",
  ],
  "15-2": [
    "Tell the AI clearly what you want, what it should know, and how the answer should look.",
    "AI-কে স্পষ্ট বলুন কী চান, কী জানা দরকার, আর উত্তর দেখতে কেমন হবে।",
  ],
  "15-3": [
    "Ask the AI to fill in a form, not write free text. Your code can then read it. Still check that the values are true.",
    "AI-কে খোলা লেখা নয়, form পূরণ করতে বলুন। তাহলে code পড়তে পারে। মান সত্য কি না তবুও দেখুন।",
  ],
  "15-4": [
    "An embedding turns text into numbers. Texts with close meanings get close numbers.",
    "Embedding লেখাকে সংখ্যায় বদলায়। কাছাকাছি অর্থের লেখা কাছাকাছি সংখ্যা পায়।",
  ],
  "15-5": [
    "A vector database finds the texts closest in meaning to your question.",
    "Vector database আপনার প্রশ্নের অর্থের সবচেয়ে কাছের লেখা খুঁজে দেয়।",
  ],
  "15-6": [
    "RAG first finds the right pages, then gives them to the AI. The AI answers from those pages.",
    "RAG আগে ঠিক পাতা খোঁজে, তারপর AI-কে দেয়। AI সেই পাতা থেকে উত্তর দেয়।",
  ],
  "15-7": [
    "Cut long documents into small parts, so the AI can find the right one. Each part must still make sense.",
    "লম্বা document ছোট ভাগে কাটুন, যাতে AI ঠিক অংশ খুঁজে পায়। প্রতিটি ভাগের অর্থ বোঝা যেতে হবে।",
  ],
  "15-8": [
    "First find many results quickly. Then sort the best few with more care.",
    "আগে দ্রুত অনেক ফল আনুন। তারপর যত্ন নিয়ে সেরা কয়েকটি সাজান।",
  ],
  "15-9": [
    "The AI asks to use one of your functions. Your code checks the request, runs it, and gives back the result.",
    "AI আপনার একটি function ব্যবহার করতে চায়। আপনার code যাচাই করে, চালায়, ফল ফেরত দেয়।",
  ],
  "15-10": [
    "MCP is one common way for AI apps to find and use tools. You still need login and safety checks.",
    "MCP হলো AI app-এর tool খোঁজা ও ব্যবহার করার একটি সাধারণ নিয়ম। Login ও নিরাপত্তা যাচাই তবুও লাগে।",
  ],
  "15-11": [
    "The AI thinks, uses a tool, looks at the result, and does it again until the job is done. Always set a limit.",
    "AI ভাবে, tool চালায়, ফল দেখে, কাজ শেষ না হওয়া পর্যন্ত আবার করে। সবসময় একটি সীমা দিন।",
  ],
  "15-12": [
    "Break a big job into small steps. Do them, then check the result against the goal.",
    "বড় কাজ ছোট ধাপে ভাগ করুন। ধাপগুলো করুন, তারপর লক্ষ্যের সাথে ফল মিলান।",
  ],
  "15-13": [
    "Memory lets the AI use things from earlier talks. Never show one user's memory to another.",
    "Memory থাকলে AI আগের কথা কাজে লাগাতে পারে। এক user-এর memory আরেকজনকে কখনো দেখাবেন না।",
  ],
  "15-14": [
    "Several AI agents share one job, each with its own part. It costs more, so use it only when it helps.",
    "কয়েকটি AI agent একটি কাজ ভাগ করে নেয়। খরচ বেশি, তাই লাভ হলে তবেই নিন।",
  ],
  "15-15": [
    "This decides which agent works first, which can work together, and what to do when one fails.",
    "কোন agent আগে, কারা একসাথে, আর একটি ব্যর্থ হলে কী হবে, এটি তা ঠিক করে।",
  ],
  "15-16": [
    "Guardrails are checks around the AI: what goes in, what it may do, and what comes out. They lower the risk but do not remove it.",
    "Guardrail হলো AI-এর চারপাশের যাচাই: কী ঢুকবে, কী করতে পারবে, কী বের হবে। ঝুঁকি কমে, শেষ হয় না।",
  ],
  "15-17": [
    "An eval is an exam for your AI. Ask the same questions after each change, and see if the score goes up or down.",
    "Eval হলো AI-এর পরীক্ষা। প্রতিবার বদলানোর পর একই প্রশ্ন দিন, নম্বর বাড়ল না কমল দেখুন।",
  ],
  "15-18": [
    "Record every step of the AI: what it read, which tools it used, how long it took and what it cost.",
    "AI-এর প্রতিটি ধাপ লিখে রাখুন: কী পড়ল, কোন tool নিল, কত সময়, কত খরচ।",
  ],
  "15-19": [
    "Fine-tuning teaches a model a style or a habit with your examples. LoRA changes only a small part, so it is cheaper.",
    "Fine-tuning আপনার উদাহরণ দিয়ে model-কে ধরন বা অভ্যাস শেখায়। LoRA অল্প অংশ বদলায়, তাই খরচ কম।",
  ],
  // AI engineering in .NET
  "16-0": [
    "AI can write code fast, but you are still the engineer. Give it a clear job, read its changes, and run the tests.",
    "AI দ্রুত code লেখে, কিন্তু engineer আপনিই। স্পষ্ট কাজ দিন, বদলগুলো পড়ুন, test চালান।",
  ],
  "16-1": [
    "First write what you want: input, output, rules and examples. Then you and the AI build from the same page.",
    "আগে লিখুন কী চান: input, output, নিয়ম ও উদাহরণ। তারপর আপনি ও AI একই লেখা দেখে বানান।",
  ],
  "16-2": [
    "IChatClient is one way to talk to many AI models. You can change the model later without changing your code much.",
    "IChatClient দিয়ে একই নিয়মে অনেক AI model-এর সাথে কথা বলা যায়। পরে model বদলালেও code তেমন বদলায় না।",
  ],
  "16-3": [
    "Show the answer word by word while the AI is still writing. The user does not have to wait for the end.",
    "AI লিখতে লিখতেই উত্তর দেখান। User-কে শেষ পর্যন্ত অপেক্ষা করতে হয় না।",
  ],
  "16-4": [
    "The AI can ask your app to run a C# method, such as 'find this order'. Your code decides if it is allowed.",
    "AI আপনার app-কে C# method চালাতে বলতে পারে, যেমন 'এই order খোঁজো'। অনুমতি দেবে আপনার code।",
  ],
  "16-5": [
    "Write your tools once as an MCP server. Then many AI apps can use them.",
    "MCP server হিসেবে tool একবার লিখুন। তারপর অনেক AI app ব্যবহার করতে পারে।",
  ],
  "16-6": [
    "Turn text into numbers, then find the texts with the closest numbers. This is how the AI finds the right page.",
    "লেখাকে সংখ্যায় বদলান, তারপর সবচেয়ে কাছের সংখ্যার লেখা খুঁজুন। এভাবেই AI ঠিক পাতা পায়।",
  ],
  "16-7": [
    "Use two searches together: one for exact words, one for meaning. Together they find better results.",
    "দুটি খোঁজ একসাথে করুন: একটি হুবহু শব্দ, আরেকটি অর্থ। একসাথে ভালো ফল আসে।",
  ],
  "16-8": [
    "If a new question means the same as an old one, give the saved answer. It is faster and cheaper.",
    "নতুন প্রশ্নের অর্থ আগেরটির মতো হলে রাখা উত্তর দিন। দ্রুত ও কম খরচে হয়।",
  ],
  "16-9": [
    "An agent decides its own next step. When you already know the steps, a fixed workflow is safer and cheaper.",
    "Agent নিজের পরের ধাপ নিজে ঠিক করে। ধাপ আগে থেকে জানা থাকলে fixed workflow বেশি নিরাপদ ও সস্তা।",
  ],
  "16-10": [
    "For important actions, such as giving money back, the AI prepares it and a person presses Yes or No.",
    "জরুরি কাজে, যেমন টাকা ফেরত, AI প্রস্তুত করে আর মানুষ হ্যাঁ বা না চাপে।",
  ],
  "16-11": [
    "Make a list of real questions and good answers. Test your AI with it after every change.",
    "আসল প্রশ্ন ও ভালো উত্তরের তালিকা বানান। প্রতিটি বদলের পর তা দিয়ে AI পরীক্ষা করুন।",
  ],
  "16-12": [
    "Keep your prompts in files with versions, like code. Test before release, and go back if it gets worse.",
    "Prompt-ও code-এর মতো file-এ version-সহ রাখুন। Release-এর আগে test করুন, খারাপ হলে ফিরে যান।",
  ],
  "16-13": [
    "Every AI call costs money and time. Set a limit for each feature, and use a small model for easy jobs.",
    "প্রতিটি AI call-এ টাকা ও সময় লাগে। প্রতি feature-এ সীমা দিন, সহজ কাজে ছোট model নিন।",
  ],
  "16-14": [
    "Do not give the AI secrets. Do not let it do more than the user may do. Check what goes in and what comes out.",
    "AI-কে গোপন তথ্য দেবেন না। User যা পারে তার বেশি করতে দেবেন না। কী ঢোকে, কী বের হয় দেখুন।",
  ],
  "16-15": [
    "Ollama runs an AI model on your own computer. Your data stays with you, and it works without the internet.",
    "Ollama আপনার নিজের computer-এ AI model চালায়। Data আপনার কাছে থাকে, internet ছাড়াও চলে।",
  ],
  "16-16": [
    "Some models can also read pictures, PDFs and sound. Always check the numbers they read.",
    "কিছু model ছবি, PDF ও শব্দও পড়তে পারে। তারা যে সংখ্যা পড়ে তা সবসময় যাচাই করুন।",
  ],
  "16-17": [
    "Record each AI call: which model, how many tokens, how long, how much, and any error. Then you can find problems.",
    "প্রতিটি AI call লিখে রাখুন: কোন model, কত token, কত সময়, কত খরচ, কী error। তাহলে সমস্যা খুঁজে পান।",
  ],
  "16-18": [
    "Test your own code with a fake AI that always gives the same answer. Test the real AI separately.",
    "সবসময় একই উত্তর দেয় এমন নকল AI দিয়ে নিজের code test করুন। আসল AI আলাদা পরীক্ষা করুন।",
  ],
  "16-19": [
    "Put it all together: a helper that answers from your documents, checks orders, and asks a person before giving money back.",
    "সব একসাথে করুন: এমন সহকারী যে document দেখে উত্তর দেয়, order দেখে, টাকা ফেরতের আগে মানুষকে জিজ্ঞেস করে।",
  ],
  // Networks
  "19-0": [
    "OSI splits a network into 7 layers, from the cable at the bottom to your app at the top. When something breaks, check from the bottom up.",
    "OSI network-কে ৭ স্তরে ভাগ করে: নিচে তার, উপরে আপনার app। কিছু নষ্ট হলে নিচ থেকে উপরে দেখুন।",
  ],
  "19-1": [
    "The real internet uses 4 layers. Each layer puts your data in its own envelope, and the other side opens them one by one.",
    "আসল internet ৪ স্তরে চলে। প্রতিটি স্তর data-কে নিজের খামে ভরে, অন্য পাশ একে একে খোলে।",
  ],
  "19-2": [
    "An IP address is the address of a device on a network. 127.0.0.1 always means 'this same computer'.",
    "IP address হলো network-এ যন্ত্রের ঠিকানা। 127.0.0.1 মানে সবসময় 'এই computer-টিই'।",
  ],
  "19-3": [
    "CIDR is a short way to write a group of addresses. 10.0.1.0/24 means 256 addresses. A smaller number after the slash means a bigger group.",
    "CIDR হলো একদল ঠিকানা ছোট করে লেখার নিয়ম। 10.0.1.0/24 মানে ২৫৬টি ঠিকানা। Slash-এর পরের সংখ্যা ছোট হলে দল বড়।",
  ],
  "19-4": [
    "A MAC address is the name of the network card itself. ARP asks 'who has this IP?' and gets the MAC address back.",
    "MAC address হলো network card-এর নিজের নাম। ARP জিজ্ঞেস করে 'এই IP কার?' আর MAC address পায়।",
  ],
  "19-5": [
    "DNS turns a name, such as google.com, into an IP address. It remembers the answer for a while.",
    "DNS google.com-এর মতো নামকে IP address-এ বদলায়। উত্তরটি কিছু সময় মনে রাখে।",
  ],
  "19-6": [
    "DHCP gives your phone or laptop an IP address by itself when it joins the Wi-Fi. The address is only lent for some time.",
    "Wi-Fi-তে যোগ দিলে DHCP নিজেই phone বা laptop-কে IP address দেয়। ঠিকানাটি কিছু সময়ের জন্য ধার।",
  ],
  "19-7": [
    "TCP is careful: it checks that everything arrives, in order. UDP is fast: it sends and does not check.",
    "TCP যত্নশীল: সব ঠিকমতো ও ক্রমে পৌঁছাল কি না দেখে। UDP দ্রুত: পাঠিয়ে দেয়, আর দেখে না।",
  ],
  "19-8": [
    "Before TCP sends data, both sides say hello in three steps: 'Can we talk?', 'Yes, can you hear me?', 'Yes.'",
    "Data পাঠানোর আগে TCP তিন ধাপে কথা বলে: 'কথা বলা যাবে?', 'হ্যাঁ, শুনছেন?', 'হ্যাঁ।'",
  ],
  "19-9": [
    "An IP address finds the computer. A port finds the program on it. HTTPS uses port 443 and SQL Server uses 1433.",
    "IP address computer খুঁজে দেয়। Port তার ভেতরের program খুঁজে দেয়। HTTPS-এর port 443, SQL Server-এর 1433।",
  ],
  "19-10": [
    "NAT lets all the devices in your home share one public address. The router remembers who asked for what.",
    "NAT থাকলে বাড়ির সব যন্ত্র একটি public ঠিকানা ভাগ করে। কে কী চেয়েছে router মনে রাখে।",
  ],
  "19-11": [
    "Routing chooses the next road for your data. The most exact match wins. If nothing matches, it takes the default road.",
    "Routing আপনার data-র পরের রাস্তা বাছে। সবচেয়ে মেলা রাস্তা নেয়। কিছু না মিললে default রাস্তা।",
  ],
  "19-12": [
    "A switch joins devices in one network. A router joins different networks.",
    "Switch এক network-এর যন্ত্র জোড়ে। Router আলাদা network-কে জোড়ে।",
  ],
  "19-13": [
    "A firewall is a guard. It lets in only what your rules allow and stops the rest.",
    "Firewall হলো দারোয়ান। নিয়মে থাকলে ঢুকতে দেয়, বাকি সব আটকায়।",
  ],
  "19-14": [
    "A proxy speaks for someone else. One kind stands in front of users, another in front of servers. A VPN is a private tunnel to another network.",
    "Proxy অন্যের হয়ে কথা বলে। এক ধরন user-এর সামনে, আরেক ধরন server-এর সামনে। VPN হলো অন্য network-এ যাওয়ার গোপন সুড়ঙ্গ।",
  ],
  "19-15": [
    "Latency is how long you wait for one answer. Many small calls add up, so make fewer calls.",
    "Latency হলো একটি উত্তরের জন্য অপেক্ষার সময়। অনেক ছোট call মিলে সময় বাড়ে, তাই কম call করুন।",
  ],
  "19-16": [
    "Bandwidth is how wide the road is. Throughput is how many cars really pass. Send less data and it goes faster.",
    "Bandwidth হলো রাস্তা কত চওড়া। Throughput হলো আসলে কত গাড়ি যায়। কম data পাঠালে দ্রুত যায়।",
  ],
  // APIs and microservices
  "20-0": [
    "You send a request, and you get a response. Headers are small notes on it, such as 'this is JSON' or 'here is my token'.",
    "আপনি request পাঠান, response পান। Header হলো তার গায়ের ছোট নোট, যেমন 'এটি JSON' বা 'এই আমার token'।",
  ],
  "20-1": [
    "A path parameter points to one thing: /customers/7. A query parameter filters a list: ?city=Dhaka.",
    "Path parameter একটি জিনিস দেখায়: /customers/7। Query parameter তালিকা ছাঁকে: ?city=Dhaka।",
  ],
  "20-2": [
    "An API key is a secret code that tells you which app is calling. It does not tell you which person.",
    "API key হলো গোপন code, যা বলে কোন app ডাকছে। কোন মানুষ, তা বলে না।",
  ],
  "20-3": [
    "Split services by parts of the business, such as Sales and Shipping. Each one has its own code and data.",
    "ব্যবসার অংশ ধরে service ভাগ করুন, যেমন Sales ও Shipping। প্রতিটির নিজের code ও data থাকে।",
  ],
  "20-4": [
    "Sync is a phone call: you wait for the answer. Async is a text message: you send it and go on with your work.",
    "Sync হলো ফোন করা: উত্তরের জন্য অপেক্ষা করেন। Async হলো message: পাঠিয়ে নিজের কাজ করেন।",
  ],
  "20-5": [
    "REST sends text that people can read, and it works everywhere. gRPC sends small binary data, so it is faster between your own services.",
    "REST পড়ার মতো লেখা পাঠায়, সব জায়গায় চলে। gRPC ছোট binary data পাঠায়, তাই নিজের service-গুলোর মধ্যে দ্রুত।",
  ],
  "20-6": [
    "Services move and their addresses change. Service discovery finds the right address from the name.",
    "Service জায়গা বদলায়, ঠিকানাও বদলায়। Service discovery নাম থেকে ঠিক ঠিকানা খুঁজে দেয়।",
  ],
  "20-7": [
    "Each service has its own database, and no one else touches it. To get its data, ask that service.",
    "প্রতিটি service-এর নিজের database থাকে, অন্য কেউ ছোঁয় না। Data লাগলে সেই service-কে জিজ্ঞেস করুন।",
  ],
  "20-8": [
    "CQRS uses one path to change data and another to read it. Use it only when the two needs are very different.",
    "CQRS-এ data বদলানোর এক পথ, পড়ার আরেক পথ। দুটির দরকার খুব আলাদা হলে তবেই নিন।",
  ],
  "20-9": [
    "Save every change, not only the last result, like a bank book. You can add up the changes to get today's balance.",
    "শুধু শেষ ফল নয়, প্রতিটি বদল রাখুন, bank-এর খাতার মতো। বদলগুলো যোগ করলে আজকের balance পান।",
  ],
  "20-10": [
    "One job changes data in many places. Either all change, or the finished steps are undone.",
    "এক কাজে অনেক জায়গার data বদলায়। হয় সব বদলাবে, নয়তো হয়ে যাওয়া ধাপ বাতিল হবে।",
  ],
  "20-11": [
    "A small helper sits beside every service. It handles safety, retries and numbers, so your C# code does not have to.",
    "প্রতিটি service-এর পাশে একটি ছোট সহকারী থাকে। নিরাপত্তা, retry ও হিসাব সে দেখে, C# code-কে দেখতে হয় না।",
  ],
  "20-12": [
    "Give each request one ID and follow it through every service. You can then see where it was slow or failed.",
    "প্রতিটি request-এ একটি ID দিন, সব service-এ তাকে অনুসরণ করুন। কোথায় ধীর বা ব্যর্থ হলো দেখা যায়।",
  ],
  // Linux for .NET
  "21-0": [
    "Linux has one big folder tree that starts at /. Settings are in /etc, logs are in /var/log, and your own files are in /home.",
    "Linux-এ একটিই folder গাছ, শুরু / থেকে। Setting থাকে /etc-তে, log /var/log-এ, নিজের file /home-এ।",
  ],
  "21-1": [
    "head shows the start of a file and tail shows the end. tail -f shows new lines as they come. less lets you read page by page.",
    "head file-এর শুরু, tail শেষ দেখায়। tail -f নতুন লাইন আসার সাথে সাথে দেখায়। less দিয়ে পাতা ধরে পড়া যায়।",
  ],
  "21-2": [
    "Every file and program belongs to a user. Run your app as a small user with few rights, not as root.",
    "প্রতিটি file ও program একজন user-এর। App-কে root নয়, কম অনুমতির user দিয়ে চালান।",
  ],
  "21-3": [
    "A pipe | gives the output of one command to the next. > saves the output to a file, and >> adds to the end.",
    "Pipe | এক command-এর ফল পরেরটিকে দেয়। > ফল file-এ রাখে, >> শেষে যোগ করে।",
  ],
  "21-4": [
    "A package manager installs programs for you, like an app store. Ubuntu uses apt.",
    "Package manager app store-এর মতো program install করে দেয়। Ubuntu-তে apt।",
  ],
  "21-5": [
    "Environment variables are settings kept outside your code. The same app can use one database for testing and another for real use.",
    "Environment variable হলো code-এর বাইরে রাখা setting। একই app test-এ এক database, আসল কাজে আরেকটি নিতে পারে।",
  ],
  "21-6": [
    "cron runs a command at a set time, such as every night at 2:30.",
    "cron ঠিক করা সময়ে command চালায়, যেমন প্রতি রাতে ২:৩০-এ।",
  ],
  "21-7": [
    "ping checks if a computer answers. ss shows which ports are open on this computer. netstat is the older way.",
    "ping দেখে অন্য computer সাড়া দেয় কি না। ss দেখায় এই computer-এ কোন port খোলা। netstat পুরোনো উপায়।",
  ],
  "21-8": [
    "systemd keeps your app running. It starts the app when the server starts, and starts it again if it crashes.",
    "systemd আপনার app চালু রাখে। Server চালু হলে app চালায়, crash করলে আবার চালু করে।",
  ],
};
