import { T } from "./Lang";
import React from "react";
import "./learning.css";
import CodeLab from "./CodeLab";
const lessons = [
  [
    "1. Your first program · প্রথম program",
    "A program is a list of orders for the computer. This order says: show this text on the screen. Every order ends with a semicolon ;",
    "Program হলো computer-কে দেওয়া কাজের তালিকা। এই আদেশ বলে: লেখাটি পর্দায় দেখাও। প্রতিটি আদেশ শেষ হয় ; দিয়ে।",
    [
      [
        'Console.WriteLine("Hello, engineer!");',
        "Show the text between the quotes, then go to a new line.",
        "উদ্ধৃতির ভেতরের লেখা দেখান, তারপর নতুন লাইনে যান।",
      ],
    ],
  ],
  [
    "2. Variables · নাম দেওয়া বাক্স",
    "A variable is a box with a name. The word before the name says what may go in: int for whole numbers, decimal for money, string for text and bool for yes or no.",
    "Variable হলো নাম লেখা বাক্স। নামের আগের শব্দটি বলে ভেতরে কী থাকবে: int পূর্ণ সংখ্যা, decimal টাকা, string লেখা, bool হ্যাঁ বা না।",
    [
      [
        "int quantity = 3;",
        "A box called quantity. Put 3 in it.",
        "quantity নামের বাক্সে ৩ রাখুন।",
      ],
      [
        "decimal price = 20m;",
        "Money. The m says: this is a decimal.",
        "টাকা। m মানে এটি decimal।",
      ],
      [
        'string product = "Tea";',
        "Text always sits between double quotes.",
        "লেখা সবসময় দুই উদ্ধৃতির মাঝে থাকে।",
      ],
      [
        "bool available = true;",
        "Yes or no: true or false.",
        "হ্যাঁ বা না: true বা false।",
      ],
      [
        'Console.WriteLine($"{quantity} x {product}, {price} taka each");',
        "With $ you can put boxes inside the text.",
        "$ দিলে লেখার ভেতরে বাক্সের মান বসানো যায়।",
      ],
    ],
  ],
  [
    "3. Do the sums · হিসাব করা",
    "Use + - * / like a calculator. One = puts a value in a box. Two == asks: are they the same?",
    "Calculator-এর মতো + - * / ব্যবহার করুন। একটি = বাক্সে মান রাখে। দুটি == জিজ্ঞাসা করে: দুটি কি সমান?",
    [
      ["int quantity = 3;", "We buy 3.", "আমরা ৩টি কিনি।"],
      [
        "decimal total = quantity * 20m;",
        "3 times 20 is 60. Keep it in total.",
        "৩ গুণ ২০ = ৬০। total-এ রাখুন।",
      ],
      [
        'Console.WriteLine($"Total: {total}");',
        "Show: Total: 60",
        "দেখাবে: Total: 60",
      ],
      [
        "Console.WriteLine(total == 60);",
        "Is it 60? Shows True.",
        "এটি কি ৬০? True দেখাবে।",
      ],
    ],
  ],
  [
    "4. Decide with if · if দিয়ে সিদ্ধান্ত",
    "if checks something. When it is true, the first block runs. When it is not, else runs. Only one of them runs.",
    "if কিছু একটা দেখে। সত্য হলে প্রথম অংশ চলে, না হলে else চলে। যেকোনো একটিই চলে।",
    [
      [
        "int quantity = 3;",
        "Change this to 0 and try again.",
        "এটি ০ করে আবার চালান।",
      ],
      [
        'if (quantity > 0) { Console.WriteLine("Order is fine"); }',
        "Is it more than 0? Then this runs.",
        "০-র বেশি? তাহলে এটি চলে।",
      ],
      [
        'else { Console.WriteLine("Please buy something"); }',
        "For all other cases.",
        "বাকি সব অবস্থায়।",
      ],
    ],
  ],
  [
    "5. Repeat with a loop · loop দিয়ে বারবার",
    "An array is a row of boxes. Counting starts at 0, so three boxes are 0, 1 and 2. The loop visits them one by one.",
    "Array হলো পাশাপাশি বাক্সের সারি। গোনা শুরু ০ থেকে, তাই তিনটি বাক্স ০, ১ ও ২। Loop একে একে সবগুলোতে যায়।",
    [
      [
        "int[] scores = { 10, 20, 30 };",
        "Three numbers in a row.",
        "পাশাপাশি তিনটি সংখ্যা।",
      ],
      [
        "for (int i = 0; i < scores.Length; i++) {",
        "Start at 0. Go on while i is less than 3. Add 1 each time.",
        "০ থেকে শুরু। i যতক্ষণ ৩-এর কম ততক্ষণ চলে। প্রতিবার ১ বাড়ে।",
      ],
      [
        "  Console.WriteLine(scores[i]);",
        "Show the number in box i.",
        "i নম্বর বাক্সের সংখ্যা দেখান।",
      ],
      ["}", "Go back up and do the next one.", "উপরে ফিরে পরেরটি করুন।"],
    ],
  ],
  [
    "6. Make your own order: a method · নিজের আদেশ: method",
    "A method is a small job with a name. You give it some values, and return gives the answer back. Write it once and use it many times.",
    "Method হলো নাম দেওয়া ছোট কাজ। আপনি কিছু মান দেন, return উত্তর ফেরত দেয়। একবার লিখে বারবার ব্যবহার করুন।",
    [
      [
        "int Add(int a, int b) {",
        "A job called Add. It takes two numbers and gives one back.",
        "Add নামের কাজ। দুটি সংখ্যা নেয়, একটি ফেরত দেয়।",
      ],
      ["  return a + b;", "Give back the sum.", "যোগফল ফেরত দিন।"],
      ["}", "The job ends here.", "কাজ এখানে শেষ।"],
      [
        "Console.WriteLine(Add(2, 3));",
        "Use it: shows 5.",
        "ব্যবহার করুন: ৫ দেখাবে।",
      ],
    ],
  ],
  [
    "7. Keep things together: an object · একসাথে রাখা: object",
    "A person has a name and an age. A record is a form with these fields. new fills in one form. That filled form is an object. null means: there is no form at all.",
    "একজন মানুষের নাম ও বয়স আছে। Record হলো এই ঘরগুলোর একটি form। new একটি form পূরণ করে। পূরণ করা form-ই object। null মানে: কোনো form-ই নেই।",
    [
      [
        'var person = new Person("Ayesha", 22);',
        "Fill in one form. var means: find the type yourself.",
        "একটি form পূরণ করুন। var মানে: type নিজে বুঝে নাও।",
      ],
      [
        'Console.WriteLine($"{person.Name} is {person.Age}");',
        "A dot opens one field of the form.",
        "ডট দিয়ে form-এর একটি ঘর খোলে।",
      ],
      [
        "record Person(string Name, int Age);",
        "The empty form: a name and an age.",
        "খালি form: নাম ও বয়স।",
      ],
    ],
  ],
  [
    "8. When something goes wrong · কিছু ভুল হলে",
    "Some orders can fail. try means: try this. catch means: if it fails, do this instead. The program goes on and does not stop.",
    "কিছু কাজ ব্যর্থ হতে পারে। try মানে: চেষ্টা করো। catch মানে: ব্যর্থ হলে এটি করো। Program থামে না, চলতে থাকে।",
    [
      ["try", "Try the lines in the block below.", "নিচের অংশটুকু চেষ্টা করুন।"],
      ["{", "The block starts.", "অংশ শুরু।"],
      [
        '  int age = int.Parse("abc");',
        "Turn text into a number. 'abc' is not a number, so it fails.",
        "লেখাকে সংখ্যা করুন। 'abc' সংখ্যা নয়, তাই ব্যর্থ।",
      ],
      [
        "  Console.WriteLine(age);",
        "This line never runs here.",
        "এই লাইন এখানে চলে না।",
      ],
      ["}", "The block ends.", "অংশ শেষ।"],
      [
        'catch (FormatException) { Console.WriteLine("Please type a number"); }',
        "It failed, so show a kind message.",
        "ব্যর্থ হয়েছে, তাই ভদ্র একটি কথা দেখান।",
      ],
      [
        'Console.WriteLine("The program goes on");',
        "Still alive.",
        "Program এখনো চলছে।",
      ],
    ],
  ],
];
export default function BeginnerGuide({ lang }) {
  return (
    <section className="beginner-guide">
      <div className="path-heading">
        <div>
          <h2>
            <T>C# from absolute zero · একদম শূন্য থেকে</T>
          </h2>
          <p>
            <T>
              New to coding? Start here. Every line is explained. · Code নতুন?
              এখান থেকে শুরু করুন। প্রতিটি লাইন বোঝানো আছে।
            </T>
          </p>
        </div>
      </div>
      <div className="setup-guide">
        <h3>
          <T>Set up once · একবারের প্রস্তুতি</T>
        </h3>
        {lang !== "বাংলা" && (
          <p>
            Install the .NET SDK. In a new folder run{" "}
            <code>dotnet new console</code>. Paste one example into Program.cs,
            then run <code>dotnet run</code>.
          </p>
        )}
        {lang !== "English" && (
          <p lang="bn">
            .NET SDK install করুন। নতুন folder-এ <code>dotnet new console</code>{" "}
            চালান। একটি উদাহরণ Program.cs-এ বসান, তারপর <code>dotnet run</code>{" "}
            চালান।
          </p>
        )}
        <a
          href="https://learn.microsoft.com/dotnet/core/install/"
          target="_blank"
          rel="noreferrer"
        >
          Official setup guide ↗
        </a>
      </div>
      {lessons.map(([topic, en, bn, lines], i) => (
        <section className="guide-section" key={topic}>
          <h2>
            <T>{topic}</T>
          </h2>
          {lang !== "বাংলা" && <p>{en}</p>}
          {lang !== "English" && <p className="bn-text">{bn}</p>}
          <CodeLab
            lesson={{
              id: "guide-" + i,
              topic,
              lang: "csharp",
              module: { id: -1 },
              lines: lines.map(([text, en, bn]) => ({ text, en, bn })),
              code: lines.map((l) => l[0]).join("\n"),
            }}
            lang={lang}
          />
        </section>
      ))}
    </section>
  );
}
