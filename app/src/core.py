import re

class ScanResult:
    def __init__(self, file_path, line, content):
        self.file_path = file_path
        self.line = line
        self.content = content

def scan_content(content, file_path, pattern):
    results = []
    lines = content.splitlines()
    regex = re.compile(pattern)

    for index, line in enumerate(lines, start=1):
        if regex.search(line):
            results.append(ScanResult(file_path, index, line.strip()))
    
    return results
