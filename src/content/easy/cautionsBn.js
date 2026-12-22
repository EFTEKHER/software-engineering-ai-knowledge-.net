// Bangla for each lesson's "Common mistake", keyed by lesson id.
export default {
  "2-20":
    "SQL Server-এ TRUNCATE হলো DDL: সব সারি দ্রুত মোছে, IDENTITY আবার শুরু থেকে গোনে, আর WHERE নেয় না। DELETE হলো DML, বাছাই করা সারি মুছতে পারে।",
  "2-21":
    "কেউ database ব্যবহার করলে (আপনি নিজেও) সেটির নাম বদলানো বা মোছা যায় না। আগে USE master দিন।",
  "2-22":
    "VARCHAR-এ বাংলা রাখলে ???? হয়ে যায়। NVARCHAR নিন, আর লেখার আগে N দিন, যেমন N'ঢাকা'।",
  "2-23":
    "SELECT @x = column অনেক সারি পেলে @x-এ চুপচাপ শেষ সারির মান থাকে। Aggregate অথবা ORDER BY-সহ TOP 1 ব্যবহার করুন।",
  "2-24":
    "CAST('abc' AS INT) পুরো query থামিয়ে error দেয়। Data user বা file থেকে এলে TRY_CAST ব্যবহার করুন।",
  "2-25":
    "একই CREATE TABLE দুবার চালালে 'There is already an object named Student' error আসে। অনুশীলনের script-এ আগে DROP TABLE IF EXISTS Student দিন।",
  "2-26":
    "৯৯ নম্বর কর্মী না থাকলে EmployeeId = 99 দিয়ে child সারি যোগ করা যায় না। FOREIGN KEY constraint error আসে।",
  "2-27":
    "WHERE ছাড়া UPDATE Student SET Age = 21 দিলে সব ছাত্রের বয়স বদলে যায়। আগে BEGIN TRAN দিন, @@ROWCOUNT দেখুন, তারপর COMMIT করুন।",
  "2-28":
    "DECLARE ও SELECT একসাথে চালান। শুধু SELECT * FROM @employee চালালে 'Must declare the table variable' error আসে।",
  "2-29":
    "একটি procedure আরেকটিকে ডাকলে এবং দুটোই #Employee বানালে গোলমাল হতে পারে। Temp table-এর নাম আলাদা ও স্পষ্ট দিন।",
  "2-30":
    "CTE শুধু ঠিক পরের একটি statement-এ চলে। পরে SELECT * FROM StudentCTE চালালে 'Invalid object name' error আসে।",
  "2-31":
    "DATE column-এ ISNULL(Dob, 'N/A') চলে না, কারণ বদলি মানের type একই হতে হয়। আগে তারিখকে লেখায় বদলান।",
  "2-32":
    "SELECT-এর প্রতিটি column হয় aggregate-এর ভেতরে, নয় GROUP BY-তে থাকতে হবে। না হলে 'is invalid in the select list' error আসে।",
  "2-33":
    "ফলের column-এর নাম আসে প্রথম SELECT থেকে। ORDER BY শুধু একবার, একদম শেষে দেওয়া যায়।",
  "2-34":
    "WHERE-এ অন্য table-এর শর্ত (dept.Location = 'Delhi') দিলে LEFT বা RIGHT JOIN আবার INNER JOIN হয়ে যায়। শর্তটি ON-এ দিন।",
  "2-35":
    "LEN শেষের ফাঁকা জায়গা গোনে না। DATALENGTH byte গোনে। NVARCHAR-এ সাধারণত প্রতি অক্ষরে ২ byte, তাই DATALENGTH(N'abc') = 6।",
  "2-36":
    "DATEDIFF(YEAR, '2025-12-31', '2026-01-01') দেয় 1, কারণ এটি বছর বদল গোনে, পূর্ণ বছর নয়। সঠিক বয়স পেতে মাস ও দিনও মিলান।",
  "2-37":
    "'Nth সর্বোচ্চ বেতন' প্রশ্নে DENSE_RANK নিন। RANK-এ দুজন প্রথম হলে ২ নম্বর rank থাকে না।",
  "2-38":
    "একটি table-এ clustered index একটিই হয়, দ্বিতীয়টি বানালে error আসে। আর প্রতিটি index INSERT, UPDATE ও DELETE কিছুটা ধীর করে।",
  "2-39":
    "Schema ছাড়া CalculateYearlyPackage(15000) ডাকলে 'is not a recognized built-in function name' error আসে। সবসময় dbo. লিখুন।",
  "2-40":
    "সম্ভব হলে inline TVF নিন। Multi-statement TVF কত সারি দেবে তা optimizer ভালো বোঝে না, তাই বড় table-এর সাথে JOIN ধীর হতে পারে।",
  "2-41":
    "CATCH-এ ROLLBACK-এর আগে IF @@TRANCOUNT > 0 দেখুন। খোলা transaction না থাকলে ROLLBACK নিজেই আরেকটি error দেয়।",
  "2-42":
    "Transaction বেশিক্ষণ খোলা থাকলে lock ধরে রাখে, অন্যরা আটকে যায়। ছোট রাখুন, ভেতরে user-এর উত্তরের জন্য কখনো অপেক্ষা করবেন না।",
  "2-43":
    "Procedure-এর ভেতরে লেখা জোড়া দিয়ে SQL বানালে (EXEC('...' + @name)) SQL injection ফিরে আসে। Dynamic SQL লাগলে parameter-সহ sp_executesql নিন।",
  "2-44":
    "Trigger প্রতি সারিতে নয়, প্রতি statement-এ একবার চলে। একটি সারি ধরে লেখা code (SELECT @id = Id FROM inserted) একসাথে ৫ সারি বদলালে ভুল করে।",
  "2-45":
    "ব্যস্ত production server-এ Profiler চালালে বাড়তি চাপ পড়ে। সেখানে কড়া filter দিয়ে Extended Events বা Query Store ব্যবহার করুন।",
  "2-46":
    "FOR XML লেখার & ও < চিহ্নকে &amp; ও &lt; বানায়। আসল লেখা পেতে FOR XML PATH(''), TYPE).value('.', 'NVARCHAR(MAX)') ব্যবহার করুন।",
  "7-20":
    "Swagger-এর জন্য Swashbuckle.AspNetCore package লাগে। .NET 9+ template-এ তার বদলে AddOpenApi() দেখতে পারেন, ধারণা একই।",
  "7-21":
    "Microsoft.EntityFrameworkCore.SqlServer লাগে, migration-এর জন্য .Tools-ও। appsettings.json-এ production password রেখে commit করবেন না।",
  "7-22":
    "Package Manager Console-এ Add-Migration ও Update-Database চালানো যায়। Project-এ Microsoft.EntityFrameworkCore.Design থাকতে হবে।",
  "7-23":
    "Route-এ ছোট-বড় হাতের অক্ষর একই ধরা হয়। শর্ত লেখার ঠিক নিয়ম {id:guid}, {Guid:id} নয়।",
  "7-24":
    "AddScoped দিতে ভুললে compile-এ ধরা পড়ে না। চালানোর সময় 'Unable to resolve service for type IEmployeeService' error আসে।",
  "7-25":
    "Validation attribute শুধু লেখার ধরন দেখে, ব্যবসার নিয়ম নয়। 'এই email আগেই আছে' যাচাই service-এ রাখুন।",
  "7-26":
    "Class-টিকে static করবেন না। Static class-এ instance property থাকতে পারে না, তাই compile error আসে।",
  "7-27":
    "Hashing আর encryption এক নয়: hash থেকে password ফেরত পাওয়া যায় না, এটাই উদ্দেশ্য। আগের plain-text user-রা আর login করতে পারবে না, তাদের password reset বা migrate করুন।",
  "7-28":
    "Update করতে গিয়ে Add ডাকলে নতুন একটি নকল সারি তৈরি হয়। Update মানে: আগে আনুন, বদলান, তারপর save করুন।",
  "7-29":
    "Microsoft.AspNetCore.Authentication.JwtBearer লাগে। Token-এর payload শুধু Base64Url করা, গোপন নয়; যে কেউ পড়তে পারে। Claim-এ গোপন তথ্য রাখবেন না।",
  "7-30":
    "দুটি [Authorize] পরপর দিলে মানে AND: Admin ও Finance দুই role-ই লাগবে। Role-এর নাম হুবহু মিলতে হয়, তাই constant-এ রাখুন।",
  "7-31":
    "Claim আসতে হবে বিশ্বস্ত issuer থেকে। Sign করা token-এ client নিজে claim যোগ করলে signature আর মেলে না।",
  "7-32":
    "name attribute না থাকলে input-এর মান server-এ যায় না। আর asp-action না দিলে form ভুল জায়গায় post হতে পারে।",
  "7-33":
    "Cookie-র নাম একটি constant-এ রাখুন। jwt_key আর jwtKey-এর মতো অমিল হলে সব request অচেনা মনে হয়। Cookie মুছলেও চুরি হওয়া token মেয়াদ পর্যন্ত চলে।",
  "7-34":
    "Data Protection key cookie-কে সুরক্ষা দেয়। একাধিক server বা container থাকলে key ভাগ করে স্থায়ী জায়গায় রাখুন, না হলে প্রতি deploy-এ সবাই logout হবে।",
  "7-35":
    "/Product/Delete/5-এর মতো GET link দিয়ে data মুছবেন বা বদলাবেন না। Crawler, prefetch বা image tag ভুলে সেটি চালাতে পারে।",
  "7-36":
    "শুধু try { ... } catch { throw; } লিখে কোনো লাভ নেই। Error সামলাতে বা বোঝার মতো করে বদলাতে পারলেই catch করুন।",
  "7-37":
    "বাতিল করা refresh token আবার ব্যবহার হলে চুরি ধরে নিন, আর সেই user-এর ওই পরিবারের সব token বাতিল করুন।",
  "16-0":
    "AI নেই এমন API বানিয়ে বলতে পারে, সীমার case বাদ দিতে পারে, নিরাপত্তা দুর্বল করতে পারে। কোম্পানির অনুমতি নেই এমন tool-এ গোপন তথ্য বা customer data দেবেন না।",
  "16-1":
    "অস্পষ্ট spec দিলে অস্পষ্ট code আসে। AI প্রশ্ন করলে উত্তর শুধু chat-এ নয়, spec-এও লিখুন, তাহলে সিদ্ধান্তটি থেকে যায়।",
  "16-2":
    "API key server-এ রাখুন (user secrets, Key Vault বা environment variable)। Browser বা mobile app-এর ভেতরে key দেবেন না।",
  "16-3":
    "প্রতিটি টুকরোতে validation বা database save করবেন না, আগে পুরো লেখা জমান। Stream মাঝপথে থেমে গেলে কী হবে তাও ঠিক করুন।",
  "16-4":
    "Tool-এর argument-কে অবিশ্বস্ত input ধরুন: যাচাই করুন এবং order-টি এই user-এর কি না দেখুন। User যা পারে না, model-কে সেই ক্ষমতা দেবেন না।",
  "16-5":
    "MCP server আপনার permission নিয়েই চলে। শুরুতে শুধু পড়ার tool দিন, input যাচাই করুন, গোপন তথ্য কখনো ফেরত দেবেন না।",
  "16-6":
    "Document ও প্রশ্নের জন্য একই embedding model নিন। Model বদলালে সব document-এর embedding আবার বানান।",
  "16-7":
    "BM25 ও cosine-এর score আলাদা মাপের। ভালোভাবে এক মাপে না আনলে score নয়, rank মিলিয়ে ফল বানান।",
  "16-8":
    "উত্তর ব্যক্তিগত data-র উপর নির্ভর করলে (আমার order, আমার balance) এক user-এর cache অন্যকে দেবেন না। Cache key-তে user বা tenant রাখুন।",
  "16-9":
    "Agent একটি সাধারণ call-এর চেয়ে ধীর, দামি ও অনিশ্চিত। আগে থেকে ধাপগুলো জানা না গেলে তবেই agent নিন।",
  "16-10":
    "অনুমোদনকারীকে raw JSON নয়, সহজ কথায় দেখান কী হবে: টাকা, customer, ফল। অনুমোদনের মেয়াদ থাকতে হবে।",
  "16-11":
    "যে প্রশ্ন দিয়ে prompt লিখেছেন শুধু সেগুলো দিয়ে test করবেন না। আলাদা প্রশ্ন রাখুন, আর বাস্তবের প্রতিটি ভুল নতুন case হিসেবে যোগ করুন।",
  "16-12":
    "Prompt একই থাকলেও model version বদলালে আচরণ বদলাতে পারে। Provider model update করলে আবার eval চালান।",
  "16-13":
    "উদাহরণের দাম শুধু বোঝানোর জন্য, provider-এর এখনকার দাম দেখুন। লম্বা chat history প্রতিবার input token বাড়ায়।",
  "16-14":
    "Prompt-এর কোনো লেখাই prompt injection পুরো থামায় না। আসল সুরক্ষা permission-এ: model কী পড়তে পারে, আর কোন কাজে অনুমোদন লাগে।",
  "16-15":
    "Local model চালাতে RAM/GPU লাগে: 3B model laptop-এ চলে, 70B-র জন্য শক্তিশালী hardware দরকার। ব্যবসায় ব্যবহারের আগে licence দেখুন।",
  "16-16":
    "ছবি অনেক token খরচ করে, বড় ছবি আগে ছোট করুন। ছবি থেকে পড়া মোট টাকা মানুষ বা নিয়ম দিয়ে যাচাই না করে payment করবেন না।",
  "16-17":
    "Prompt ও উত্তরে ব্যক্তিগত তথ্য থাকতে পারে। পুরো লেখা শুধু development-এ রাখুন, নয়তো তথ্য ঢেকে অল্প সময়ের জন্য রাখুন।",
  "16-18":
    "আসল model-এর উত্তর হুবহু মিলিয়ে test করবেন না, লেখা বদলায়। গঠন, দরকারি তথ্য ও নিরাপত্তার নিয়ম মিলান।",
  "16-19":
    "আগে ছোট version দিন (উৎসসহ FAQ-এর উত্তর), ফল মাপুন, তারপর একটি একটি করে tool ও action যোগ করুন।",
  "18-0":
    "Async কাজের বদলে Task.Run দেবেন না, .Result দিয়ে thread আটকাবেন না। API-তে HttpContext.RequestAborted পরের কাজগুলোতে পাঠান।",
  "18-1":
    "এটি code-এর অংশ, একা চলে না। SQL Server-এর rowversion শুধু version চেনার চিহ্ন, তারিখ বা সময় নয়।",
  "18-2":
    "শুধু memory-র dictionary যথেষ্ট নয়: restart হলে মুছে যায়, অন্য server দেখতেও পায় না। Key ছাড়া write আবার চালালে নকল data হতে পারে।",
  "18-3":
    "এটি design-এর তালিকা, চালানোর code নয়। Broker-এর নিশ্চয়তা আর database commit আলাদা, তাই একই message একাধিকবার আসতে পারে ধরে নিন।",
  "18-4":
    "এখানে dotnet new web নিন। শুধু AddHealthChecks দিলে app চলছে কি না বোঝা যায়। Database প্রস্তুত কি না জানতে আলাদা check যোগ করুন।",
  "18-5":
    "dotnet new web নিন এবং environment-এ App__Region দিন। দরকারি config না থাকলে এই উদাহরণ ইচ্ছা করেই চালু হয় না।",
  "18-6":
    "এটি test-এর অংশ: xUnit, সঠিক using, project reference ও Program class লাগে। Production data-র উপর কখনো integration test চালাবেন না।",
  "18-7":
    "এই উদাহরণ শুধু বাছাইয়ের নিয়ম দেখায়। EF Core-এ ToListAsync-এর আগে Where, OrderBy ও Take দিন। Cursor যাচাই করুন, খালি page হলে নতুন cursor বানাবেন না।",
};
