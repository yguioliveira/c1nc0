# Parsing helpers adapted from Marcioalexs/ResidenciaIA; see THIRD_PARTY.md.
import json
import re
from difflib import SequenceMatcher
from urllib.parse import urljoin, urlparse
from types import SimpleNamespace
from bs4 import BeautifulSoup
from .safe_fetch import fetch_html
def obter_dominio(url: str) -> str:
    dominio = urlparse(url).netloc.lower().split(":")[0]
    return dominio[4:] if dominio.startswith("www.") else dominio


def obter_meta(soup, chave):
    elemento = soup.find("meta", attrs={"property": chave}) or soup.find("meta", attrs={"name": chave})
    if elemento and elemento.get("content"):
        return elemento["content"].strip()
    return None


def extrair_json_ld(soup):
    objetos = []
    for script in soup.find_all("script", type="application/ld+json"):
        texto = script.string
        if not texto:
            continue
        try:
            dados = json.loads(texto)
            objetos.extend(dados if isinstance(dados, list) else [dados])
        except (json.JSONDecodeError, TypeError):
            continue
    return objetos


def percorrer_json(objeto):
    if isinstance(objeto, dict):
        yield objeto
        for valor in objeto.values():
            yield from percorrer_json(valor)
    elif isinstance(objeto, list):
        for item in objeto:
            yield from percorrer_json(item)


def procurar_json_ld(objetos, campo):
    for principal in objetos:
        for objeto in percorrer_json(principal):
            if campo in objeto:
                return objeto[campo]
    return None


def normalizar_autor(valor):
    if valor is None:
        return None
    if isinstance(valor, str):
        return valor.strip()
    if isinstance(valor, dict):
        return str(valor.get("name", "")).strip() or None
    if isinstance(valor, list):
        nomes = [normalizar_autor(v) for v in valor]
        return "; ".join(n for n in nomes if n) or None
    return None


def normalizar_imagem(valor):
    if isinstance(valor, str):
        return valor.strip()
    if isinstance(valor, dict):
        return valor.get("url") or valor.get("contentUrl")
    if isinstance(valor, list) and valor:
        return normalizar_imagem(valor[0])
    return None


def extrair_links_externos(soup, url_base):
    origem = obter_dominio(url_base)
    links = set()
    dominios = set()
    for tag in soup.find_all("a", href=True):
        href = tag.get("href", "").strip()
        if not href or href.startswith(("javascript:", "mailto:", "tel:", "#")):
            continue
        completa = urljoin(url_base, href)
        dominio = obter_dominio(completa)
        if dominio and dominio != origem and urlparse(completa).scheme in ("http", "https"):
            links.add(completa)
            dominios.add(dominio)
    return sorted(links), sorted(dominios)


def similaridade(a, b):
    if not a or not b:
        return None
    return round(SequenceMatcher(None, a.lower().strip(), b.lower().strip()).ratio() * 100, 1)


def coletar_noticia(url, focused=False):
    html, final_url = fetch_html(url)
    return parse_article(html, final_url, original_url=url, focused=focused)

def parse_article(html, final_url, original_url=None, focused=False):
    response = SimpleNamespace(text=html, url=final_url)
    dados = {"url": original_url or final_url, "url_final": final_url, "dominio": obter_dominio(final_url), "http_status": 200}
    soup = BeautifulSoup(response.text, "lxml")
    dados["titulo_html"] = soup.title.get_text(" ", strip=True) if soup.title else None
    h1 = soup.find("h1")
    dados["titulo_h1"] = h1.get_text(" ", strip=True) if h1 else None
    dados["titulo_og"] = obter_meta(soup, "og:title") or obter_meta(soup, "twitter:title")
    dados["titulo"] = dados["titulo_og"] or dados["titulo_h1"] or dados["titulo_html"] or ""

    json_ld = extrair_json_ld(soup)
    dados["json_ld"] = bool(json_ld)
    dados["autor"] = obter_meta(soup, "author") or normalizar_autor(procurar_json_ld(json_ld, "author"))
    dados["data"] = obter_meta(soup, "article:published_time") or procurar_json_ld(json_ld, "datePublished")
    if not dados["data"]:
        tag_time = soup.find("time")
        if tag_time:
            dados["data"] = tag_time.get("datetime") or tag_time.get_text(" ", strip=True)
    canonical = soup.find("link", rel="canonical")
    dados["canonical"] = canonical.get("href") if canonical else None
    dados["imagem"] = obter_meta(soup, "og:image") or normalizar_imagem(procurar_json_ld(json_ld, "image"))

    content = soup
    dados["reference_scope"] = "page"
    if focused:
        content = soup.find("article") or soup.find("main") or soup
        dados["reference_scope"] = content.name if content.name in ("article", "main") else "page"
        for tag in list(content.find_all(["nav", "header", "footer", "aside", "script", "style", "form"])):
            tag.decompose()
    # Keep the legacy full-page paragraph strategy unless focused collection is requested.
    textos = []
    for p in content.find_all("p"):
        trecho = re.sub(r"\s+", " ", p.get_text(" ", strip=True)).strip()
        if len(trecho) >= 30:
            textos.append(trecho)
    dados["texto"] = re.sub(r"\s+", " ", " ".join(textos)).strip()

    links, dominios = extrair_links_externos(content, response.url)
    dados["links_externos"] = links
    dados["qtd_links_externos"] = len(links)
    dados["dominios_externos"] = dominios
    dados["qtd_dominios_externos"] = len(dominios)
    dados["coerencia_h1_og"] = similaridade(dados["titulo_h1"], dados["titulo_og"])
    dados["status"] = "OK"
    return dados
