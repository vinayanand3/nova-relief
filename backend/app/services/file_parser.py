"""
Parses uploaded files into text summaries for Nova context.
Keeps it simple: extract text, summarize tables, encode images.
"""
import base64
import io
from pathlib import Path


def parse_pdf(file_bytes: bytes) -> str:
    """Extract text from PDF using pdfplumber."""
    try:
        import pdfplumber
        with pdfplumber.open(io.BytesIO(file_bytes)) as pdf:
            texts = []
            for page in pdf.pages[:10]:  # cap at 10 pages
                text = page.extract_text()
                if text:
                    texts.append(text.strip())
        combined = "\n\n".join(texts)
        # Truncate to avoid token overflow
        return combined[:8000] if len(combined) > 8000 else combined
    except Exception as e:
        return f"[PDF parse error: {e}]"


def parse_csv(file_bytes: bytes) -> str:
    """Summarize CSV as plain text."""
    try:
        import pandas as pd
        df = pd.read_csv(io.BytesIO(file_bytes))
        # Show shape, columns, and first 20 rows as string
        summary = f"Columns: {list(df.columns)}\nRows: {len(df)}\n\n"
        summary += df.head(20).to_string(index=False)
        return summary[:4000]
    except Exception as e:
        return f"[CSV parse error: {e}]"


def encode_image(file_bytes: bytes, filename: str) -> tuple[bytes, str]:
    """Return raw bytes and format string for Bedrock image content block."""
    ext = Path(filename).suffix.lower().lstrip(".")
    fmt_map = {"jpg": "jpeg", "jpeg": "jpeg", "png": "png", "gif": "gif", "webp": "webp"}
    fmt = fmt_map.get(ext, "jpeg")
    return file_bytes, fmt
