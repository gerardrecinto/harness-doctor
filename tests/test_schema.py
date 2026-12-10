import pytest

pytest.importorskip("jsonschema")

from harness_doctor import schema
from harness_doctor.cli import main

TINY = {
    "type": "object",
    "required": ["pipeline"],
    "properties": {
        "pipeline": {
            "type": "object",
            "required": ["identifier", "stages"],
            "properties": {"stages": {"type": "array", "items": {"type": "object", "required": ["stage"]}}},
        }
    },
}


@pytest.fixture
def tiny_schema(monkeypatch):
    monkeypatch.setattr(schema, "load_schema", lambda kind: TINY)


def test_valid_file(tmp_path, tiny_schema):
    f = tmp_path / "p.yaml"
    f.write_text("pipeline:\n  identifier: p\n  stages:\n    - stage: {}\n")
    assert schema.validate_file(f) == []


def test_error_points_at_the_offending_line(tmp_path, tiny_schema):
    f = tmp_path / "p.yaml"
    f.write_text("pipeline:\n  identifier: p\n  stages:\n    - stage: {}\n    - bogus: 1\n")
    (finding,) = schema.validate_file(f)
    assert finding.rule == "SCHEMA" and finding.line == 5
    assert "stage" in finding.message


def test_unknown_kinds_are_skipped(tmp_path, tiny_schema):
    f = tmp_path / "svc.yaml"
    f.write_text("service:\n  name: x\n")
    assert schema.validate_file(f) == []


def test_cli_schema_exit_codes(tmp_path, tiny_schema):
    ok, bad = tmp_path / "ok.yaml", tmp_path / "bad.yaml"
    ok.write_text("pipeline:\n  identifier: p\n  stages: []\n")
    bad.write_text("pipeline:\n  stages: []\n")
    assert main(["schema", str(ok)]) == 0
    assert main(["schema", str(bad)]) == 1


def test_schema_download_uses_pinned_revision_and_reuses_cache(tmp_path, monkeypatch):
    urls = []

    class Response:
        def __enter__(self):
            return self

        def __exit__(self, *_):
            return None

        def read(self):
            return b'{"type": "object"}'

    monkeypatch.setattr(schema, "_cache_dir", lambda: tmp_path)
    monkeypatch.setattr(schema.urllib.request, "urlopen", lambda url, timeout: (urls.append(url), Response())[1])

    assert schema.load_schema("pipeline") == {"type": "object"}
    assert schema.load_schema("pipeline") == {"type": "object"}
    assert urls == [
        f"https://raw.githubusercontent.com/harness/harness-schema/{schema.SCHEMA_REVISION}/v0/pipeline.json"
    ]
    assert schema.SCHEMA_REVISION in str(next(tmp_path.rglob("pipeline.json")))


def test_schema_rejects_unsupported_kind_before_network(monkeypatch):
    monkeypatch.setattr(
        schema.urllib.request,
        "urlopen",
        lambda *args, **kwargs: pytest.fail("unsupported schema kind must not access the network"),
    )

    with pytest.raises(ValueError, match="unsupported Harness schema kind"):
        schema.load_schema("../../unexpected")
