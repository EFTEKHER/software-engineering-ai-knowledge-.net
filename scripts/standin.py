"""Runs a LangChain or LangGraph lesson on the real libraries with a scripted model, so no API key is needed.

run(replies): each reply is a text, a tool call as (name, inputs), a list of those, or a function of the messages.
"""
import hashlib, os, pathlib, re, warnings
import langchain.chat_models, langchain.embeddings
from langchain_core.embeddings import Embeddings
from langchain_core.language_models import BaseChatModel
from langchain_core.messages import AIMessage, AIMessageChunk
from langchain_core.outputs import ChatGeneration, ChatGenerationChunk, ChatResult

class StandIn(BaseChatModel):
    replies: list = []
    @property
    def _llm_type(self): return "stand-in"
    def bind_tools(self, tools, **k): return self
    def _next(self, messages):
        reply = self.replies[0] if len(self.replies) == 1 and callable(self.replies[0]) else self.replies.pop(0)
        if callable(reply): reply = reply(messages)
        if isinstance(reply, str): return AIMessage(reply)
        calls = [reply] if isinstance(reply, tuple) else reply
        return AIMessage("", tool_calls=[{"name": n, "args": a, "id": f"call_{len(messages)}_{i}"} for i, (n, a) in enumerate(calls)])
    def _generate(self, messages, stop=None, run_manager=None, **k):
        return ChatResult(generations=[ChatGeneration(message=self._next(messages))])
    def _stream(self, messages, stop=None, run_manager=None, **k):
        m = self._next(messages)
        if m.tool_calls:
            yield ChatGenerationChunk(message=AIMessageChunk("", tool_calls=m.tool_calls)); return
        for piece in re.findall(r"\S+\s*", m.content):
            yield ChatGenerationChunk(message=AIMessageChunk(piece))

class Words(Embeddings):
    """A rough stand-in: texts that share word beginnings get close numbers."""
    def embed_query(self, text):
        v = [0.0] * 512
        for w in re.findall(r"\w+", text.lower()):
            if len(w) > 2 and w not in {"the", "and", "how", "what", "you", "your", "are", "for", "can", "with", "does", "much"}:
                v[int(hashlib.md5(w[:4].encode()).hexdigest(), 16) % 512] += 1.0
        size = sum(x * x for x in v) ** 0.5 or 1.0
        return [x / size for x in v]
    def embed_documents(self, texts): return [self.embed_query(t) for t in texts]

def run(*replies):
    warnings.filterwarnings("ignore")
    model = StandIn(replies=list(replies))
    langchain.chat_models.init_chat_model = lambda *a, **k: model
    langchain.embeddings.init_embeddings = lambda *a, **k: Words()
    code = pathlib.Path(os.environ["LESSON"]).read_text()
    exec(compile(code, "lesson.py", "exec"), {"__name__": "__main__"})
