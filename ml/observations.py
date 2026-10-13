"""Fast, descriptive observations. No model, NLP or numerical-library imports."""
import ipaddress
import re
from datetime import datetime
from urllib.parse import urlsplit

WORDS = re.compile(r"\b[\wÀ-ÿ]+\b", re.UNICODE)

def safe_link(value):
    if not isinstance(value, str) or len(value) > 2048 or any(ord(c) < 33 for c in value) or "\\" in value:
        return None
    try:
        parsed = urlsplit(value)
        if parsed.scheme not in ("http", "https") or not parsed.hostname or parsed.username or parsed.password:
            return None
        if parsed.port not in (None, 80, 443):
            return None
        if parsed.hostname.lower() == "localhost" or parsed.hostname.lower().endswith(".local"):
            return None
        try:
            ip = ipaddress.ip_address(parsed.hostname)
            if not ip.is_global or ip.is_multicast:
                return None
        except ValueError:
            pass
        return value
    except ValueError:
        return None

def short_text(value, limit=300):
    return str(value).strip()[:limit] if value is not None else ""

def date_label(value):
    raw = short_text(value)
    try:
        return datetime.fromisoformat(raw.replace("Z", "+00:00")).strftime("%d/%m/%Y")
    except ValueError:
        return raw

def clean_count(value):
    return value if type(value) is int and 0 <= value <= 50000 else None

def build_observations(article, mode):
    title = short_text(article.get("titulo"))
    complete = str(article.get("texto") or "")
    text = complete[:30000]
    collected = mode == "url"
    author = short_text(article.get("autor")) if collected else ""
    date = date_label(article.get("data")) if collected else ""
    links = list(dict.fromkeys(link for value in article.get("links_externos", []) if (link := safe_link(value)))) if collected else []
    title_words = {word.lower() for word in WORDS.findall(title)}
    text_words = {word.lower() for word in WORDS.findall(text)}
    overlap = len(title_words & text_words)
    scope = article.get("reference_scope", "page")
    observations = [
        {"id": "author", "name": "Quem aparece como autor?", "value": author or ("Nome não encontrado pelo programa" if collected else "Não conferido neste modo"), "meaning": "É o nome informado na página. O programa não confirmou quem é essa pessoa." if author else "A autoria pode estar no texto ou em outra parte do site. Não encontrá-la não prova que a notícia é falsa.", "action": "Abra a notícia e procure a autoria e a página de apresentação do veículo. Veja quem responde pela publicação.", "status": "found" if author else "unknown"},
        {"id": "date", "name": "Há uma data de publicação?", "value": date or ("Data não encontrada pelo programa" if collected else "Não conferida neste modo"), "meaning": "É a data declarada pela página, não a data confirmada do acontecimento." if date else "Sem a data, falta uma pista de contexto. Uma notícia antiga pode estar sendo compartilhada como recente.", "action": "Confira o dia, o ano e quando o fato aconteceu. Verifique se houve atualização ou correção da notícia.", "status": "found" if date else "unknown"},
        {"id": "references", "name": "Há links para outras fontes?", "value": f"{len(links)} links encontrados" if collected else "Não conferidos neste modo", "meaning": ("Os links vieram da área principal do texto." if scope in ("article", "main") else "Os links vieram da página e podem incluir menus ou anúncios.") + " Ter links não comprova uma afirmação; é preciso abrir e avaliar cada fonte." if collected else "O programa não abriu a página original. Procure referências na mensagem ou peça o link a quem enviou.", "action": "Procure o documento, estudo ou declaração original citado. Confira se ele realmente sustenta a afirmação.", "status": "found" if links else "unknown"},
    ]
    title_check = {"available": bool(title_words and text_words), "matched": overlap, "total": len(title_words), "meaning": "Essa comparação procura palavras iguais entre título e texto. Ela não entende se a afirmação é verdadeira, nem se o título exagera.", "action": "Leia além da manchete. Procure no texto quem fez a afirmação, a evidência apresentada e as ressalvas."}
    words = len(WORDS.findall(text))
    counts = {"qtd_links_externos": clean_count(article.get("qtd_links_externos")), "qtd_dominios_externos": clean_count(article.get("qtd_dominios_externos"))} if collected else {"qtd_links_externos": None, "qtd_dominios_externos": None}
    return {"title": title or "Conteúdo para conferir", "source": short_text(article.get("dominio")) or "Texto fornecido por você", "source_url": safe_link(article.get("url_final")) if collected else None, "mode": mode, "observations": observations, "title_check": title_check, "references": [{"url": link, "domain": urlsplit(link).hostname} for link in links[:8]], "coverage": {"words": words, "characters": len(text), "truncated": len(complete) > 30000, "limited": words < 50, "preview": text[:1000]}, "experimental_input": {"titulo": title, "texto": text, **counts}, "warning": "Estas pistas não confirmam os fatos. Use o roteiro para conferir a afirmação em outras fontes."}
