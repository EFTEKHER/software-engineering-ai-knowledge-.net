// Plain-English meanings that replace the technical definition, keyed by lesson id.
export default {
  "3-0":
    "An array stores a fixed number of items, and each has a number called an index. A string is text. You cannot change a string; you make a new one.",
  "3-1":
    "A hash table finds a value by its key, almost at once. It does not need to look at every item.",
  "3-2":
    "Use two markers in one list and move them step by step. In a sorted list this saves you from checking every pair.",
  "3-3":
    "Look at a small part of the list at a time. Slide it forward: add the new item, drop the old one.",
  "3-4":
    "Save the running total at each position. Then the sum of any part is just one subtraction.",
  "3-5":
    "Look in the middle of a sorted list. Throw away the half that cannot have the answer. Repeat.",
  "3-6":
    "A stack gives back the last item you put in. A queue gives back the first item you put in.",
  "3-7":
    "A linked list keeps each value in its own box, and each box points to the next one. To find an item, you follow the pointers.",
  "3-8":
    "Keep a stack in sorted order. When a new item arrives, remove the ones that can no longer be the answer.",
  "3-9":
    "A function calls itself with a smaller problem. It stops at a simple case called the base case.",
  "3-10":
    "Try a choice and go on. If it does not work, undo it and try the next choice.",
  "3-11":
    "A binary tree node has at most two children. In a search tree, smaller values go left and bigger values go right.",
  "3-12":
    "A heap always gives you the smallest item first. The rest does not need to be fully sorted. In .NET, use PriorityQueue.",
  "3-13":
    "BFS visits near places first, level by level. DFS goes as deep as it can, then comes back.",
  "3-14":
    "A trie stores words letter by letter. Words that start the same share the same path, so prefix search is fast.",
  "3-15":
    "Put tasks in an order where every task comes after the ones it needs. It works only when there is no circle.",
  "3-16":
    "Find the cheapest path from one place to all others. Always take the nearest unfinished place next. Costs must not be negative.",
  "3-17":
    "Keep items in groups. Find tells you which group an item is in. Union joins two groups.",
  "3-18":
    "Take the best choice right now, at every step. It is fast, but you must prove it gives the best final answer.",
  "3-19":
    "Solve small parts once, save the answers, and use them to solve the big problem.",
  "17-0":
    "Make a project, write code in Program.cs, and type dotnet run. Your program then prints text on the screen.",
  "17-1":
    "Write prints text and stays on the same line. WriteLine prints text and goes to the next line.",
  "17-2":
    "Console.ReadLine waits for the user to type a line. It gives you that line as text. It can also give null.",
  "17-3":
    "Comments are notes for people; the computer skips them. Most lines end with a semicolon. Braces { } hold a group of lines.",
  "17-4":
    "A value type copies the value itself. A reference type copies only the link, so two names can point to one object.",
  "17-5":
    "A variable is a named place for a value. You can change the value later, but its type stays the same.",
  "17-6":
    "Turn text into a number before you do maths. Parse stops with an error on bad text. TryParse just says true or false.",
  "17-7":
    "Use + - * / % for maths, and < > == to compare. A comparison gives true or false.",
  "17-8":
    "The program checks conditions from top to bottom. It runs the first block that is true. If none is true, else runs.",
  "17-9":
    "A loop repeats work. Use for when you count, while when you wait for a condition, and foreach to visit each item.",
  "17-10":
    "A method is a named piece of work. You give it values, it does the job, and it gives back an answer.",
  "17-11":
    "A void method does a job but returns nothing. A variable made inside a method lives only inside it.",
  "17-12":
    "Many methods can share one name if their inputs are different. C# picks the right one for you.",
  "17-13":
    "A lambda is a small method with no name. You write it in one line with =>.",
  "17-14":
    "A delegate is a variable that holds a method. Func returns a value. Action returns nothing.",
  "17-15":
    "An array keeps a fixed number of items of one type. Counting starts at 0.",
  "17-16":
    "A List is like an array that can grow. Use Add to put in an item and Count to see how many there are.",
  "17-17":
    "A class is a plan. An object is a real thing made from that plan with new.",
  "17-18":
    "Where keeps only the items that match your rule. The first list does not change.",
  "17-19":
    "Select turns every item into something new, such as a name into its length.",
  "17-20":
    "OrderBy sorts from small to big. OrderByDescending sorts from big to small. ThenBy settles a tie.",
  "17-21":
    "FirstOrDefault gives the first match. If nothing matches, it gives a default value, often null.",
  "17-22":
    "Put risky code in try. If it fails, catch runs, so the program does not crash.",
  "17-23":
    "You can only read places that exist, from 0 to the last index. Check the size before you read.",
  "17-24":
    "Span lets you look at a part of an array without copying it. That makes it fast.",
  "17-25":
    "File.ReadAllText reads a whole file and gives you its text in one string.",
  "17-26":
    "WriteAllText makes a new file or replaces the old text. AppendAllText adds text at the end.",
  "17-27":
    "StreamReader reads a file one line at a time. That uses little memory, even for a big file.",
  "17-28":
    "args holds the words typed after your program's name. Check how many there are before you read them.",
  "17-29":
    "await waits for slow work, such as a file or a web call, without blocking the program.",
  "17-30":
    "string? means the value may be null. string means it should not be. The compiler warns you when you forget to check.",
  "17-31":
    "Generics let one method work with many types. You write T now and choose the real type later.",
  "17-32":
    "A record is a short way to make a class that holds data. Two records with the same values are equal.",
  "17-33":
    "A Dictionary finds a value by its key. A HashSet keeps each item only once. Both are very fast.",
  "17-34":
    "Some things, such as files, must be closed after use. using closes them for you.",
  "17-35":
    "A switch expression looks at a value and picks one answer from a list. The _ line is for everything else.",
  "17-36":
    "Serialize turns an object into JSON text. Deserialize turns JSON text back into an object.",
  "17-37":
    "DateTimeOffset stores a time with its distance from UTC. Save times in UTC and change them only to show them.",
  "17-38":
    "IQueryable can turn your filter into SQL, so the database does the work. IEnumerable works on data already in your app.",
  "18-0":
    "A cancellation token tells slow work to stop when the user leaves or time runs out. Pass it to every async call.",
  "18-1":
    "Each row has a version number. If someone changed the row after you read it, your save fails and you must read it again.",
  "18-2":
    "Send a unique key with each request. If the same request comes twice, the server does the work only once.",
  "18-3":
    "Save the data and the message together in one transaction. A worker sends the message later, so it is never lost.",
  "18-4":
    "Liveness means the app is running. Readiness means the app can take requests now.",
  "18-5":
    "Keep settings outside your code. Check them when the app starts, and never put passwords in Git.",
  "18-6":
    "This tool starts your whole app inside a test. You send real requests and check the answers.",
  "18-7":
    "Remember the last row you showed and ask for the rows after it. This stays fast on big tables.",
};
