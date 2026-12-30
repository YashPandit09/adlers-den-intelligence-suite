import unittest
from unittest.mock import patch

import cleaning
from types import SimpleNamespace
import discovery
import pitches
import contacts


class ResearchTests(unittest.TestCase):
    def test_domain_required(self):
        self.assertEqual(discovery._score_tier(5, ""), "C")
        self.assertEqual(discovery._score_tier(4, "office.example"), "A")
        self.assertEqual(discovery._score_tier(3.9, "office.example"), "B")

    def test_empty_search_does_not_infer_confidence(self):
        self.assertEqual(discovery.calculate_run_accuracy([], "Mindspace"), (0, "N/A"))

    def test_address_matches(self):
        rows = [{"address": "Mindspace Airoli"}] * 4 + [{"address": "Elsewhere"}]
        self.assertEqual(discovery.calculate_run_accuracy(rows, "Mindspace Airoli"), (80, "High"))

    def test_secondary_provider_coverage(self):
        with (patch.object(contacts, "_search_apollo", return_value=[]),
              patch.object(contacts, "_search_hunter", return_value=[{"role": "HR"}]*4),
              patch.object(contacts, "clean_contact_data", side_effect=lambda x: x)):
            self.assertEqual(len(contacts.find_contacts("Example", "office.example")), 3)

    def test_primary_hit_does_not_use_secondary_lookup(self):
        with (patch.object(contacts, "_search_apollo", return_value=[{"role":"HR"}]),
              patch.object(contacts, "_search_hunter") as fallback,
              patch.object(contacts, "clean_contact_data", side_effect=lambda x: x)):
            contacts.find_contacts("Example", "office.example")
            fallback.assert_not_called()

    def test_null_mx_is_not_a_contactable_domain(self):
        with patch.object(cleaning.dns.resolver, "resolve", return_value=[SimpleNamespace(exchange=".")]):
            self.assertFalse(cleaning.verify_mx_record("office.example"))

    def test_no_key_draft(self):
        with patch.object(pitches, "GROQ_API_KEY", None), patch.object(pitches, "GEMINI_API_KEY", None):
            draft = pitches.generate_pitch("Team", "Buyer", "Example")
            self.assertIn("Example", draft["subject"])
            self.assertIn("Buyer", draft["body"])
