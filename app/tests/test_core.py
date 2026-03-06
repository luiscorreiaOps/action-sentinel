from src.core import scan_content

def test_scan_content_single_match():
    content = "print('hello')\n# TODO: fix this\nreturn"
    results = scan_content(content, "test.py", "TODO:")
    
    assert len(results) == 1
    assert results[0].line == 2
    assert "fix this" in results[0].content

def test_scan_content_no_match():
    content = "clean code"
    results = scan_content(content, "test.py", "TODO:")
    
    assert len(results) == 0

def test_scan_content_multiple_matches():
    content = "TODO: 1\nTODO: 2"
    results = scan_content(content, "test.py", "TODO:")
    
    assert len(results) == 2
    assert results[1].line == 2
