import base64
import mimetypes
from pathlib import Path

import streamlit as st


ROOT = Path(__file__).parent


def build_site_html() -> str:
    document = (ROOT / "index.html").read_text(encoding="utf-8")
    stylesheet = (ROOT / "styles.css").read_text(encoding="utf-8")
    script = (ROOT / "script.js").read_text(encoding="utf-8")
    stylesheet_link = '<link rel="stylesheet" href="styles.css">'
    script_link = '<script src="script.js" defer></script>'

    if stylesheet_link not in document or script_link not in document:
        raise RuntimeError("The site stylesheet or script reference was not found in index.html.")

    document = document.replace(stylesheet_link, f"<style>{stylesheet}</style>", 1)
    document = document.replace(script_link, "", 1)

    for asset in (ROOT / "assets").iterdir():
        if asset.is_file():
            mime_type = mimetypes.guess_type(asset.name)[0] or "application/octet-stream"
            encoded = base64.b64encode(asset.read_bytes()).decode("ascii")
            document = document.replace(
                f"assets/{asset.name}",
                f"data:{mime_type};base64,{encoded}",
            )

    if "</body>" not in document:
        raise RuntimeError("The closing body tag was not found in index.html.")

    return document.replace("</body>", f"<script>{script}</script>\n  </body>", 1)


st.set_page_config(
    page_title="Ntinda Hospital in Kampala | Ntinda Hospital Limited",
    layout="wide",
    initial_sidebar_state="collapsed",
)
st.markdown(
    """
    <style>
      [data-testid="stHeader"], [data-testid="stToolbar"], footer { display: none; }
      .block-container { max-width: 100%; padding: 0; }
      iframe[title="Ntinda Hospital Limited website"] {
        display: block;
        height: 100vh !important;
        height: 100dvh !important;
      }
    </style>
    """,
    unsafe_allow_html=True,
)
st.iframe(
    build_site_html(),
    height=900,
    alt="Ntinda Hospital Limited website",
)
