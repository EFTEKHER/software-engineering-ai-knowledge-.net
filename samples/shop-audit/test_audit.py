import pathlib, tempfile
import audit

def folder(name, text):
    d = pathlib.Path(tempfile.mkdtemp()); (d / name).write_text(text); return d

def test_finds_a_secret_but_never_prints_it():
    found = list(audit.files(folder("settings.py", 'x = 1\nAPI_KEY = "abcdef123456"\n')))
    assert [f.where for f in found] == ["settings.py:2"]
    assert "abcdef" not in audit.report("x", found)

def test_a_reference_to_the_environment_is_fine():
    assert not list(audit.files(folder("a.yaml", "password: ${DB_PASSWORD}\n")))

def test_no_permission_no_audit():
    d = folder("scope.json", '{"permission": ""}')
    try: audit.audit(d / "before"); raise AssertionError("it ran!")
    except SystemExit as e: assert "permission" in str(e)

def test_dangerous_compose_lines():
    titles = {f.title for f in audit.files(folder("compose.yaml", "image: x:latest\nprivileged: true\n"))}
    assert len(titles) == 3
