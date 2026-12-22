// Plain meanings for SQL and backend lessons, keyed by lesson id: [English, বাংলা].
// The second item is left out where the lesson's Bangla is already easy.
export default {
  "2-0": [
    "SELECT shows the columns you ask for. It only reads the data; it changes nothing.",
  ],
  "2-1": ["WHERE is a filter. It keeps only the rows that match your rule."],
  "2-2": [
    "ORDER BY sorts the result. ASC is small to big. DESC is big to small. Without it, the order can change.",
  ],
  "2-3": [
    "DISTINCT removes repeated rows from the result. It looks at all the columns you selected.",
  ],
  "2-4": ["LIMIT sets how many rows you get. OFFSET skips some rows first."],
  "2-5": [
    "COUNT(*) counts all rows. COUNT(column) counts only the rows where that column is not empty (NULL).",
  ],
  "2-6": ["SUM adds the numbers. AVG gives the average. Both skip NULL."],
  "2-7": [
    "LIKE searches by pattern. % means any letters, or none. _ means exactly one letter.",
  ],
  "2-8": [
    "IN checks if a value is in a list. It is shorter than writing many ORs.",
  ],
  "2-9": [
    "BETWEEN finds values from one point to another. Both ends are included.",
  ],
  "2-10": [
    "GROUP BY puts rows with the same value into one group. Then you can count or add up each group.",
  ],
  "2-11": [
    "HAVING filters groups. WHERE filters single rows before the groups are made.",
  ],
  "2-12": [
    "INNER JOIN puts two tables together. It keeps only the rows that match in both.",
  ],
  "2-13": [
    "LEFT JOIN keeps every row from the left table. If the right table has no match, you get NULL there.",
  ],
  "2-14": [
    "A self join uses the same table twice, with two short names. It is good for finding each employee's manager.",
  ],
  "2-15": [
    "UNION puts two results together and removes repeats. UNION ALL keeps everything, so it is faster.",
  ],
  "2-16": [
    "CASE WHEN is an if/else inside a query. The first rule that is true gives the answer.",
  ],
  "2-17": [
    "A subquery is a query inside another query. The outer query uses its answer.",
  ],
  "2-18": [
    "An index helps the database find rows fast. It takes extra space and makes writing a little slower.",
  ],
  "2-19": [
    "This gives each row a rank and keeps all the rows. After a tie, RANK skips a number; DENSE_RANK does not.",
  ],
  "2-20": [
    "A SQL database keeps data in tables with fixed columns. A NoSQL database keeps data in a more flexible shape. SQL commands come in five groups: build tables, change rows, read rows, give permission, and save or undo work.",
    "SQL database data রাখে table-এ, column আগে থেকে ঠিক করা। NoSQL-এ data-র আকার নমনীয়। SQL command পাঁচ দলের: table বানানো, সারি বদলানো, সারি পড়া, অনুমতি দেওয়া, আর কাজ save বা undo করা।",
  ],
  "2-21": [
    "A database is a big box that holds your tables. CREATE makes it, ALTER changes it, USE opens it, and DROP deletes it with all its data.",
    "Database হলো বড় বাক্স, ভেতরে table থাকে। CREATE দিয়ে বানান, ALTER দিয়ে বদলান, USE দিয়ে খুলুন। DROP দিলে সব data-সহ মুছে যায়।",
  ],
  "2-22": [
    "A data type says what a column can hold. Use INT for whole numbers, DECIMAL for money, NVARCHAR for text with Bangla, DATE for dates, and BIT for yes or no.",
    "Data type বলে column-এ কী রাখা যাবে। পূর্ণসংখ্যায় INT, টাকায় DECIMAL, বাংলা লেখায় NVARCHAR, তারিখে DATE, হ্যাঁ/না-তে BIT।",
  ],
  "2-23": [
    "A variable is a named box for one value. Its name starts with @. DECLARE makes it and SET puts a value in it.",
    "Variable হলো একটি মানের নাম লেখা বাক্স। নাম শুরু হয় @ দিয়ে। DECLARE দিয়ে বানান, SET দিয়ে মান রাখুন।",
  ],
  "2-24": [
    "CAST and CONVERT change a value to another type, such as text to a number. TRY_CAST gives NULL when it cannot, so there is no error.",
    "CAST ও CONVERT মানের type বদলায়, যেমন লেখা থেকে সংখ্যা। না পারলে TRY_CAST error দেয় না, NULL দেয়।",
  ],
  "2-25": [
    "CREATE TABLE makes a table and sets its rules. The rules stop bad data: no repeats, no empty values, or only ages over 18.",
    "CREATE TABLE দিয়ে table ও তার নিয়ম বানান। নিয়ম ভুল data আটকায়: একই মান দুবার নয়, খালি নয়, বা বয়স ১৮-র বেশি হতে হবে।",
  ],
  "2-26": [
    "A primary key is a row's own ID; no two rows share it. A foreign key is that ID written in another table to link the two.",
    "Primary key হলো সারির নিজের ID, দুটি সারির এক হয় না। Foreign key হলো সেই ID অন্য table-এ লেখা, যা দুই table-কে যুক্ত করে।",
  ],
  "2-27": [
    "CRUD is the four basic jobs: add (INSERT), read (SELECT), change (UPDATE) and remove (DELETE). Without WHERE, UPDATE and DELETE touch every row.",
    "CRUD হলো চারটি মূল কাজ: যোগ (INSERT), পড়া (SELECT), বদল (UPDATE), মোছা (DELETE)। WHERE না দিলে UPDATE ও DELETE সব সারিতে চলে।",
  ],
  "2-28": [
    "A table variable is a small table kept in a variable. It is good for a few rows, and it goes away by itself.",
    "Table variable হলো variable-এ রাখা ছোট table। অল্প সারির জন্য ভালো, কাজ শেষে নিজেই চলে যায়।",
  ],
  "2-29": [
    "A temp table holds data for a short time. #Name is only for you. ##Name can be seen by everyone. SQL Server deletes it later.",
    "Temp table অল্প সময়ের জন্য data রাখে। #Name শুধু আপনার, ##Name সবাই দেখে। পরে SQL Server নিজেই মুছে দেয়।",
  ],
  "2-30": [
    "A CTE gives a name to a query, so the next query can use it. It makes long SQL easy to read.",
    "CTE একটি query-কে নাম দেয়, পরের query সেটি ব্যবহার করে। লম্বা SQL পড়া সহজ হয়।",
  ],
  "2-31": [
    "NULL means 'we do not know'. It is not zero. ISNULL and COALESCE give another value when they find NULL.",
    "NULL মানে 'জানা নেই', শূন্য নয়। NULL পেলে ISNULL ও COALESCE তার জায়গায় অন্য মান দেয়।",
  ],
  "2-32": [
    "MIN gives the smallest value and MAX gives the biggest. With GROUP BY you get one answer for each group.",
    "MIN সবচেয়ে ছোট, MAX সবচেয়ে বড় মান দেয়। GROUP BY দিলে প্রতি দলের আলাদা উত্তর আসে।",
  ],
  "2-33": [
    "Both put one result under another. UNION removes repeated rows. UNION ALL keeps them all and is faster. Both queries need the same number of columns.",
    "দুটোই এক ফলের নিচে আরেক ফল বসায়। UNION একই সারি বাদ দেয়। UNION ALL সব রাখে, তাই দ্রুত। দুই query-তে column সমান হতে হবে।",
  ],
  "2-34": [
    "RIGHT JOIN keeps every row from the right table. FULL JOIN keeps every row from both. Where there is no match, you get NULL.",
    "RIGHT JOIN ডান table-এর সব সারি রাখে। FULL JOIN দুই table-এরই সব রাখে। মিল না থাকলে NULL আসে।",
  ],
  "2-35": [
    "These functions work on text: count letters, change to capitals, cut a part, find a word, replace it, or join two texts.",
    "এগুলো লেখা নিয়ে কাজ করে: অক্ষর গোনা, বড় হাতের করা, অংশ কাটা, শব্দ খোঁজা, বদলানো, জোড়া দেওয়া।",
  ],
  "2-36": [
    "These functions work on dates: get today, take out the year or month, add days, or find the gap between two dates.",
    "এগুলো তারিখ নিয়ে কাজ করে: আজকের তারিখ, বছর বা মাস বের করা, দিন যোগ করা, দুই তারিখের ফারাক দেখা।",
  ],
  "2-37": [
    "Give every salary a rank, highest first. Then keep rank 2 to get the second highest. Use DENSE_RANK, because it skips no number after a tie.",
    "বড় থেকে ছোট ধরে প্রতিটি বেতনের rank দিন। Rank 2 রাখলে দ্বিতীয় সর্বোচ্চ বেতন পাবেন। DENSE_RANK নিন, সমান হলেও নম্বর বাদ যায় না।",
  ],
  "2-38": [
    "A clustered index keeps the table itself in order, so there is only one. A non-clustered index is a separate list that points to the rows. You can have many.",
    "Clustered index আসল table-কেই সাজিয়ে রাখে, তাই একটিই হয়। Non-clustered index আলাদা তালিকা, যা সারির ঠিকানা দেয়। অনেকগুলো রাখা যায়।",
  ],
  "2-39": [
    "This is a function you write yourself. You give it values and it gives back one answer. It cannot change your tables.",
    "এটি নিজের লেখা function। মান দেন, একটি উত্তর পান। এটি table-এর data বদলাতে পারে না।",
  ],
  "2-40": [
    "This function gives back a whole table, not one value. You use it after FROM, like a normal table.",
    "এই function একটি মান নয়, পুরো table ফেরত দেয়। সাধারণ table-এর মতো FROM-এর পরে লিখুন।",
  ],
  "2-41": [
    "A transaction means all steps happen, or none do. COMMIT saves the work. If something fails, CATCH runs and ROLLBACK undoes it.",
    "Transaction মানে সব ধাপ হবে, নয়তো একটিও না। COMMIT কাজ save করে। ভুল হলে CATCH চলে, ROLLBACK সব ফিরিয়ে নেয়।",
  ],
  "2-42": [
    "ACID is four promises: all or nothing, the rules stay true, users do not disturb each other, and saved data stays saved.",
    "ACID হলো চারটি কথা: সব হবে নয়তো কিছুই না, নিয়ম ঠিক থাকবে, একজন আরেকজনের কাজে বাধা দেবে না, save করা data থেকে যাবে।",
  ],
  "2-43": [
    "A stored procedure is SQL saved in the database under a name. You call it with EXEC and give it values.",
    "Stored procedure হলো নাম দিয়ে database-এ রাখা SQL। EXEC দিয়ে ডাকুন, সাথে মান দিন।",
  ],
  "2-44": [
    "A trigger is SQL that runs by itself when rows are added, changed or deleted. People often use it to keep a history of changes.",
    "Trigger হলো এমন SQL যা সারি যোগ, বদল বা মুছলে নিজে চলে। কী কী বদলাল তার ইতিহাস রাখতে এটি বেশি ব্যবহার হয়।",
  ],
  "2-45": [
    "Profiler shows which queries are running and how long they take. An execution plan shows how SQL Server ran a query, so you can find the slow part.",
    "Profiler দেখায় কোন query চলছে, কত সময় নিচ্ছে। Execution plan দেখায় SQL Server কীভাবে query চালাল, তাই ধীর অংশটি খুঁজে পান।",
  ],
  "2-46": [
    "This is the old way to turn many rows into one line, such as 'Nancy, Andrew, Janet'. STUFF removes the first comma. In SQL Server 2017 or newer, use STRING_AGG.",
    "অনেক সারিকে এক লাইনে আনার পুরোনো উপায়, যেমন 'Nancy, Andrew, Janet'। STUFF প্রথম কমাটি সরায়। SQL Server 2017 বা নতুনে STRING_AGG নিন।",
  ],

  "5-0": [
    "A REST API lets apps talk over the web. The URL says which thing you want. The method says what to do: GET reads, POST adds, PUT replaces.",
    "REST API দিয়ে app-গুলো web-এ কথা বলে। URL বলে কোন জিনিস, method বলে কী কাজ: GET পড়ে, POST যোগ করে, PUT বদলে দেয়।",
  ],
  "5-1": [
    "Every reply from a server has a number. 2xx means it worked. 4xx means the request was wrong. 5xx means the server failed.",
    "Server-এর প্রতিটি উত্তরে একটি নম্বর থাকে। 2xx মানে কাজ হয়েছে, 4xx মানে request-এ ভুল, 5xx মানে server-এ সমস্যা।",
  ],
  "5-2": [
    "Check everything a user sends before you use it. Is it there? Is it the right type? Is it in the allowed range?",
    "User যা পাঠায় তা ব্যবহারের আগে দেখুন। আছে কি? ঠিক type কি? অনুমোদিত সীমার ভেতরে কি?",
  ],
  "5-3": [
    "Do not send all the data at once. Send one page, and let the user ask for the next.",
    "সব data একবারে পাঠাবেন না। এক page দিন, user চাইলে পরেরটি দিন।",
  ],
  "5-4": [
    "Keep the old API working while you add a new version. Old apps do not break.",
    "নতুন version আনলেও পুরোনো API চালু রাখুন। তাহলে পুরোনো app নষ্ট হয় না।",
  ],
  "5-5": [
    "A cookie is a small note the browser keeps and sends with each request. A session is the data the server keeps about you.",
    "Cookie হলো browser-এ রাখা ছোট চিরকুট, যা প্রতি request-এ যায়। Session হলো server-এ রাখা আপনার তথ্য।",
  ],
  "5-6": [
    "A JWT is a signed pass you get after login. The server checks the signature each time. Anyone can read what is inside, so keep secrets out.",
    "JWT হলো login-এর পর পাওয়া sign করা পাস। Server প্রতিবার sign মিলিয়ে দেখে। ভেতরের লেখা সবাই পড়তে পারে, তাই গোপন কিছু রাখবেন না।",
  ],
  "5-7": [
    "OAuth lets one app use your account in another app without your password. You press Allow, and it gets a limited pass.",
    "OAuth-এ password না দিয়েই এক app অন্য app-এর account ব্যবহার করতে পারে। আপনি Allow চাপেন, সে সীমিত পাস পায়।",
  ],
  "5-8": [
    "Use SQL when data is well ordered and linked. Use NoSQL when its shape changes often or it is very large. Choose by how you will read the data.",
    "Data গোছানো ও একে অন্যের সাথে যুক্ত হলে SQL। আকার বারবার বদলালে বা খুব বড় হলে NoSQL। Data কীভাবে পড়বেন তা দেখে বাছুন।",
  ],
  "5-9": [
    "An ORM lets you use C# objects instead of writing SQL. A migration is a saved step that changes the tables.",
    "ORM থাকলে SQL না লিখে C# object দিয়ে কাজ করা যায়। Migration হলো table বদলানোর save করা একটি ধাপ।",
  ],
  "5-10": [
    "An index helps the database find rows without reading the whole table. Add it to columns you search or sort often.",
    "Index থাকলে পুরো table না পড়েই সারি পাওয়া যায়। যে column দিয়ে বেশি খোঁজেন বা সাজান, সেখানে দিন।",
  ],
  "5-11": [
    "A transaction joins several steps into one. All of them succeed, or all of them are undone.",
    "Transaction কয়েকটি ধাপকে এক করে। সব হবে, না হলে সব ফিরে যাবে।",
  ],
  "5-12": [
    "S3 is online storage for files. Send a big file in small pieces, so your app does not fill its memory.",
    "S3 হলো file রাখার online জায়গা। বড় file ছোট টুকরো করে পাঠান, তাহলে app-এর memory ভরে যায় না।",
  ],
  "5-13": [
    "A unit test checks one small part. An integration test checks that the parts work together.",
    "Unit test একটি ছোট অংশ দেখে। Integration test দেখে অংশগুলো একসাথে চলে কি না।",
  ],
  "5-14": [
    "A cache keeps a copy of data you need often, in a fast place. Look there first. If it is missing, get it from the database and save a copy for a while.",
    "Cache বারবার লাগে এমন data-র কপি দ্রুত জায়গায় রাখে। আগে সেখানে দেখুন। না থাকলে database থেকে এনে কিছু সময়ের জন্য রাখুন।",
  ],
  "5-15": [
    "Set how many requests one user can send in a given time. This protects your server.",
    "একজন user নির্দিষ্ট সময়ে কয়টি request পাঠাতে পারবে তা ঠিক করুন। এতে server সুরক্ষিত থাকে।",
  ],
  "5-16": [
    "A WebSocket keeps one connection open. The app and the server can both send messages at any time. It is good for chat.",
    "WebSocket একটি সংযোগ খোলা রাখে। App ও server দুজনেই যখন খুশি বার্তা পাঠায়। Chat-এর জন্য ভালো।",
  ],
  "5-17": [
    "Answer the user now and do the slow work later, in the background. If the app stops, unsaved work can be lost.",
    "User-কে এখনই উত্তর দিন, ধীর কাজ পরে পেছনে করুন। App বন্ধ হলে save না করা কাজ হারাতে পারে।",
  ],
  "5-18": [
    "One part puts work in a line, and another part takes it when it is ready. The line holds the work when it is busy.",
    "এক অংশ লাইনে কাজ রাখে, আরেক অংশ সময়মতো নেয়। চাপ বেশি হলে কাজ লাইনে জমা থাকে।",
  ],
  "5-19": [
    "Logs tell you what happened. Metrics are numbers, such as speed. Traces show the whole path of one request.",
    "Log বলে কী ঘটেছে। Metric হলো সংখ্যা, যেমন গতি। Trace দেখায় একটি request-এর পুরো পথ।",
  ],

  "7-0": [
    "Choose a structure by the work you do most: an array for places, a dictionary for keys, a queue for a line, a heap for priority, a graph for links.",
    "যে কাজ বেশি করবেন তা দেখে বাছুন: জায়গা ধরে নিতে array, key দিয়ে খুঁজতে dictionary, লাইনে queue, জরুরি কাজে heap, সংযোগে graph।",
  ],
  "7-1": [
    "Break a hard problem into small ones. Check that your answer is always right, and check how slow it gets when the data grows.",
    "কঠিন সমস্যা ছোট ভাগে ভাঙুন। উত্তর সবসময় ঠিক কি না দেখুন, data বাড়লে কত ধীর হয় তাও দেখুন।",
  ],
  "7-2": [
    "First ask what the system must do and how many people will use it. Then draw the smallest design that works.",
    "আগে জানুন system কী করবে ও কতজন ব্যবহার করবে। তারপর কাজ চলে এমন সবচেয়ে ছোট নকশা আঁকুন।",
  ],
  "7-3": [
    "Here you plan your classes. Hide the inside details, show only what others need, and let different classes be used in the same way.",
    "এখানে class-এর পরিকল্পনা করেন। ভেতরের জিনিস লুকান, দরকারি অংশ দেখান, আর আলাদা class একইভাবে ব্যবহার করতে দিন।",
  ],
  "7-4": [
    "Know the needs first: what it does, how many users, and what happens when a part fails. Start small, and add parts only when you need them.",
    "আগে দরকার বুঝুন: কী করবে, কত user, কোনো অংশ নষ্ট হলে কী হবে। ছোট থেকে শুরু করুন, দরকার হলেই অংশ যোগ করুন।",
  ],
  "7-5": [
    "Many computers work together over a network. Messages can be late or lost, so you must plan for that.",
    "অনেক computer network দিয়ে একসাথে কাজ করে। বার্তা দেরি হতে বা হারাতে পারে, তাই আগে থেকে ভাবতে হয়।",
  ],
  "7-6": [
    "Inside, a database keeps indexes to find data, a copy in memory for speed, and a log so nothing is lost in a crash.",
    "Database-এর ভেতরে থাকে খোঁজার index, দ্রুত কাজের জন্য memory-তে কপি, আর হঠাৎ বন্ধ হলেও data বাঁচাতে log।",
  ],
  "7-7": [
    "The operating system shares the computer between programs. It decides who gets the CPU, memory, files and permissions.",
    "Operating system সব program-এর মধ্যে computer ভাগ করে দেয়। CPU, memory, file ও permission কে পাবে তা ঠিক করে।",
  ],
  "7-8": [
    "Data travels between computers in layers. One layer finds the address, one carries the data, and one gives it meaning.",
    "Computer থেকে computer-এ data যায় স্তরে স্তরে। এক স্তর ঠিকানা খোঁজে, এক স্তর data নেয়, এক স্তর অর্থ বোঝায়।",
  ],
  "7-9": [
    "Concurrency means handling many jobs in the same period. Parallel means doing them at the same moment. async lets a thread do other work while it waits.",
    "Concurrency মানে একই সময়ে অনেক কাজ সামলানো। Parallel মানে একই মুহূর্তে করা। async থাকলে অপেক্ষার সময় thread অন্য কাজ করে।",
  ],
  "7-10": [
    "Split your app into clear parts, and give each one job. Then you can change one part without breaking the others.",
    "App-কে স্পষ্ট অংশে ভাগ করুন, প্রতিটির একটি কাজ। তাহলে এক অংশ বদলালে অন্যগুলো ভাঙে না।",
  ],
  "7-11": [
    "An API is a promise. It says what to send, what comes back, and what happens on an error.",
    "API হলো একটি কথা দেওয়া: কী পাঠাবেন, কী ফেরত পাবেন, ভুল হলে কী হবে।",
  ],
  "7-12": [
    "Make clean tables first and store each fact in one place. Then find the slow queries and fix those.",
    "আগে পরিষ্কার table বানান, একটি তথ্য এক জায়গায় রাখুন। তারপর ধীর query খুঁজে ঠিক করুন।",
  ],
  "7-13": [
    "Save an answer and use it again, so you do the work once. The saved copy can be old, so decide how long to keep it.",
    "উত্তর রেখে আবার ব্যবহার করুন, কাজ একবারই হয়। রাখা কপি পুরোনো হতে পারে, তাই কতক্ষণ রাখবেন ঠিক করুন।",
  ],
  "7-14": [
    "One part says 'this happened', such as an order was placed. Other parts hear it and do their own work.",
    "এক অংশ জানায় 'এটি ঘটেছে', যেমন order হয়েছে। অন্য অংশগুলো শুনে নিজের কাজ করে।",
  ],
  "7-15": [
    "Split a big app into small apps, each with one job. You can release each one alone, but they must talk over a network, and that can fail.",
    "বড় app-কে ছোট app-এ ভাগ করুন, প্রতিটির একটি কাজ। আলাদা করে release করা যায়, তবে network দিয়ে কথা বলতে হয়, যা থেমেও যেতে পারে।",
  ],
  "7-16": [
    "First check who the user is. Then check what they may do. A signed token carries the user's identity on each request.",
    "আগে দেখুন user কে। তারপর দেখুন সে কী করতে পারবে। Sign করা token প্রতি request-এ user-এর পরিচয় বহন করে।",
  ],
  "7-17": [
    "You rent computers, storage and databases online. The company looks after the machines. You look after your data, settings and permissions.",
    "Online-এ computer, storage ও database ভাড়া নেন। কোম্পানি যন্ত্র দেখে। আপনার data, setting ও permission আপনি দেখেন।",
  ],
  "7-18": [
    "CI builds and tests every change by itself. CD makes the good version ready to release, or releases it.",
    "CI প্রতিটি পরিবর্তন নিজে build ও test করে। CD ভালো version-টি release-এর জন্য তৈরি রাখে, বা release করে।",
  ],
  "7-19": [
    "Docker packs your app with everything it needs. Kubernetes runs many of those packs and starts a new one if one stops.",
    "Docker app-কে দরকারি সবকিছুসহ প্যাকেট করে। Kubernetes অনেক প্যাকেট চালায়, একটি থামলে নতুনটি চালু করে।",
  ],
  "7-20": [
    "A Web API is a program that gets web requests and answers with JSON. In Program.cs you first add the services, then set the steps each request goes through.",
    "Web API হলো এমন program যা web request নেয় ও JSON-এ উত্তর দেয়। Program.cs-এ আগে service যোগ করেন, তারপর request কোন কোন ধাপ পার হবে ঠিক করেন।",
  ],
  "7-21": [
    "An entity is a C# class that becomes a table. DbContext is the bridge between your C# code and the database.",
    "Entity হলো C# class, যা table হয়। DbContext হলো C# code ও database-এর মাঝের সেতু।",
  ],
  "7-22": [
    "Change your C# class, make a migration, then apply it. EF Core writes the SQL that changes the table.",
    "C# class বদলান, migration বানান, তারপর apply করুন। Table বদলানোর SQL EF Core নিজেই লেখে।",
  ],
  "7-23": [
    "A controller is a class that answers web requests. Routing decides which URL goes to which method.",
    "Controller হলো web request-এর উত্তর দেওয়া class। কোন URL কোন method-এ যাবে তা ঠিক করে routing।",
  ],
  "7-24": [
    "The controller takes the request, and a service class does the real work. ASP.NET Core makes the service and hands it to the controller. That is DI.",
    "Controller request নেয়, আসল কাজ করে service class। ASP.NET Core নিজে service বানিয়ে controller-কে দেয়। এটাই DI।",
  ],
  "7-25": [
    "A DTO is a small class with only the data you want to send or get. It hides private fields. Rules on it can stop bad input by themselves.",
    "DTO হলো ছোট class, যেখানে শুধু পাঠানো বা নেওয়ার data থাকে। গোপন field লুকানো থাকে। এর নিয়ম ভুল input নিজেই আটকায়।",
  ],
  "7-26": [
    "Give every answer the same shape: data, message and status. Then the front end always knows where to look.",
    "সব উত্তরের আকার এক রাখুন: data, message ও status। তাহলে front end সবসময় জানে কোথায় কী আছে।",
  ],
  "7-27": [
    "Never save the real password. Save its hash, a scrambled form that cannot be turned back. At login, check the typed password against the hash.",
    "আসল password কখনো save করবেন না। Hash রাখুন, যা থেকে password ফেরত পাওয়া যায় না। Login-এর সময় দেওয়া password hash-এর সাথে মিলান।",
  ],
  "7-28": [
    "Add, change or remove C# objects, then call SaveChangesAsync once. EF Core writes the SQL for you.",
    "C# object যোগ, বদল বা মুছুন, তারপর একবার SaveChangesAsync ডাকুন। SQL EF Core লিখে দেয়।",
  ],
  "7-29": [
    "After login the API gives you a signed token. You send it with every request, and the API checks that it is real and not expired.",
    "Login-এর পর API একটি sign করা token দেয়। প্রতি request-এ সেটি পাঠান। API দেখে token আসল কি না, মেয়াদ আছে কি না।",
  ],
  "7-30": [
    'Each user has a role, such as Admin or User. [Authorize(Roles = "Admin")] lets only Admin in. No login gives 401. The wrong role gives 403.',
    'প্রতি user-এর role থাকে, যেমন Admin বা User। [Authorize(Roles = "Admin")] শুধু Admin-কে ঢুকতে দেয়। Login না থাকলে 401, ভুল role হলে 403।',
  ],
  "7-31": [
    "A policy is a rule with a name, such as 'must be a manager'. Write it once and use its name everywhere.",
    "Policy হলো নাম দেওয়া নিয়ম, যেমন 'manager হতে হবে'। একবার লিখুন, সব জায়গায় নাম দিয়ে ব্যবহার করুন।",
  ],
  "7-32": [
    "MVC has three parts. The Model is the data. The View is the page. The Controller gets the data and sends it to the page.",
    "MVC-র তিন ভাগ। Model হলো data। View হলো page। Controller data এনে page-এ পাঠায়।",
  ],
  "7-33": [
    "A browser sends cookies by itself. So an MVC site can keep the login token in a safe cookie and read it on each request.",
    "Browser cookie নিজেই পাঠায়। তাই MVC site login token নিরাপদ cookie-তে রেখে প্রতি request-এ পড়তে পারে।",
  ],
  "7-34": [
    "ASP.NET Core can handle login cookies for you. Call SignInAsync at login. It makes the cookie, reads it, and sends other users to the login page.",
    "Login cookie ASP.NET Core নিজেই সামলাতে পারে। Login-এ SignInAsync ডাকুন। এটি cookie বানায়, পড়ে, আর login না করা user-কে login page-এ পাঠায়।",
  ],
  "7-35": [
    "CSRF is a trick: a bad site makes your browser send a request you did not want. A hidden token in the form stops it.",
    "CSRF হলো ফাঁদ: খারাপ site আপনার browser দিয়ে না চাওয়া request পাঠায়। Form-এর লুকানো token তা আটকায়।",
  ],
  "7-36": [
    "Handle errors in one place, not in every method. Save the error in a log, and show the user a short, safe message.",
    "প্রতি method-এ নয়, এক জায়গায় error সামলান। Error log-এ রাখুন, user-কে ছোট নিরাপদ বার্তা দেখান।",
  ],
  "7-37": [
    "The access token lasts a short time. A refresh token gets a new one, so the user stays logged in. To log out, the server cancels the refresh token.",
    "Access token অল্প সময় চলে। Refresh token দিয়ে নতুন token আসে, তাই আবার login লাগে না। Logout-এ server refresh token বাতিল করে।",
  ],
};
