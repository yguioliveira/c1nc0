import unittest
from unittest.mock import patch
from fastapi import HTTPException
from backend.app import fetch_page
from backend.safe_fetch import CollectionError, destination
from backend.naive_bayes import extract_chart_features


class InvestigationTests(unittest.TestCase):
    def test_public_name_with_private_resolution_is_blocked(self):
        with patch('backend.safe_fetch.socket.getaddrinfo', return_value=[(2,1,6,'',('127.0.0.1',443))]):
            with self.assertRaises(CollectionError):
                destination('https://news.example/article')

    def test_literal_private_addresses_and_credentials_are_blocked(self):
        for url in ['https://127.0.0.1','https://[::1]','https://user:pass@example.org','http://example.org','https://example.org:8000']:
            with self.assertRaises(CollectionError):
                destination(url)

    def test_collector_uses_pinned_transport(self):
        with patch('backend.safe_fetch.fetch_html', return_value=('<html></html>','https://example.org/news')) as fetch:
            self.assertEqual(fetch_page('https://example.org/news'),('<html></html>','https://example.org/news'))
        fetch.assert_called_once_with('https://example.org/news')

    def test_collection_failure_remains_a_readable_api_error(self):
        with patch('backend.safe_fetch.fetch_html', side_effect=CollectionError('A página demorou demais.')):
            with self.assertRaises(HTTPException) as error:
                fetch_page('https://example.org/news')
        self.assertEqual(error.exception.status_code,422)
        self.assertIn('demorou',error.exception.detail)

    def test_word_overlap_does_not_require_factual_agreement(self):
        features=extract_chart_features({'title':'Aulas suspensas amanhã','paragraphs':['Não há aulas suspensas amanhã.'],'external_link_count':0,'external_count':0})
        self.assertEqual(features['coerencia_titulos_pct'],100)
        # Even complete word overlap cannot verify the statement: the body negates it.
        self.assertNotIn('truth_probability',features)


if __name__ == '__main__':
    unittest.main()
