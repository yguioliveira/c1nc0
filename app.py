import math
import logging
from flask import Flask, jsonify, request, send_from_directory
from ml.article_extractor import coletar_noticia
from ml.feature_extractor import calcular_features_url, FEATURES_META, NOMES_FEATURES
from ml.inference import infer
from ml.safe_fetch import CollectionError

app = Flask(__name__, static_folder="public/static", static_url_path="/static")
app.config["MAX_CONTENT_LENGTH"] = 120_000

@app.after_request
def headers(response):
    response.headers["Content-Security-Policy"] = "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'"
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["Referrer-Policy"] = "no-referrer"
    response.headers["Permissions-Policy"] = "camera=(), microphone=(), geolocation=()"
    if request.path.startswith("/api/"):
        response.headers["Cache-Control"] = "no-store"
    return response

@app.get("/")
def home():
    return send_from_directory("public", "index.html")

@app.get("/api/health")
def health():
    return jsonify(status="ok")

@app.post("/api/analyze")
def analyze():
    payload = request.get_json(silent=True)
    if not isinstance(payload, dict):
        return jsonify(error="Envie um link ou um texto para analisar."), 400
    mode = payload.get("mode")
    try:
        if mode == "url":
            url = payload.get("url", "")
            if not isinstance(url, str):
                raise CollectionError("Use um endereço HTTPS válido.")
            article = coletar_noticia(url.strip())
        elif mode == "text":
            text, title = payload.get("text", ""), payload.get("title", "")
            if not isinstance(text, str) or not isinstance(title, str) or len(text) > 30000 or len(title) > 300:
                return jsonify(error="Use até 30.000 caracteres de texto e 300 no título."), 400
            article = {"titulo": title.strip(), "texto": text.strip(), "autor": None, "data": None, "qtd_links_externos": None, "qtd_dominios_externos": None}
        else:
            return jsonify(error="Escolha link ou texto."), 400
        if len(article.get("texto", "")) < 100:
            return jsonify(error="Precisamos de pelo menos 100 caracteres de conteúdo. Se a coleta falhar, cole o texto."), 422
        if len(article["texto"]) > 30000:
            return jsonify(error="O conteúdo é longo demais. Cole um trecho de até 30.000 caracteres."), 422
        features = calcular_features_url(article)
        predictions = infer(article, features)
        technical = [{"key": key, "name": NOMES_FEATURES[key], "value": None if features[key] is None or not math.isfinite(float(features[key])) else features[key]} for key in FEATURES_META]
        observations = [
            {"name": "Autoria", "value": str(article.get("autor") or "Não identificada"), "note": "Metadado da página; autoria não comprova a afirmação." if mode == "url" else "O texto colado não permite verificar a autoria."},
            {"name": "Data de publicação", "value": str(article.get("data") or "Não identificada"), "note": "Uma data pode estar incorreta. Compare com o contexto do fato."},
            {"name": "Referências externas", "value": str(article.get("qtd_dominios_externos")) + " domínios" if mode == "url" else "Não verificadas", "note": "Links encontrados na página podem incluir menus e anúncios; confira as fontes."},
        ]
        return jsonify(title=article.get("titulo") or "Texto sem título", source=article.get("dominio") or "Texto fornecido por você", observations=observations, technical=technical, predictions=predictions, warning="Comparação experimental de padrões. Não verifica fatos nem estima a probabilidade de veracidade.")
    except CollectionError as error:
        return jsonify(error=str(error)), 422
    except Exception:
        logging.exception("Analysis failed")
        return jsonify(error="A análise está indisponível no momento. Tente novamente mais tarde."), 503

@app.errorhandler(413)
def too_large(error):
    return jsonify(error="O conteúdo excedeu o tamanho permitido."), 413

if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5050)
