const r = String.raw;
const note = ["This was run on the real libraries, but the model's words come from a small stand-in, so no key was needed. With a real model the words will differ.","এটি আসল library-তে চালানো, তবে model-এর কথা ছোট বদলি থেকে এসেছে, তাই key লাগেনি। আসল model-এ কথা আলাদা হবে।"];
// replies: what the stand-in model says, in Python.
const llm = (replies, more) => ({ noTry: true, norun: true, check: "from standin import run\n" + (more?.before || "") + `run(${replies})`, note, ...more });
const plain = { noTry: true };
export default {
  basic: [
["What are LangChain and LangGraph? · LangChain ও LangGraph কী?","LangChain gives ready parts: models, tools, documents and a ready agent. LangGraph lets you draw your own flow with steps, branches, memory and pauses. LangChain's agent runs on LangGraph.","LangChain দেয় তৈরি অংশ: model, tool, document ও তৈরি agent। LangGraph দিয়ে নিজের flow বানান: ধাপ, শাখা, স্মৃতি, থামা। LangChain-এর agent চলে LangGraph-এর উপর।","LangChain is a box of ready car parts, with one ready car. LangGraph is the workshop where you build your own.","LangChain হলো গাড়ির তৈরি অংশ ও একটি তৈরি গাড়ি। LangGraph হলো কারখানা, নিজেরটা বানান।",r`                 LangChain                      LangGraph
You get          create_agent, tools, RAG parts  nodes, edges, state
You write        a few lines                     the whole flow
Best for         a normal agent, fast            special steps, pauses, long work
Memory           yes, from LangGraph             yes
Learn first      this one                        when the ready agent is not enough

pip install -U langchain langgraph
pip install -U langchain-google-genai      # or langchain-openai, langchain-anthropic, langchain-ollama`,"Copying old tutorials with LLMChain, AgentExecutor or create_react_agent. Version 1 changed this. Use create_agent.","LLMChain, AgentExecutor বা create_react_agent-এর পুরোনো tutorial নকল করা। Version 1-এ বদলেছে। create_agent নিন।","Do you need LangChain to use LangGraph?","LangGraph ব্যবহারে কি LangChain লাগে?","No. A node is just a Python function.","না। Node মানে শুধু একটি Python function।",{lang:"text"}],
["Your first call · প্রথম ডাক","init_chat_model opens any model by its name. invoke sends a message and gives one back.","init_chat_model নাম দিয়ে যেকোনো model খোলে। invoke message পাঠায়, একটি ফেরত দেয়।","One remote control for many TVs.","অনেক TV-র এক remote।",r`# set GOOGLE_API_KEY (or the key of your provider) in the environment first
from langchain.chat_models import init_chat_model

model = init_chat_model("google_genai:gemini-3.6-flash")

reply = model.invoke("Say what a savings account is, in one easy sentence.")
print(type(reply).__name__)
print(reply.content)

# change only the name to change the company:
#   "openai:gpt-6.1-sol"   "anthropic:claude-sonnet-5"   "ollama:qwen3:4b" (free, on your PC)`,"Writing the key in the file and pushing it to GitHub. Robots find it in minutes.","Key file-এ লিখে GitHub-এ push করা। Robot কয়েক মিনিটেই পেয়ে যায়।","Where does LangChain look for the key?","LangChain key কোথায় খোঁজে?","In an environment variable, such as GOOGLE_API_KEY or OPENAI_API_KEY.","Environment variable-এ, যেমন GOOGLE_API_KEY বা OPENAI_API_KEY।",llm('"A savings account is a safe place in a bank where your money grows a little."')],
["Messages and roles · Message ও role","A chat is a list. System gives the rules, human is the user, AI is the model. You send the whole list each time.","Chat একটি তালিকা। System নিয়ম দেয়, human হলো user, AI হলো model। প্রতিবার পুরো তালিকা পাঠান।","A play script: each line shows who is speaking.","নাটকের script: প্রতি লাইনে লেখা কে বলছে।",r`from langchain.chat_models import init_chat_model
from langchain.messages import AIMessage, HumanMessage, SystemMessage

model = init_chat_model("google_genai:gemini-3.6-flash")
chat = [SystemMessage("You help in a tea shop. Answer in one short sentence.")]

for text in ("Do you have green tea?", "How much is it?"):
    chat.append(HumanMessage(text))
    reply = model.invoke(chat)
    chat.append(AIMessage(reply.content))

for m in chat:
    print(f"{m.type:<7} {m.content}")`,"Sending only the last question. The model then does not know what 'it' is.","শুধু শেষ প্রশ্ন পাঠানো। তখন model জানে না 'it' কী।","How many messages did the second call send?","দ্বিতীয় ডাকে কয়টি message গেছে?","Four: system, human, AI, human.","চারটি: system, human, AI, human।",llm('"Yes, we have green tea.", "It is 40 taka a cup."')],
["Prompt template and chain · Prompt template ও chain","A template is a prompt with blanks. The | sign joins parts: the result of one goes into the next.","Template হলো ফাঁকা ঘরসহ prompt। | চিহ্ন অংশ জোড়ে: একটির ফল পরেরটিতে যায়।","A letter with blanks, and a row of people passing it on.","ফাঁকা ঘরের চিঠি, আর হাতে হাতে এগিয়ে দেওয়া মানুষের সারি।",r`from langchain.chat_models import init_chat_model
from langchain_core.output_parsers import StrOutputParser
from langchain_core.prompts import ChatPromptTemplate

prompt = ChatPromptTemplate([
    ("system", "You write for {reader}. At most {words} words."),
    ("human", "Explain: {topic}"),
])
print(prompt.invoke({"reader": "children", "words": 15, "topic": "interest"}).to_string())

model = init_chat_model("google_genai:gemini-3.6-flash")
chain = prompt | model | StrOutputParser()
print("answer:", chain.invoke({"reader": "children", "words": 15, "topic": "interest"}))`,"Putting { } from JSON in a template. Write {{ }} for a real brace.","Template-এ JSON-এর { } দেওয়া। আসল বন্ধনীর জন্য {{ }} লিখুন।","What does StrOutputParser do?","StrOutputParser কী করে?","It takes the text out of the message.","Message থেকে শুধু লেখাটুকু বের করে।",llm('"The bank says thank you with a little extra money when you keep yours there."')],
["Stream and batch · Stream ও batch","stream shows words as they come. batch sends many questions together.","stream শব্দ আসার সাথে সাথে দেখায়। batch অনেক প্রশ্ন একসাথে পাঠায়।","Water from a tap, and a tray with many glasses.","কলের পানি, আর এক tray-তে অনেক গ্লাস।",r`from langchain.chat_models import init_chat_model

model = init_chat_model("google_genai:gemini-3.6-flash")

for piece in model.stream("Tell me about tea."):
    print(piece.text, end="|", flush=True)
print()

questions = ["Capital of Bangladesh?", "Largest sea beach there?"]
for q, a in zip(questions, model.batch(questions, config={"max_concurrency": 1})):
    print(q, "->", a.text)`,"Waiting for the full answer in a chat window. People think it is broken.","Chat-এ পুরো উত্তরের জন্য বসিয়ে রাখা। মানুষ ভাবেন নষ্ট।","What does max_concurrency do?","max_concurrency কী করে?","It limits how many calls run at the same time.","একসাথে কয়টি ডাক চলবে তার সীমা।",llm(`"Tea grows in Sylhet.", "Dhaka", "Cox's Bazar"`)],
["Get an object, not text · লেখা নয়, object নিন","Describe the shape with a Pydantic class. with_structured_output gives you a checked object.","Pydantic class দিয়ে আকার বলুন। with_structured_output যাচাই করা object দেয়।","A form with named boxes that comes back filled.","নাম দেওয়া ঘরের form, পূরণ হয়ে ফেরে।",r`from typing import Literal
from langchain.chat_models import init_chat_model
from pydantic import BaseModel, Field

class Ticket(BaseModel):
    """One customer problem."""
    topic: Literal["card", "payment", "loan", "other"]
    urgent: bool = Field(description="true if money can be lost now")
    summary: str

model = init_chat_model("google_genai:gemini-3.6-flash").with_structured_output(Ticket)
ticket = model.invoke("Someone took 5000 taka with my card an hour ago!")

print(ticket)
if ticket.urgent:
    print("call the", ticket.topic, "team now")`,"Leaving out descriptions. 'urgent' means different things to different people.","Description না দেওয়া। 'urgent' একেকজনের কাছে একেক রকম।","Why Literal and not str for topic?","topic-এ str নয়, Literal কেন?","The model can then choose only from your list.","তখন model শুধু আপনার তালিকা থেকে বাছতে পারে।",llm('("Ticket", {"topic": "card", "urgent": True, "summary": "5000 taka taken with the card"})')],
  ],
  mid: [
["Tools in LangChain · LangChain-এ tool","Put @tool above a function. LangChain reads the name, the inputs and the text under it and tells the model.","Function-এর উপরে @tool দিন। LangChain নাম, input ও নিচের বর্ণনা পড়ে model-কে জানায়।","A label on a machine: what it is for and what to put in.","Machine-এর গায়ে label: কী কাজ, কী দিতে হবে।",r`from langchain.tools import tool

@tool
def emi(loan: float, yearly_rate: float, months: int) -> str:
    """Count the monthly payment of a loan. yearly_rate is a percent, such as 12."""
    i = yearly_rate / 1200
    return f"{loan * i * (1 + i) ** months / ((1 + i) ** months - 1):,.0f} taka"

print(emi.name, "|", emi.description)
print({name: x["type"] for name, x in emi.args.items()})
print(emi.invoke({"loan": 500_000, "yearly_rate": 12, "months": 24}))

try:
    emi.invoke({"loan": "a lot", "yearly_rate": 12, "months": 24})
except Exception as problem:
    print(type(problem).__name__, "- the wrong input was stopped")`,"A description like 'calculates'. Say when to use it and in which units.","'calculates'-এর মতো বর্ণনা। কখন লাগবে, কোন এককে, তা লিখুন।","Why return text and not a number?","সংখ্যা নয়, লেখা ফেরত কেন?","The model reads it. '23,537 taka' is clearer than 23536.7.","Model এটি পড়ে। 23536.7-এর চেয়ে '23,537 taka' পরিষ্কার।",plain],
["Make an agent in 10 lines · ১০ লাইনে agent","create_agent takes a model, tools and a system prompt. It runs the loop for you.","create_agent model, tool ও system prompt নেয়। Loop নিজেই চালায়।","Hiring a helper: who he is, what tools he has, what the rules are.","সহকারী রাখা: কে, কী tool আছে, নিয়ম কী।",r`from langchain.agents import create_agent
from langchain.chat_models import init_chat_model
from langchain.tools import tool

@tool
def get_price(item: str) -> int:
    """Price of one item in taka."""
    return {"tea": 20, "cake": 50}[item]

@tool
def multiply(a: int, b: int) -> int:
    """Multiply two numbers."""
    return a * b

agent = create_agent(
    init_chat_model("google_genai:gemini-3.6-flash"),
    tools=[get_price, multiply],
    system_prompt="You are a shop helper. Use the tools, do not guess prices.",
)
result = agent.invoke({"messages": [{"role": "user", "content": "How much are 3 cakes?"}]})

for m in result["messages"]:
    calls = [f"{c['name']}{c['args']}" for c in getattr(m, "tool_calls", [])]
    print(f"{m.type:<6} {m.content or calls}")`,"Giving 40 tools at once. The model gets confused. Start with 3 to 8.","একসাথে ৪০টি tool। Model গুলিয়ে ফেলে। ৩ থেকে ৮টি দিয়ে শুরু করুন।","How many times was the model called here?","এখানে model কতবার ডাকা হয়েছে?","Three times: tool, tool, answer.","তিনবার: tool, tool, উত্তর।",llm('("get_price", {"item": "cake"}), ("multiply", {"a": 50, "b": 3}), "Three cakes cost 150 taka."')],
["Give the agent memory · Agent-কে স্মৃতি দিন","A checkpointer saves the chat after each step. thread_id is the name of one chat.","Checkpointer প্রতি ধাপের পর chat রাখে। thread_id হলো একটি chat-এর নাম।","A doctor's file for each patient. The right file must be opened.","প্রতি রোগীর আলাদা file। ঠিক file খুলতে হয়।",r`from langchain.agents import create_agent
from langchain.chat_models import init_chat_model
from langgraph.checkpoint.memory import InMemorySaver

agent = create_agent(init_chat_model("google_genai:gemini-3.6-flash"), tools=[], checkpointer=InMemorySaver())

def say(thread, text):
    config = {"configurable": {"thread_id": thread}}
    result = agent.invoke({"messages": [{"role": "user", "content": text}]}, config)
    print(f"[{thread}] {text} -> {result['messages'][-1].content}  ({len(result['messages'])} messages)")

say("asha-1", "My name is Asha.")
say("asha-1", "What is my name?")
say("rafi-1", "What is my name?")`,"The same thread_id for all users. One person then sees another's chat.","সব user-এর এক thread_id। তখন একজন আরেকজনের chat দেখেন।","The server restarts. Is the chat still there?","Server restart হলো। Chat কি আছে?","Not with InMemorySaver. Use the Postgres or SQLite saver.","InMemorySaver-এ না। Postgres বা SQLite saver নিন।",llm('lambda ms: "You are Asha." if any("Asha" in str(m.content) for m in ms[:-1]) else ("Nice to meet you, Asha." if "My name is" in ms[-1].content else "You have not told me yet.")')],
["Load and cut documents · Document আনা ও কাটা","A Document has text and metadata. The splitter cuts at paragraphs first, then at sentences, then at words.","Document-এ থাকে লেখা ও metadata। Splitter আগে অনুচ্ছেদে, পরে বাক্যে, শেষে শব্দে কাটে।","Breaking chocolate along its lines.","দাগ ধরে chocolate ভাঙা।",r`from langchain_core.documents import Document
from langchain_text_splitters import RecursiveCharacterTextSplitter

rules = Document(
    "Savings account. You need 500 taka to open it. Bring your NID and one photo.\n\n"
    "Lost card. Call 16000 at once and we block it. A new card costs 460 taka and comes in 7 days.\n\n"
    "Hours. Branches are open from 10 to 4, Sunday to Thursday.",
    metadata={"source": "rules.pdf", "year": 2026},
)
splitter = RecursiveCharacterTextSplitter(chunk_size=80, chunk_overlap=20,
                                          separators=["\n\n", ". ", " "], keep_separator="end")
pieces = splitter.split_documents([rules])

for p in pieces:
    print(len(p.page_content), p.metadata["source"], "|", p.page_content)

# real files: pip install langchain-community pypdf
#   from langchain_community.document_loaders import PyPDFLoader
#   pages = PyPDFLoader("rules.pdf").load()`,"Not looking at the pieces. Print ten of them and read them yourself.","টুকরাগুলো না দেখা। দশটি print করে নিজে পড়ুন।","A scanned PDF gives empty text. Why?","Scan করা PDF থেকে খালি লেখা আসে। কেন?","It holds pictures. You need OCR first.","এতে ছবি আছে। আগে OCR লাগবে।",plain],
["Store and search by meaning · অর্থ দিয়ে রাখা ও খোঁজা","A vector store keeps each piece with its numbers. You ask with a question and get the closest pieces. You can also filter.","Vector store প্রতি টুকরা তার সংখ্যাসহ রাখে। প্রশ্ন দিলে সবচেয়ে কাছের টুকরা দেয়। Filter-ও করা যায়।","A library sorted by topic, not by the colour of the cover.","মলাটের রং নয়, বিষয় ধরে সাজানো library।",r`from langchain.embeddings import init_embeddings
from langchain_core.documents import Document
from langchain_core.vectorstores import InMemoryVectorStore

store = InMemoryVectorStore(init_embeddings("google_genai:gemini-embedding-001"))
store.add_documents([
    Document("You need 500 taka to open a savings account.", metadata={"year": 2026}),
    Document("You need 200 taka to open a savings account.", metadata={"year": 2019}),
    Document("A lost card is blocked by phone.", metadata={"year": 2026}),
])
question = "opening a savings account"
for doc, score in store.similarity_search_with_score(question, k=2):
    print(f"{score:.2f}  {doc.metadata['year']}  {doc.page_content}")

new = store.similarity_search(question, k=1, filter=lambda d: d.metadata["year"] == 2026)
print("only 2026:", new[0].page_content)`,"Leaving old rules in the store. The search cannot know they are old. Filter or delete them.","পুরোনো নিয়ম store-এ রেখে দেওয়া। খোঁজা বুঝবে না এগুলো পুরোনো। Filter করুন বা মুছুন।","You change the embedding model. What must you do?","Embedding model বদলালেন। কী করতে হবে?","Make the numbers again for every piece.","প্রতিটি টুকরার সংখ্যা আবার বানাতে হবে।",llm("",{note:["The store is real. The embedding numbers come from a simple stand-in, so a real model will give other scores.","Store আসল। Embedding-এর সংখ্যা সহজ বদলি থেকে, তাই আসল model-এ নম্বর আলাদা হবে।"]})],
["RAG agent · RAG agent","Make the search a tool. The agent decides when to search, and the answer shows its source.","Search-কে tool বানান। কখন খুঁজবে agent ঠিক করে, উত্তরে উৎস দেখায়।","A helper with a key to the file room.","যে সহকারীর কাছে file ঘরের চাবি আছে।",r`from langchain.agents import create_agent
from langchain.chat_models import init_chat_model
from langchain.embeddings import init_embeddings
from langchain.tools import tool
from langchain_core.documents import Document
from langchain_core.vectorstores import InMemoryVectorStore

store = InMemoryVectorStore(init_embeddings("google_genai:gemini-embedding-001"))
store.add_documents([
    Document("A new card costs 460 taka and comes in 7 days.", metadata={"source": "card.pdf"}),
    Document("Branches are open from 10 to 4.", metadata={"source": "hours.pdf"}),
])

@tool
def search_rules(query: str) -> str:
    """Search the bank's own rules. Use it for every question about fees, cards, hours or accounts."""
    found = store.similarity_search(query, k=1)
    return "\n".join(f"{d.page_content} (source: {d.metadata['source']})" for d in found)

agent = create_agent(
    init_chat_model("google_genai:gemini-3.6-flash"), [search_rules],
    system_prompt="Answer only from search_rules and name the source. If it is not there, say you do not know.",
)
result = agent.invoke({"messages": [{"role": "user", "content": "How long does a new card take?"}]})
for m in result["messages"][1:]:
    print(f"{m.type:<5} {m.content or m.tool_calls[0]['args']}")`,"Forgetting to say 'if it is not there, say you do not know'.","'না থাকলে বলো জানি না' লিখতে ভুলে যাওয়া।","When is a fixed chain better than this agent?","কখন এই agent-এর চেয়ে নির্দিষ্ট chain ভালো?","When every question needs exactly one search. It is faster and cheaper.","যখন প্রতি প্রশ্নে ঠিক একবার খোঁজা লাগে। দ্রুত ও সস্তা।",llm('("search_rules", {"query": "new card days"}), lambda ms: "It comes in 7 days (card.pdf)." if "7 days" in ms[-1].content else "I do not know."')],
["Middleware: guards around the agent · Middleware: agent-এর পাহারা","Middleware runs before and after each model or tool call. Ready ones hide private data, limit calls, retry, or ask a person.","Middleware প্রতি model বা tool call-এর আগে-পরে চলে। তৈরিগুলো গোপন তথ্য লুকায়, সীমা দেয়, আবার চেষ্টা করে বা মানুষকে জিজ্ঞেস করে।","Security at an airport: the same check for every passenger.","বিমানবন্দরের নিরাপত্তা: সব যাত্রীর একই যাচাই।",r`from langchain.agents import create_agent
from langchain.agents.middleware import ModelCallLimitMiddleware, PIIMiddleware, before_model
from langchain.chat_models import init_chat_model

@before_model
def show(state, runtime):
    print("the model gets:", state["messages"][-1].content)

agent = create_agent(
    init_chat_model("google_genai:gemini-3.6-flash"),
    tools=[],
    middleware=[
        PIIMiddleware("email", strategy="redact"),
        PIIMiddleware("phone", detector=r"\b01\d{9}\b", strategy="mask"),
        ModelCallLimitMiddleware(run_limit=5),
        show,
    ],
)
result = agent.invoke({"messages": [{"role": "user", "content": "I am asha@mail.test, 01700000123. Help me."}]})
print("answer:", result["messages"][-1].content)`,"Hiding the data in the answer only. It must be hidden before it goes to the model.","শুধু উত্তরে তথ্য লুকানো। Model-এ যাওয়ার আগেই লুকাতে হবে।","Which middleware would you add for a tool that sends money?","টাকা পাঠানোর tool-এ কোন middleware দেবেন?","HumanInTheLoopMiddleware, so a person says yes first.","HumanInTheLoopMiddleware, যাতে আগে মানুষ হ্যাঁ বলেন।",llm('"Sure, what is the problem?"')],
["LangGraph: your first graph · LangGraph: প্রথম graph","State is the shared notebook. A node is a function that reads it and returns what changed. An edge says what comes next.","State হলো সবার খাতা। Node হলো function, খাতা পড়ে যা বদলায় তা দেয়। Edge বলে এরপর কী।","A relay race: the baton is the state, the runners are the nodes.","Relay দৌড়: লাঠি হলো state, দৌড়বিদ হলো node।",r`from typing import TypedDict
from langgraph.graph import END, START, StateGraph

class State(TypedDict):
    cups: int
    total: int
    text: str

def count(state: State):
    return {"total": state["cups"] * 20}          # only what changes

def write(state: State):
    return {"text": f"{state['cups']} cups, {state['total']} taka"}

builder = StateGraph(State)
builder.add_node(count)
builder.add_node(write)
builder.add_edge(START, "count")
builder.add_edge("count", "write")
builder.add_edge("write", END)
graph = builder.compile()

print(graph.invoke({"cups": 3}))
print(graph.get_graph().draw_mermaid().split("---")[-1].split("classDef")[0].strip())`,"Changing the state inside the node. Return a small dict with the new values.","Node-এর ভেতরে state বদলানো। নতুন মানসহ ছোট dict ফেরত দিন।","Does a node need a model?","Node-এ কি model লাগে?","No. Any Python function works.","না। যেকোনো Python function চলে।",plain],
["Branches · শাখা","A conditional edge calls a small function and goes where it says.","Conditional edge ছোট function ডাকে, সে যেদিকে বলে সেদিকে যায়।","A railway switch: the lever decides the track.","রেলের switch: হাতল ঠিক করে কোন লাইন।",r`from typing import Literal, TypedDict
from langgraph.graph import END, START, StateGraph

class State(TypedDict):
    message: str
    answer: str

def choose(state: State) -> Literal["person", "documents"]:
    return "person" if "stolen" in state["message"].lower() else "documents"

def person(state: State):    return {"answer": "A person will call you in 5 minutes."}
def documents(state: State): return {"answer": "I will look it up in our rules."}

builder = StateGraph(State)
builder.add_node(person); builder.add_node(documents)
builder.add_conditional_edges(START, choose)
builder.add_edge("person", END); builder.add_edge("documents", END)
graph = builder.compile()

for message in ("My card was stolen", "What is the fee?"):
    print(message, "->", graph.invoke({"message": message})["answer"])`,"Putting work inside the choosing function. It should only choose.","বাছাইয়ের function-এ কাজ ঢোকানো। সে শুধু বাছবে।","Why write Literal in the return type?","Return type-এ Literal কেন?","LangGraph then knows all possible ways and can draw them.","LangGraph তখন সব সম্ভাব্য পথ জানে ও আঁকতে পারে।",plain],
["Add to the state, do not replace · State-এ যোগ, বদল নয়","Normally a new value replaces the old one. With a reducer you say how to join them, for example add to a list.","সাধারণত নতুন মান পুরোনোকে সরায়। Reducer দিয়ে বলুন কীভাবে জুড়বে, যেমন list-এ যোগ।","A whiteboard you wipe, and a guest book where everyone adds a line.","মুছে লেখার board, আর অতিথি খাতা যেখানে সবাই এক লাইন যোগ করেন।",r`import operator
from typing import Annotated, TypedDict
from langgraph.graph import END, START, MessagesState, StateGraph

class State(TypedDict):
    status: str                                   # replaced
    notes: Annotated[list[str], operator.add]     # joined
    cost: Annotated[float, operator.add]          # added up

def first(state):  return {"status": "reading", "notes": ["read the form"], "cost": 0.5}
def second(state): return {"status": "done", "notes": ["checked the NID"], "cost": 0.2}

graph = (StateGraph(State).add_node(first).add_node(second)
         .add_edge(START, "first").add_edge("first", "second").add_edge("second", END).compile())
print(graph.invoke({"status": "new", "notes": ["form came in"], "cost": 0}))

print("MessagesState already has:", list(MessagesState.__annotations__))   # a list that grows`,"Returning the full old list plus the new item with operator.add. Everything then appears twice.","operator.add-এর সাথে পুরোনো পুরো list-ও ফেরত দেওয়া। তখন সব দুবার আসে।","Two nodes run together and both write status. What happens?","দুটি node একসাথে চলে status লেখে। কী হয়?","An error. Two writers need a reducer.","Error। দুজন লিখলে reducer লাগে।",plain],
  ],
  adv: [
["A loop: write, check, fix · Loop: লেখো, দেখো, ঠিক করো","An edge can go back. Count the tries in the state, so the loop always ends.","Edge পেছনেও যেতে পারে। State-এ চেষ্টা গুনুন, যাতে loop শেষ হয়।","Trying a key again, but only three times.","চাবি আবার চেষ্টা করা, তবে তিনবার পর্যন্ত।",r`from typing import TypedDict
from langchain.chat_models import init_chat_model
from langgraph.graph import END, START, StateGraph

model = init_chat_model("google_genai:gemini-3.6-flash")

class State(TypedDict):
    task: str
    text: str
    problem: str
    tries: int

def write(state):
    hint = f" Fix this: {state['problem']}" if state.get("problem") else ""
    return {"text": model.invoke(state["task"] + hint).content, "tries": state.get("tries", 0) + 1}

def check(state):
    problem = "too long" if len(state["text"].split()) > 12 else "no price" if "460" not in state["text"] else ""
    print(f"try {state['tries']}: {problem or 'good'}")
    return {"problem": problem}

def again(state):
    return "write" if state["problem"] and state["tries"] < 4 else END

graph = (StateGraph(State).add_node(write).add_node(check)
         .add_edge(START, "write").add_edge("write", "check")
         .add_conditional_edges("check", again, ["write", END]).compile())
print(graph.invoke({"task": "Tell the customer how to get a new card."})["text"])`,"Trusting only recursion_limit. It stops with an error. Your own counter ends politely.","শুধু recursion_limit-এর ভরসা। সেটি error দিয়ে থামায়। নিজের গণনা ভদ্রভাবে শেষ করে।","After 4 bad tries the graph ends. What should the user see?","৪টি খারাপ চেষ্টার পর graph শেষ। User কী দেখবেন?","The truth: 'I could not finish', and a way to reach a person.","সত্যি কথা: 'শেষ করতে পারিনি', আর মানুষের কাছে যাওয়ার পথ।",llm('"Dear customer, to receive a new card you must kindly visit the nearest branch with your NID.", "Visit your branch with your NID.", "Bring your NID and 460 taka to your branch."')],
["Save and go back · রেখে দেওয়া ও পেছনে যাওয়া","With a checkpointer every step is saved. You can look at the state, continue tomorrow, or start again from an old step.","Checkpointer থাকলে প্রতি ধাপ থাকে। State দেখা, কাল চালিয়ে যাওয়া, বা পুরোনো ধাপ থেকে আবার শুরু করা যায়।","Save points in a game.","Game-এর save point।",r`import operator
import sqlite3
from typing import Annotated, TypedDict
from langgraph.checkpoint.sqlite import SqliteSaver       # pip install langgraph-checkpoint-sqlite
from langgraph.graph import END, START, StateGraph

class State(TypedDict):
    items: Annotated[list[str], operator.add]

def thank(state): return {"items": ["(thanks)"]}

saver = SqliteSaver(sqlite3.connect("chats.db", check_same_thread=False))
graph = StateGraph(State).add_node(thank).add_edge(START, "thank").add_edge("thank", END).compile(checkpointer=saver)

order = {"configurable": {"thread_id": "order-7"}}
graph.invoke({"items": ["tea"]}, order)
graph.invoke({"items": ["cake"]}, order)
print("now:   ", graph.get_state(order).values["items"])

history = list(graph.get_state_history(order))
print("saved steps:", len(history))
old = next(s for s in history if s.values.get("items") == ["tea", "(thanks)"])
graph.invoke({"items": ["coffee"]}, old.config)          # go on from the old step
print("from the old step:", graph.get_state(order).values["items"])`,"Keeping every chat for ever. Decide how long, and delete by thread_id.","সব chat চিরকাল রাখা। কত দিন রাখবেন ঠিক করুন, thread_id দিয়ে মুছুন।","Which saver do you use with two servers?","দুই server থাকলে কোন saver?","PostgresSaver, because both servers can reach it.","PostgresSaver, কারণ দুই server-ই পৌঁছাতে পারে।",plain],
["Wait for a person: interrupt · মানুষের অপেক্ষা: interrupt","interrupt stops the graph and saves it. Hours later you send the answer with Command(resume=...) and it goes on.","interrupt graph থামিয়ে রেখে দেয়। কয়েক ঘণ্টা পরেও Command(resume=...) দিয়ে উত্তর দিলে আবার চলে।","A form on the manager's desk. The work waits until it is signed.","Manager-এর টেবিলে form। সই না হওয়া পর্যন্ত কাজ থেমে থাকে।",r`from typing import TypedDict
from langgraph.checkpoint.memory import InMemorySaver
from langgraph.graph import END, START, StateGraph
from langgraph.types import Command, interrupt

class State(TypedDict):
    to: str
    amount: int
    result: str

def approve(state):
    if state["amount"] <= 1000:
        return {}
    answer = interrupt({"question": f"Send {state['amount']} taka to {state['to']}?"})
    return {} if answer == "yes" else {"result": "cancelled"}

def pay(state):
    return {} if state.get("result") else {"result": f"sent {state['amount']} to {state['to']}"}

graph = (StateGraph(State).add_node(approve).add_node(pay).add_edge(START, "approve")
         .add_edge("approve", "pay").add_edge("pay", END).compile(checkpointer=InMemorySaver()))

print(graph.invoke({"to": "Nila", "amount": 500}, {"configurable": {"thread_id": "a"}})["result"])
for thread, answer in (("b", "yes"), ("c", "no")):
    config = {"configurable": {"thread_id": thread}}
    waiting = graph.invoke({"to": "Rafi", "amount": 9000}, config)
    print("waiting:", waiting["__interrupt__"][0].value["question"])
    print("  ", answer, "->", graph.invoke(Command(resume=answer), config)["result"])`,"Sending an email in the same node before interrupt. When it goes on, the node starts from its top and sends it again.","একই node-এ interrupt-এর আগে email পাঠানো। আবার চললে node শুরু থেকে চলে, email আবার যায়।","What does interrupt need to work?","interrupt চলতে কী লাগে?","A checkpointer and a thread_id.","Checkpointer ও thread_id।",plain],
["Many at once: Send · একসাথে অনেক: Send","Send starts one copy of a node for each item. A reducer collects the answers.","Send প্রতিটি জিনিসের জন্য node-এর একটি copy চালায়। Reducer উত্তর জমায়।","Ten letters for ten friends to read, then one list of notes.","দশ বন্ধুকে দশ চিঠি পড়তে দেওয়া, তারপর এক তালিকায় মন্তব্য।",r`import operator
from typing import Annotated, TypedDict
from langgraph.graph import END, START, StateGraph
from langgraph.types import Send

class State(TypedDict):
    reviews: list[str]
    marks: Annotated[list[tuple], operator.add]
    summary: str

def split(state):
    return [Send("read_one", {"review": text}) for text in state["reviews"]]

def read_one(one):                                  # gets only its own review
    good = any(w in one["review"].lower() for w in ("good", "fast", "love"))
    return {"marks": [(one["review"], "good" if good else "bad")]}

def join(state):
    bad = [text for text, mark in state["marks"] if mark == "bad"]
    return {"summary": f"{len(state['marks'])} read, {len(bad)} bad: {bad}"}

graph = (StateGraph(State).add_node(read_one).add_node(join)
         .add_conditional_edges(START, split, ["read_one"]).add_edge("read_one", "join").add_edge("join", END).compile())
print(graph.invoke({"reviews": ["Good app", "Login is slow", "I love it", "Fast help"]},
                   {"max_concurrency": 3})["summary"])`,"Sending 1000 model calls with no limit. Set max_concurrency.","সীমা ছাড়া ১০০০ model call। max_concurrency দিন।","When does join run?","join কখন চলে?","Once, after all copies are finished.","একবার, সব copy শেষ হলে।",plain],
["Memory across chats: store · সব chat-এর স্মৃতি: store","A checkpointer remembers one chat. A store keeps facts about a user for all chats.","Checkpointer এক chat মনে রাখে। Store একজন user-এর তথ্য সব chat-এর জন্য রাখে।","A phone call you remember, and an address book you keep.","একটি ফোনালাপ মনে রাখা, আর ঠিকানার খাতা।",r`from dataclasses import dataclass
from langgraph.graph import END, START, MessagesState, StateGraph
from langgraph.runtime import Runtime
from langgraph.store.memory import InMemoryStore

@dataclass
class Who:
    user_id: str

def answer(state: MessagesState, runtime: Runtime[Who]):
    box = ("facts", runtime.context.user_id)             # one box for each user
    text = state["messages"][-1].content
    if text.startswith("Remember:"):
        runtime.store.put(box, "note", {"text": text[9:].strip()})
        return {"messages": [("ai", "I will remember.")]}
    note = runtime.store.get(box, "note")
    return {"messages": [("ai", note.value["text"] if note else "I know nothing about you yet.")]}

graph = (StateGraph(MessagesState, context_schema=Who).add_node(answer)
         .add_edge(START, "answer").add_edge("answer", END).compile(store=InMemoryStore()))

def say(user, text):
    print(user, "|", text, "->", graph.invoke({"messages": [("user", text)]}, context=Who(user))["messages"][-1].content)

say("asha", "Remember: speak Bangla with me")
say("asha", "What do you know?")                         # a new chat, still known
say("rafi", "What do you know?")`,"Taking user_id from the message. Take it from the login.","Message থেকে user_id নেওয়া। Login থেকে নিন।","Checkpointer or store: 'the customer likes email more than phone'?","Checkpointer না store: 'customer phone-এর চেয়ে email পছন্দ করেন'?","Store. It is true in every chat.","Store। সব chat-এই এটি সত্য।",plain],
["Several agents: hand over · কয়েকজন agent: হাতবদল","A node can return Command: it changes the state and says who goes next. This is how one agent hands over to another.","Node Command ফেরত দিতে পারে: state বদলায় ও বলে এরপর কে। এভাবে এক agent আরেকজনকে কাজ দেয়।","A call centre: 'I pass you to the card team'.","Call centre: 'আপনাকে card দলের কাছে দিচ্ছি'।",r`from typing import Literal, TypedDict
from langgraph.graph import END, START, StateGraph
from langgraph.types import Command

class State(TypedDict):
    message: str
    path: list[str]
    answer: str

def front(state) -> Command[Literal["card_team", "loan_team"]]:
    team = "loan_team" if "loan" in state["message"].lower() else "card_team"
    return Command(goto=team, update={"path": ["front"]})

def card_team(state) -> Command[Literal["loan_team", "__end__"]]:
    path = state["path"] + ["card_team"]
    if "loan" in state["message"].lower() and "loan_team" not in path:
        return Command(goto="loan_team", update={"path": path})
    return Command(goto=END, update={"path": path, "answer": "Your new card is on the way."})

def loan_team(state) -> Command[Literal["card_team", "__end__"]]:
    path = state["path"] + ["loan_team"]
    if "card" in state["message"].lower() and "card_team" not in path:
        return Command(goto="card_team", update={"path": path})
    return Command(goto=END, update={"path": path, "answer": "The loan form is in your email."})

graph = (StateGraph(State).add_node(front).add_node(card_team).add_node(loan_team).add_edge(START, "front").compile())
for message in ("I need a card", "I need a loan", "I need a loan and a card"):
    result = graph.invoke({"message": message})
    print(" > ".join(result["path"]), "|", result["answer"])`,"Two agents who pass the work back and forth. Keep a list of who already had it.","দুই agent বারবার একে অন্যকে কাজ দেওয়া। কে কে পেয়েছে তালিকা রাখুন।","The last answer speaks only of the card. How do you fix it?","শেষ উত্তরে শুধু card-এর কথা। কীভাবে ঠিক করবেন?","Collect the answers in a list with a reducer and join them at the end.","Reducer দিয়ে উত্তর list-এ জমিয়ে শেষে জুড়ুন।",plain],
["Show progress: streaming · অগ্রগতি দেখানো: streaming","stream_mode='updates' shows each step. 'custom' shows your own notes. 'messages' shows the model's words one by one.","stream_mode='updates' প্রতি ধাপ দেখায়। 'custom' আপনার লেখা দেখায়। 'messages' model-এর শব্দ একে একে দেখায়।","A parcel you can follow: packed, on the way, at the door.","Parcel-এর খবর: প্যাকেট হলো, পথে, দরজায়।",r`from typing import TypedDict
from langchain.chat_models import init_chat_model
from langgraph.config import get_stream_writer
from langgraph.graph import END, START, StateGraph

model = init_chat_model("google_genai:gemini-3.6-flash")

class State(TypedDict):
    question: str
    facts: str
    answer: str

def search(state):
    note = get_stream_writer()
    note("looking in rules.pdf")
    note("found 1 text")
    return {"facts": "The fee is 460 taka."}

def write(state):
    return {"answer": model.invoke(state["facts"] + " " + state["question"]).content}

graph = (StateGraph(State).add_node(search).add_node(write)
         .add_edge(START, "search").add_edge("search", "write").add_edge("write", END).compile())

for mode, data in graph.stream({"question": "Card fee?"}, stream_mode=["updates", "custom", "messages"]):
    if mode == "custom":     print("note:  ", data)
    elif mode == "updates":  print("step:  ", data)
    elif data[0].content:    print("word:  ", data[0].content)`,"Showing raw step names to customers. 'search_v2 done' means nothing to them.","Customer-কে কাঁচা ধাপের নাম দেখানো। 'search_v2 done' তাঁদের কাছে অর্থহীন।","Which mode do you use for a chat window?","Chat window-তে কোন mode?","'messages', perhaps together with 'custom'.","'messages', হয়তো 'custom'-এর সাথে।",llm('"The fee is 460 taka."')],
["When a step fails · ধাপ ব্যর্থ হলে","Give a node a RetryPolicy for problems that pass by themselves. After a crash, call the graph with None and it goes on from the last saved step.","নিজে নিজে সেরে যায় এমন সমস্যায় node-এ RetryPolicy দিন। Crash-এর পর None দিয়ে ডাকলে শেষ রাখা ধাপ থেকে চলে।","A phone line is busy: call again. A power cut: open the book at the marked page.","Line ব্যস্ত: আবার ডাকুন। বিদ্যুৎ গেলে: চিহ্ন দেওয়া পাতা থেকে পড়ুন।",r`import operator
from typing import Annotated, TypedDict
from langgraph.checkpoint.memory import InMemorySaver
from langgraph.graph import END, START, StateGraph
from langgraph.types import RetryPolicy

class State(TypedDict):
    log: Annotated[list[str], operator.add]

calls = {"rates": 0, "report": 0}
def rates(state):
    calls["rates"] += 1
    if calls["rates"] < 3: raise ConnectionError("network")
    return {"log": ["rates"]}

def report(state):
    calls["report"] += 1
    if calls["report"] == 1: raise ValueError("a bug in our code")
    return {"log": ["report"]}

graph = (StateGraph(State)
         .add_node(rates, retry_policy=RetryPolicy(max_attempts=3, initial_interval=0.1, retry_on=ConnectionError))
         .add_node(report)
         .add_edge(START, "rates").add_edge("rates", "report").add_edge("report", END)
         .compile(checkpointer=InMemorySaver()))

job = {"configurable": {"thread_id": "night-job"}}
try:
    graph.invoke({"log": []}, job)
except ValueError as problem:
    print("stopped:", problem, "| saved:", graph.get_state(job).values["log"], "| next:", graph.get_state(job).next)
print("after the fix:", graph.invoke(None, job)["log"], calls)`,"Retrying a payment without a key. The first try may have worked. Use an idempotency key.","Key ছাড়া payment আবার চেষ্টা। প্রথমবারেই হয়ে থাকতে পারে। Idempotency key দিন।","rates ran 3 times, not 6. Why?","rates ৩ বার চলেছে, ৬ বার নয়। কেন?","Its result was saved, so it was not run again after the fix.","ফল রাখা ছিল, তাই ঠিক করার পর আবার চলেনি।",plain],
  ],
  job: [
["Full project: card support graph · পুরো project: card support graph","A real flow: read the message, look in the rules, ask a person before a card is blocked, and remember the chat.","আসল flow: message পড়া, নিয়ম দেখা, card বন্ধের আগে মানুষকে জিজ্ঞেস, chat মনে রাখা।","All tracks, switches and signals of one small railway.","একটি ছোট রেলপথের সব লাইন, switch ও signal।",r`from typing import Literal, TypedDict
from langchain.chat_models import init_chat_model
from langchain.embeddings import init_embeddings
from langchain_core.vectorstores import InMemoryVectorStore
from langgraph.checkpoint.memory import InMemorySaver
from langgraph.graph import END, START, StateGraph
from langgraph.types import Command, interrupt
from pydantic import BaseModel

model = init_chat_model("google_genai:gemini-3.6-flash")
rules = InMemoryVectorStore(init_embeddings("google_genai:gemini-embedding-001"))
rules.add_texts(["The yearly card fee is 460 taka.", "A new card comes in 7 days."])
blocked = []

class Kind(BaseModel):
    """What the customer wants."""
    kind: Literal["question", "block"]

class State(TypedDict):
    user: str
    message: str
    answer: str

def read(state) -> Command[Literal["look_up", "block"]]:
    kind = model.with_structured_output(Kind).invoke(state["message"]).kind
    return Command(goto="block" if kind == "block" else "look_up")

def look_up(state):
    found = rules.similarity_search_with_score(state["message"], k=1)[0]
    if found[1] < 0.3:
        return {"answer": "I do not know. A person will answer you."}
    prompt = f"Answer only from this: {found[0].page_content}\nQuestion: {state['message']}"
    return {"answer": model.invoke(prompt).content}

def block(state):
    if interrupt(f"Block the card of {state['user']}?") != "yes":
        return {"answer": "Your card is still open."}
    blocked.append(state["user"])
    return {"answer": "Your card is blocked. A new one comes in 7 days."}

graph = (StateGraph(State).add_node(read).add_node(look_up).add_node(block)
         .add_edge(START, "read").add_edge("look_up", END).add_edge("block", END)
         .compile(checkpointer=InMemorySaver()))

def chat(user, message, person=None):
    config = {"configurable": {"thread_id": f"{user}-{message}"}}
    result = graph.invoke({"user": user, "message": message}, config)
    if "__interrupt__" in result:
        print("  asks:", result["__interrupt__"][0].value, "->", person)
        result = graph.invoke(Command(resume=person), config)
    print(f"{user}: {message}\n  {result['answer']}")

chat("asha", "What is the yearly card fee?")
chat("asha", "Someone stole my card!", person="yes")
chat("rafi", "Who will win the match?")
print("blocked:", blocked)`,"Letting the model decide to block. Here the model only reads the message. Code and a person do the rest.","Model-কে block-এর সিদ্ধান্ত দিতে দেওয়া। এখানে model শুধু message পড়ে। বাকিটা code ও মানুষ।","What would you add before real customers use it?","আসল customer ব্যবহারের আগে কী যোগ করবেন?","Login, a Postgres saver, logs, limits and 50 test chats.","Login, Postgres saver, log, সীমা ও ৫০টি test chat।",llm('("Kind", {"kind": "question"}), "The yearly fee is 460 taka.", ("Kind", {"kind": "block"}), ("Kind", {"kind": "question"})')],
["Test your graph · Graph test করা","Test nodes as normal functions. Test the paths with a fake model that gives fixed answers, so tests are fast and free.","Node সাধারণ function-এর মতো test করুন। নির্দিষ্ট উত্তর দেওয়া নকল model দিয়ে পথ test করুন, দ্রুত ও বিনামূল্যে হয়।","Practising a play with a friend who always says the same lines.","এমন বন্ধুর সাথে নাটকের practice, যে সব সময় একই কথা বলে।",r`from langchain_core.language_models.fake_chat_models import GenericFakeChatModel
from langgraph.graph import END, START, MessagesState, StateGraph

def build(model):                                  # give the model from outside
    def reply(state): return {"messages": [model.invoke(state["messages"])]}
    def guard(state): return "reply" if len(state["messages"][-1].content) < 200 else "too_long"
    def too_long(state): return {"messages": [("ai", "Please write a shorter message.")]}
    return (StateGraph(MessagesState).add_node(reply).add_node(too_long)
            .add_conditional_edges(START, guard, ["reply", "too_long"])
            .add_edge("reply", END).add_edge("too_long", END).compile())

def fake(*answers): return GenericFakeChatModel(messages=iter(answers))
def last(graph, text): return graph.invoke({"messages": [("user", text)]})["messages"][-1].content

def test_normal_message():
    assert last(build(fake("Hello!")), "Hi") == "Hello!"
def test_long_message_never_reaches_the_model():
    assert "shorter" in last(build(fake()), "x" * 500)      # fake() has no answer to give

for test in (test_normal_message, test_long_message_never_reaches_the_model):
    test(); print("passed:", test.__name__)                 # in a project: pytest

# To see each step of a real run: set LANGSMITH_TRACING=true and LANGSMITH_API_KEY`,"Testing only with the real model. It is slow, it costs money, and it changes from day to day.","শুধু আসল model দিয়ে test। ধীর, দামি, আর দিনে দিনে বদলায়।","What can a fake model not tell you?","নকল model কী বলতে পারে না?","If the real answers are good. For that you need a test set and real calls.","আসল উত্তর ভালো কি না। তার জন্য test set ও আসল call লাগে।",plain],
["Put it behind an API · API-র পেছনে বসানো","Wrap the graph in FastAPI. The user comes from the login, the thread_id joins the user and the chat.","Graph-কে FastAPI-তে মুড়ে দিন। User আসে login থেকে, thread_id-তে user ও chat দুটিই থাকে।","A shop window: people see the counter, not the kitchen.","দোকানের কাউন্টার: মানুষ রান্নাঘর দেখে না।",r`from fastapi import Depends, FastAPI, Header, HTTPException
from fastapi.testclient import TestClient
from langchain.agents import create_agent
from langchain.chat_models import init_chat_model
from langgraph.checkpoint.memory import InMemorySaver
from pydantic import BaseModel, Field

agent = create_agent(init_chat_model("google_genai:gemini-3.6-flash"), tools=[], checkpointer=InMemorySaver())
app = FastAPI()
KEYS = {"key-asha": "asha", "key-rafi": "rafi"}            # a real app checks a JWT

def user(x_key: str = Header()) -> str:
    if x_key not in KEYS: raise HTTPException(401, "Please log in")
    return KEYS[x_key]

class Ask(BaseModel):
    chat: str = Field(max_length=50)
    text: str = Field(min_length=1, max_length=2000)

@app.post("/chat")
def chat(ask: Ask, who: str = Depends(user)):
    config = {"configurable": {"thread_id": f"{who}:{ask.chat}"}, "recursion_limit": 15}
    result = agent.invoke({"messages": [("user", ask.text)]}, config)
    return {"answer": result["messages"][-1].text, "messages": len(result["messages"])}

web = TestClient(app)
def post(key, text): return web.post("/chat", json={"chat": "1", "text": text}, headers={"x-key": key})
print(post("key-asha", "Hello").json())
print(post("key-asha", "Again").json())
print(post("key-rafi", "Hello").json())                   # the same chat name, another user
print(post("bad", "Hello").status_code, post("key-asha", "").status_code)`,"Using the thread_id the browser sends, as it is. Then anyone can open another person's chat.","Browser-এর পাঠানো thread_id হুবহু ব্যবহার। তখন যে কেউ অন্যের chat খুলতে পারে।","The answer takes 40 seconds. What do you change in the API?","উত্তরে ৪০ সেকেন্ড লাগে। API-তে কী বদলাবেন?","Stream it, or start a job and let the client ask for the result.","Stream করুন, বা job শুরু করে পরে ফল নিতে দিন।",llm('lambda ms: f"Hello, this is message {sum(m.type == \'human\' for m in ms)} from you."')],
["LangChain, LangGraph or plain code? · LangChain, LangGraph না সাধারণ code?","Take the smallest thing that works. You can move up later, because the parts fit together.","যেটুকুতে কাজ হয় সবচেয়ে ছোটটি নিন। পরে উপরে যেতে পারবেন, অংশগুলো একসাথে মেলে।","A nail needs a hammer, not a factory.","পেরেকে হাতুড়ি লাগে, কারখানা নয়।",r`One call, one answer                 plain code with the provider's library
A few models, tools or documents     LangChain
A normal agent with tools            LangChain create_agent
Fixed steps with branches and loops  LangGraph
Must pause for a person              LangGraph (interrupt)
Must continue after a crash          LangGraph (checkpointer)
Your team writes only C#             Microsoft Agent Framework, or your own loop

Before you choose, ask:
  Can I explain the flow on one page?
  What does one run cost, and what is the longest it may take?
  Who repairs it at night?`,"Choosing the tool first and looking for a problem later.","আগে tool বেছে পরে সমস্যা খোঁজা।","Your flow has two fixed steps and one model call. Which one?","Flow-তে দুটি নির্দিষ্ট ধাপ ও এক model call। কোনটি?","Plain code. Two functions are enough.","সাধারণ code। দুটি function-ই যথেষ্ট।",{lang:"text"}],
["LangGraph interview practice · LangGraph interview অনুশীলন","Know the words state, node, edge, reducer, checkpointer and interrupt, and have one graph you built yourself.","state, node, edge, reducer, checkpointer, interrupt শব্দগুলো জানুন, আর নিজের বানানো একটি graph রাখুন।","Bring your own cooking to the interview, not only the recipe names.","Interview-এ শুধু recipe-র নাম নয়, নিজের রান্না নিয়ে যান।",r`cards = [
    ("LangChain or LangGraph?", "Ready agent and parts, or your own flow with full control."),
    ("What is state?", "The shared data. Nodes read it and return only the changes."),
    ("What is a reducer?", "The rule for joining old and new values, such as add to a list."),
    ("Checkpointer or store?", "Checkpointer: one chat, every step. Store: facts for all chats."),
    ("How does a person approve?", "interrupt stops and saves. Command(resume=...) goes on."),
    ("How do you run items together?", "Send, with a reducer to collect the results."),
    ("What is middleware?", "Code around each model or tool call: limits, hiding data, retries."),
    ("What changed in version 1?", "create_agent is the standard. create_react_agent is old."),
]
for n, (question, answer) in enumerate(cards, 1):
    print(f"{n}. {question}\n   {answer}")`,"Showing a graph with 15 nodes that nobody understands. Three clear nodes are better.","১৫ node-এর graph যা কেউ বোঝে না। তিনটি পরিষ্কার node ভালো।","'Why did your node run twice?' Name two reasons.","'Node দুবার চলল কেন?' দুটি কারণ বলুন।","A retry, or it holds an interrupt and started again from its top.","Retry, বা ভেতরে interrupt থাকায় শুরু থেকে আবার চলেছে।",plain],
  ],
};
