import unittest
from unittest.mock import patch

from fastapi.testclient import TestClient
from backend.app import app

HTML = """<html><head><meta name="author" content="Equipe C1NC0"></head>
<body><article><h1>Pesquisa apresenta resultados</h1>
<p>Uma pesquisa apresenta resultados e explica os dados publicados para consulta independente.</p>
<p>O documento descreve as fontes utilizadas e os limites da pesquisa realizada.</p>
<a href="https://example.org/fonte">Fonte</a></article></body></html>"""


class DeploymentSmokeTests(unittest.TestCase):
    def setUp(self):
        self.client = TestClient(app)

    def test_health_and_models(self):
        response = self.client.get('/api/health')
        self.assertEqual(response.status_code, 200)
        self.assertTrue(response.json()['model_ready'])
        self.assertTrue(response.json()['page_reading_ready'])

    def test_analysis_with_real_models_without_external_network(self):
        with patch('backend.app.assert_public_url'), patch(
            'backend.app.fetch_page', return_value=(HTML, 'https://example.org/noticia')
        ):
            response = self.client.post('/api/analyze', json={'url': 'https://example.org/noticia'})
        self.assertEqual(response.status_code, 200, response.text)
        result = response.json()
        self.assertEqual(result['author'], 'Equipe C1NC0')
        self.assertEqual(len(result['checklist']), 6)
        self.assertTrue(result['naiveBayes']['pageReadingAvailable'])
        self.assertEqual(sum(result['naiveBayes']['textDistribution'].values()), 100)

    def test_private_address_is_rejected(self):
        response = self.client.post('/api/analyze', json={'url': 'http://127.0.0.1/noticia'})
        self.assertEqual(response.status_code, 422)

    def test_compiled_frontend_and_asset(self):
        from pathlib import Path
        dist = Path(__file__).resolve().parents[2] / 'dist'
        self.assertTrue((dist / 'index.html').is_file(), 'Execute npm run build primeiro')
        response = self.client.get('/')
        self.assertEqual(response.status_code, 200)
        self.assertIn('<div id="root">', response.text)
        asset = next((dist / 'assets').glob('*.js'))
        self.assertEqual(self.client.get('/assets/' + asset.name).status_code, 200)


if __name__ == '__main__':
    unittest.main()
