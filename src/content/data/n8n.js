const r = String.raw;
export default {
  basic: [
["What is n8n? Your first workflow · n8n কী? প্রথম workflow","n8n joins your apps together: when something happens, it does the next steps by itself. You draw the way with boxes and lines.","n8n আপনার app-গুলো জোড়ে: কিছু ঘটলে পরের ধাপ নিজেই করে। পথটা বাক্স আর লাইনে আঁকেন।","A row of dominoes: you push the first one, the others follow by themselves.","Domino-র সারি: প্রথমটায় টোকা দেন, বাকিগুলো নিজেই পড়ে।",r`{
  "name": "My first workflow",
  "nodes": [
    {
      "name": "Start",
      "type": "n8n-nodes-base.manualTrigger",
      "typeVersion": 1,
      "position": [0, 0],
      "parameters": {}
    },
    {
      "name": "Order",
      "type": "n8n-nodes-base.set",
      "typeVersion": 3.5,
      "position": [224, 0],
      "parameters": {
        "assignments": {
          "assignments": [
            {"name": "name", "type": "string", "value": "Asha"},
            {"name": "cups", "type": "number", "value": 2},
            {"name": "price", "type": "number", "value": 15}
          ]
        }
      }
    },
    {
      "name": "Bill",
      "type": "n8n-nodes-base.set",
      "typeVersion": 3.5,
      "position": [448, 0],
      "parameters": {
        "assignments": {
          "assignments": [
            {
              "name": "text",
              "type": "string",
              "value": "={{ $json.name + ' pays ' + $json.cups * $json.price + ' taka' }}"
            }
          ]
        }
      }
    }
  ],
  "connections": {
    "Start": {"main": [[{"node": "Order", "type": "main", "index": 0}]]},
    "Order": {"main": [[{"node": "Bill", "type": "main", "index": 0}]]}
  }
}`,"Building the whole thing at once. Add one node, run it, look at the result, then add the next.","একবারে পুরোটা বানানো। এক node দিন, চালান, ফল দেখুন, তারপর পরেরটা।","What is a node?","Node কী?","One box with one job: start, change data, send a mail, ask a server.","এক কাজের এক বাক্স: শুরু, data বদল, mail পাঠানো, server-কে জিজ্ঞেস।",{"lang": "json", "note": ["Start n8n with Docker: docker run -it --rm -p 5678:5678 -v n8n_data:/home/node/.n8n docker.n8n.io/n8nio/n8n, then open http://localhost:5678. Since version 3 it only runs in Docker. How to use the code of each lesson: Copy, click on the empty n8n page, paste with Ctrl+V.", "Docker দিয়ে n8n চালান: docker run -it --rm -p 5678:5678 -v n8n_data:/home/node/.n8n docker.n8n.io/n8nio/n8n, তারপর http://localhost:5678 খুলুন। Version 3 থেকে শুধু Docker-এ চলে। প্রতি পাঠের code যেভাবে ব্যবহার করবেন: Copy, খালি n8n পাতায় click, Ctrl+V দিয়ে paste।"], "check": "from n8n_lab import *\nrun()"}],
["Items: how data travels · Item: data কীভাবে চলে","Between the nodes travel items: a list of small JSON notes. Each node does its job once for each item.","Node-এর মাঝে item চলে: ছোট JSON চিরকুটের list। প্রতি node প্রতি item-এর জন্য একবার কাজ করে।","A conveyor belt with parcels. Each worker does the same thing with every parcel that passes.","Parcel-এর conveyor belt। প্রতি কর্মী প্রতিটা parcel-এ একই কাজ করে।",r`{
  "name": "One list, many items",
  "nodes": [
    {
      "name": "Start",
      "type": "n8n-nodes-base.manualTrigger",
      "typeVersion": 1,
      "position": [0, 0],
      "parameters": {}
    },
    {
      "name": "Shop",
      "type": "n8n-nodes-base.set",
      "typeVersion": 3.5,
      "position": [224, 0],
      "parameters": {
        "assignments": {
          "assignments": [
            {
              "name": "orders",
              "type": "array",
              "value": [{"name": "Asha", "taka": 120}, {"name": "Babul", "taka": 40}, {"name": "Chan", "taka": 300}]
            }
          ]
        }
      }
    },
    {
      "name": "One by one",
      "type": "n8n-nodes-base.splitOut",
      "typeVersion": 1.1,
      "position": [448, 0],
      "parameters": {"fieldToSplitOut": "orders"}
    },
    {
      "name": "Greeting",
      "type": "n8n-nodes-base.set",
      "typeVersion": 3.5,
      "position": [672, 0],
      "parameters": {
        "assignments": {
          "assignments": [
            {
              "name": "text",
              "type": "string",
              "value": "={{ 'Dear ' + $json.name + ', you pay ' + $json.taka }}"
            }
          ]
        }
      }
    }
  ],
  "connections": {
    "Start": {"main": [[{"node": "Shop", "type": "main", "index": 0}]]},
    "Shop": {"main": [[{"node": "One by one", "type": "main", "index": 0}]]},
    "One by one": {"main": [[{"node": "Greeting", "type": "main", "index": 0}]]}
  }
}`,"Building a loop for each list. n8n already repeats for each item by itself.","প্রতি list-এর জন্য loop বানানো। n8n নিজেই প্রতি item-এ বারবার করে।","Three items come in. How many mails does a mail node send?","তিন item ঢোকে। Mail node কয়টা mail পাঠায়?","Three, one for each item.","তিনটা, প্রতি item-এ একটা।",{"lang": "json", "check": "from n8n_lab import *\nrun()"}],
["Expressions: use what came before · Expression: আগের জিনিস ব্যবহার","Between {{ and }} stands a little JavaScript. $json is the last node, $('Name') any earlier one.","{{ আর }}-এর মাঝে একটু JavaScript। $json শেষ node, $('Name') আগের যেকোনোটা।","A form letter: \"Dear ____\", and the name comes from the list.","ছাপা চিঠি: \"প্রিয় ____\", আর নাম আসে তালিকা থেকে।",r`{
  "name": "Expressions",
  "nodes": [
    {
      "name": "Start",
      "type": "n8n-nodes-base.manualTrigger",
      "typeVersion": 1,
      "position": [0, 0],
      "parameters": {}
    },
    {
      "name": "Customer",
      "type": "n8n-nodes-base.set",
      "typeVersion": 3.5,
      "position": [224, 0],
      "parameters": {
        "assignments": {
          "assignments": [
            {"name": "name", "type": "string", "value": "asha rahman"},
            {"name": "phone", "type": "string", "value": "01711111111"}
          ]
        }
      }
    },
    {
      "name": "Order",
      "type": "n8n-nodes-base.set",
      "typeVersion": 3.5,
      "position": [448, 0],
      "parameters": {
        "assignments": {
          "assignments": [
            {"name": "item", "type": "string", "value": "Rice"},
            {"name": "kg", "type": "number", "value": 5},
            {"name": "price", "type": "number", "value": 80}
          ]
        }
      }
    },
    {
      "name": "Result",
      "type": "n8n-nodes-base.set",
      "typeVersion": 3.5,
      "position": [672, 0],
      "parameters": {
        "assignments": {
          "assignments": [
            {"name": "name", "type": "string", "value": "={{ $('Customer').item.json.name.toTitleCase() }}"},
            {"name": "total", "type": "number", "value": "={{ $json.kg * $json.price }}"},
            {"name": "gift", "type": "string", "value": "={{ $json.kg >= 5 ? 'a bag' : 'nothing' }}"},
            {"name": "city", "type": "string", "value": "={{ $json.city ?? 'unknown' }}"},
            {
              "name": "day",
              "type": "string",
              "value": "={{ DateTime.fromISO('2026-12-24').plus({ days: 3 }).toFormat('dd LLL yyyy') }}"
            }
          ]
        }
      }
    }
  ],
  "connections": {
    "Start": {"main": [[{"node": "Customer", "type": "main", "index": 0}]]},
    "Customer": {"main": [[{"node": "Order", "type": "main", "index": 0}]]},
    "Order": {"main": [[{"node": "Result", "type": "main", "index": 0}]]}
  }
}`,"Renaming a node. In expressions with $('Old name') n8n changes the name with it, but not inside texts of your own.","Node-এর নাম বদল। $('Old name') expression-এ n8n নামও বদলায়, আপনার নিজের লেখায় নয়।","Where do you find the names of the fields?","ঘরের নামগুলো কোথায় পাবেন?","On the left side of the open node. Drag a field into the box, and n8n writes the expression.","খোলা node-এর বাঁ পাশে। ঘরটা টেনে বাক্সে ছাড়ুন, n8n expression লিখে দেয়।",{"lang": "json", "check": "from n8n_lab import *\nrun([\"Result\"])"}],
["Decide: IF, Switch, Filter · সিদ্ধান্ত: IF, Switch, Filter","IF has two ways out, Switch has many, Filter lets only the right ones through.","IF-এর দুই পথ, Switch-এর অনেক, Filter শুধু ঠিকগুলো ছাড়ে।","The post office sorts letters into boxes. Each letter goes into exactly one.","Post office চিঠি বাক্সে সাজায়। প্রতি চিঠি ঠিক একটায়।",r`{
  "name": "Sort the orders",
  "nodes": [
    {
      "name": "Start",
      "type": "n8n-nodes-base.manualTrigger",
      "typeVersion": 1,
      "position": [0, 0],
      "parameters": {}
    },
    {
      "name": "Orders",
      "type": "n8n-nodes-base.set",
      "typeVersion": 3.5,
      "position": [224, 0],
      "parameters": {
        "assignments": {
          "assignments": [
            {
              "name": "list",
              "type": "array",
              "value": [
                {"id": 1, "city": "Dhaka", "paid": true},
                {"id": 2, "city": "Sylhet", "paid": true},
                {"id": 3, "city": "Dhaka", "paid": false},
                {"id": 4, "city": "Khulna", "paid": true}
              ]
            }
          ]
        }
      }
    },
    {
      "name": "Each",
      "type": "n8n-nodes-base.splitOut",
      "typeVersion": 1.1,
      "position": [448, 0],
      "parameters": {"fieldToSplitOut": "list"}
    },
    {
      "name": "Only paid",
      "type": "n8n-nodes-base.filter",
      "typeVersion": 2.4,
      "position": [672, 0],
      "parameters": {
        "conditions": {
          "options": {"caseSensitive": true, "typeValidation": "strict", "version": 3},
          "combinator": "and",
          "conditions": [
            {
              "leftValue": "={{ $json.paid }}",
              "rightValue": "",
              "operator": {"type": "boolean", "operation": "true", "singleValue": true}
            }
          ]
        }
      }
    },
    {
      "name": "Where to?",
      "type": "n8n-nodes-base.switch",
      "typeVersion": 3.5,
      "position": [896, 0],
      "parameters": {
        "rules": {
          "values": [
            {
              "conditions": {
                "options": {"caseSensitive": true, "typeValidation": "strict", "version": 3},
                "combinator": "and",
                "conditions": [
                  {
                    "leftValue": "={{ $json.city }}",
                    "rightValue": "Dhaka",
                    "operator": {"type": "string", "operation": "equals"}
                  }
                ]
              },
              "renameOutput": true,
              "outputKey": "Dhaka"
            },
            {
              "conditions": {
                "options": {"caseSensitive": true, "typeValidation": "strict", "version": 3},
                "combinator": "and",
                "conditions": [
                  {
                    "leftValue": "={{ $json.city }}",
                    "rightValue": "Dhaka",
                    "operator": {"type": "string", "operation": "notEquals"}
                  }
                ]
              },
              "renameOutput": true,
              "outputKey": "Other"
            }
          ]
        }
      }
    },
    {
      "name": "By rider",
      "type": "n8n-nodes-base.noOp",
      "typeVersion": 1,
      "position": [1120, 0],
      "parameters": {}
    },
    {
      "name": "By bus",
      "type": "n8n-nodes-base.noOp",
      "typeVersion": 1,
      "position": [1120, 192],
      "parameters": {}
    }
  ],
  "connections": {
    "Start": {"main": [[{"node": "Orders", "type": "main", "index": 0}]]},
    "Orders": {"main": [[{"node": "Each", "type": "main", "index": 0}]]},
    "Each": {"main": [[{"node": "Only paid", "type": "main", "index": 0}]]},
    "Only paid": {"main": [[{"node": "Where to?", "type": "main", "index": 0}]]},
    "Where to?": {
      "main": [[{"node": "By rider", "type": "main", "index": 0}], [{"node": "By bus", "type": "main", "index": 0}]]
    }
  }
}`,"Comparing the text \"100\" with the number 100. Set the type of the condition correctly.","লেখা \"100\" আর সংখ্যা 100 তুলনা। শর্তের type ঠিক দিন।","What happens in a Switch if no rule fits?","Switch-এ কোনো নিয়ম না মিললে?","The item disappears, unless you turn on the \"Extra Output\" for the rest.","Item হারিয়ে যায়, যদি না বাকিদের জন্য \"Extra Output\" চালু করেন।",{"lang": "json", "check": "from n8n_lab import *\nrun([\"Only paid\", \"Where to?\", \"By rider\", \"By bus\"], h=560)"}],
["Ask any service: HTTP Request · যেকোনো service-কে জিজ্ঞেস: HTTP Request","There are hundreds of finished nodes. For everything else the HTTP Request node can talk to any API.","শত শত তৈরি node আছে। বাকি সবের জন্য HTTP Request node যেকোনো API-র সাথে কথা বলে।","A telephone: if somebody has a number, you can reach him.","Telephone: কারও number থাকলেই পৌঁছানো যায়।",r`{
  "name": "Ask a shop",
  "nodes": [
    {
      "name": "Start",
      "type": "n8n-nodes-base.manualTrigger",
      "typeVersion": 1,
      "position": [0, 0],
      "parameters": {}
    },
    {
      "name": "Search tea",
      "type": "n8n-nodes-base.httpRequest",
      "typeVersion": 4.5,
      "position": [224, 0],
      "parameters": {
        "url": "http://localhost:8086/products",
        "sendQuery": true,
        "queryParameters": {"parameters": [{"name": "q", "value": "tea"}]},
        "options": {"timeout": 10000}
      },
      "retryOnFail": true,
      "maxTries": 3
    },
    {
      "name": "Cheapest first",
      "type": "n8n-nodes-base.sort",
      "typeVersion": 1,
      "position": [448, 0],
      "parameters": {"sortFieldsUi": {"sortField": [{"fieldName": "price", "order": "ascending"}]}}
    },
    {
      "name": "Best one",
      "type": "n8n-nodes-base.limit",
      "typeVersion": 1,
      "position": [672, 0],
      "parameters": {"maxItems": 1}
    }
  ],
  "connections": {
    "Start": {"main": [[{"node": "Search tea", "type": "main", "index": 0}]]},
    "Search tea": {"main": [[{"node": "Cheapest first", "type": "main", "index": 0}]]},
    "Cheapest first": {"main": [[{"node": "Best one", "type": "main", "index": 0}]]}
  }
}`,"Writing the password into the URL. Use \"Credentials\": they are saved encrypted and never appear in the JSON.","URL-এ password লেখা। \"Credentials\" নিন: encrypted থাকে, JSON-এ কখনো আসে না।","I have an example with curl. How do I get it into n8n?","আমার কাছে curl-এর উদাহরণ আছে। n8n-এ আনব কীভাবে?","In the node press \"Import cURL\" and paste it.","Node-এ \"Import cURL\" চেপে paste করুন।",{"lang": "json", "note": ["Here the address is a small test shop on our computer. If n8n runs in Docker, your computer is called host.docker.internal there and not localhost.", "এখানে ঠিকানাটা আমাদের computer-এর ছোট test দোকান। n8n Docker-এ চললে সেখানে আপনার computer-এর নাম localhost নয়, host.docker.internal।"], "check": "from n8n_lab import *\nrun([\"Search tea\", \"Cheapest first\", \"Best one\"], need=[\"shop\"])"}],
["Webhook: others call you · Webhook: অন্যরা আপনাকে ডাকে","A webhook is an address of your workflow. If a website or an app sends something there, the workflow runs.","Webhook হলো আপনার workflow-এর ঠিকানা। Website বা app সেখানে কিছু পাঠালেই workflow চলে।","The doorbell. You do not stand at the door all day, it calls you.","দরজার bell। সারাদিন দরজায় দাঁড়ান না, bell ডাকে।",r`{
  "name": "Order by webhook",
  "nodes": [
    {
      "name": "Order comes",
      "type": "n8n-nodes-base.webhook",
      "typeVersion": 2.3,
      "position": [0, 0],
      "parameters": {"httpMethod": "POST", "path": "order", "responseMode": "responseNode"}
    },
    {
      "name": "Good?",
      "type": "n8n-nodes-base.if",
      "typeVersion": 2.4,
      "position": [224, 0],
      "parameters": {
        "conditions": {
          "options": {"caseSensitive": true, "typeValidation": "strict", "version": 3},
          "combinator": "and",
          "conditions": [
            {
              "leftValue": "={{ $json.body.name }}",
              "rightValue": "",
              "operator": {"type": "string", "operation": "notEmpty", "singleValue": true}
            },
            {
              "leftValue": "={{ $json.body.cups }}",
              "rightValue": 0,
              "operator": {"type": "number", "operation": "gt"}
            }
          ]
        }
      }
    },
    {
      "name": "Say yes",
      "type": "n8n-nodes-base.respondToWebhook",
      "typeVersion": 1.5,
      "position": [448, 0],
      "parameters": {"respondWith": "json", "responseBody": "={{ { ok: true, taka: $json.body.cups * 15 } }}"}
    },
    {
      "name": "Say no",
      "type": "n8n-nodes-base.respondToWebhook",
      "typeVersion": 1.5,
      "position": [448, 192],
      "parameters": {
        "respondWith": "json",
        "responseBody": "{\"error\": \"name and cups, please\"}",
        "options": {"responseCode": 400}
      }
    }
  ],
  "connections": {
    "Order comes": {"main": [[{"node": "Good?", "type": "main", "index": 0}]]},
    "Good?": {
      "main": [[{"node": "Say yes", "type": "main", "index": 0}], [{"node": "Say no", "type": "main", "index": 0}]]
    }
  }
}`,"Using the test address in the real shop. It listens only while you are looking. Press \"Publish\" and take the production URL.","আসল দোকানে test ঠিকানা। ওটা শুধু আপনি দেখার সময় শোনে। \"Publish\" চেপে production URL নিন।","Where is what the caller has sent?","যে ডেকেছে সে যা পাঠাল, কোথায়?","In $json.body. The address part is in $json.query, the headers in $json.headers.","$json.body-তে। ঠিকানার অংশ $json.query-তে, header $json.headers-এ।",{"lang": "json", "note": ["$N is the address of your n8n, for example https://n8n.example.com. Services on the internet can only call you if n8n has a public address.", "$N হলো আপনার n8n-এর ঠিকানা, যেমন https://n8n.example.com। Internet-এর service তখনই ডাকতে পারে যখন n8n-এর public ঠিকানা আছে।"], "check": "from n8n_lab import *\nlive(\"curl $N/webhook/order -H 'content-type: application/json' -d '{\\\"name\\\":\\\"Asha\\\",\\\"cups\\\":3}' #! curl -s $N/webhook/order -H 'content-type: application/json' -d '{\\\"name\\\":\\\"Asha\\\",\\\"cups\\\":3}'\", \"curl $N/webhook/order -H 'content-type: application/json' -d '{\\\"name\\\":\\\"\\\"}' #! curl -s -w ' %{http_code}' $N/webhook/order -H 'content-type: application/json' -d '{\\\"name\\\":\\\"\\\"}'\")"}],
["Every morning at nine: Schedule · রোজ সকাল নয়টায়: Schedule","The Schedule Trigger starts by the clock: each hour, each Monday, or with a cron line.","Schedule Trigger ঘড়ি ধরে শুরু করে: প্রতি ঘণ্টা, প্রতি সোমবার, বা cron লাইনে।","The rooster of the farm. Nobody has to wake him.","খামারের মোরগ। তাকে কারও জাগাতে হয় না।",r`{
  "name": "Morning report",
  "nodes": [
    {
      "name": "Every day at 9",
      "type": "n8n-nodes-base.scheduleTrigger",
      "typeVersion": 1.4,
      "position": [0, 0],
      "parameters": {"rule": {"interval": [{"field": "cronExpression", "expression": "0 9 * * 0-4"}]}}
    },
    {
      "name": "Prices",
      "type": "n8n-nodes-base.httpRequest",
      "typeVersion": 4.5,
      "position": [224, 0],
      "parameters": {"url": "http://localhost:8086/products"}
    },
    {
      "name": "Report",
      "type": "n8n-nodes-base.summarize",
      "typeVersion": 1.1,
      "position": [448, 0],
      "parameters": {
        "fieldsToSummarize": {
          "values": [
            {"aggregation": "count", "field": "name"},
            {"aggregation": "average", "field": "price"},
            {"aggregation": "max", "field": "price"}
          ]
        }
      }
    },
    {
      "name": "Mail to the boss",
      "type": "n8n-nodes-base.emailSend",
      "typeVersion": 2.2,
      "position": [672, 0],
      "parameters": {
        "fromEmail": "n8n@shop.example",
        "toEmail": "boss@shop.example",
        "subject": "={{ 'Prices: ' + $json.count_name + ' products' }}",
        "emailFormat": "text",
        "text": "={{ 'Average price: ' + $json.average_price + ' taka. The dearest costs ' + $json.max_price + '.' }}",
        "options": {"appendAttribution": false}
      }
    }
  ],
  "connections": {
    "Every day at 9": {"main": [[{"node": "Prices", "type": "main", "index": 0}]]},
    "Prices": {"main": [[{"node": "Report", "type": "main", "index": 0}]]},
    "Report": {"main": [[{"node": "Mail to the boss", "type": "main", "index": 0}]]}
  }
}`,"Forgetting the time zone. Then the mail comes at three in the morning. Set it in the workflow settings.","Time zone ভুলে যাওয়া। তখন mail আসে রাত তিনটায়। Workflow settings-এ দিন।","The report ran twice. How do you avoid double mails?","Report দুইবার চলেছে। দুই mail কীভাবে এড়াবেন?","Remember what is already done, for example with \"Remove Duplicates\" across executions.","যা হয়ে গেছে মনে রাখুন, যেমন execution জুড়ে \"Remove Duplicates\" দিয়ে।",{"lang": "json", "check": "from n8n_lab import *\nrun([\"Report\"], need=[\"shop\", \"mail\"])"}],
  ],
  mid: [
["Lists: collect, count, compare · List: জড়ো, গোনা, মেলানো","Split Out takes apart, Aggregate puts together, Summarize counts in groups, Merge joins two lists.","Split Out ভাঙে, Aggregate জোড়ে, Summarize দলে গোনে, Merge দুই list মেলায়।","Two lists on the table: customers and orders. You draw a line where the numbers are the same.","টেবিলে দুই তালিকা: customer আর order। Number মিললে দাগ টানেন।",r`{
  "name": "Join two lists",
  "nodes": [
    {
      "name": "Start",
      "type": "n8n-nodes-base.manualTrigger",
      "typeVersion": 1,
      "position": [0, 0],
      "parameters": {}
    },
    {
      "name": "Customers",
      "type": "n8n-nodes-base.set",
      "typeVersion": 3.5,
      "position": [224, 192],
      "parameters": {
        "assignments": {
          "assignments": [{"name": "c", "type": "array", "value": [{"id": 1, "name": "Asha"}, {"id": 2, "name": "Babul"}]}]
        }
      }
    },
    {
      "name": "Orders",
      "type": "n8n-nodes-base.set",
      "typeVersion": 3.5,
      "position": [224, 0],
      "parameters": {
        "assignments": {
          "assignments": [
            {
              "name": "o",
              "type": "array",
              "value": [{"customer": 1, "taka": 120}, {"customer": 2, "taka": 40}, {"customer": 1, "taka": 300}]
            }
          ]
        }
      }
    },
    {
      "name": "Each customer",
      "type": "n8n-nodes-base.splitOut",
      "typeVersion": 1.1,
      "position": [448, 192],
      "parameters": {"fieldToSplitOut": "c"}
    },
    {
      "name": "Each order",
      "type": "n8n-nodes-base.splitOut",
      "typeVersion": 1.1,
      "position": [448, 0],
      "parameters": {"fieldToSplitOut": "o"}
    },
    {
      "name": "With names",
      "type": "n8n-nodes-base.merge",
      "typeVersion": 3.3,
      "position": [672, 0],
      "parameters": {
        "mode": "combine",
        "advanced": true,
        "mergeByFields": {"values": [{"field1": "customer", "field2": "id"}]},
        "joinMode": "keepMatches",
        "options": {}
      }
    },
    {
      "name": "For each customer",
      "type": "n8n-nodes-base.summarize",
      "typeVersion": 1.1,
      "position": [896, 0],
      "parameters": {
        "fieldsToSummarize": {"values": [{"aggregation": "sum", "field": "taka"}, {"aggregation": "count", "field": "taka"}]},
        "fieldsToSplitBy": "name"
      }
    },
    {
      "name": "One message",
      "type": "n8n-nodes-base.aggregate",
      "typeVersion": 1,
      "position": [1120, 0],
      "parameters": {"aggregate": "aggregateAllItemData", "destinationFieldName": "customers"}
    }
  ],
  "connections": {
    "Start": {
      "main": [[{"node": "Orders", "type": "main", "index": 0}, {"node": "Customers", "type": "main", "index": 0}]]
    },
    "Orders": {"main": [[{"node": "Each order", "type": "main", "index": 0}]]},
    "Each order": {"main": [[{"node": "With names", "type": "main", "index": 0}]]},
    "With names": {"main": [[{"node": "For each customer", "type": "main", "index": 0}]]},
    "For each customer": {"main": [[{"node": "One message", "type": "main", "index": 0}]]},
    "Customers": {"main": [[{"node": "Each customer", "type": "main", "index": 0}]]},
    "Each customer": {"main": [[{"node": "With names", "type": "main", "index": 1}]]}
  }
}`,"Forgetting that Merge waits for both inputs. If one branch never runs, look at the way before it.","Merge দুই দিকের জন্যই অপেক্ষা করে, ভুলে যাওয়া। এক ডাল না চললে তার আগের পথ দেখুন।","What is the difference between Append and Combine in Merge?","Merge-এ Append আর Combine-এর পার্থক্য?","Append lays one list under the other. Combine joins the fitting rows side by side.","Append এক list আরেকটার নিচে রাখে। Combine মানানসই row পাশাপাশি জোড়ে।",{"lang": "json", "check": "from n8n_lab import *\nrun([\"With names\", \"For each customer\", \"One message\"], h=560)"}],
["The Code node: a little JavaScript · Code node: একটু JavaScript","If no node fits, write a few lines. The Code node gets all items and gives items back.","কোনো node না মানালে কয়েক লাইন লিখুন। Code node সব item পায়, item ফেরত দেয়।","A Swiss knife in the drawer. Good to have, but you do not eat soup with it.","Drawer-এ Swiss knife। থাকা ভালো, কিন্তু তা দিয়ে স্যুপ খান না।",r`{
  "name": "A little code",
  "nodes": [
    {
      "name": "Start",
      "type": "n8n-nodes-base.manualTrigger",
      "typeVersion": 1,
      "position": [0, 0],
      "parameters": {}
    },
    {
      "name": "Messy",
      "type": "n8n-nodes-base.set",
      "typeVersion": 3.5,
      "position": [224, 0],
      "parameters": {"mode": "raw", "jsonOutput": "{\"text\": \"asha , 01711-111111; BABUL, 01811 222222 ;; chan,123\"}"}
    },
    {
      "name": "Clean up",
      "type": "n8n-nodes-base.code",
      "typeVersion": 2,
      "position": [448, 0],
      "parameters": {
        "jsCode": "const people = $input.first().json.text.split(';')\n  .map(x => x.split(',').map(y => y.trim()))\n  .filter(([name, phone]) => name && phone);\n\nreturn people.map(([name, phone]) => {\n  const digits = phone.replace(/\\D/g, '');\n  return { json: { name: name.toLowerCase(), phone: digits, ok: /^01[3-9]\\d{8}$/.test(digits) } };\n});"
      }
    },
    {
      "name": "Good ones",
      "type": "n8n-nodes-base.filter",
      "typeVersion": 2.4,
      "position": [672, 0],
      "parameters": {
        "conditions": {
          "options": {"caseSensitive": true, "typeValidation": "strict", "version": 3},
          "combinator": "and",
          "conditions": [
            {
              "leftValue": "={{ $json.ok }}",
              "rightValue": "",
              "operator": {"type": "boolean", "operation": "true", "singleValue": true}
            }
          ]
        }
      }
    },
    {
      "name": "Card",
      "type": "n8n-nodes-base.code",
      "typeVersion": 2,
      "position": [896, 0],
      "parameters": {
        "mode": "runOnceForEachItem",
        "jsCode": "return { json: { card: ${"`"}${"$"}{$json.name[0].toUpperCase() + $json.name.slice(1)} <${"$"}{$json.phone}>${"`"}, no: $itemIndex + 1 } };"
      }
    }
  ],
  "connections": {
    "Start": {"main": [[{"node": "Messy", "type": "main", "index": 0}]]},
    "Messy": {"main": [[{"node": "Clean up", "type": "main", "index": 0}]]},
    "Clean up": {"main": [[{"node": "Good ones", "type": "main", "index": 0}]]},
    "Good ones": {"main": [[{"node": "Card", "type": "main", "index": 0}]]}
  }
}`,"Returning a plain list. n8n wants objects with json inside: { json: {...} }.","সাধারণ list ফেরত দেওয়া। n8n চায় ভেতরে json-ওয়ালা object: { json: {...} }।","Can I use Python too?","Python-ও চলে?","Yes, if the server has the Python runner installed. JavaScript always works.","হ্যাঁ, server-এ Python runner থাকলে। JavaScript সব সময় চলে।",{"lang": "json", "check": "from n8n_lab import *\nrun([\"Clean up\", \"Card\"])"}],
["Remember things: a database · মনে রাখা: database","A workflow forgets everything when it ends. What must stay goes into Postgres, or into the Data Tables of n8n.","Workflow শেষ হলে সব ভুলে যায়। যা থাকা দরকার যায় Postgres-এ, বা n8n-এর Data Table-এ।","The notebook next to the phone. Without it you ask for the same number again and again.","Phone-এর পাশের খাতা। না থাকলে একই number বারবার জিজ্ঞেস।",r`{
  "name": "Remember customers",
  "nodes": [
    {
      "name": "Start",
      "type": "n8n-nodes-base.manualTrigger",
      "typeVersion": 1,
      "position": [0, 0],
      "parameters": {}
    },
    {
      "name": "Two",
      "type": "n8n-nodes-base.set",
      "typeVersion": 3.5,
      "position": [224, 0],
      "parameters": {
        "assignments": {
          "assignments": [
            {
              "name": "list",
              "type": "array",
              "value": [{"phone": "01711111111", "name": "Asha"}, {"phone": "01811111111", "name": "O'Brien"}]
            }
          ]
        }
      }
    },
    {
      "name": "Each",
      "type": "n8n-nodes-base.splitOut",
      "typeVersion": 1.1,
      "position": [448, 0],
      "parameters": {"fieldToSplitOut": "list"}
    },
    {
      "name": "Save",
      "type": "n8n-nodes-base.postgres",
      "typeVersion": 2.9,
      "position": [672, 0],
      "parameters": {
        "operation": "executeQuery",
        "query": "INSERT INTO customers(phone, name) VALUES ($1, $2)\nON CONFLICT (phone) DO UPDATE SET name = excluded.name, orders = customers.orders + 1\nRETURNING *",
        "options": {"queryReplacement": "={{ [$json.phone, $json.name] }}"}
      }
    },
    {
      "name": "Good customers",
      "type": "n8n-nodes-base.filter",
      "typeVersion": 2.4,
      "position": [896, 0],
      "parameters": {
        "conditions": {
          "options": {"caseSensitive": true, "typeValidation": "strict", "version": 3},
          "combinator": "and",
          "conditions": [
            {
              "leftValue": "={{ $json.orders }}",
              "rightValue": 5,
              "operator": {"type": "number", "operation": "gte"}
            }
          ]
        }
      }
    }
  ],
  "connections": {
    "Start": {"main": [[{"node": "Two", "type": "main", "index": 0}]]},
    "Two": {"main": [[{"node": "Each", "type": "main", "index": 0}]]},
    "Each": {"main": [[{"node": "Save", "type": "main", "index": 0}]]},
    "Save": {"main": [[{"node": "Good customers", "type": "main", "index": 0}]]}
  }
}`,"Putting values directly into the SQL text. Somebody sends a quote sign, and he writes your query. Use $1, $2.","SQL লেখার ভেতরে সরাসরি মান বসানো। কেউ quote চিহ্ন পাঠালে আপনার query সে-ই লেখে। $1, $2 নিন।","What does ON CONFLICT do?","ON CONFLICT কী করে?","If the row is already there, change it instead of failing. So a repeated run does no harm.","Row আগেই থাকলে ব্যর্থ না হয়ে বদলাও। তাই আবার চললেও ক্ষতি নেই।",{"lang": "json", "check": "from n8n_lab import *\nrun([\"Save\", \"Good customers\"], need=[\"db\"], before=\"CREATE TABLE customers(phone text PRIMARY KEY, name text, orders int DEFAULT 1); INSERT INTO customers VALUES ('01711111111','asha',4)\", sql=\"SELECT * FROM customers ORDER BY phone\")"}],
["Files: make a CSV and mail it · File: CSV বানিয়ে mail","Files travel next to the JSON of an item, as binary data. Convert to File makes them, Extract from File reads them.","File item-এর JSON-এর পাশে binary হয়ে চলে। Convert to File বানায়, Extract from File পড়ে।","A letter with an enclosure: the text is the letter, the photo lies in the envelope.","সংযুক্তিসহ চিঠি: লেখা হলো চিঠি, ছবি খামের ভেতরে।",r`{
  "name": "Price list as a file",
  "nodes": [
    {
      "name": "Start",
      "type": "n8n-nodes-base.manualTrigger",
      "typeVersion": 1,
      "position": [0, 0],
      "parameters": {}
    },
    {
      "name": "Prices",
      "type": "n8n-nodes-base.httpRequest",
      "typeVersion": 4.5,
      "position": [224, 0],
      "parameters": {"url": "http://localhost:8086/products"}
    },
    {
      "name": "Make CSV",
      "type": "n8n-nodes-base.convertToFile",
      "typeVersion": 1.2,
      "position": [448, 0],
      "parameters": {"operation": "csv", "options": {"fileName": "={{ 'prices-' + '2026-12-24' + '.csv' }}"}}
    },
    {
      "name": "Mail it",
      "type": "n8n-nodes-base.emailSend",
      "typeVersion": 2.2,
      "position": [672, 0],
      "parameters": {
        "fromEmail": "n8n@shop.example",
        "toEmail": "boss@shop.example",
        "subject": "Price list",
        "emailFormat": "text",
        "text": "Please find the list attached.",
        "options": {"attachments": "data", "appendAttribution": false}
      }
    },
    {
      "name": "Read again",
      "type": "n8n-nodes-base.extractFromFile",
      "typeVersion": 1.2,
      "position": [672, 192],
      "parameters": {"operation": "csv", "options": {"enableBOM": true}}
    }
  ],
  "connections": {
    "Start": {"main": [[{"node": "Prices", "type": "main", "index": 0}]]},
    "Prices": {"main": [[{"node": "Make CSV", "type": "main", "index": 0}]]},
    "Make CSV": {
      "main": [[{"node": "Mail it", "type": "main", "index": 0}, {"node": "Read again", "type": "main", "index": 0}]]
    }
  }
}`,"Losing the file after an Edit Fields node. Turn on \"Include Binary\" there or fetch the file afterwards.","Edit Fields-এর পরে file হারানো। সেখানে \"Include Binary\" চালু করুন বা file পরে আনুন।","Which kinds of files can it make?","কোন কোন file বানায়?","CSV, Excel, JSON, HTML, text, calendar files. PDF needs a service or another node.","CSV, Excel, JSON, HTML, text, calendar। PDF-এর জন্য service বা অন্য node লাগে।",{"lang": "json", "check": "from n8n_lab import *\nrun([\"Make CSV\", \"Read again\"], need=[\"shop\", \"mail\"], limit=2, h=560)"}],
["Forms without a website · Website ছাড়া form","The Form Trigger makes a finished page with fields. What people send goes directly into the workflow.","Form Trigger ঘরসহ তৈরি পাতা বানায়। মানুষ যা পাঠায় সরাসরি workflow-এ যায়।","A guest book at the door, only that it reads itself.","দরজার অতিথি খাতা, শুধু নিজেই পড়ে।",r`{
  "name": "Leave request",
  "nodes": [
    {
      "name": "Request",
      "type": "n8n-nodes-base.formTrigger",
      "typeVersion": 2.8,
      "position": [0, 0],
      "parameters": {
        "formTitle": "Leave request",
        "formDescription": "You get an answer by mail.",
        "formFields": {
          "values": [
            {"fieldName": "name", "fieldLabel": "Your name", "requiredField": true},
            {"fieldName": "days", "fieldLabel": "How many days?", "fieldType": "number", "requiredField": true},
            {
              "fieldName": "why",
              "fieldLabel": "Reason",
              "fieldType": "dropdown",
              "fieldOptions": {"values": [{"option": "Family"}, {"option": "Ill"}, {"option": "Holiday"}]}
            }
          ]
        },
        "options": {"path": "leave", "appendAttribution": false}
      }
    },
    {
      "name": "Short?",
      "type": "n8n-nodes-base.if",
      "typeVersion": 2.4,
      "position": [224, 0],
      "parameters": {
        "conditions": {
          "options": {"caseSensitive": true, "typeValidation": "strict", "version": 3},
          "combinator": "and",
          "conditions": [
            {
              "leftValue": "={{ $json.days }}",
              "rightValue": 2,
              "operator": {"type": "number", "operation": "lte"}
            }
          ]
        }
      }
    },
    {
      "name": "Yes at once",
      "type": "n8n-nodes-base.set",
      "typeVersion": 3.5,
      "position": [448, 0],
      "parameters": {
        "assignments": {
          "assignments": [
            {
              "name": "answer",
              "type": "string",
              "value": "={{ $json.name + ', your ' + $json.days + ' days are fine' }}"
            }
          ]
        }
      }
    },
    {
      "name": "Ask the boss",
      "type": "n8n-nodes-base.set",
      "typeVersion": 3.5,
      "position": [448, 192],
      "parameters": {
        "assignments": {
          "assignments": [{"name": "answer", "type": "string", "value": "={{ 'The boss has to look at ' + $json.name }}"}]
        }
      }
    }
  ],
  "connections": {
    "Request": {"main": [[{"node": "Short?", "type": "main", "index": 0}]]},
    "Short?": {
      "main": [
        [{"node": "Yes at once", "type": "main", "index": 0}],
        [{"node": "Ask the boss", "type": "main", "index": 0}]
      ]
    }
  }
}`,"Trusting the form because it has \"required\" fields. Someone can send data without your page. Check again behind it.","\"required\" ঘর আছে বলে form-কে বিশ্বাস। আপনার পাতা ছাড়াও data পাঠানো যায়। পেছনে আবার যাচাই করুন।","What are the fields called in $json?","$json-এ ঘরের নাম কী হয়?","As you named them. Give each one a short field name, then they are easy to use.","আপনি যা দেন। প্রতিটার ছোট field name দিন, তখন ব্যবহার সহজ।",{"lang": "json", "check": "from n8n_lab import *\nform()"}],
["In small bites: Loop and Wait · ছোট ছোট ভাগে: Loop ও Wait","Many services allow only a few calls per minute. Loop Over Items gives them out in small groups, Wait makes a pause.","অনেক service মিনিটে অল্প call নেয়। Loop Over Items ছোট দলে দেয়, Wait বিরতি নেয়।","Feeding a baby: one spoon, wait, the next spoon.","শিশুকে খাওয়ানো: এক চামচ, অপেক্ষা, পরের চামচ।",r`{
  "name": "Three at a time",
  "nodes": [
    {
      "name": "Start",
      "type": "n8n-nodes-base.manualTrigger",
      "typeVersion": 1,
      "position": [0, 0],
      "parameters": {}
    },
    {
      "name": "Eight numbers",
      "type": "n8n-nodes-base.code",
      "typeVersion": 2,
      "position": [224, 0],
      "parameters": {"jsCode": "return [1, 2, 3, 4, 5, 6, 7, 8].map(n => ({ json: { n } }));"}
    },
    {
      "name": "Loop",
      "type": "n8n-nodes-base.splitInBatches",
      "typeVersion": 3,
      "position": [448, 0],
      "parameters": {"batchSize": 3, "options": {}}
    },
    {
      "name": "Send",
      "type": "n8n-nodes-base.set",
      "typeVersion": 3.5,
      "position": [672, 192],
      "parameters": {
        "assignments": {"assignments": [{"name": "sent", "type": "string", "value": "={{ 'message ' + $json.n }}"}]},
        "includeOtherFields": true
      }
    },
    {
      "name": "Pause",
      "type": "n8n-nodes-base.wait",
      "typeVersion": 1.3,
      "position": [896, 192],
      "parameters": {"amount": 1, "unit": "seconds"}
    },
    {
      "name": "Count",
      "type": "n8n-nodes-base.summarize",
      "typeVersion": 1.1,
      "position": [672, 0],
      "parameters": {"fieldsToSummarize": {"values": [{"aggregation": "count", "field": "sent"}]}}
    }
  ],
  "connections": {
    "Start": {"main": [[{"node": "Eight numbers", "type": "main", "index": 0}]]},
    "Eight numbers": {"main": [[{"node": "Loop", "type": "main", "index": 0}]]},
    "Loop": {"main": [[{"node": "Count", "type": "main", "index": 0}], [{"node": "Send", "type": "main", "index": 0}]]},
    "Send": {"main": [[{"node": "Pause", "type": "main", "index": 0}]]},
    "Pause": {"main": [[{"node": "Loop", "type": "main", "index": 0}]]}
  }
}`,"Forgetting the line back to the loop node. Then only the first group is done.","Loop node-এ ফেরার লাইন ভুলে যাওয়া। তখন শুধু প্রথম দল হয়।","Which output of the loop node goes where?","Loop node-এর কোন output কোথায় যায়?","\"loop\" goes to the work and back again, \"done\" goes on when all are finished.","\"loop\" কাজে গিয়ে ফেরে, \"done\" সব শেষ হলে এগোয়।",{"lang": "json", "check": "from n8n_lab import *\nrun([\"Loop\", \"Count\"], limit=3, h=420)"}],
["Workflows call workflows · Workflow ডাকে workflow","If you need the same steps in three places, put them into a sub-workflow and call it like a function.","একই ধাপ তিন জায়গায় লাগলে sub-workflow-এ রাখুন, function-এর মতো ডাকুন।","The kitchen has one person for the salad. Every cook calls him, nobody makes his own.","রান্নাঘরে salad-এর একজন। সব বাবুর্চি তাকেই ডাকে, নিজে বানায় না।",r`// === 1
{
  "name": "Shop",
  "nodes": [
    {
      "name": "Start",
      "type": "n8n-nodes-base.manualTrigger",
      "typeVersion": 1,
      "position": [0, 0],
      "parameters": {}
    },
    {
      "name": "Cart",
      "type": "n8n-nodes-base.set",
      "typeVersion": 3.5,
      "position": [224, 0],
      "parameters": {
        "assignments": {
          "assignments": [
            {
              "name": "list",
              "type": "array",
              "value": [{"item": "Rice", "taka": 400}, {"item": "Tea", "taka": 60}]
            }
          ]
        }
      }
    },
    {
      "name": "Each",
      "type": "n8n-nodes-base.splitOut",
      "typeVersion": 1.1,
      "position": [448, 0],
      "parameters": {"fieldToSplitOut": "list"}
    },
    {
      "name": "Price for all",
      "type": "n8n-nodes-base.executeWorkflow",
      "typeVersion": 1.4,
      "position": [672, 0],
      "parameters": {
        "workflowId": {"__rl": true, "mode": "id", "value": "WORKFLOW_1"},
        "workflowInputs": {
          "mappingMode": "defineBelow",
          "value": {"taka": "={{ $json.taka }}", "city": "Sylhet"},
          "schema": [
            {
              "id": "taka",
              "displayName": "taka",
              "type": "number",
              "display": true,
              "defaultMatch": false,
              "required": false,
              "canBeUsedToMatch": true
            },
            {
              "id": "city",
              "displayName": "city",
              "type": "string",
              "display": true,
              "defaultMatch": false,
              "required": false,
              "canBeUsedToMatch": true
            }
          ],
          "matchingColumns": []
        },
        "options": {}
      }
    },
    {
      "name": "Total",
      "type": "n8n-nodes-base.summarize",
      "typeVersion": 1.1,
      "position": [896, 0],
      "parameters": {"fieldsToSummarize": {"values": [{"aggregation": "sum", "field": "pay"}]}}
    }
  ],
  "connections": {
    "Start": {"main": [[{"node": "Cart", "type": "main", "index": 0}]]},
    "Cart": {"main": [[{"node": "Each", "type": "main", "index": 0}]]},
    "Each": {"main": [[{"node": "Price for all", "type": "main", "index": 0}]]},
    "Price for all": {"main": [[{"node": "Total", "type": "main", "index": 0}]]}
  }
}

// === 2
{
  "name": "Price with VAT and delivery",
  "nodes": [
    {
      "name": "When called",
      "type": "n8n-nodes-base.executeWorkflowTrigger",
      "typeVersion": 1.3,
      "position": [0, 0],
      "parameters": {"workflowInputs": {"values": [{"name": "taka", "type": "number"}, {"name": "city"}]}}
    },
    {
      "name": "Calculate",
      "type": "n8n-nodes-base.set",
      "typeVersion": 3.5,
      "position": [224, 0],
      "parameters": {
        "assignments": {
          "assignments": [
            {"name": "vat", "type": "number", "value": "={{ Math.round($json.taka * 0.15) }}"},
            {
              "name": "pay",
              "type": "number",
              "value": "={{ Math.round($json.taka * 1.15) + ($json.city == 'Dhaka' ? 0 : 50) }}"
            }
          ]
        }
      }
    }
  ],
  "connections": {
    "When called": {"main": [[{"node": "Calculate", "type": "main", "index": 0}]]}
  }
}`,"Copying the same five nodes into each workflow. When something changes, you will forget one.","একই পাঁচ node প্রতি workflow-এ copy। কিছু বদলালে একটা ভুলবেন।","How many nodes are too many for one workflow?","এক workflow-এ কত node বেশি?","If it no longer fits on one screen, about 20, look for a part that can have its own name.","এক screen-এ না আঁটলে, প্রায় 20, এমন অংশ খুঁজুন যার নিজের নাম হতে পারে।",{"lang": "json", "note": ["Two workflows. Paste the second one first, publish it, and choose it in the node 'Price for all' from the list instead of WORKFLOW_1.", "দুই workflow। আগে দ্বিতীয়টা paste করে publish করুন, তারপর 'Price for all' node-এ WORKFLOW_1-এর বদলে তালিকা থেকে সেটা বাছুন।"], "check": "from n8n_lab import *\nrun([\"Price for all\", \"Total\"])"}],
  ],
  adv: [
["When something goes wrong · কিছু ভুল হলে","Three helpers: try again, take another way, and an error workflow that tells you about everything else.","তিন সাহায্য: আবার চেষ্টা, অন্য পথ, আর error workflow যা বাকি সব জানায়।","A spare tyre, a second road, and the number of the workshop.","বাড়তি চাকা, দ্বিতীয় রাস্তা, আর garage-এর number।",r`// === 1
{
  "name": "Buy",
  "nodes": [
    {
      "name": "Buy",
      "type": "n8n-nodes-base.webhook",
      "typeVersion": 2.3,
      "position": [0, 0],
      "parameters": {"path": "buy"}
    },
    {
      "name": "Shop is closed?",
      "type": "n8n-nodes-base.httpRequest",
      "typeVersion": 4.5,
      "position": [224, 0],
      "parameters": {"url": "http://localhost:8086/no-such-page", "options": {}},
      "retryOnFail": true,
      "maxTries": 2,
      "waitBetweenTries": 500,
      "onError": "continueErrorOutput"
    },
    {
      "name": "Fresh prices",
      "type": "n8n-nodes-base.noOp",
      "typeVersion": 1,
      "position": [448, 0],
      "parameters": {}
    },
    {
      "name": "Use old prices",
      "type": "n8n-nodes-base.set",
      "typeVersion": 3.5,
      "position": [448, 192],
      "parameters": {
        "assignments": {
          "assignments": [
            {"name": "price", "type": "number", "value": 60},
            {"name": "from", "type": "string", "value": "the list of yesterday"}
          ]
        }
      }
    },
    {
      "name": "Allowed?",
      "type": "n8n-nodes-base.if",
      "typeVersion": 2.4,
      "position": [672, 0],
      "parameters": {
        "conditions": {
          "options": {"caseSensitive": true, "typeValidation": "strict", "version": 3},
          "combinator": "and",
          "conditions": [
            {
              "leftValue": "={{ $('Buy').item.json.query.item }}",
              "rightValue": "bomb",
              "operator": {"type": "string", "operation": "notEquals"}
            }
          ]
        }
      }
    },
    {
      "name": "Sell",
      "type": "n8n-nodes-base.set",
      "typeVersion": 3.5,
      "position": [896, 0],
      "parameters": {"assignments": {"assignments": [{"name": "ok", "type": "boolean", "value": true}]}}
    },
    {
      "name": "Forbidden",
      "type": "n8n-nodes-base.stopAndError",
      "typeVersion": 1,
      "position": [896, 192],
      "parameters": {"errorMessage": "={{ 'We do not sell: ' + $('Buy').item.json.query.item }}"}
    }
  ],
  "connections": {
    "Buy": {"main": [[{"node": "Shop is closed?", "type": "main", "index": 0}]]},
    "Shop is closed?": {
      "main": [
        [{"node": "Fresh prices", "type": "main", "index": 0}],
        [{"node": "Use old prices", "type": "main", "index": 0}]
      ]
    },
    "Fresh prices": {"main": [[{"node": "Allowed?", "type": "main", "index": 0}]]},
    "Use old prices": {"main": [[{"node": "Allowed?", "type": "main", "index": 0}]]},
    "Allowed?": {
      "main": [[{"node": "Sell", "type": "main", "index": 0}], [{"node": "Forbidden", "type": "main", "index": 0}]]
    }
  }
}

// === 2
{
  "name": "Tell me about errors",
  "nodes": [
    {
      "name": "Any error",
      "type": "n8n-nodes-base.errorTrigger",
      "typeVersion": 1,
      "position": [0, 0],
      "parameters": {}
    },
    {
      "name": "Mail to me",
      "type": "n8n-nodes-base.emailSend",
      "typeVersion": 2.2,
      "position": [224, 0],
      "parameters": {
        "fromEmail": "n8n@shop.example",
        "toEmail": "me@shop.example",
        "subject": "={{ 'Broken: ' + $json.workflow.name }}",
        "emailFormat": "text",
        "text": "={{ $json.execution.error.message + '\\nStopped at: ' + $json.execution.lastNodeExecuted }}",
        "options": {"appendAttribution": false}
      }
    }
  ],
  "connections": {
    "Any error": {"main": [[{"node": "Mail to me", "type": "main", "index": 0}]]}
  }
}`,"Setting everything to \"Continue\". Then nothing looks broken, and the orders are still missing.","সব কিছুতে \"Continue\"। তখন কিছুই ভাঙা দেখায় না, অথচ order নেই।","How do you find out that a workflow failed at night?","রাতে workflow ব্যর্থ হলে জানবেন কীভাবে?","With an error workflow: Error Trigger, then a message to you. Choose it in the settings of every important workflow.","Error workflow দিয়ে: Error Trigger, তারপর আপনাকে message। প্রতি জরুরি workflow-এর settings-এ সেটা বাছুন।",{"lang": "json", "note": ["Two workflows: the second is the error workflow. Publish it first, then choose it in the first one under Settings, Error workflow.", "দুই workflow: দ্বিতীয়টা error workflow। আগে সেটা publish করুন, তারপর প্রথমটার Settings, Error workflow-এ বাছুন।"], "check": "from n8n_lab import *\nlive(\"curl $N/webhook/buy?item=tea #! curl -s \\\"$N/webhook/buy?item=tea\\\"\", \"curl $N/webhook/buy?item=bomb #! curl -s \\\"$N/webhook/buy?item=bomb\\\"\", need=[\"shop\", \"mail\"], errors=True, settle=2.5, show=[\"Shop is closed?\", \"Forbidden\", \"Use old prices\"])"}],
["A safe webhook · নিরাপদ webhook","Everybody on the internet can call an open webhook. So: a key, check the data, and do nothing twice.","খোলা webhook internet-এর যে কেউ ডাকতে পারে। তাই: চাবি, data যাচাই, আর কিছুই দুইবার নয়।","A side door of the shop: locked, with a camera, and the same parcel is only accepted once.","দোকানের পাশের দরজা: তালা, camera, আর একই parcel একবারই নেওয়া হয়।",r`{
  "name": "Payment arrives",
  "nodes": [
    {
      "name": "Paid",
      "type": "n8n-nodes-base.webhook",
      "typeVersion": 2.3,
      "position": [0, 0],
      "parameters": {"httpMethod": "POST", "path": "paid", "authentication": "headerAuth", "responseMode": "responseNode"}
    },
    {
      "name": "Makes sense?",
      "type": "n8n-nodes-base.if",
      "typeVersion": 2.4,
      "position": [224, 0],
      "parameters": {
        "conditions": {
          "options": {"caseSensitive": true, "typeValidation": "strict", "version": 3},
          "combinator": "and",
          "conditions": [
            {
              "leftValue": "={{ $json.body.id }}",
              "rightValue": "",
              "operator": {"type": "string", "operation": "notEmpty", "singleValue": true}
            },
            {
              "leftValue": "={{ $json.body.taka }}",
              "rightValue": 0,
              "operator": {"type": "number", "operation": "gt"}
            }
          ]
        }
      }
    },
    {
      "name": "Write down once",
      "type": "n8n-nodes-base.postgres",
      "typeVersion": 2.9,
      "position": [448, 0],
      "parameters": {
        "operation": "executeQuery",
        "query": "INSERT INTO payments(id, taka) VALUES ($1, $2) ON CONFLICT DO NOTHING RETURNING id",
        "options": {"queryReplacement": "={{ [$json.body.id, $json.body.taka] }}"}
      },
      "alwaysOutputData": true
    },
    {
      "name": "New?",
      "type": "n8n-nodes-base.if",
      "typeVersion": 2.4,
      "position": [672, 0],
      "parameters": {
        "conditions": {
          "options": {"caseSensitive": true, "typeValidation": "strict", "version": 3},
          "combinator": "and",
          "conditions": [
            {
              "leftValue": "={{ $json.id }}",
              "rightValue": "",
              "operator": {"type": "string", "operation": "exists", "singleValue": true}
            }
          ]
        }
      }
    },
    {
      "name": "Thanks",
      "type": "n8n-nodes-base.respondToWebhook",
      "typeVersion": 1.5,
      "position": [896, 0],
      "parameters": {"respondWith": "json", "responseBody": "{\"ok\": true, \"new\": true}"}
    },
    {
      "name": "We know",
      "type": "n8n-nodes-base.respondToWebhook",
      "typeVersion": 1.5,
      "position": [896, 192],
      "parameters": {"respondWith": "json", "responseBody": "{\"ok\": true, \"new\": false}"}
    },
    {
      "name": "Wrong",
      "type": "n8n-nodes-base.respondToWebhook",
      "typeVersion": 1.5,
      "position": [448, 192],
      "parameters": {"respondWith": "json", "responseBody": "{\"error\": \"id and taka\"}", "options": {"responseCode": 400}}
    }
  ],
  "connections": {
    "Paid": {"main": [[{"node": "Makes sense?", "type": "main", "index": 0}]]},
    "Makes sense?": {
      "main": [
        [{"node": "Write down once", "type": "main", "index": 0}],
        [{"node": "Wrong", "type": "main", "index": 0}]
      ]
    },
    "Write down once": {"main": [[{"node": "New?", "type": "main", "index": 0}]]},
    "New?": {
      "main": [[{"node": "Thanks", "type": "main", "index": 0}], [{"node": "We know", "type": "main", "index": 0}]]
    }
  }
}`,"Thinking nobody will find the address. Addresses land in logs and in browser histories.","কেউ ঠিকানা খুঁজে পাবে না ভাবা। ঠিকানা log আর browser history-তে থাকে।","Why do payment services send the same message twice?","Payment service একই message দুইবার পাঠায় কেন?","If your answer was lost on the way, they try again. That is right, so you have to notice it.","আপনার উত্তর পথে হারালে তারা আবার চেষ্টা করে। এটাই ঠিক, তাই আপনাকেই ধরতে হবে।",{"lang": "json", "check": "from n8n_lab import *\nlive(\"without a key #! curl -s -w ' %{http_code}' $N/webhook/paid -H \\\"$J\\\" -d '{\\\"id\\\":\\\"TX1\\\",\\\"taka\\\":500}'\", \"with the key #! curl -s $N/webhook/paid -H \\\"$J\\\" -H 'x-shop-key: only-for-this-lesson' -d '{\\\"id\\\":\\\"TX1\\\",\\\"taka\\\":500}'\", \"the same message again #! curl -s $N/webhook/paid -H \\\"$J\\\" -H 'x-shop-key: only-for-this-lesson' -d '{\\\"id\\\":\\\"TX1\\\",\\\"taka\\\":500}'\", \"a negative amount #! curl -s -w ' %{http_code}' $N/webhook/paid -H \\\"$J\\\" -H 'x-shop-key: only-for-this-lesson' -d '{\\\"id\\\":\\\"TX2\\\",\\\"taka\\\":-9}'\", need=[\"db\"], before=\"CREATE TABLE payments(id text PRIMARY KEY, taka int CHECK (taka > 0), at timestamptz DEFAULT now())\", sql=\"SELECT id, taka FROM payments\", h=560)"}],
["Ask a person first · আগে মানুষকে জিজ্ঞেস","Some things a machine should not decide alone. The workflow sends a mail with a link and sleeps until somebody clicks.","কিছু জিনিস যন্ত্র একা ঠিক করবে না। Workflow link-সহ mail পাঠায়, আর কেউ click না করা পর্যন্ত ঘুমায়।","The cheque is written, but the boss has to sign it.","Cheque লেখা হয়েছে, সই দেবেন boss।",r`{
  "name": "Money back",
  "nodes": [
    {
      "name": "Customer asks",
      "type": "n8n-nodes-base.webhook",
      "typeVersion": 2.3,
      "position": [0, 0],
      "parameters": {"path": "refund", "httpMethod": "POST"}
    },
    {
      "name": "Mail to the boss",
      "type": "n8n-nodes-base.emailSend",
      "typeVersion": 2.2,
      "position": [224, 0],
      "parameters": {
        "fromEmail": "n8n@shop.example",
        "toEmail": "boss@shop.example",
        "subject": "={{ 'Pay back ' + $json.body.taka + ' taka to ' + $json.body.name + '?' }}",
        "emailFormat": "text",
        "text": "={{ 'Yes: ' + $execution.resumeUrl + '&answer=yes' + '\\nNo: ' + $execution.resumeUrl + '&answer=no' }}",
        "options": {"appendAttribution": false}
      }
    },
    {
      "name": "Sleep",
      "type": "n8n-nodes-base.wait",
      "typeVersion": 1.3,
      "position": [448, 0],
      "parameters": {
        "resume": "webhook",
        "limitWaitTime": true,
        "limitType": "afterTimeInterval",
        "resumeAmount": 2,
        "resumeUnit": "days",
        "options": {"responseData": "Thank you, we have it."}
      }
    },
    {
      "name": "Yes?",
      "type": "n8n-nodes-base.if",
      "typeVersion": 2.4,
      "position": [672, 0],
      "parameters": {
        "conditions": {
          "options": {"caseSensitive": true, "typeValidation": "strict", "version": 3},
          "combinator": "and",
          "conditions": [
            {
              "leftValue": "={{ $json.query?.answer ?? 'no' }}",
              "rightValue": "yes",
              "operator": {"type": "string", "operation": "equals"}
            }
          ]
        }
      }
    },
    {
      "name": "Pay back",
      "type": "n8n-nodes-base.set",
      "typeVersion": 3.5,
      "position": [896, 0],
      "parameters": {
        "assignments": {
          "assignments": [
            {
              "name": "text",
              "type": "string",
              "value": "={{ 'Paid ' + $('Customer asks').item.json.body.taka + ' to ' + $('Customer asks').item.json.body.name }}"
            }
          ]
        }
      }
    },
    {
      "name": "Say sorry",
      "type": "n8n-nodes-base.set",
      "typeVersion": 3.5,
      "position": [896, 192],
      "parameters": {"assignments": {"assignments": [{"name": "text", "type": "string", "value": "Sorry, not possible"}]}}
    }
  ],
  "connections": {
    "Customer asks": {"main": [[{"node": "Mail to the boss", "type": "main", "index": 0}]]},
    "Mail to the boss": {"main": [[{"node": "Sleep", "type": "main", "index": 0}]]},
    "Sleep": {"main": [[{"node": "Yes?", "type": "main", "index": 0}]]},
    "Yes?": {
      "main": [[{"node": "Pay back", "type": "main", "index": 0}], [{"node": "Say sorry", "type": "main", "index": 0}]]
    }
  }
}`,"A link that acts when it is only opened. Mail programs open links to check them. For real money show a page with a button first.","খুললেই কাজ করে এমন link। Mail program যাচাই করতে link খোলে। আসল টাকায় আগে button-সহ পাতা দেখান।","What if the boss never answers?","Boss উত্তরই না দিলে?","Give Wait a time limit. After that it goes on, and you treat it as a no.","Wait-এ সময়সীমা দিন। তারপর এগোয়, আর সেটা না ধরুন।",{"lang": "json", "check": "from n8n_lab import *\napproval()"}],
["An AI agent with tools · Tool-সহ AI agent","The AI Agent node gets a model, a memory and tools. It decides by itself which tool fits the question.","AI Agent node পায় model, memory আর tool। প্রশ্নে কোন tool লাগবে নিজেই ঠিক করে।","A new colleague with a phone list: he does not know everything, but he knows whom to ask.","Phone list-সহ নতুন সহকর্মী: সব জানে না, কিন্তু কাকে জিজ্ঞেস করবে জানে।",r`{
  "name": "Shop helper",
  "nodes": [
    {
      "name": "Start",
      "type": "n8n-nodes-base.manualTrigger",
      "typeVersion": 1,
      "position": [0, 0],
      "parameters": {}
    },
    {
      "name": "Question",
      "type": "n8n-nodes-base.set",
      "typeVersion": 3.5,
      "position": [224, 0],
      "parameters": {
        "assignments": {
          "assignments": [
            {"name": "chatInput", "type": "string", "value": "Which products do you have in the shop?"},
            {"name": "sessionId", "type": "string", "value": "asha"}
          ]
        }
      }
    },
    {
      "name": "Agent",
      "type": "@n8n/n8n-nodes-langchain.agent",
      "typeVersion": 3.1,
      "position": [448, 0],
      "parameters": {
        "promptType": "define",
        "text": "={{ $json.chatInput }}",
        "options": {
          "systemMessage": "You help customers of a small shop. Use the tools for prices. If you do not know something, say so. Answer in one or two sentences.",
          "maxIterations": 5
        }
      }
    },
    {
      "name": "Model",
      "type": "@n8n/n8n-nodes-langchain.lmChatOllama",
      "typeVersion": 1,
      "position": [364, 224],
      "parameters": {"model": "qwen3:4b", "options": {"temperature": 0}}
    },
    {
      "name": "Memory",
      "type": "@n8n/n8n-nodes-langchain.memoryBufferWindow",
      "typeVersion": 1.4,
      "position": [508, 224],
      "parameters": {"sessionIdType": "customKey", "sessionKey": "={{ $json.sessionId }}", "contextWindowLength": 10}
    },
    {
      "name": "products",
      "type": "n8n-nodes-base.httpRequestTool",
      "typeVersion": 4.5,
      "position": [652, 224],
      "parameters": {
        "toolDescription": "All products of the shop with price in taka",
        "url": "http://localhost:8086/products",
        "options": {}
      }
    }
  ],
  "connections": {
    "Start": {"main": [[{"node": "Question", "type": "main", "index": 0}]]},
    "Question": {"main": [[{"node": "Agent", "type": "main", "index": 0}]]},
    "Model": {"ai_languageModel": [[{"node": "Agent", "type": "ai_languageModel", "index": 0}]]},
    "Memory": {"ai_memory": [[{"node": "Agent", "type": "ai_memory", "index": 0}]]},
    "products": {"ai_tool": [[{"node": "Agent", "type": "ai_tool", "index": 0}]]}
  }
}`,"Giving the agent a tool that can delete or pay. Begin with tools that only read.","Agent-কে মোছা বা টাকা দেওয়ার tool দেওয়া। শুধু পড়ার tool দিয়ে শুরু করুন।","How does the agent know what a tool is good for?","Tool কী কাজের, agent জানে কীভাবে?","From its description. Write it like for a new colleague.","তার বর্ণনা থেকে। নতুন সহকর্মীর জন্য যেমন লেখেন।",{"lang": "json", "note": ["For this result a small stand-in for the model was running, it speaks like Ollama but follows simple rules. With Ollama (ollama pull qwen3:4b) or a key of OpenAI, Claude or Gemini the same workflow talks to a real model.", "এই ফলের সময় model-এর ছোট বদলি চলছিল, Ollama-র মতো কথা বলে কিন্তু সহজ নিয়মে চলে। Ollama (ollama pull qwen3:4b) বা OpenAI, Claude, Gemini-র key দিলে একই workflow আসল model-এর সাথে কথা বলে।"], "check": "from n8n_lab import *\nrun([\"Agent\"], need=[\"ai\", \"shop\"], h=620)"}],
["Answers from your own papers: RAG · নিজের কাগজ থেকে উত্তর: RAG","First the papers are cut and stored as numbers. Then for each question the fitting pieces are fetched, and the model answers only from them.","আগে কাগজ কেটে সংখ্যা হিসেবে রাখা। তারপর প্রতি প্রশ্নে মানানসই টুকরো আনা, আর model শুধু তা থেকেই উত্তর দেয়।","An exam with an open book: first find the page, then answer.","Open book পরীক্ষা: আগে পাতা খুঁজুন, তারপর উত্তর।",r`{
  "name": "Ask our papers",
  "nodes": [
    {
      "name": "Start",
      "type": "n8n-nodes-base.manualTrigger",
      "typeVersion": 1,
      "position": [0, 0],
      "parameters": {}
    },
    {
      "name": "Papers",
      "type": "n8n-nodes-base.code",
      "typeVersion": 2,
      "position": [224, 0],
      "parameters": {
        "jsCode": "return [\n  'Delivery in Dhaka takes one day and costs 60 taka.',\n  'Broken goods can be given back within 7 days with the bill.',\n  'The shop is closed on Friday.'\n].map((text, i) => ({ json: { text, page: i + 1 } }));"
      }
    },
    {
      "name": "Store",
      "type": "@n8n/n8n-nodes-langchain.vectorStoreInMemory",
      "typeVersion": 1.4,
      "position": [448, 0],
      "parameters": {"mode": "insert", "memoryKey": {"__rl": true, "mode": "list", "value": "papers"}, "clearStore": true}
    },
    {
      "name": "Cut",
      "type": "@n8n/n8n-nodes-langchain.documentDefaultDataLoader",
      "typeVersion": 1.1,
      "position": [364, 224],
      "parameters": {
        "jsonMode": "expressionData",
        "jsonData": "={{ $json.text }}",
        "options": {"metadata": {"metadataValues": [{"name": "page", "value": "={{ $json.page }}"}]}}
      }
    },
    {
      "name": "Numbers in",
      "type": "@n8n/n8n-nodes-langchain.embeddingsOllama",
      "typeVersion": 1,
      "position": [508, 224],
      "parameters": {"model": "nomic-embed-text"}
    },
    {
      "name": "Question",
      "type": "n8n-nodes-base.set",
      "typeVersion": 3.5,
      "position": [672, 0],
      "parameters": {
        "assignments": {"assignments": [{"name": "q", "type": "string", "value": "Can I give back broken goods?"}]}
      },
      "executeOnce": true
    },
    {
      "name": "Find",
      "type": "@n8n/n8n-nodes-langchain.vectorStoreInMemory",
      "typeVersion": 1.4,
      "position": [896, 0],
      "parameters": {
        "mode": "load",
        "memoryKey": {"__rl": true, "mode": "list", "value": "papers"},
        "prompt": "={{ $json.q }}",
        "topK": 2
      }
    },
    {
      "name": "Numbers out",
      "type": "@n8n/n8n-nodes-langchain.embeddingsOllama",
      "typeVersion": 1,
      "position": [812, 224],
      "parameters": {"model": "nomic-embed-text"}
    },
    {
      "name": "Together",
      "type": "n8n-nodes-base.code",
      "typeVersion": 2,
      "position": [1120, 0],
      "parameters": {
        "jsCode": "const found = $input.all().map(i => ${"`"}(page ${"$"}{i.json.document.metadata.page}) ${"$"}{i.json.document.pageContent}${"`"});\nreturn [{ json: { q: $('Question').first().json.q, found: found.join('\\n') } }];"
      }
    },
    {
      "name": "Answer",
      "type": "@n8n/n8n-nodes-langchain.chainLlm",
      "typeVersion": 1.9,
      "position": [1344, 0],
      "parameters": {
        "promptType": "define",
        "text": "={{ $json.q }}\n---------------------\n{{ $json.found }}\n---------------------\nAnswer only from the context above. If it is not there, say that you do not know."
      }
    },
    {
      "name": "Model",
      "type": "@n8n/n8n-nodes-langchain.lmChatOllama",
      "typeVersion": 1,
      "position": [1260, 224],
      "parameters": {"model": "qwen3:4b", "options": {"temperature": 0}}
    }
  ],
  "connections": {
    "Start": {"main": [[{"node": "Papers", "type": "main", "index": 0}]]},
    "Papers": {"main": [[{"node": "Store", "type": "main", "index": 0}]]},
    "Store": {"main": [[{"node": "Question", "type": "main", "index": 0}]]},
    "Question": {"main": [[{"node": "Find", "type": "main", "index": 0}]]},
    "Find": {"main": [[{"node": "Together", "type": "main", "index": 0}]]},
    "Together": {"main": [[{"node": "Answer", "type": "main", "index": 0}]]},
    "Cut": {"ai_document": [[{"node": "Store", "type": "ai_document", "index": 0}]]},
    "Numbers in": {"ai_embedding": [[{"node": "Store", "type": "ai_embedding", "index": 0}]]},
    "Numbers out": {"ai_embedding": [[{"node": "Find", "type": "ai_embedding", "index": 0}]]},
    "Model": {"ai_languageModel": [[{"node": "Answer", "type": "ai_languageModel", "index": 0}]]}
  }
}`,"Letting it answer when nothing fits. Tell the model to say \"I do not know\".","কিছু না মিললেও উত্তর দিতে দেওয়া। Model-কে \"জানি না\" বলতে বলুন।","Is the Simple Vector Store enough for real use?","আসল কাজে Simple Vector Store যথেষ্ট?","No, it lives in memory and is gone after a restart. Take Postgres with pgvector or Qdrant.","না, memory-তে থাকে, restart-এ শেষ। pgvector-সহ Postgres বা Qdrant নিন।",{"lang": "json", "note": ["Here too a small stand-in answers instead of a real model.", "এখানেও আসল model-এর বদলে ছোট বদলি উত্তর দেয়।"], "check": "from n8n_lab import *\nrun([\"Store\", \"Find\", \"Answer\"], need=[\"ai\"], limit=2, h=660, w=1400)"}],
["n8n as a toolbox for AI: MCP · AI-এর tool বাক্স n8n: MCP","With the MCP Server Trigger your workflows become tools. Claude, Cursor or another AI program can then use them.","MCP Server Trigger দিয়ে আপনার workflow tool হয়। তখন Claude, Cursor বা অন্য AI program সেগুলো ব্যবহার করে।","A socket on the wall of your shop. Every AI with the right plug gets power there.","দোকানের দেয়ালে socket। ঠিক plug-ওয়ালা যেকোনো AI বিদ্যুৎ পায়।",r`{
  "name": "Shop tools for AI",
  "nodes": [
    {
      "name": "Tools for AI",
      "type": "@n8n/n8n-nodes-langchain.mcpTrigger",
      "typeVersion": 2.1,
      "position": [0, 0],
      "parameters": {"path": "shop", "authentication": "headerAuth"}
    },
    {
      "name": "products",
      "type": "n8n-nodes-base.httpRequestTool",
      "typeVersion": 4.5,
      "position": [-84, 224],
      "parameters": {
        "toolDescription": "Search products of the shop. Gives id, name and price in taka",
        "url": "http://localhost:8086/products",
        "sendQuery": true,
        "queryParameters": {
          "parameters": [
            {
              "name": "q",
              "value": "={{ $fromAI('word', 'one word to search for, for example tea', 'string') }}"
            }
          ]
        },
        "options": {}
      }
    },
    {
      "name": "bill",
      "type": "@n8n/n8n-nodes-langchain.toolCode",
      "typeVersion": 1.3,
      "position": [60, 224],
      "parameters": {
        "name": "bill",
        "description": "Calculates the bill. Give the price and the number of pieces",
        "language": "javaScript",
        "jsCode": "return ${"`"}${"$"}{Math.round(query.price * query.pieces * 1.15)} taka with VAT${"`"};",
        "specifyInputSchema": true,
        "schemaType": "fromJson",
        "jsonSchemaExample": "{\"price\": 60, \"pieces\": 2}"
      }
    }
  ],
  "connections": {
    "products": {"ai_tool": [[{"node": "Tools for AI", "type": "ai_tool", "index": 0}]]},
    "bill": {"ai_tool": [[{"node": "Tools for AI", "type": "ai_tool", "index": 0}]]}
  }
}`,"Publishing it without a password. Then the whole world may use your tools. Turn on authentication.","Password ছাড়া publish করা। তখন সারা দুনিয়া আপনার tool চালায়। Authentication চালু করুন।","AI Agent node or MCP Server Trigger?","AI Agent node, না MCP Server Trigger?","In the agent n8n has the AI inside. With MCP an AI outside uses n8n.","Agent-এ AI n8n-এর ভেতরে। MCP-তে বাইরের AI n8n-কে ব্যবহার করে।",{"lang": "json", "check": "from n8n_lab import *\nmcp()"}],
["On your own server, and bigger · নিজের server-এ, আর বড় করে","With Docker Compose n8n runs on a small server: Postgres as memory, Redis as a queue, and as many workers as you need.","Docker Compose-এ n8n ছোট server-এ চলে: স্মৃতি Postgres, লাইন Redis, আর যত খুশি worker।","One waiter takes the orders, three cooks work. If more guests come, call another cook.","এক waiter order নেয়, তিন বাবুর্চি রাঁধে। অতিথি বাড়লে আরেকজন ডাকুন।",r`x-n8n: &n8n
  image: docker.n8n.io/n8nio/n8n:3.7.5          # a fixed version, no surprises
  restart: unless-stopped
  environment: &env
    DB_TYPE: postgresdb
    DB_POSTGRESDB_HOST: db
    DB_POSTGRESDB_PASSWORD: ${"$"}{DB_PASSWORD}
    DB_POSTGRESDB_USER: postgres
    EXECUTIONS_MODE: queue                      # the main one plans, workers work
    QUEUE_BULL_REDIS_HOST: redis
    N8N_ENCRYPTION_KEY: ${"$"}{N8N_ENCRYPTION_KEY}   # the same for all
    WEBHOOK_URL: ${"$"}{WEBHOOK_URL}
    GENERIC_TIMEZONE: Asia/Dhaka
    EXECUTIONS_DATA_MAX_AGE: "168"              # delete old runs after 7 days
  depends_on:
    db: { condition: service_healthy }
    redis: { condition: service_started }

services:
  n8n:
    <<: *n8n
    ports: ["127.0.0.1:5690:5678"]
    healthcheck:
      test: ["CMD-SHELL", "wget -qO- http://127.0.0.1:5678/healthz/readiness || exit 1"]
      interval: 5s
      retries: 40
  worker:
    <<: *n8n
    command: worker --concurrency=5
    deploy: { replicas: 2 }
    depends_on: { n8n: { condition: service_healthy } }
  db:
    image: postgres:17-alpine
    environment: { POSTGRES_PASSWORD: "${"$"}{DB_PASSWORD}", POSTGRES_DB: n8n }
    volumes: ["db:/var/lib/postgresql/data"]
    healthcheck: { test: ["CMD", "pg_isready", "-U", "postgres"], interval: 3s, retries: 20 }
  redis:
    image: redis:7-alpine
volumes: { db: {} }`,"Losing the N8N_ENCRYPTION_KEY. Then nobody can read the saved passwords any more. Keep it in a safe place.","N8N_ENCRYPTION_KEY হারানো। তখন রাখা password আর কেউ পড়তে পারে না। নিরাপদ জায়গায় রাখুন।","When do I need workers?","Worker কখন লাগে?","When many workflows run at the same time and the page becomes slow. One container is enough for the beginning.","অনেক workflow একসাথে চলে পাতা ধীর হলে। শুরুতে এক container-ই যথেষ্ট।",{"lang": "yaml", "note": ["Put a web server with a certificate (Caddy, Nginx) in front of it, and set WEBHOOK_URL to your https address. Do not open port 5678 to the internet.", "সামনে certificate-সহ web server (Caddy, Nginx) রাখুন, WEBHOOK_URL-এ https ঠিকানা দিন। 5678 port internet-এ খুলবেন না।"], "check": "from n8n_lab import *\ncompose()"}],
  ],
  job: [
["Project: the online shop, order by order · Project: online দোকান, order ধরে ধরে","A real workflow: an order arrives, is checked, saved with the stock in one step, and customer and store get their mails.","আসল workflow: order আসে, যাচাই হয়, stock-সহ এক ধাপে জমা হয়, customer আর গুদাম mail পায়।","A small office with five desks. The order walks from desk to desk, and nobody forgets it.","পাঁচ টেবিলের ছোট অফিস। Order টেবিলে টেবিলে ঘোরে, কেউ ভোলে না।",r`{
  "name": "Shop: new order",
  "nodes": [
    {
      "name": "Order",
      "type": "n8n-nodes-base.webhook",
      "typeVersion": 2.3,
      "position": [0, 0],
      "parameters": {"httpMethod": "POST", "path": "shop/order", "responseMode": "responseNode"}
    },
    {
      "name": "Check",
      "type": "n8n-nodes-base.code",
      "typeVersion": 2,
      "position": [224, 0],
      "parameters": {
        "jsCode": "const b = $input.first().json.body ?? {}, bad = [];\nif (!/^[\\w-]{1,40}$/.test(b.ref ?? '')) bad.push('ref');\nif (!/^\\S+@\\S+\\.\\S+$/.test(b.mail ?? '')) bad.push('mail');\nif (!Array.isArray(b.items) || !b.items.length || b.items.some(i => !(Number.isInteger(i.n) && i.n > 0))) bad.push('items');\nreturn [{ json: { ...b, bad: bad.join(', ') } }];"
      }
    },
    {
      "name": "Good?",
      "type": "n8n-nodes-base.if",
      "typeVersion": 2.4,
      "position": [448, 0],
      "parameters": {
        "conditions": {
          "options": {"caseSensitive": true, "typeValidation": "strict", "version": 3},
          "combinator": "and",
          "conditions": [
            {
              "leftValue": "={{ $json.bad }}",
              "rightValue": "",
              "operator": {"type": "string", "operation": "empty", "singleValue": true}
            }
          ]
        }
      }
    },
    {
      "name": "Book it",
      "type": "n8n-nodes-base.postgres",
      "typeVersion": 2.9,
      "position": [672, 0],
      "parameters": {
        "operation": "executeQuery",
        "query": "SELECT * FROM book_order($1, $2, $3, $4::jsonb)",
        "options": {"queryReplacement": "={{ [$json.ref, $json.name, $json.mail, JSON.stringify($json.items)] }}"}
      }
    },
    {
      "name": "Result?",
      "type": "n8n-nodes-base.switch",
      "typeVersion": 3.5,
      "position": [896, 0],
      "parameters": {
        "rules": {
          "values": [
            {
              "conditions": {
                "options": {"caseSensitive": true, "typeValidation": "strict", "version": 3},
                "combinator": "and",
                "conditions": [
                  {
                    "leftValue": "={{ $json.result }}",
                    "rightValue": "new",
                    "operator": {"type": "string", "operation": "equals"}
                  }
                ]
              },
              "renameOutput": true,
              "outputKey": "new"
            },
            {
              "conditions": {
                "options": {"caseSensitive": true, "typeValidation": "strict", "version": 3},
                "combinator": "and",
                "conditions": [
                  {
                    "leftValue": "={{ $json.result }}",
                    "rightValue": "known",
                    "operator": {"type": "string", "operation": "equals"}
                  }
                ]
              },
              "renameOutput": true,
              "outputKey": "known"
            },
            {
              "conditions": {
                "options": {"caseSensitive": true, "typeValidation": "strict", "version": 3},
                "combinator": "and",
                "conditions": [
                  {
                    "leftValue": "={{ $json.result }}",
                    "rightValue": "sold_out",
                    "operator": {"type": "string", "operation": "equals"}
                  }
                ]
              },
              "renameOutput": true,
              "outputKey": "sold out"
            }
          ]
        }
      }
    },
    {
      "name": "Accepted",
      "type": "n8n-nodes-base.respondToWebhook",
      "typeVersion": 1.5,
      "position": [1120, 0],
      "parameters": {
        "respondWith": "json",
        "responseBody": "={{ { order: $json.id, taka: $json.taka } }}",
        "options": {"responseCode": 201}
      }
    },
    {
      "name": "Already here",
      "type": "n8n-nodes-base.respondToWebhook",
      "typeVersion": 1.5,
      "position": [1120, 192],
      "parameters": {"respondWith": "json", "responseBody": "={{ { order: $json.id, taka: $json.taka, again: true } }}"}
    },
    {
      "name": "Sold out",
      "type": "n8n-nodes-base.respondToWebhook",
      "typeVersion": 1.5,
      "position": [1120, 384],
      "parameters": {
        "respondWith": "json",
        "responseBody": "={{ { error: 'sold out: ' + $json.missing } }}",
        "options": {"responseCode": 409}
      }
    },
    {
      "name": "Refuse",
      "type": "n8n-nodes-base.respondToWebhook",
      "typeVersion": 1.5,
      "position": [672, 192],
      "parameters": {
        "respondWith": "json",
        "responseBody": "={{ { error: 'please correct: ' + $json.bad } }}",
        "options": {"responseCode": 400}
      }
    },
    {
      "name": "Mail to customer",
      "type": "n8n-nodes-base.emailSend",
      "typeVersion": 2.2,
      "position": [1344, 0],
      "parameters": {
        "fromEmail": "shop@example.com",
        "toEmail": "={{ $('Check').item.json.mail }}",
        "subject": "={{ 'Your order ' + $('Book it').item.json.id }}",
        "emailFormat": "text",
        "text": "={{ 'Dear ' + $('Check').item.json.name + ', you pay ' + $('Book it').item.json.taka + ' taka at the door.' }}",
        "options": {"appendAttribution": false}
      },
      "retryOnFail": true,
      "maxTries": 5,
      "waitBetweenTries": 3000
    }
  ],
  "connections": {
    "Order": {"main": [[{"node": "Check", "type": "main", "index": 0}]]},
    "Check": {"main": [[{"node": "Good?", "type": "main", "index": 0}]]},
    "Good?": {
      "main": [[{"node": "Book it", "type": "main", "index": 0}], [{"node": "Refuse", "type": "main", "index": 0}]]
    },
    "Book it": {"main": [[{"node": "Result?", "type": "main", "index": 0}]]},
    "Result?": {
      "main": [
        [{"node": "Accepted", "type": "main", "index": 0}],
        [{"node": "Already here", "type": "main", "index": 0}],
        [{"node": "Sold out", "type": "main", "index": 0}]
      ]
    },
    "Accepted": {"main": [[{"node": "Mail to customer", "type": "main", "index": 0}]]}
  }
}`,"Answering the customer only after all mails are out. If the mail server is slow, the shop looks broken.","সব mail যাওয়ার পরে customer-কে উত্তর। Mail server ধীর হলে দোকান ভাঙা মনে হয়।","Why is the stock changed in SQL and not with nodes?","Stock node দিয়ে নয়, SQL-এ বদলানো কেন?","One SQL command is all or nothing. Between two nodes another order could take the last piece.","এক SQL command মানে সব, না হয় কিছুই না। দুই node-এর মাঝে অন্য order শেষ পিসটা নিতে পারত।",{"lang": "json", "note": ["All files are on GitHub in samples/n8n-shop: this workflow, the tables, and the lessons after this one.", "সব file GitHub-এ samples/n8n-shop-এ: এই workflow, table, আর পরের পাঠগুলো।"], "check": "from n8n_lab import *\nlive(\"order 2 bags of rice #! curl -s $N/webhook/shop/order -H \\\"$J\\\" -d '{\\\"ref\\\":\\\"web-1\\\",\\\"mail\\\":\\\"asha@example.com\\\",\\\"name\\\":\\\"Asha\\\",\\\"items\\\":[{\\\"sku\\\":\\\"RICE\\\",\\\"n\\\":2},{\\\"sku\\\":\\\"TEA\\\",\\\"n\\\":1}]}'\", \"the page sends it twice by mistake #! curl -s $N/webhook/shop/order -H \\\"$J\\\" -d '{\\\"ref\\\":\\\"web-1\\\",\\\"mail\\\":\\\"asha@example.com\\\",\\\"name\\\":\\\"Asha\\\",\\\"items\\\":[{\\\"sku\\\":\\\"RICE\\\",\\\"n\\\":2},{\\\"sku\\\":\\\"TEA\\\",\\\"n\\\":1}]}'\", \"too much #! curl -s -w ' %{http_code}' $N/webhook/shop/order -H \\\"$J\\\" -d '{\\\"ref\\\":\\\"web-2\\\",\\\"mail\\\":\\\"b@example.com\\\",\\\"name\\\":\\\"Babul\\\",\\\"items\\\":[{\\\"sku\\\":\\\"RICE\\\",\\\"n\\\":99}]}'\", \"nonsense #! curl -s -w ' %{http_code}' $N/webhook/shop/order -H \\\"$J\\\" -d '{\\\"mail\\\":\\\"x\\\"}'\", \"10 people want the last 3 teas at once #! for i in $(seq 10); do curl -s -o /dev/null -w '%{http_code}\\\\n' $N/webhook/shop/order -H \\\"$J\\\" -d '{\\\"ref\\\":\\\"t'$i'\\\",\\\"mail\\\":\\\"c@example.com\\\",\\\"name\\\":\\\"C\\\",\\\"items\\\":[{\\\"sku\\\":\\\"TEA\\\",\\\"n\\\":1}]}' & done | sort | uniq -c\", need=[\"db\", \"mail\"], before=open(str(here) + \"/../samples/n8n-shop/tables.sql\").read(), sql=\"SELECT sku, stock FROM products ORDER BY sku\", settle=2.5, h=560, w=1500) or True"}],
["The database behind the project · Project-এর পেছনের database","One function books an order: everything in one transaction, with a lock on the products. n8n only calls it.","এক function order book করে: সব এক transaction-এ, product-এ lock দিয়ে। n8n শুধু ডাকে।","The safe has its own rules. The colleague at the counter only passes the note in.","সিন্দুকের নিজের নিয়ম। Counter-এর সহকর্মী শুধু চিরকুট ভেতরে দেয়।",r`-- === tables.sql
CREATE TABLE products (
  sku   text PRIMARY KEY,
  name  text NOT NULL,
  taka  int  NOT NULL CHECK (taka > 0),
  stock int  NOT NULL CHECK (stock >= 0)      -- the last guard: never below zero
);
CREATE TABLE orders (
  id    int  GENERATED ALWAYS AS IDENTITY (START WITH 1001) PRIMARY KEY,
  ref   text UNIQUE NOT NULL,
  name  text NOT NULL,
  mail  text NOT NULL,
  taka  int  NOT NULL,
  items jsonb NOT NULL,
  at    timestamptz NOT NULL DEFAULT now()
);
INSERT INTO products VALUES ('RICE', 'Rice 5 kg', 400, 10), ('TEA', 'Tea', 60, 4);

CREATE FUNCTION book_order(p_ref text, p_name text, p_mail text, p_items jsonb)
RETURNS TABLE (result text, id int, taka int, missing text) LANGUAGE plpgsql AS $$
#variable_conflict use_column
DECLARE lacking text; total int; fresh int;
BEGIN
  -- hold the products, so that nobody else takes them in the meantime
  PERFORM 1 FROM products WHERE sku IN (SELECT i->>'sku' FROM jsonb_array_elements(p_items) i) ORDER BY sku FOR UPDATE;

  -- the same order once more? give the old answer
  RETURN QUERY SELECT 'known', o.id, o.taka, NULL::text FROM orders o WHERE o.ref = p_ref;
  IF FOUND THEN RETURN; END IF;

  -- is everything there? the same product may stand in two lines
  WITH wish AS (SELECT i->>'sku' AS sku, sum((i->>'n')::int)::int AS n FROM jsonb_array_elements(p_items) i GROUP BY 1)
  SELECT string_agg(coalesce(w.sku, '?'), ', ') FILTER (WHERE p.sku IS NULL OR p.stock < w.n), sum(p.taka * w.n)
    INTO lacking, total FROM wish w LEFT JOIN products p USING (sku);
  IF lacking IS NOT NULL THEN
    RETURN QUERY SELECT 'sold_out', NULL::int, NULL::int, lacking;
    RETURN;
  END IF;

  UPDATE products p SET stock = p.stock - w.n
    FROM (SELECT i->>'sku' AS sku, sum((i->>'n')::int) AS n FROM jsonb_array_elements(p_items) i GROUP BY 1) w WHERE w.sku = p.sku;
  INSERT INTO orders(ref, name, mail, taka, items) VALUES (p_ref, p_name, p_mail, total, p_items) RETURNING orders.id INTO fresh;
  RETURN QUERY SELECT 'new', fresh, total, NULL::text;
END $$;`,"Building everything only with nodes. What must be exact belongs into the database, what connects things belongs into n8n.","সব শুধু node দিয়ে বানানো। যা নিখুঁত হতে হবে database-এ, যা জোড়ে n8n-এ।","What does FOR UPDATE do?","FOR UPDATE কী করে?","It holds the rows until the end. The next order waits its turn.","শেষ পর্যন্ত row ধরে রাখে। পরের order পালার অপেক্ষায় থাকে।",{"lang": "sql", "check": "from n8n_lab import *\nsqltest()"}],
["Keep it in Git, test it, move it · Git-এ রাখা, test, সরানো","Workflows are JSON, so they belong into Git. With the command line you export, import and publish them.","Workflow হলো JSON, তাই Git-এ থাকা উচিত। Command line দিয়ে export, import আর publish করেন।","A recipe book instead of recipes in your head. If the cook is ill, another one can cook.","মাথার রেসিপি নয়, রেসিপির বই। বাবুর্চি অসুস্থ হলে অন্যজন রাঁধতে পারে।",r`# === save.sh : from n8n into Git
docker exec n8n n8n export:workflow --all --separate --pretty --output=/home/node/.n8n/export/
docker cp n8n:/home/node/.n8n/export ./workflows
git add workflows && git commit -m "Shop: mail after the answer"

# === load.sh : from Git into another n8n
docker cp ./workflows n8n:/home/node/.n8n/import
docker exec n8n n8n import:workflow --separate --input=/home/node/.n8n/import/
docker exec n8n n8n publish:workflow --id="$ID"
docker restart n8n

# === test.sh : is the shop still right?
set -u
fail=0
check() {   # name, expected status, body
  got=$(curl -s -o /tmp/answer -w '%{http_code}' "$N/webhook/shop/order" -H 'content-type: application/json' -d "$3")
  if [ "$got" = "$2" ]; then echo "ok    $1"; else echo "FAIL  $1: $got instead of $2, $(cat /tmp/answer)"; fail=1; fi
}
check "a good order"      201 '{"ref":"a1","mail":"a@example.com","name":"A","items":[{"sku":"TEA","n":1}]}'
check "the same again"    200 '{"ref":"a1","mail":"a@example.com","name":"A","items":[{"sku":"TEA","n":1}]}'
check "no mail address"   400 '{"ref":"a2","name":"A","items":[{"sku":"TEA","n":1}]}'
check "half a tea"        400 '{"ref":"a3","mail":"a@example.com","name":"A","items":[{"sku":"TEA","n":0.5}]}'
check "more than we have" 409 '{"ref":"a4","mail":"a@example.com","name":"A","items":[{"sku":"TEA","n":500}]}'
check "unknown product"   409 '{"ref":"a5","mail":"a@example.com","name":"A","items":[{"sku":"GOLD","n":1}]}'
exit $fail`,"Working directly in the live n8n. Have a second one for trying, and move only what is tested.","চালু n8n-এ সরাসরি কাজ। চেষ্টার জন্য দ্বিতীয়টা রাখুন, test করা জিনিসই সরান।","Are passwords in the exported file?","Export করা file-এ password থাকে?","No, only the name of the credential. On the new server you create it once by hand.","না, শুধু credential-এর নাম। নতুন server-এ একবার হাতে বানান।",{"lang": "bash", "note": ["The result comes from running the test script against the shop workflow in a real n8n.", "ফলটা আসল n8n-এ দোকানের workflow-তে test script চালিয়ে পাওয়া।"], "check": "from n8n_lab import *\ncli()"}],
["Find work with n8n · n8n দিয়ে কাজ পাওয়া","Companies pay for saved hours. Show one finished automation with before and after, not a list of nodes.","Company টাকা দেয় বাঁচানো সময়ের জন্য। Node-এর তালিকা নয়, আগে-পরেসহ একটা তৈরি automation দেখান।","A carpenter shows a table, not his hammers.","কাঠমিস্ত্রি টেবিল দেখায়, হাতুড়ি নয়।",r`Projects that customers really buy
  1 New lead from a form --> CRM, answer in one minute, reminder after two days
  2 Invoice arrives by mail --> read it, save it, ask the boss, book it
  3 Daily numbers from shop and ads --> one message in the morning
  4 Questions on Messenger or WhatsApp --> answer from our papers, or pass on to a person
  5 New order --> stock, courier, mail (you have built this one)

How to sell it
  before   "Each day somebody copies 40 orders by hand, 90 minutes, 3 mistakes a week"
  after    "2 minutes to look over it, mistakes come as a mail"
  price    setup once, and a small amount each month for care

Interview questions
  Item?                      one JSON object, each node works once per item
  Test URL and production URL?   only while the editor listens / always, after publishing
  How do you avoid double work?  unique id in the database, ON CONFLICT DO NOTHING
  What if an API is down?        retry, error output, error workflow
  Secrets?                       in Credentials, never in expressions or Git
  Queue mode?                    main plans, Redis holds, workers work
  n8n, Zapier or Make?           n8n can run on your own server, with code, and data stays with you
  License?                       free for your own company. Selling n8n itself as a service needs an agreement

Your portfolio, one evening each
  a short video: press the button, the mail arrives
  the JSON on GitHub with a picture and three sentences
  the test script`,"Promising \"AI does everything\". Promise one task, measured in minutes per day.","\"AI সব করে\" বলা। এক কাজের কথা দিন, দিনে কত মিনিট তা দিয়ে মাপা।","When is n8n the wrong tool?","n8n কখন ভুল tool?","Very many events per second, exact money rules, or a product of your own. There write a real program.","সেকেন্ডে অনেক event, নিখুঁত টাকার নিয়ম, বা নিজের product। সেখানে আসল program লিখুন।",{"lang": "text"}],
  ],
};
